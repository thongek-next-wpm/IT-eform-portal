const env = require('../config/env');
const { query, withTransaction, getDialect } = require('../config/db');
const {
  REQUEST_STATUSES,
  ROLE_CODES,
  WORKFLOW_STEPS,
  APPROVAL_STATUSES,
  AUDIT_ACTIONS,
  HOSPITAL_INFO,
} = require('../constants/portal');
const requestRepo = require('../repositories/requestRepo');
const { getFormHandler } = require('../repositories/formDetailRepo');
const workflowAuditRepo = require('../repositories/workflowAuditRepo');
const masterService = require('./masterService');
const requestService = require('./requestService');
const routineService = require('./routineService');
const { ensureAuthBootstrap, DEFAULT_ROLE_PERMISSIONS } = require('./authBootstrap');
const { WRITE_ADMIN_ROLES } = require('../middlewares/requireAdminAccess');
const { createDigitalSignatureHash, sanitizeForAudit } = require('../utils/crypto');
const { todayDateString } = require('../utils/date');
const ApiError = require('../utils/ApiError');

const VALID_DEMO_SCENARIOS = [
  'FULL_ITGC_SUITE',
  'APPROVAL_BACKLOG',
  'SECURITY_INCIDENT_AUDIT',
];

const ALL_SYSTEM_TABLES = [
  'departments',
  'roles',
  'employees',
  'assets',
  'service_requests',
  'form_001_accounts',
  'form_002_repairs',
  'form_003_requests',
  'form_004_assets',
  'form_004_asset_items',
  'form_005_reset_passwords',
  'form_006_media_disposals',
  'form_007_data_transfers',
  'form_008_maintenance_checklists',
  'form_008_checklist_items',
  'approval_workflows',
  'audit_trails',
  'it_helpdesk_messages',
  'it_routine_logs',
];

function parsePermissionList(raw) {
  if (!raw) return null;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed)) {
      return parsed.map((p) => String(p || '').trim()).filter(Boolean);
    }
  } catch (_err) {
    return null;
  }
  return null;
}

async function getOverview() {
  await ensureAuthBootstrap();

  const [
    requestSummary,
    demoCountRows,
    assetRows,
    messageRows,
    routineRows,
    employeeRows,
    auditTotalRows,
    auditActionRows,
  ] = await Promise.all([
    requestRepo.getSummaryStats(),
    query("SELECT COUNT(*) AS cnt FROM service_requests WHERE id LIKE 'REQ-9999-%'"),
    query('SELECT status, COUNT(*) AS cnt FROM assets GROUP BY status'),
    query(
      'SELECT status, COUNT(*) AS cnt FROM it_helpdesk_messages WHERE COALESCE(is_archived, 0) = 0 GROUP BY status'
    ),
    query(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN UPPER(status) = 'ABNORMAL' THEN 1 ELSE 0 END) AS abnormal_count FROM it_routine_logs"
    ),
    query(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN is_active = 1 AND COALESCE(account_status, 'ACTIVE') = 'ACTIVE' THEN 1 ELSE 0 END) AS active_count,
         SUM(CASE WHEN must_change_password = 1 THEN 1 ELSE 0 END) AS must_change_count
       FROM employees`
    ),
    query('SELECT COUNT(*) AS cnt FROM audit_trails'),
    query(
      'SELECT action_type, COUNT(*) AS cnt FROM audit_trails GROUP BY action_type ORDER BY cnt DESC, action_type ASC'
    ),
  ]);

  const tableCounts = await Promise.all(
    ALL_SYSTEM_TABLES.map(async (tableName) => {
      const rows = await query(`SELECT COUNT(*) AS cnt FROM ${tableName}`);
      return {
        table: tableName,
        rowCount: Number(rows[0]?.cnt || 0),
      };
    })
  );

  const assetCounts = { total: 0, active: 0, repairing: 0, disposed: 0 };
  for (const row of assetRows) {
    const cnt = Number(row.cnt || 0);
    const st = String(row.status || '').toUpperCase();
    assetCounts.total += cnt;
    if (st === 'ACTIVE') assetCounts.active += cnt;
    else if (st === 'REPAIRING') assetCounts.repairing += cnt;
    else if (st === 'DISPOSED') assetCounts.disposed += cnt;
  }

  const messageCounts = { total: 0, newCount: 0, inProgressCount: 0, resolvedCount: 0 };
  for (const row of messageRows) {
    const cnt = Number(row.cnt || 0);
    const st = String(row.status || '').toUpperCase();
    messageCounts.total += cnt;
    if (st === 'NEW') messageCounts.newCount += cnt;
    else if (st === 'IN_PROGRESS') messageCounts.inProgressCount += cnt;
    else if (st === 'RESOLVED') messageCounts.resolvedCount += cnt;
  }

  const empRow = employeeRows[0] || {};
  const routineRow = routineRows[0] || {};

  return {
    runtime: {
      dbClient: getDialect(),
      nodeEnv: env.nodeEnv,
      standardCode: HOSPITAL_INFO.standardCode,
      fiscalYear: HOSPITAL_INFO.year,
      generatedAt: new Date().toISOString(),
    },
    requests: {
      total: requestSummary.total,
      draft: requestSummary.draft,
      pendingApproval: requestSummary.pendingApproval,
      pendingHead: requestSummary.byStatus.PENDING_HEAD || 0,
      pendingIt: requestSummary.byStatus.PENDING_IT || 0,
      inProgress: requestSummary.inProgress,
      completed: requestSummary.completed,
      rejected: requestSummary.rejected,
      demoCount: Number(demoCountRows[0]?.cnt || 0),
      byFormCode: requestSummary.byFormCode,
      byDepartment: requestSummary.byDepartment,
    },
    assets: assetCounts,
    messages: messageCounts,
    routineLogs: {
      total: Number(routineRow.total || 0),
      abnormalCount: Number(routineRow.abnormal_count || 0),
    },
    employees: {
      total: Number(empRow.total || 0),
      active: Number(empRow.active_count || 0),
      mustChangePassword: Number(empRow.must_change_count || 0),
    },
    audit: {
      totalEvents: Number(auditTotalRows[0]?.cnt || 0),
      recentActions: auditActionRows.map((row) => ({
        actionType: row.action_type,
        count: Number(row.cnt || 0),
      })),
    },
    tableCounts,
  };
}

async function getRolesMatrix(actorContext = {}, actorUser = null) {
  await ensureAuthBootstrap();

  const roleRows = await query(
    'SELECT id, role_code, role_name_th, description, permissions_json FROM roles ORDER BY id ASC'
  );

  const permissionSet = new Set();
  const roles = roleRows.map((row) => {
    const roleCode = String(row.role_code || '').trim().toUpperCase();
    const parsedPerms = parsePermissionList(row.permissions_json);
    const permissions = parsedPerms || DEFAULT_ROLE_PERMISSIONS[roleCode] || [];
    for (const p of permissions) permissionSet.add(p);

    return {
      id: row.id,
      roleCode,
      roleNameTh: row.role_name_th,
      description: row.description || '',
      permissions,
    };
  });

  const actorRoleCode =
    String(actorUser?.role_code || actorContext?.roleCode || '')
      .trim()
      .toUpperCase() || null;

  return {
    roles,
    permissionKeys: Array.from(permissionSet),
    currentActor: {
      empCode: actorUser?.emp_code || actorContext?.empCode || null,
      roleCode: actorRoleCode,
      canReadAdminShowcase: true,
      canWriteAdminShowcase: WRITE_ADMIN_ROLES.has(actorRoleCode),
    },
  };
}

async function purgeDemoRecords(conn) {
  await query("DELETE FROM audit_trails WHERE request_id LIKE 'REQ-9999-%'", [], conn);
  const delRoutine = await query(
    "DELETE FROM it_routine_logs WHERE item_name LIKE 'REQ-9999-%' OR remark LIKE '%[DEMO-SHOWCASE]%'",
    [],
    conn
  );
  const delRequests = await query(
    "DELETE FROM service_requests WHERE id LIKE 'REQ-9999-%'",
    [],
    conn
  );
  const delMessages = await query(
    "DELETE FROM it_helpdesk_messages WHERE id LIKE 'MSG-9999-%'",
    [],
    conn
  );
  const delAssets = await query(
    "DELETE FROM assets WHERE asset_code LIKE 'AST-DEMO-%'",
    [],
    conn
  );

  return {
    requests: Number(delRequests?.affectedRows || 0),
    assets: Number(delAssets?.affectedRows || 0),
    messages: Number(delMessages?.affectedRows || 0),
    routineLogs: Number(delRoutine?.affectedRows || 0),
  };
}

async function loadMasterLookup(conn) {
  const [departments, employees] = await Promise.all([
    query('SELECT id, code, name_th, division FROM departments ORDER BY id ASC', [], conn),
    query(
      `SELECT
         e.id, e.emp_code, e.title, e.first_name_th, e.last_name_th, e.nickname,
         e.first_name_en, e.last_name_en, e.position, e.phone, e.email,
         e.department_id, r.role_code, e.is_active, e.account_status
       FROM employees e
       INNER JOIN roles r ON r.id = e.role_id
       ORDER BY e.id ASC`,
      [],
      conn
    ),
  ]);

  if (departments.length === 0 || employees.length === 0) {
    throw ApiError.badRequest('ไม่พบข้อมูลตั้งต้นแผนกหรือพนักงานในฐานข้อมูล');
  }

  const deptByCode = new Map(departments.map((d) => [String(d.code).toUpperCase(), d]));
  const activeEmps = employees.filter(
    (e) => Number(e.is_active) === 1 && String(e.account_status || 'ACTIVE').toUpperCase() === 'ACTIVE'
  );
  const empPool = activeEmps.length > 0 ? activeEmps : employees;

  return {
    pickDept(code) {
      return deptByCode.get(String(code || '').toUpperCase()) || departments[0];
    },
    pickEmp(empCode, fallbackRoleCode) {
      if (empCode) {
        const match = empPool.find(
          (e) => String(e.emp_code || '').toUpperCase() === String(empCode).toUpperCase()
        );
        if (match) return match;
      }
      if (fallbackRoleCode) {
        const byRole = empPool.find(
          (e) => String(e.role_code || '').toUpperCase() === String(fallbackRoleCode).toUpperCase()
        );
        if (byRole) return byRole;
      }
      return empPool[0];
    },
  };
}

function buildDemoUiMeta(formData = {}, requesterEmp, dept) {
  const fullName = [requesterEmp.title, requesterEmp.first_name_th, requesterEmp.last_name_th]
    .filter(Boolean)
    .join(' ')
    .trim();

  return sanitizeForAudit({
    requesterName: fullName,
    empId: requesterEmp.emp_code,
    title: requesterEmp.title,
    firstNameTh: requesterEmp.first_name_th,
    lastNameTh: requesterEmp.last_name_th,
    position: requesterEmp.position,
    department: dept.name_th,
    phone: requesterEmp.phone || '',
    email: requesterEmp.email || '',
    requestDate: formData.requestDate,
    mediaTypes: formData.mediaTypes,
    storageTypes: formData.storageTypes,
    transferItems: formData.transferItems,
    purpose: formData.purpose,
    checklist: Array.isArray(formData.checklist)
      ? formData.checklist.map((item) => ({
          id: item.id ?? item.no,
          desc: item.desc || '',
        }))
      : undefined,
    approvals: formData.approvals,
  });
}

async function insertRoutineLogDirect(conn, log) {
  await query(
    `INSERT INTO it_routine_logs (
       form_code, log_date, log_time, item_name, department,
       status, operator_name, verifier_name, details_json, remark
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      log.form_code,
      log.log_date,
      log.log_time || null,
      log.item_name || null,
      log.department || null,
      log.status || 'NORMAL',
      log.operator_name,
      log.verifier_name || null,
      typeof log.details_json === 'object'
        ? JSON.stringify(log.details_json)
        : log.details_json || '{}',
      log.remark || null,
    ],
    conn
  );
}

async function seedOneDemoRequest(conn, spec, lookup, meta) {
  const requesterEmp = lookup.pickEmp(spec.requesterEmpCode, ROLE_CODES.REQUESTER);
  const deptHeadEmp = lookup.pickEmp('IMH-4022', ROLE_CODES.DEPT_HEAD);
  const itOfficerEmp = lookup.pickEmp('IMH-IT-03', ROLE_CODES.IT_OFFICER);
  const execEmp = lookup.pickEmp('IMH-EXEC-01', ROLE_CODES.IT_MANAGER);
  const dept = lookup.pickDept(spec.deptCode);

  await query(
    `INSERT INTO service_requests (
       id, form_code, title, requester_id, department_id, current_status
     ) VALUES (?, ?, ?, ?, ?, ?)`,
    [spec.id, spec.formCode, spec.title, requesterEmp.id, dept.id, spec.status],
    conn
  );

  const handler = getFormHandler(spec.formCode);
  if (handler) {
    await handler.upsert(conn, spec.id, spec.formData, {
      requester: requesterEmp,
      department: dept,
    });
  }

  const now = new Date();
  await workflowAuditRepo.insertAuditTrail(
    {
      request_id: spec.id,
      action_type:
        spec.status === REQUEST_STATUSES.DRAFT ? AUDIT_ACTIONS.CREATE : AUDIT_ACTIONS.SUBMIT,
      actor_emp_id: requesterEmp.id,
      ip_address: meta.ipAddress,
      user_agent: meta.userAgent,
      details_json: {
        formCode: spec.formCode,
        status: spec.status,
        demoShowcase: true,
        uiMeta: buildDemoUiMeta(spec.formData, requesterEmp, dept),
      },
    },
    conn
  );

  if (spec.status === REQUEST_STATUSES.DRAFT) {
    return { routineSynced: false };
  }

  const stageOrder = [
    WORKFLOW_STEPS.REQUESTER,
    WORKFLOW_STEPS.DEPT_HEAD,
    WORKFLOW_STEPS.IT_ACTION,
    WORKFLOW_STEPS.EXECUTIVE,
  ];

  const wfMap = {
    [WORKFLOW_STEPS.REQUESTER]: {
      approverRole: ROLE_CODES.REQUESTER,
      emp: requesterEmp,
      status: APPROVAL_STATUSES.APPROVED,
      comment: 'ยื่นคำขอเข้าสู่ระบบ (Demo Showcase)',
    },
    [WORKFLOW_STEPS.DEPT_HEAD]: {
      approverRole: ROLE_CODES.DEPT_HEAD,
      emp: null,
      status: APPROVAL_STATUSES.PENDING,
      comment: null,
    },
    [WORKFLOW_STEPS.IT_ACTION]: {
      approverRole: ROLE_CODES.IT_OFFICER,
      emp: null,
      status: APPROVAL_STATUSES.PENDING,
      comment: null,
    },
    [WORKFLOW_STEPS.EXECUTIVE]: {
      approverRole: ROLE_CODES.IT_MANAGER,
      emp: null,
      status: APPROVAL_STATUSES.PENDING,
      comment: null,
    },
  };

  if (
    [
      REQUEST_STATUSES.PENDING_IT,
      REQUEST_STATUSES.IN_PROGRESS,
      REQUEST_STATUSES.COMPLETED,
    ].includes(spec.status)
  ) {
    wfMap[WORKFLOW_STEPS.DEPT_HEAD] = {
      approverRole: ROLE_CODES.DEPT_HEAD,
      emp: deptHeadEmp,
      status: APPROVAL_STATUSES.APPROVED,
      comment: 'หัวหน้าแผนกเห็นชอบตามความจำเป็น',
    };
  }

  if ([REQUEST_STATUSES.IN_PROGRESS, REQUEST_STATUSES.COMPLETED].includes(spec.status)) {
    wfMap[WORKFLOW_STEPS.IT_ACTION] = {
      approverRole: ROLE_CODES.IT_OFFICER,
      emp: itOfficerEmp,
      status: APPROVAL_STATUSES.APPROVED,
      comment: 'ฝ่าย IT ตรวจสอบและดำเนินการทางเทคนิคแล้ว',
    };
  }

  if (spec.status === REQUEST_STATUSES.COMPLETED) {
    wfMap[WORKFLOW_STEPS.EXECUTIVE] = {
      approverRole: execEmp.role_code || ROLE_CODES.IT_MANAGER,
      emp: execEmp,
      status: APPROVAL_STATUSES.APPROVED,
      comment: 'อนุมัติปิดงานเรียบร้อยตามมาตรฐาน ITGC-01',
    };
  }

  if (spec.status === REQUEST_STATUSES.REJECTED) {
    wfMap[WORKFLOW_STEPS.DEPT_HEAD] = {
      approverRole: ROLE_CODES.DEPT_HEAD,
      emp: deptHeadEmp,
      status: APPROVAL_STATUSES.APPROVED,
      comment: 'หัวหน้าแผนกส่งต่อฝ่าย IT ตรวจสอบ PDPA',
    };
    wfMap[WORKFLOW_STEPS.IT_ACTION] = {
      approverRole: ROLE_CODES.IT_OFFICER,
      emp: itOfficerEmp,
      status: APPROVAL_STATUSES.REJECTED,
      comment: spec.rejectComment || 'ไม่อนุมัติเนื่องจากข้อมูลไม่ผ่านเกณฑ์ PDPA / ITGC',
    };
  }

  const formattedApprovals = [];
  for (const stepName of stageOrder) {
    const info = wfMap[stepName];
    const isDecided = info.status !== APPROVAL_STATUSES.PENDING && info.emp;
    const sigHash = isDecided
      ? createDigitalSignatureHash({
          requestId: spec.id,
          stepName,
          approverRole: info.emp.role_code || info.approverRole,
          empCode: info.emp.emp_code,
          timestamp: now.toISOString(),
        })
      : null;

    await workflowAuditRepo.insertWorkflowStep(
      {
        request_id: spec.id,
        step_name: stepName,
        approver_role: info.approverRole,
        approver_emp_id: isDecided ? info.emp.id : null,
        status: info.status,
        decision_timestamp: isDecided ? now : null,
        digital_signature_hash: sigHash,
        comments: info.comment,
      },
      conn
    );

    if (stepName !== WORKFLOW_STEPS.REQUESTER && isDecided) {
      await workflowAuditRepo.insertAuditTrail(
        {
          request_id: spec.id,
          action_type:
            info.status === APPROVAL_STATUSES.REJECTED
              ? AUDIT_ACTIONS.REJECT
              : AUDIT_ACTIONS.APPROVE,
          actor_emp_id: info.emp.id,
          ip_address: meta.ipAddress,
          user_agent: meta.userAgent,
          details_json: {
            stepName,
            actingRole: info.emp.role_code || info.approverRole,
            digitalSignatureHash: sigHash,
            comment: info.comment,
            demoShowcase: true,
          },
        },
        conn
      );
    }

    formattedApprovals.push({
      stepName,
      status: info.status,
      approverName: isDecided
        ? [info.emp.title, info.emp.first_name_th, info.emp.last_name_th].filter(Boolean).join(' ')
        : null,
      comments: info.comment,
    });
  }

  const requesterName = [
    requesterEmp.title,
    requesterEmp.first_name_th,
    requesterEmp.last_name_th,
  ]
    .filter(Boolean)
    .join(' ')
    .trim();

  const supportPayload = routineService.buildSupportLogPayload(
    {
      id: spec.id,
      formCode: spec.formCode,
      title: spec.title,
      status: spec.status,
      requesterName,
      department: dept.name_th,
      createdAt: now,
      updatedAt: now,
      formData: spec.formData,
      approvals: formattedApprovals,
    },
    { actorEmp: itOfficerEmp }
  );
  supportPayload.remark = `${supportPayload.remark} [DEMO-SHOWCASE]`;
  await insertRoutineLogDirect(conn, supportPayload);

  return { routineSynced: true };
}

function getScenarioPlan(scenario, today) {
  if (scenario === 'APPROVAL_BACKLOG') {
    return {
      assets: [
        {
          assetCode: 'AST-DEMO-01',
          serialNumber: 'SN-DEMO-01',
          deviceType: 'PC',
          brand: 'Dell',
          model: 'OptiPlex 7010',
          deptCode: 'FIN',
          holderEmpCode: 'IMH-5012',
          status: 'ACTIVE',
        },
        {
          assetCode: 'AST-DEMO-02',
          serialNumber: 'SN-DEMO-02',
          deviceType: 'Printer',
          brand: 'HP',
          model: 'LaserJet Pro M404dn',
          deptCode: 'LAB',
          holderEmpCode: 'IMH-4022',
          status: 'REPAIRING',
        },
      ],
      messages: [
        {
          id: 'MSG-9999-01',
          category: 'แจ้งปัญหาอุปกรณ์ / เครือข่าย (Hardware & Network)',
          senderName: 'น.ส. ศิริพร บุญมี',
          empCode: 'IMH-5012',
          department: 'แผนกฝ่ายการเงิน',
          phone: '081-456-7890',
          email: 'siriporn.b@intermed.co.th',
          message: '[DEMO] สอบถามสถานะการเปิดสิทธิ์ VPN สำหรับงานปิดงบสิ้นเดือน',
          status: 'NEW',
        },
        {
          id: 'MSG-9999-02',
          category: 'แจ้งซ่อมเครื่องพิมพ์และอุปกรณ์ต่อพ่วง',
          senderName: 'นาย สมชาย วัฒนกุล',
          empCode: 'IMH-4022',
          department: 'แผนกห้องปฏิบัติการแลบ',
          phone: '089-112-3344',
          email: 'somchai.w@intermed.co.th',
          message: '[DEMO] เครื่องพิมพ์แลบดึงกระดาษซ้อน ขอให้ฝ่าย IT เข้าตรวจเช็ก',
          status: 'IN_PROGRESS',
          itNote: JSON.stringify([
            {
              id: 'demo-reply-1',
              text: 'รับเรื่องแล้ว กำลังนำชุดลูกยางสำรองเข้าตรวจสอบครับ',
              sender: 'นาย ธนกฤต สุวรรณดี',
              senderRole: 'IT',
              createdAt: new Date().toISOString(),
            },
          ]),
          resolvedBy: 'นาย ธนกฤต สุวรรณดี',
        },
      ],
      routineLogs: [],
      requests: [
        {
          id: 'REQ-9999-001',
          formCode: 'IMH-IT-003',
          title: '[DEMO] ขออนุมัติเปิดสิทธิ์โมดูลการเงินและ VPN ชั่วคราว',
          deptCode: 'FIN',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.PENDING_HEAD,
          formData: {
            requestDate: today,
            purposes: { requestAccess: true, requestInternet: true },
            purposeDetails: 'ขอสิทธิ์เข้าใช้งานระบบ ERP การเงินและ VPN ระหว่างปิดงบรายไตรมาส',
            reasons: 'ต้องตรวจสอบรายงานทางบัญชีนอกเวลาทำการ',
          },
        },
        {
          id: 'REQ-9999-002',
          formCode: 'IMH-IT-001',
          title: '[DEMO] ขอใช้งาน Computer และ User AD สำหรับเจ้าหน้าที่แลบใหม่',
          deptCode: 'LAB',
          requesterEmpCode: 'IMH-4022',
          status: REQUEST_STATUSES.PENDING_HEAD,
          formData: {
            requestDate: today,
            startDate: today,
            usage: { pc: true, email: true, internet: true, domainUser: true, program: true, portal: true },
            itSetup: { otherNotes: 'เตรียมสิทธิ์ HIS SmartHealth Lab' },
          },
        },
        {
          id: 'REQ-9999-003',
          formCode: 'IMH-IT-005',
          title: '[DEMO] ขอ Reset Password ระบบ HIS SmartHealth แผนกบัญชี',
          deptCode: 'ACC',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.PENDING_IT,
          formData: {
            requestDate: today,
            username: 'acc.officer01',
            targetSystems: { ad: true, smartHealth: true },
            reason: 'รหัสผ่านหมดอายุและบัญชีถูกล็อกหลังวันหยุดยาว',
          },
        },
        {
          id: 'REQ-9999-004',
          formCode: 'IMH-IT-004',
          title: '[DEMO] ขอเบิกรับมอบอุปกรณ์ Notebook สำหรับทีมการตลาดภาคสนาม',
          deptCode: 'MKT',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.PENDING_IT,
          formData: {
            requestDate: today,
            transferType: 'receive',
            items: [
              {
                no: 1,
                itemName: 'PC Desktop Dell OptiPlex',
                brandModel: 'Dell OptiPlex 7010',
                serialNo: 'SN-DEMO-01',
                peripherals: 'Keyboard, Mouse, สายไฟ AC',
                condition: 'ปกติ สมบูรณ์',
              },
            ],
          },
        },
        {
          id: 'REQ-9999-005',
          formCode: 'IMH-IT-002',
          title: '[DEMO] แจ้งซ่อมเครื่องพิมพ์ใบสั่งซื้อแผนกจัดซื้อ',
          deptCode: 'PUR',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.IN_PROGRESS,
          formData: {
            requestDate: today,
            issueTypes: { computer: true, other: false },
            problemDescription: 'เครื่องพิมพ์ LaserJet พิมพ์เป็นเส้นดำและฟีดกระดาษติด',
            itAction: {
              receivedDate: today,
              deviceType: 'Printer',
              deviceCode: 'AST-DEMO-02',
              brand: 'HP',
              model: 'LaserJet Pro M404dn',
              serialNo: 'SN-DEMO-02',
              repairStatus: 'pending',
              cost: '850',
              actualDays: '2',
              itStaffName: 'นาย ธนกฤต สุวรรณดี',
            },
          },
        },
        {
          id: 'REQ-9999-006',
          formCode: 'IMH-IT-008',
          title: '[DEMO] ตรวจเช็กบำรุงรักษาเชิงป้องกัน (PM) เครื่องแม่ข่ายการเงิน',
          deptCode: 'FIN',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.IN_PROGRESS,
          formData: {
            deviceType: 'AST-DEMO-01',
            checkDate: today,
            overallResult: 'NORMAL',
            notes: 'ตรวจเช็ก Patch Windows และ Antivirus ประจำรอบ',
            checklist: [
              { id: 1, title: 'สภาพตัวเครื่องและสายสัญญาณ', desc: 'ตรวจความเรียบร้อยภายนอก', isNormal: true, detail: 'ปกติ' },
              { id: 2, title: 'อัปเดตแพตช์ความปลอดภัย OS', desc: 'Windows Security Update', isNormal: true, detail: 'อัปเดตล่าสุดแล้ว' },
            ],
          },
        },
      ],
    };
  }

  if (scenario === 'SECURITY_INCIDENT_AUDIT') {
    return {
      assets: [
        {
          assetCode: 'AST-DEMO-01',
          serialNumber: 'SN-DEMO-01',
          deviceType: 'Notebook',
          brand: 'Lenovo',
          model: 'ThinkPad L14 Gen 4',
          deptCode: 'ACC',
          holderEmpCode: 'IMH-5012',
          status: 'ACTIVE',
        },
        {
          assetCode: 'AST-DEMO-02',
          serialNumber: 'SN-DEMO-02',
          deviceType: 'PC',
          brand: 'HP',
          model: 'ProDesk 400 G7',
          deptCode: 'IT',
          holderEmpCode: null,
          status: 'DISPOSED',
        },
      ],
      messages: [
        {
          id: 'MSG-9999-01',
          category: 'แจ้งเหตุผิดปกติทางความปลอดภัยไซเบอร์ / PDPA',
          senderName: 'น.ส. ศิริพร บุญมี',
          empCode: 'IMH-5012',
          department: 'แผนกฝ่ายการเงิน',
          phone: '081-456-7890',
          email: 'siriporn.b@intermed.co.th',
          message: '[DEMO] พบการแจ้งเตือนพยายามเข้าสู่ระบบ AD ผิดพลาดเกินกำหนด',
          status: 'NEW',
        },
      ],
      routineLogs: [
        {
          form_code: 'F-COM-005',
          log_date: today,
          log_time: '09:00',
          item_name: 'Endpoint Protection Policy Audit',
          department: 'ฝ่ายสารสนเทศ (IT)',
          status: 'NORMAL',
          operator_name: 'นาย ธนกฤต สุวรรณดี',
          details_json: { endpoint_coverage: '100%', definition_status: 'Up to date' },
          remark: '[DEMO-SHOWCASE] ตรวจสอบการอัปเดต Antivirus ครบทุกเครื่องในโรงพยาบาล',
        },
        {
          form_code: 'F-COM-006',
          log_date: today,
          log_time: '10:15',
          item_name: 'FortiGate Perimeter Firewall',
          department: 'ฝ่ายสารสนเทศ (IT)',
          status: 'ABNORMAL',
          operator_name: 'นาย ธนกฤต สุวรรณดี',
          details_json: { cpu_pct: '72', blocked_ips: 14, alert: 'Brute-force VPN blocked' },
          remark: '[DEMO-SHOWCASE] ตรวจพบความพยายามสแกนพอร์ต VPN และบล็อก IP ต้นทางแล้ว',
        },
        {
          form_code: 'F-COM-007',
          log_date: today,
          log_time: '17:30',
          item_name: 'Syslog & Firewall Traffic Export (90 Days)',
          department: 'ฝ่ายสารสนเทศ (IT)',
          status: 'NORMAL',
          operator_name: 'นาย ธนกฤต สุวรรณดี',
          details_json: { retention_days: 90, archive_checksum: 'SHA256-VERIFIED' },
          remark: '[DEMO-SHOWCASE] ส่งออก Traffic Log ตาม พ.ร.บ.คอมพิวเตอร์ เรียบร้อย',
        },
      ],
      requests: [
        {
          id: 'REQ-9999-001',
          formCode: 'IMH-IT-005',
          title: '[DEMO] ขอปลดล็อกและ Reset Password บัญชี AD หลังตรวจพบ Brute-force',
          deptCode: 'FIN',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.PENDING_IT,
          formData: {
            requestDate: today,
            username: 'siriporn.b',
            targetSystems: { ad: true, email: true, vpn: true },
            reason: 'ปลดล็อกบัญชีและบังคับตั้งรหัสผ่านใหม่ตามนโยบายความปลอดภัย',
          },
        },
        {
          id: 'REQ-9999-002',
          formCode: 'IMH-IT-006',
          title: '[DEMO] ขอทำลายสื่อบันทึกข้อมูล Hard Disk เครื่องเก่าตามมาตรฐาน PDPA',
          deptCode: 'IT',
          requesterEmpCode: 'IMH-IT-03',
          status: REQUEST_STATUSES.COMPLETED,
          formData: {
            docNo: 'MD-9999-001',
            requestDate: today,
            mediaTypes: { hdd: true },
            modelName: 'Seagate Enterprise 2TB',
            serialNo: 'SN-DEMO-02',
            capacity: '2 TB',
            originalOwner: 'แผนกเวชระเบียน',
            reason: 'เสื่อมสภาพและมีข้อมูลผู้ป่วยต้องทำลายทางกายภาพตาม ITGC-01',
            destructionMethod: 'physical',
          },
        },
        {
          id: 'REQ-9999-003',
          formCode: 'IMH-IT-007',
          title: '[DEMO] ขอโอนย้ายข้อมูลผลตรวจสุขภาพออกสื่อภายนอก (ระงับเพื่อรอ DPO)',
          deptCode: 'PRC',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.REJECTED,
          rejectComment: 'ไม่อนุมัติ: ไม่พบเอกสารยินยอมการส่งออกข้อมูลส่วนบุคคลจาก DPO',
          formData: {
            docNo: 'DT-9999-001',
            requestDate: today,
            storageTypes: { flashDrive: true },
            purpose: 'ส่งออกข้อมูลวิเคราะห์สถิติภายนอก',
            transferItems: [
              {
                no: 1,
                modelName: 'SanDisk Ultra 64GB',
                serialNo: 'SN-USB-DEMO-07',
                dataDetails: 'ข้อมูลประวัติการตรวจสุขภาพประจำปี (ยังไม่ได้เข้ารหัส)',
              },
            ],
          },
        },
        {
          id: 'REQ-9999-004',
          formCode: 'IMH-IT-001',
          title: '[DEMO] ขอเปิดสิทธิ์ VPN แบบ 2FA สำหรับผู้ตรวจสอบบัญชี',
          deptCode: 'ACC',
          requesterEmpCode: 'IMH-5012',
          status: REQUEST_STATUSES.PENDING_IT,
          formData: {
            requestDate: today,
            startDate: today,
            usage: { notebook: true, domainUser: true, portal: true },
            itSetup: {
              username: 'audit.vpn01',
              pcAssetNo: 'AST-DEMO-01',
              vpnRequired: true,
              otherNotes: 'จำกัดสิทธิ์เฉพาะ VLAN Audit',
            },
          },
        },
        {
          id: 'REQ-9999-005',
          formCode: 'IMH-IT-008',
          title: '[DEMO] ตรวจประเมินความปลอดภัย Endpoint และ Hardening ประจำเดือน',
          deptCode: 'IT',
          requesterEmpCode: 'IMH-IT-03',
          status: REQUEST_STATUSES.COMPLETED,
          formData: {
            deviceType: 'AST-DEMO-01',
            checkDate: today,
            overallResult: 'ABNORMAL',
            notes: 'พบการตั้งค่า USB Storage ยังไม่ปิดในกลุ่มเครื่องทดสอบ ดำเนินการแก้ไขแล้ว',
            checklist: [
              { id: 1, title: 'ปิดพอร์ต USB Storage Policy', desc: 'GPO USB Block', isNormal: false, detail: 'พบ 1 เครื่องยังเปิดใช้งาน -> ปิดแล้ว' },
              { id: 2, title: 'การเข้ารหัส BitLocker Drive', desc: 'Disk Encryption', isNormal: true, detail: 'เปิดใช้งานปกติ' },
            ],
          },
        },
      ],
    };
  }

  // Default: FULL_ITGC_SUITE
  return {
    assets: [
      {
        assetCode: 'AST-DEMO-01',
        serialNumber: 'SN-DEMO-01',
        deviceType: 'PC',
        brand: 'Dell',
        model: 'OptiPlex 7010',
        deptCode: 'FIN',
        holderEmpCode: 'IMH-5012',
        status: 'ACTIVE',
      },
      {
        assetCode: 'AST-DEMO-02',
        serialNumber: 'SN-DEMO-02',
        deviceType: 'Printer',
        brand: 'HP',
        model: 'LaserJet Pro M404dn',
        deptCode: 'LAB',
        holderEmpCode: 'IMH-4022',
        status: 'REPAIRING',
      },
      {
        assetCode: 'AST-DEMO-03',
        serialNumber: 'SN-DEMO-03',
        deviceType: 'Notebook',
        brand: 'Lenovo',
        model: 'ThinkPad L14 Gen 4',
        deptCode: 'IT',
        holderEmpCode: 'IMH-IT-03',
        status: 'ACTIVE',
      },
      {
        assetCode: 'AST-DEMO-04',
        serialNumber: 'SN-DEMO-04',
        deviceType: 'PC',
        brand: 'Acer',
        model: 'Veriton M2640',
        deptCode: 'IT',
        holderEmpCode: null,
        status: 'DISPOSED',
      },
    ],
    messages: [
      {
        id: 'MSG-9999-01',
        category: 'สอบถามข้อมูลทั่วไปด้านไอที (General IT Inquiry)',
        senderName: 'น.ส. ศิริพร บุญมี',
        empCode: 'IMH-5012',
        department: 'แผนกฝ่ายการเงิน',
        phone: '081-456-7890',
        email: 'siriporn.b@intermed.co.th',
        message: '[DEMO] ต้องการสอบถามขั้นตอนการเปิดสิทธิ์ HIS SmartHealth เพิ่มเติม',
        status: 'NEW',
      },
      {
        id: 'MSG-9999-02',
        category: 'แจ้งซ่อมเครื่องพิมพ์และอุปกรณ์ต่อพ่วง',
        senderName: 'นาย สมชาย วัฒนกุล',
        empCode: 'IMH-4022',
        department: 'แผนกห้องปฏิบัติการแลบ',
        phone: '089-112-3344',
        email: 'somchai.w@intermed.co.th',
        message: '[DEMO] เครื่องพิมพ์ HP LaserJet ขึ้นไฟเตือน Paper Jam',
        status: 'IN_PROGRESS',
        itNote: JSON.stringify([
          {
            id: 'demo-msg-2',
            text: 'เจ้าหน้าที่ IT รับเรื่องและกำลังเข้าตรวจสอบหน้างานครับ',
            sender: 'นาย ธนกฤต สุวรรณดี',
            senderRole: 'IT',
            createdAt: new Date().toISOString(),
          },
        ]),
        resolvedBy: 'นาย ธนกฤต สุวรรณดี',
      },
      {
        id: 'MSG-9999-03',
        category: 'ขอคำแนะนำการใช้งานระบบเครือข่าย / VPN',
        senderName: 'น.ส. ปรมาภรณ์ ปวโรจน์กิจ',
        empCode: 'IMH-EXEC-02',
        department: 'ฝ่ายบริหาร / คณะกรรมการบริหาร',
        phone: '02-123-4568',
        email: 'paramaporn.p@intermed.co.th',
        message: '[DEMO] ทดสอบการเชื่อมต่อ FortiClient VPN เรียบร้อยแล้ว',
        status: 'RESOLVED',
        itNote: JSON.stringify([
          {
            id: 'demo-msg-3',
            text: 'ตั้งค่า Profile VPN และยืนยันการเชื่อมต่อเรียบร้อยครับ',
            sender: 'นาย ธนกฤต สุวรรณดี',
            senderRole: 'IT',
            createdAt: new Date().toISOString(),
          },
        ]),
        resolvedBy: 'นาย ธนกฤต สุวรรณดี',
      },
    ],
    routineLogs: [
      {
        form_code: 'F-COM-001',
        log_date: today,
        log_time: '08:30',
        item_name: 'ห้องเซิร์ฟเวอร์หลัก ชั้น 3 (Demo)',
        department: 'ฝ่ายสารสนเทศ (IT)',
        status: 'NORMAL',
        operator_name: 'นาย ธนกฤต สุวรรณดี',
        details_json: { server_status: 'ปกติ', ups_status: 'ปกติ', rack_lock: 'ล็อกเรียบร้อย' },
        remark: '[DEMO-SHOWCASE] ตรวจเช็กความเรียบร้อยห้องเซิร์ฟเวอร์ประจำวัน',
      },
      {
        form_code: 'F-COM-002',
        log_date: today,
        log_time: '09:15',
        item_name: 'เซนเซอร์อุณหภูมิห้องเซิร์ฟเวอร์ (Demo)',
        department: 'ฝ่ายสารสนเทศ (IT)',
        status: 'ABNORMAL',
        operator_name: 'นาย ธนกฤต สุวรรณดี',
        details_json: { temperature_c: '24.5', humidity_pct: '55', aircon_status: 'แจ้งเตือนอุณหภูมิสูง' },
        remark: '[DEMO-SHOWCASE] อุณหภูมิสูงกว่าเกณฑ์ 22°C เปิดแอร์สำรองเรียบร้อย',
      },
      {
        form_code: 'F-COM-003',
        log_date: today,
        log_time: '23:00',
        item_name: 'HIS SmartHealth Full Backup (Demo)',
        department: 'ฝ่ายสารสนเทศ (IT)',
        status: 'NORMAL',
        operator_name: 'นาย ธนกฤต สุวรรณดี',
        details_json: { backup_type: 'Full Backup', verify_restore: 'ผ่านเกณฑ์' },
        remark: '[DEMO-SHOWCASE] สำรองฐานข้อมูล HIS และทดสอบ Restore สำเร็จ',
      },
      {
        form_code: 'F-COM-006',
        log_date: today,
        log_time: '10:00',
        item_name: 'FortiGate Firewall Cluster (Demo)',
        department: 'ฝ่ายสารสนเทศ (IT)',
        status: 'NORMAL',
        operator_name: 'นาย ธนกฤต สุวรรณดี',
        details_json: { cpu_pct: '28', memory_pct: '41', vpn_status: 'Connected' },
        remark: '[DEMO-SHOWCASE] ตรวจสอบประสิทธิภาพ Firewall และวงจร Leased Line ปกติ',
      },
    ],
    requests: [
      {
        id: 'REQ-9999-001',
        formCode: 'IMH-IT-001',
        title: '[DEMO] ขอใช้งาน Computer และ User AD แผนกการเงิน',
        deptCode: 'FIN',
        requesterEmpCode: 'IMH-5012',
        status: REQUEST_STATUSES.COMPLETED,
        formData: {
          requestDate: today,
          startDate: today,
          usage: { pc: true, email: true, internet: true, domainUser: true, program: true, portal: true },
          itSetup: {
            username: 'siriporn.b',
            pcAssetNo: 'AST-DEMO-01',
            vpnRequired: false,
            smartHealthUser: 'FIN_SIRIPORN',
            otherNotes: 'ตั้งค่าสิทธิ์การเงินครบถ้วน',
          },
        },
      },
      {
        id: 'REQ-9999-002',
        formCode: 'IMH-IT-002',
        title: '[DEMO] แจ้งซ่อมเครื่องพิมพ์ HP LaserJet ห้องปฏิบัติการแลบ',
        deptCode: 'LAB',
        requesterEmpCode: 'IMH-4022',
        status: REQUEST_STATUSES.IN_PROGRESS,
        formData: {
          requestDate: today,
          issueTypes: { computer: true },
          problemDescription: 'เครื่องพิมพ์ดึงกระดาษติดและขึ้น Error Fuser',
          itAction: {
            receivedDate: today,
            deviceType: 'Printer',
            deviceCode: 'AST-DEMO-02',
            brand: 'HP',
            model: 'LaserJet Pro M404dn',
            serialNo: 'SN-DEMO-02',
            repairStatus: 'pending',
            actualDays: '2',
            cost: '1200',
            itStaffName: 'นาย ธนกฤต สุวรรณดี',
          },
        },
      },
      {
        id: 'REQ-9999-003',
        formCode: 'IMH-IT-003',
        title: '[DEMO] ร้องขอดำเนินการด้าน IT เปิดสิทธิ์รายงานบัญชีและ VPN',
        deptCode: 'ACC',
        requesterEmpCode: 'IMH-5012',
        status: REQUEST_STATUSES.PENDING_HEAD,
        formData: {
          requestDate: today,
          purposes: { requestAccess: true, requestInternet: true },
          purposeDetails: 'ขอเปิดสิทธิ์เข้าถึงระบบบัญชีและรายงานปิดงบรายเดือนผ่าน VPN',
          reasons: 'ใช้ตรวจสอบยอดปิดงบประจำเดือนร่วมกับผู้สอบบัญชี',
        },
      },
      {
        id: 'REQ-9999-004',
        formCode: 'IMH-IT-004',
        title: '[DEMO] แบบฟอร์มรับมอบ Notebook สำหรับงานการตลาด',
        deptCode: 'MKT',
        requesterEmpCode: 'IMH-5012',
        status: REQUEST_STATUSES.PENDING_IT,
        formData: {
          requestDate: today,
          transferType: 'receive',
          items: [
            {
              no: 1,
              itemName: 'Notebook Lenovo ThinkPad L14',
              brandModel: 'Lenovo ThinkPad L14 Gen 4',
              serialNo: 'SN-DEMO-03',
              peripherals: 'Adapter, กระเป๋า, Mouse ไร้สาย',
              condition: 'ปกติ สมบูรณ์',
            },
          ],
        },
      },
      {
        id: 'REQ-9999-005',
        formCode: 'IMH-IT-005',
        title: '[DEMO] ขอ Reset Password ระบบ SmartHealth แผนกการเงิน',
        deptCode: 'FIN',
        requesterEmpCode: 'IMH-5012',
        status: REQUEST_STATUSES.PENDING_IT,
        formData: {
          requestDate: today,
          username: 'siriporn.b',
          targetSystems: { ad: true, smartHealth: true },
          reason: 'รหัสผ่านหมดอายุตามรอบ 90 วัน ต้องการตั้งรหัสผ่านชั่วคราว',
        },
      },
      {
        id: 'REQ-9999-006',
        formCode: 'IMH-IT-006',
        title: '[DEMO] ขอทำลายสื่อบันทึกข้อมูล Hard Disk เสื่อมสภาพ',
        deptCode: 'IT',
        requesterEmpCode: 'IMH-IT-03',
        status: REQUEST_STATUSES.COMPLETED,
        formData: {
          docNo: 'MD-9999-001',
          requestDate: today,
          mediaTypes: { hdd: true },
          modelName: 'WD Blue 1TB HDD',
          serialNo: 'SN-DEMO-04',
          capacity: '1 TB',
          originalOwner: 'ฝ่ายสารสนเทศ (IT)',
          reason: 'Bad sector ไม่สามารถกู้คืนได้ ทำลายทางกายภาพตาม ITGC-01',
          destructionMethod: 'physical',
        },
      },
      {
        id: 'REQ-9999-007',
        formCode: 'IMH-IT-007',
        title: '[DEMO] ขอโอนย้ายข้อมูลสถิติ (ไม่ผ่านการตรวจสอบ PDPA)',
        deptCode: 'PRC',
        requesterEmpCode: 'IMH-5012',
        status: REQUEST_STATUSES.REJECTED,
        rejectComment: 'ไม่อนุมัติ: ข้อมูลมีรายละเอียดส่วนบุคคล กรุณาดำเนินการ Masking ก่อนโอนย้าย',
        formData: {
          docNo: 'DT-9999-001',
          requestDate: today,
          storageTypes: { ssd: true },
          purpose: 'สำรองข้อมูลรายงานสถิติประจำปี',
          transferItems: [
            {
              no: 1,
              modelName: 'Samsung T7 Portable SSD',
              serialNo: 'SN-SSD-DEMO-07',
              dataDetails: 'ชุดข้อมูลรายงานสถิติผู้รับบริการประจำปี',
            },
          ],
        },
      },
      {
        id: 'REQ-9999-008',
        formCode: 'IMH-IT-008',
        title: '[DEMO] แบบฟอร์มตรวจเช็กและบำรุงรักษาคอมพิวเตอร์ (PM Draft)',
        deptCode: 'OUT',
        requesterEmpCode: 'IMH-5012',
        status: REQUEST_STATUSES.DRAFT,
        formData: {
          deviceType: 'AST-DEMO-01',
          checkDate: today,
          overallResult: 'NORMAL',
          notes: 'บันทึกร่างเตรียมตรวจเช็กเครื่องหน่วยตรวจเคลื่อนที่',
          checklist: [
            { id: 1, title: 'สภาพตัวเครื่องภายนอก', desc: 'ทำความสะอาดและตรวจเช็กพัดลม', isNormal: true, detail: 'ปกติ' },
            { id: 2, title: 'ระบบปฏิบัติการและ Antivirus', desc: 'ตรวจอัปเดตแพตช์ล่าสุด', isNormal: true, detail: 'ปกติ' },
          ],
        },
      },
    ],
  };
}

async function seedDemoScenario(scenarioRaw = 'FULL_ITGC_SUITE', actorContext = {}, meta = {}) {
  await ensureAuthBootstrap();

  const scenario = String(scenarioRaw || 'FULL_ITGC_SUITE').trim().toUpperCase();
  if (!VALID_DEMO_SCENARIOS.includes(scenario)) {
    throw ApiError.badRequest(
      `รูปแบบ Scenario ไม่ถูกต้อง: ${scenarioRaw} (รองรับ ${VALID_DEMO_SCENARIOS.join(', ')})`
    );
  }

  const today = todayDateString();
  const plan = getScenarioPlan(scenario, today);

  const seedSummary = await withTransaction(async (conn) => {
    await purgeDemoRecords(conn);

    const lookup = await loadMasterLookup(conn);
    const actorEmp = await masterService.resolveActorEmployee(conn, actorContext);

    for (const asset of plan.assets) {
      const dept = lookup.pickDept(asset.deptCode);
      const holder = asset.holderEmpCode ? lookup.pickEmp(asset.holderEmpCode) : null;
      await query(
        `INSERT INTO assets (
           asset_code, serial_number, device_type, brand, model,
           department_id, current_holder_emp_id, status
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          asset.assetCode,
          asset.serialNumber,
          asset.deviceType,
          asset.brand,
          asset.model,
          dept.id,
          holder ? holder.id : null,
          asset.status,
        ],
        conn
      );
    }

    let routineCount = 0;
    const requestIds = [];
    for (const reqSpec of plan.requests) {
      const res = await seedOneDemoRequest(conn, reqSpec, lookup, meta);
      requestIds.push(reqSpec.id);
      if (res.routineSynced) routineCount += 1;
    }

    for (const msg of plan.messages) {
      await query(
        `INSERT INTO it_helpdesk_messages (
           id, category, sender_name, emp_code, department, phone, email,
           message, status, it_note, resolved_by
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          msg.id,
          msg.category,
          msg.senderName,
          msg.empCode || null,
          msg.department || null,
          msg.phone || null,
          msg.email || null,
          msg.message,
          msg.status || 'NEW',
          msg.itNote || null,
          msg.resolvedBy || null,
        ],
        conn
      );
    }

    for (const log of plan.routineLogs) {
      await insertRoutineLogDirect(conn, log);
      routineCount += 1;
    }

    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.DEMO_SEED,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          scenario,
          seeded: {
            requests: plan.requests.length,
            assets: plan.assets.length,
            messages: plan.messages.length,
            routineLogs: routineCount,
          },
          requestIds,
        },
      },
      conn
    );

    return {
      scenario,
      seeded: {
        requests: plan.requests.length,
        assets: plan.assets.length,
        messages: plan.messages.length,
        routineLogs: routineCount,
      },
      requestIds,
    };
  });

  const overview = await getOverview();
  return {
    ...seedSummary,
    overview,
  };
}

async function resetDemoData(actorContext = {}, meta = {}) {
  await ensureAuthBootstrap();

  const removed = await withTransaction(async (conn) => {
    const counts = await purgeDemoRecords(conn);
    const actorEmp = await masterService.resolveActorEmployee(conn, actorContext);

    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.DEMO_RESET,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: { removed: counts },
      },
      conn
    );

    return counts;
  });

  const overview = await getOverview();
  return {
    removed,
    overview,
  };
}

function resolveAdminStepAdvance(actingRole, currentStatus, completeImmediately = false) {
  if (
    [REQUEST_STATUSES.DRAFT, REQUEST_STATUSES.COMPLETED, REQUEST_STATUSES.REJECTED].includes(
      currentStatus
    )
  ) {
    throw ApiError.badRequest(`ไม่สามารถเลื่อนขั้นตอนคำขอในสถานะ ${currentStatus} ได้`);
  }

  if (currentStatus === REQUEST_STATUSES.PENDING_HEAD) {
    if (actingRole === ROLE_CODES.IT_OFFICER) {
      throw ApiError.forbidden(
        'เจ้าหน้าที่ IT สามารถดำเนินการได้เฉพาะคำขอในสถานะ PENDING_IT หรือ IN_PROGRESS'
      );
    }
    return {
      stepName: WORKFLOW_STEPS.DEPT_HEAD,
      nextStatus: completeImmediately ? REQUEST_STATUSES.COMPLETED : REQUEST_STATUSES.PENDING_IT,
    };
  }

  if (currentStatus === REQUEST_STATUSES.PENDING_IT) {
    return {
      stepName: WORKFLOW_STEPS.IT_ACTION,
      nextStatus: completeImmediately ? REQUEST_STATUSES.COMPLETED : REQUEST_STATUSES.IN_PROGRESS,
    };
  }

  if (currentStatus === REQUEST_STATUSES.IN_PROGRESS) {
    return {
      stepName:
        actingRole === ROLE_CODES.IT_OFFICER
          ? WORKFLOW_STEPS.IT_ACTION
          : WORKFLOW_STEPS.EXECUTIVE,
      nextStatus: REQUEST_STATUSES.COMPLETED,
    };
  }

  throw ApiError.badRequest(`สถานะคำขอไม่รองรับการเลื่อนขั้นตอน: ${currentStatus}`);
}

async function advanceRequestStep(id, payload = {}, actorContext = {}, meta = {}) {
  await ensureAuthBootstrap();

  const requestId = String(id || '').trim();
  const existing = await requestRepo.findRequestById(requestId);
  if (!existing) {
    throw ApiError.notFound(`ไม่พบคำขอรหัส: ${requestId}`);
  }

  const actingRole = String(actorContext?.roleCode || '').trim().toUpperCase();
  const completeImmediately = Boolean(payload?.completeImmediately);
  const transitionOverride = resolveAdminStepAdvance(
    actingRole,
    existing.current_status,
    completeImmediately
  );

  const resolvedComment =
    payload?.comment !== undefined && payload?.comment !== null
      ? payload.comment
      : payload?.comments;
  const approvePayload =
    resolvedComment !== undefined
      ? { ...payload, comment: resolvedComment }
      : payload;

  return requestService.approveRequest(requestId, approvePayload, actorContext, meta, {
    transitionOverride,
  });
}

async function bulkTriageRequests(payload = {}, actorContext = {}, meta = {}) {
  await ensureAuthBootstrap();

  const rawIds = payload?.requestIds;
  if (!Array.isArray(rawIds) || rawIds.length === 0 || rawIds.length > 50) {
    throw ApiError.badRequest('กรุณาระบุรายการ requestIds จำนวน 1 ถึง 50 รายการ');
  }

  const requestIds = rawIds.map((item) => String(item || '').trim());
  if (requestIds.some((id) => !id)) {
    throw ApiError.badRequest('พบรหัสคำขอที่เป็นค่าว่างใน requestIds');
  }

  const action = String(payload?.action || '').trim().toUpperCase();
  if (!['APPROVE', 'REJECT'].includes(action)) {
    throw ApiError.badRequest('action ต้องเป็น APPROVE หรือ REJECT เท่านั้น');
  }

  const comment =
    payload?.comment !== undefined && payload?.comment !== null
      ? String(payload.comment).trim()
      : '';
  if (action === 'REJECT' && !comment) {
    throw ApiError.badRequest('กรุณาระบุเหตุผลการไม่อนุมัติ (comment) สำหรับการปฏิเสธแบบกลุ่ม');
  }

  const completeImmediately = Boolean(payload?.completeImmediately);
  const results = [];
  let succeededCount = 0;
  let failedCount = 0;

  for (const requestId of requestIds) {
    const existing = await requestRepo.findRequestById(requestId);
    const previousStatus = existing ? existing.current_status : null;

    try {
      const updated =
        action === 'APPROVE'
          ? await advanceRequestStep(
              requestId,
              { comment: comment || undefined, completeImmediately },
              actorContext,
              meta
            )
          : await requestService.rejectRequest(requestId, { comment }, actorContext, meta);

      succeededCount += 1;
      results.push({
        id: requestId,
        ok: true,
        previousStatus,
        newStatus: updated.status,
      });
    } catch (err) {
      failedCount += 1;
      results.push({
        id: requestId,
        ok: false,
        error: err?.message || 'เกิดข้อผิดพลาดในการดำเนินการ',
      });
    }
  }

  await withTransaction(async (conn) => {
    const actorEmp = await masterService.resolveActorEmployee(conn, actorContext);
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.ADMIN_BULK_TRIAGE,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          action,
          totalRequested: requestIds.length,
          succeededCount,
          failedCount,
          requestIds,
          comment: comment || null,
          results,
        },
      },
      conn
    );
  });

  return {
    action,
    totalRequested: requestIds.length,
    succeededCount,
    failedCount,
    results,
  };
}

module.exports = {
  VALID_DEMO_SCENARIOS,
  ALL_SYSTEM_TABLES,
  getOverview,
  getRolesMatrix,
  seedDemoScenario,
  resetDemoData,
  advanceRequestStep,
  bulkTriageRequests,
};
