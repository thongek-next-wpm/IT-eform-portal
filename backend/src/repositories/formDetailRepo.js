const { query, getDialect } = require('../config/db');
const { hashSecretIfProvided } = require('../utils/crypto');
const { generateDocNo } = require('../utils/idGenerator');
const {
  todayDateString,
  toMysqlDate,
  toBool,
  toNullableBool,
  toIntOrNull,
  toDecimal,
} = require('../utils/date');

async function upsertRecord(conn, { table, pk = 'request_id', columns, values, preserveOnNull = [] }) {
  const placeholders = columns.map(() => '?').join(', ');
  const updateCols = columns.filter((c) => c !== pk);
  const dialect = getDialect();

  let upsertClause;
  if (dialect === 'sqlite') {
    const sets = updateCols.map((col) =>
      preserveOnNull.includes(col)
        ? `${col} = COALESCE(excluded.${col}, ${table}.${col})`
        : `${col} = excluded.${col}`
    );
    upsertClause = `ON CONFLICT(${pk}) DO UPDATE SET ${sets.join(', ')}`;
  } else {
    const sets = updateCols.map((col) =>
      preserveOnNull.includes(col)
        ? `${col} = COALESCE(VALUES(${col}), ${col})`
        : `${col} = VALUES(${col})`
    );
    upsertClause = `ON DUPLICATE KEY UPDATE ${sets.join(', ')}`;
  }

  const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders}) ${upsertClause}`;
  await query(sql, values, conn);
}

async function replaceChildRows(conn, table, requestId, columns, rows) {
  await query(`DELETE FROM ${table} WHERE request_id = ?`, [requestId], conn);
  if (!Array.isArray(rows) || rows.length === 0) return;

  const placeholders = `(${columns.map(() => '?').join(', ')})`;
  const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${rows.map(() => placeholders).join(', ')}`;
  const values = [];
  for (const row of rows) {
    values.push(...row);
  }
  await query(sql, values, conn);
}

function formatDateOnly(val) {
  return toMysqlDate(val, '');
}

function buildApprovalObject(workflows = [], uiApprovals = {}) {
  const byStep = {};
  for (const wf of workflows) {
    byStep[wf.step_name] = wf;
  }

  const reqStep = byStep.REQUESTER;
  const headStep = byStep.DEPT_HEAD;
  const itStep = byStep.IT_ACTION;
  const execStep = byStep.EXECUTIVE;

  const formatWfDate = (wf) => (wf && wf.decision_timestamp ? toMysqlDate(wf.decision_timestamp, '') : '');
  const wfBool = (wf) => {
    if (!wf) return null;
    if (wf.status === 'APPROVED') return true;
    if (wf.status === 'REJECTED') return false;
    return null;
  };

  return {
    ...uiApprovals,
    requesterSign: (reqStep && reqStep.approver_name_th) || uiApprovals.requesterSign || '',
    requesterDate: formatWfDate(reqStep) || uiApprovals.requesterDate || '',
    requesterHash: (reqStep && reqStep.digital_signature_hash) || undefined,
    deptHeadSign: (headStep && headStep.status !== 'PENDING' && headStep.approver_name_th) || uiApprovals.deptHeadSign || '',
    deptHeadDate: formatWfDate(headStep) || uiApprovals.deptHeadDate || '',
    deptHeadApproved: wfBool(headStep) ?? uiApprovals.deptHeadApproved ?? null,
    deptHeadHash: (headStep && headStep.digital_signature_hash) || undefined,
    itStaffSign: (itStep && itStep.status !== 'PENDING' && itStep.approver_name_th) || uiApprovals.itStaffSign || '',
    itStaffDate: formatWfDate(itStep) || uiApprovals.itStaffDate || '',
    itStaffHash: (itStep && itStep.digital_signature_hash) || undefined,
    executiveSign: (execStep && execStep.status !== 'PENDING' && execStep.approver_name_th) || uiApprovals.executiveSign || '',
    executivePosition: (execStep && execStep.approver_position) || uiApprovals.executivePosition || '',
    executiveDate: formatWfDate(execStep) || uiApprovals.executiveDate || '',
    executiveApproved: wfBool(execStep) ?? uiApprovals.executiveApproved ?? null,
    executiveHash: (execStep && execStep.digital_signature_hash) || undefined,
  };
}

function extractRequesterContext(context = {}) {
  const emp = context.requester || {};
  const dept = context.department || {};
  const uiMeta = context.uiMeta || {};
  const fullName =
    uiMeta.requesterName ||
    [emp.title, emp.first_name_th, emp.last_name_th].filter(Boolean).join(' ').trim();

  return {
    empId: emp.emp_code || uiMeta.empId || '',
    title: emp.title || uiMeta.title || 'นาย',
    firstNameTh: emp.first_name_th || uiMeta.firstNameTh || '',
    lastNameTh: emp.last_name_th || uiMeta.lastNameTh || '',
    nickname: emp.nickname || uiMeta.nickname || '',
    firstNameEn: emp.first_name_en || uiMeta.firstNameEn || '',
    lastNameEn: emp.last_name_en || uiMeta.lastNameEn || '',
    position: emp.position || uiMeta.position || '',
    department: dept.name_th || uiMeta.department || '',
    phone: emp.phone || uiMeta.phone || uiMeta.mobile || '',
    email: emp.email || uiMeta.email || '',
    fullName,
  };
}

// -----------------------------------------------------------------------------
// Uniform Form Handlers Registry (IMH-IT-001 .. IMH-IT-008)
// -----------------------------------------------------------------------------
const FORM_HANDLERS = {
  'IMH-IT-001': {
    table: 'form_001_accounts',
    validateForSubmit(formData = {}, context = {}) {
      const errors = [];
      const firstName = formData.firstNameTh || formData.first_name_th || context.requester?.first_name_th;
      const lastName = formData.lastNameTh || formData.last_name_th || context.requester?.last_name_th;
      if (!firstName || !lastName) {
        errors.push('กรุณาระบุชื่อและนามสกุลพนักงานผู้ขอใช้งาน');
      }
      return errors;
    },
    async upsert(conn, requestId, formData = {}) {
      const usage = formData.usage || {};
      const itSetup = formData.itSetup || {};
      const rawPassword = itSetup.password ?? formData.it_password ?? itSetup.passwordMasked;
      const passwordHash = await hashSecretIfProvided(rawPassword);

      await upsertRecord(conn, {
        table: 'form_001_accounts',
        columns: [
          'request_id', 'request_date', 'start_date',
          'req_pc', 'req_notebook', 'req_email', 'req_internet', 'req_domain_user',
          'req_program', 'req_portal',
          'it_username', 'it_password_hash', 'it_pc_asset_no', 'it_vpn_required',
          'it_smarthealth_user', 'it_notes',
        ],
        preserveOnNull: ['it_password_hash'],
        values: [
          requestId,
          toMysqlDate(formData.requestDate ?? formData.request_date, todayDateString()),
          toMysqlDate(formData.startDate ?? formData.start_date, null),
          toBool(usage.pc ?? formData.req_pc, false) ? 1 : 0,
          toBool(usage.notebook ?? formData.req_notebook, false) ? 1 : 0,
          toBool(usage.email ?? formData.req_email, true) ? 1 : 0,
          toBool(usage.internet ?? formData.req_internet, true) ? 1 : 0,
          toBool(usage.domainUser ?? formData.req_domain_user, true) ? 1 : 0,
          toBool(usage.program ?? formData.req_program, false) ? 1 : 0,
          toBool(usage.portal ?? formData.req_portal, true) ? 1 : 0,
          itSetup.username ?? formData.it_username ?? null,
          passwordHash,
          itSetup.pcAssetNo ?? formData.it_pc_asset_no ?? null,
          toBool(itSetup.vpnRequired ?? formData.it_vpn_required, false) ? 1 : 0,
          itSetup.smartHealthUser ?? formData.it_smarthealth_user ?? null,
          itSetup.otherNotes ?? formData.it_notes ?? null,
        ],
      });
    },
    async findByRequestId(conn, requestId) {
      const rows = await query('SELECT * FROM form_001_accounts WHERE request_id = ? LIMIT 1', [requestId], conn);
      return rows[0] || null;
    },
    toFrontendFormData(row, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      if (!row) return { ...reqCtx, approvals };
      return {
        requestDate: formatDateOnly(row.request_date),
        startDate: formatDateOnly(row.start_date),
        title: reqCtx.title,
        firstNameTh: reqCtx.firstNameTh,
        lastNameTh: reqCtx.lastNameTh,
        nickname: reqCtx.nickname,
        empId: reqCtx.empId,
        firstNameEn: reqCtx.firstNameEn,
        lastNameEn: reqCtx.lastNameEn,
        position: reqCtx.position,
        department: reqCtx.department,
        mobile: reqCtx.phone,
        usage: {
          pc: Boolean(row.req_pc),
          notebook: Boolean(row.req_notebook),
          email: Boolean(row.req_email),
          internet: Boolean(row.req_internet),
          domainUser: Boolean(row.req_domain_user),
          program: Boolean(row.req_program),
          portal: row.req_portal === undefined || row.req_portal === null ? true : Boolean(row.req_portal),
        },
        itSetup: {
          username: row.it_username || '',
          passwordMasked: row.it_password_hash ? '••••••••' : '',
          hasPassword: Boolean(row.it_password_hash),
          pcAssetNo: row.it_pc_asset_no || '',
          vpnRequired: Boolean(row.it_vpn_required),
          smartHealthUser: row.it_smarthealth_user || '',
          otherNotes: row.it_notes || '',
        },
        approvals,
      };
    },
  },

  'IMH-IT-002': {
    table: 'form_002_repairs',
    validateForSubmit(formData = {}) {
      const errors = [];
      const desc = formData.problemDescription ?? formData.problem_description ?? '';
      if (!String(desc).trim()) {
        errors.push('กรุณาระบุรายละเอียดปัญหาที่พบ (problemDescription)');
      }
      return errors;
    },
    async upsert(conn, requestId, formData = {}) {
      const issues = formData.issueTypes || {};
      const itAction = formData.itAction || {};

      await upsertRecord(conn, {
        table: 'form_002_repairs',
        columns: [
          'request_id', 'request_date',
          'issue_computer', 'issue_program', 'issue_internet', 'issue_phone', 'issue_other',
          'issue_other_desc', 'problem_description',
          'received_date', 'action_date', 'device_type', 'device_code',
          'brand', 'model', 'serial_no', 'repair_status',
          'claim_shop', 'repair_shop', 'actual_days',
          'spare_parts_needed', 'spare_parts_details', 'cost', 'it_staff_name',
        ],
        values: [
          requestId,
          toMysqlDate(formData.requestDate ?? formData.request_date, todayDateString()),
          toBool(issues.computer ?? formData.issue_computer, false) ? 1 : 0,
          toBool(issues.program ?? formData.issue_program, false) ? 1 : 0,
          toBool(issues.internet ?? formData.issue_internet, false) ? 1 : 0,
          toBool(issues.phone ?? formData.issue_phone, false) ? 1 : 0,
          toBool(issues.other ?? formData.issue_other, false) ? 1 : 0,
          formData.issueOtherDesc ?? formData.issue_other_desc ?? null,
          String(formData.problemDescription ?? formData.problem_description ?? ''),
          toMysqlDate(itAction.receivedDate ?? formData.received_date, null),
          toMysqlDate(itAction.actionDate ?? formData.action_date, null),
          itAction.deviceType ?? formData.device_type ?? null,
          itAction.deviceCode ?? formData.device_code ?? null,
          itAction.brand ?? formData.brand ?? null,
          itAction.model ?? formData.model ?? null,
          itAction.serialNo ?? formData.serial_no ?? null,
          itAction.repairStatus ?? formData.repair_status ?? 'COMPLETED',
          itAction.claimShop ?? formData.claim_shop ?? null,
          itAction.repairShop ?? formData.repair_shop ?? null,
          toIntOrNull(itAction.actualDays ?? formData.actual_days),
          toBool(itAction.sparePartsNeeded ?? formData.spare_parts_needed, false) ? 1 : 0,
          itAction.sparePartsDetails ?? formData.spare_parts_details ?? null,
          toDecimal(itAction.cost ?? formData.cost, 0),
          itAction.itStaffName ?? formData.it_staff_name ?? null,
        ],
      });
    },
    async findByRequestId(conn, requestId) {
      const rows = await query('SELECT * FROM form_002_repairs WHERE request_id = ? LIMIT 1', [requestId], conn);
      return rows[0] || null;
    },
    toFrontendFormData(row, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      if (!row) return { approvals };
      return {
        requestDate: formatDateOnly(row.request_date),
        name: reqCtx.fullName,
        position: reqCtx.position,
        department: reqCtx.department,
        phone: reqCtx.phone,
        issueTypes: {
          computer: Boolean(row.issue_computer),
          program: Boolean(row.issue_program),
          internet: Boolean(row.issue_internet),
          phone: Boolean(row.issue_phone),
          other: Boolean(row.issue_other),
        },
        issueOtherDesc: row.issue_other_desc || '',
        problemDescription: row.problem_description || '',
        itAction: {
          receivedDate: formatDateOnly(row.received_date),
          actionDate: formatDateOnly(row.action_date),
          deviceType: row.device_type || 'PC',
          deviceCode: row.device_code || '',
          brand: row.brand || '',
          model: row.model || '',
          serialNo: row.serial_no || '',
          repairStatus: row.repair_status ? String(row.repair_status).toLowerCase() : 'completed',
          claimShop: row.claim_shop || '',
          repairShop: row.repair_shop || '',
          actualDays: row.actual_days !== null && row.actual_days !== undefined ? String(row.actual_days) : '',
          sparePartsNeeded: Boolean(row.spare_parts_needed),
          sparePartsDetails: row.spare_parts_details || '',
          cost: row.cost !== null && row.cost !== undefined ? String(row.cost) : '0',
          itStaffName: row.it_staff_name || '',
        },
        approvals: {
          ...approvals,
          inspectorSign: approvals.executiveSign || context.uiMeta?.approvals?.inspectorSign || '',
          inspectorDate: approvals.executiveDate || context.uiMeta?.approvals?.inspectorDate || '',
        },
      };
    },
  },

  'IMH-IT-003': {
    table: 'form_003_requests',
    validateForSubmit(formData = {}) {
      const errors = [];
      if (!String(formData.purposeDetails ?? formData.purpose_details ?? '').trim()) {
        errors.push('กรุณาระบุรายละเอียดของสิ่งที่ร้องขอ (purposeDetails)');
      }
      if (!String(formData.reasons ?? '').trim()) {
        errors.push('กรุณาระบุเหตุผลความจำเป็นในการขอ (reasons)');
      }
      return errors;
    },
    async upsert(conn, requestId, formData = {}) {
      const purposes = formData.purposes || {};
      const approvals = formData.approvals || {};

      await upsertRecord(conn, {
        table: 'form_003_requests',
        columns: [
          'request_id', 'request_date',
          'purpose_buy_hw', 'purpose_install_sw', 'purpose_email',
          'purpose_internet', 'purpose_phone', 'purpose_access', 'purpose_other',
          'purpose_details', 'reasons',
          'dept_head_opinion', 'dept_head_approved',
          'it_opinion', 'it_feasible', 'executive_approved',
        ],
        values: [
          requestId,
          toMysqlDate(formData.requestDate ?? formData.request_date, todayDateString()),
          toBool(purposes.buyHardware ?? formData.purpose_buy_hw, false) ? 1 : 0,
          toBool(purposes.installSoftware ?? formData.purpose_install_sw, false) ? 1 : 0,
          toBool(purposes.requestEmail ?? formData.purpose_email, false) ? 1 : 0,
          toBool(purposes.requestInternet ?? formData.purpose_internet, false) ? 1 : 0,
          toBool(purposes.requestPhone ?? formData.purpose_phone, false) ? 1 : 0,
          toBool(purposes.requestAccess ?? formData.purpose_access, false) ? 1 : 0,
          toBool(purposes.other ?? formData.purpose_other, false) ? 1 : 0,
          String(formData.purposeDetails ?? formData.purpose_details ?? ''),
          String(formData.reasons ?? ''),
          approvals.deptHeadOpinion ?? formData.dept_head_opinion ?? null,
          toNullableBool(approvals.deptHeadApproved ?? formData.dept_head_approved),
          approvals.itOpinion ?? formData.it_opinion ?? null,
          toNullableBool(approvals.itFeasible ?? formData.it_feasible),
          toNullableBool(approvals.executiveApproved ?? formData.executive_approved),
        ],
      });
    },
    async findByRequestId(conn, requestId) {
      const rows = await query('SELECT * FROM form_003_requests WHERE request_id = ? LIMIT 1', [requestId], conn);
      return rows[0] || null;
    },
    toFrontendFormData(row, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      if (!row) return { approvals };
      return {
        requestDate: formatDateOnly(row.request_date),
        name: reqCtx.fullName,
        position: reqCtx.position,
        department: reqCtx.department,
        phone: reqCtx.phone,
        purposes: {
          buyHardware: Boolean(row.purpose_buy_hw),
          installSoftware: Boolean(row.purpose_install_sw),
          requestEmail: Boolean(row.purpose_email),
          requestInternet: Boolean(row.purpose_internet),
          requestPhone: Boolean(row.purpose_phone),
          requestAccess: Boolean(row.purpose_access),
          other: Boolean(row.purpose_other),
        },
        purposeDetails: row.purpose_details || '',
        reasons: row.reasons || '',
        approvals: {
          ...approvals,
          deptHeadOpinion: row.dept_head_opinion || '',
          deptHeadApproved:
            row.dept_head_approved === null || row.dept_head_approved === undefined
              ? approvals.deptHeadApproved
              : Boolean(row.dept_head_approved),
          itOpinion: row.it_opinion || '',
          itFeasible:
            row.it_feasible === null || row.it_feasible === undefined
              ? true
              : Boolean(row.it_feasible),
          executiveApproved:
            row.executive_approved === null || row.executive_approved === undefined
              ? approvals.executiveApproved
              : Boolean(row.executive_approved),
        },
      };
    },
  },

  'IMH-IT-004': {
    table: 'form_004_assets',
    validateForSubmit(formData = {}) {
      const errors = [];
      const items = Array.isArray(formData.items) ? formData.items : [];
      const hasValidItem = items.some((item) => String(item.itemName ?? item.item_name ?? '').trim());
      if (!hasValidItem) {
        errors.push('กรุณาระบุรายการทรัพย์สินอย่างน้อย 1 รายการ');
      }
      return errors;
    },
    normalizeEvidencePhotos(raw) {
      let arr = raw;
      if (typeof raw === 'string') {
        try {
          arr = JSON.parse(raw);
        } catch (_e) {
          arr = [];
        }
      }
      if (!Array.isArray(arr)) return [];
      return arr
        .slice(0, 10)
        .map((p, idx) => {
          if (!p || typeof p !== 'object') return null;
          const url = String(p.dataUrl ?? p.url ?? '').trim();
          if (!url || !/^(data:image\/|https?:\/\/|\/)/i.test(url)) return null;
          return {
            id: p.id ? String(p.id) : `photo-${idx + 1}`,
            name: String(p.name || `evidence-${idx + 1}.jpg`).slice(0, 120),
            dataUrl: url,
            caption: String(p.caption || '').slice(0, 200),
            uploadedAt: p.uploadedAt ? String(p.uploadedAt) : '',
          };
        })
        .filter(Boolean);
    },
    async upsert(conn, requestId, formData = {}, context = {}) {
      const transferRaw = String(formData.transferType ?? formData.transfer_type ?? 'RECEIVE').trim().toUpperCase();
      const transferType = transferRaw === 'RETURN' ? 'RETURN' : 'RECEIVE';
      const division = formData.division ?? context.department?.division ?? null;
      const evidencePhotos = this.normalizeEvidencePhotos(
        formData.evidencePhotos ?? formData.evidence_photos
      );
      const evidencePhotosJson = evidencePhotos.length > 0 ? JSON.stringify(evidencePhotos) : null;

      await upsertRecord(conn, {
        table: 'form_004_assets',
        columns: ['request_id', 'transfer_type', 'division', 'evidence_photos'],
        values: [requestId, transferType, division, evidencePhotosJson],
      });

      const items = Array.isArray(formData.items) ? formData.items : [];
      const rows = items.map((item, idx) => [
        requestId,
        toIntOrNull(item.no ?? item.item_no) ?? idx + 1,
        String(item.itemName ?? item.item_name ?? ''),
        item.brandModel ?? item.brand_model ?? null,
        item.serialNo ?? item.serial_no ?? null,
        item.peripherals ?? null,
        item.condition ?? item.condition_status ?? 'ปกติ สมบูรณ์',
      ]);

      await replaceChildRows(
        conn,
        'form_004_asset_items',
        requestId,
        ['request_id', 'item_no', 'item_name', 'brand_model', 'serial_no', 'peripherals', 'condition_status'],
        rows
      );
    },
    async findByRequestId(conn, requestId) {
      const rows = await query('SELECT * FROM form_004_assets WHERE request_id = ? LIMIT 1', [requestId], conn);
      if (!rows[0]) return { header: null, items: [] };
      const items = await query(
        'SELECT * FROM form_004_asset_items WHERE request_id = ? ORDER BY item_no ASC, id ASC',
        [requestId],
        conn
      );
      return { header: rows[0], items };
    },
    toFrontendFormData(bundle, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      const header = bundle?.header || null;
      const items = bundle?.items || [];
      if (!header) return { approvals, items: [], evidencePhotos: [] };

      return {
        transferType: String(header.transfer_type || 'RECEIVE').toLowerCase(),
        employeeName: reqCtx.fullName,
        empId: reqCtx.empId,
        position: reqCtx.position,
        division: header.division || context.department?.division || '',
        department: reqCtx.department,
        requestDate: context.uiMeta?.requestDate || formatDateOnly(context.requestCreatedAt),
        items: items.map((item) => ({
          id: item.id,
          no: item.item_no,
          itemName: item.item_name,
          brandModel: item.brand_model || '',
          serialNo: item.serial_no || '',
          peripherals: item.peripherals || '',
          condition: item.condition_status || 'ปกติ สมบูรณ์',
        })),
        evidencePhotos: this.normalizeEvidencePhotos(header.evidence_photos),
        approvals: {
          ...approvals,
          giverSign: context.uiMeta?.approvals?.giverSign || approvals.itStaffSign || '',
          giverDate: context.uiMeta?.approvals?.giverDate || approvals.itStaffDate || '',
          receiverSign: context.uiMeta?.approvals?.receiverSign || approvals.requesterSign || '',
          receiverDate: context.uiMeta?.approvals?.receiverDate || approvals.requesterDate || '',
          itInspectorSign: context.uiMeta?.approvals?.itInspectorSign || approvals.executiveSign || approvals.itStaffSign || '',
          itInspectorDate: context.uiMeta?.approvals?.itInspectorDate || approvals.executiveDate || approvals.itStaffDate || '',
        },
      };
    },
  },

  'IMH-IT-005': {
    table: 'form_005_reset_passwords',
    validateForSubmit(formData = {}) {
      const errors = [];
      if (!String(formData.username ?? formData.target_username ?? '').trim()) {
        errors.push('กรุณาระบุ Username ที่ต้องการ Reset รหัสผ่าน');
      }
      if (!String(formData.reason ?? '').trim()) {
        errors.push('กรุณาระบุสาเหตุในการขอ Reset รหัสผ่าน');
      }
      return errors;
    },
    async upsert(conn, requestId, formData = {}) {
      const targets = formData.targetSystems || {};
      const rawTempPwd = formData.tempPassword ?? formData.password ?? formData.passwordMasked;
      const tempPwdHash = await hashSecretIfProvided(rawTempPwd);

      await upsertRecord(conn, {
        table: 'form_005_reset_passwords',
        columns: [
          'request_id', 'request_date', 'target_username', 'temp_password_hash',
          'target_ad', 'target_email', 'target_vpn', 'target_smarthealth', 'target_other', 'reason',
        ],
        preserveOnNull: ['temp_password_hash'],
        values: [
          requestId,
          toMysqlDate(formData.requestDate ?? formData.request_date, todayDateString()),
          String(formData.username ?? formData.target_username ?? ''),
          tempPwdHash,
          toBool(targets.ad ?? formData.target_ad, false) ? 1 : 0,
          toBool(targets.email ?? formData.target_email, false) ? 1 : 0,
          toBool(targets.vpn ?? formData.target_vpn, false) ? 1 : 0,
          toBool(targets.smartHealth ?? formData.target_smarthealth, false) ? 1 : 0,
          toBool(targets.other ?? formData.target_other, false) ? 1 : 0,
          String(formData.reason ?? ''),
        ],
      });
    },
    async findByRequestId(conn, requestId) {
      const rows = await query('SELECT * FROM form_005_reset_passwords WHERE request_id = ? LIMIT 1', [requestId], conn);
      return rows[0] || null;
    },
    toFrontendFormData(row, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      if (!row) return { approvals };
      return {
        requestDate: formatDateOnly(row.request_date),
        name: reqCtx.fullName,
        department: reqCtx.department,
        username: row.target_username || '',
        passwordMasked: '••••••••',
        hasTempPassword: Boolean(row.temp_password_hash),
        email: reqCtx.email,
        targetSystems: {
          ad: Boolean(row.target_ad),
          email: Boolean(row.target_email),
          vpn: Boolean(row.target_vpn),
          smartHealth: Boolean(row.target_smarthealth),
          other: Boolean(row.target_other),
        },
        targetOtherDesc: context.uiMeta?.targetOtherDesc || '',
        reason: row.reason || '',
        approvals,
      };
    },
  },

  'IMH-IT-006': {
    table: 'form_006_media_disposals',
    validateForSubmit(formData = {}) {
      const errors = [];
      if (!String(formData.reason ?? '').trim()) {
        errors.push('กรุณาระบุเหตุผลที่ทำลายสื่อบันทึกข้อมูล');
      }
      const method = String(formData.destructionMethod ?? formData.destruction_method ?? 'physical').trim();
      if (!['physical', 'wiping', 'other'].includes(method)) {
        errors.push('วิธีการทำลายสื่อต้องเป็น physical, wiping หรือ other');
      }
      return errors;
    },
    async upsert(conn, requestId, formData = {}) {
      const media = formData.mediaTypes || {};
      const existing = await this.findByRequestId(conn, requestId);
      const docNo =
        formData.docNo ||
        formData.doc_no ||
        (existing && existing.doc_no) ||
        (await generateDocNo(conn, 'IMH-IT-006'));

      await upsertRecord(conn, {
        table: 'form_006_media_disposals',
        columns: [
          'request_id', 'doc_no', 'request_date',
          'media_type_hdd', 'media_type_ssd', 'media_type_cd', 'media_type_flash',
          'model_name', 'serial_no', 'capacity', 'original_owner',
          'reason', 'destruction_method', 'destruction_other_desc',
        ],
        values: [
          requestId,
          docNo,
          toMysqlDate(formData.requestDate ?? formData.request_date, todayDateString()),
          toBool(media.hdd ?? formData.media_type_hdd, false) ? 1 : 0,
          toBool(media.ssd ?? formData.media_type_ssd, false) ? 1 : 0,
          toBool(media.cd ?? formData.media_type_cd, false) ? 1 : 0,
          toBool(media.flashDrive ?? formData.media_type_flash, false) ? 1 : 0,
          formData.modelName ?? formData.model_name ?? null,
          formData.serialNo ?? formData.serial_no ?? null,
          formData.capacity ?? null,
          formData.originalOwner ?? formData.original_owner ?? null,
          String(formData.reason ?? ''),
          String(formData.destructionMethod ?? formData.destruction_method ?? 'physical'),
          formData.destructionOtherDesc ?? formData.destruction_other_desc ?? null,
        ],
      });
    },
    async findByRequestId(conn, requestId) {
      const rows = await query('SELECT * FROM form_006_media_disposals WHERE request_id = ? LIMIT 1', [requestId], conn);
      return rows[0] || null;
    },
    toFrontendFormData(row, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      const uiMedia = context.uiMeta?.mediaTypes || {};
      if (!row) return { approvals };
      return {
        docNo: row.doc_no,
        department: reqCtx.department,
        requestDate: formatDateOnly(row.request_date),
        mediaTypes: {
          hdd: Boolean(row.media_type_hdd),
          ssd: Boolean(row.media_type_ssd),
          cd: Boolean(row.media_type_cd),
          flashDrive: Boolean(row.media_type_flash),
          memoryCard: Boolean(uiMedia.memoryCard),
          phone: Boolean(uiMedia.phone),
          tablet: Boolean(uiMedia.tablet),
          other: Boolean(uiMedia.other),
        },
        mediaTypeOther: context.uiMeta?.mediaTypeOther || '',
        modelName: row.model_name || '',
        serialNo: row.serial_no || '',
        capacity: row.capacity || '',
        originalOwner: row.original_owner || '',
        reason: row.reason || '',
        destructionMethod: row.destruction_method || 'physical',
        destructionOtherDesc: row.destruction_other_desc || '',
        approvals: {
          ...approvals,
          operatorSign: approvals.itStaffSign || context.uiMeta?.approvals?.operatorSign || '',
          operatorPosition: context.uiMeta?.approvals?.operatorPosition || 'เจ้าหน้าที่ฝ่ายไอที',
          operatorDate: approvals.itStaffDate || context.uiMeta?.approvals?.operatorDate || '',
          approverSign: approvals.executiveSign || context.uiMeta?.approvals?.approverSign || '',
          approverPosition: approvals.executivePosition || context.uiMeta?.approvals?.approverPosition || 'ผู้จัดการฝ่าย IT / ผู้บริหาร',
          approverDate: approvals.executiveDate || context.uiMeta?.approvals?.approverDate || '',
        },
      };
    },
  },

  'IMH-IT-007': {
    table: 'form_007_data_transfers',
    normalizeTransferItems(formData = {}) {
      if (Array.isArray(formData.transferItems) && formData.transferItems.length > 0) {
        const normalized = formData.transferItems.map((it, idx) => ({
          no: toIntOrNull(it?.no) ?? idx + 1,
          modelName: String(it?.modelName ?? it?.model_name ?? '').trim(),
          serialNo: String(it?.serialNo ?? it?.serial_no ?? '').trim(),
          dataDetails: String(it?.dataDetails ?? it?.data_details ?? '').trim(),
        }));
        const nonEmpty = normalized.filter((it) => it.modelName || it.serialNo || it.dataDetails);
        const effective = nonEmpty.length > 0 ? nonEmpty : normalized.slice(0, 1);
        return effective.map((it, idx) => ({ ...it, no: idx + 1 }));
      }
      return [
        {
          no: 1,
          modelName: String(formData.modelName ?? formData.model_name ?? '').trim(),
          serialNo: String(formData.serialNo ?? formData.serial_no ?? '').trim(),
          dataDetails: String(formData.dataDetails ?? formData.data_details ?? '').trim(),
        },
      ];
    },
    summarizeTransferItems(items = []) {
      if (items.length <= 1) {
        const first = items[0] || {};
        return {
          modelName: first.modelName || null,
          serialNo: first.serialNo || null,
          dataDetails: first.dataDetails || '',
        };
      }
      const modelName = items
        .map((it, idx) => (it.modelName ? `(${idx + 1}) ${it.modelName}` : ''))
        .filter(Boolean)
        .join(', ');
      const serialNo = items
        .map((it, idx) => (it.serialNo ? `(${idx + 1}) ${it.serialNo}` : ''))
        .filter(Boolean)
        .join(', ');
      const dataDetails = items
        .map((it, idx) => {
          const devLabel = [it.modelName, it.serialNo].filter(Boolean).join(' / ');
          return `${idx + 1}. ${devLabel ? `[${devLabel}] ` : ''}${it.dataDetails || '-'}`;
        })
        .join('\n');
      return {
        modelName: modelName || null,
        serialNo: serialNo || null,
        dataDetails,
      };
    },
    validateForSubmit(formData = {}) {
      const errors = [];
      const items = this.normalizeTransferItems(formData);
      const hasAnyDetails = items.some((it) => Boolean(it.dataDetails));
      const hasIncompleteDeviceRow = items.some(
        (it) => (it.modelName || it.serialNo) && !it.dataDetails
      );
      if (!hasAnyDetails && !String(formData.dataDetails ?? formData.data_details ?? '').trim()) {
        errors.push('กรุณาระบุรายละเอียดข้อมูลที่ทำการโอนย้าย (dataDetails)');
      } else if (items.length > 1 && hasIncompleteDeviceRow) {
        errors.push('กรุณาระบุรายละเอียดข้อมูลที่ทำการโอนย้ายให้ครบทุกรายการ');
      }
      return errors;
    },
    async upsert(conn, requestId, formData = {}) {
      const storage = formData.storageTypes || {};
      const existing = await this.findByRequestId(conn, requestId);
      const docNo =
        formData.docNo ||
        formData.doc_no ||
        (existing && existing.doc_no) ||
        (await generateDocNo(conn, 'IMH-IT-007'));

      const items = this.normalizeTransferItems(formData);
      const summary = this.summarizeTransferItems(items);

      await upsertRecord(conn, {
        table: 'form_007_data_transfers',
        columns: [
          'request_id', 'doc_no', 'request_date',
          'storage_type_hdd', 'storage_type_ssd', 'storage_type_flash', 'storage_type_other',
          'model_name', 'serial_no', 'data_details',
        ],
        values: [
          requestId,
          docNo,
          toMysqlDate(formData.requestDate ?? formData.request_date, todayDateString()),
          toBool(storage.hdd ?? formData.storage_type_hdd, false) ? 1 : 0,
          toBool(storage.ssd ?? formData.storage_type_ssd, false) ? 1 : 0,
          toBool(storage.flashDrive ?? formData.storage_type_flash, false) ? 1 : 0,
          toBool(storage.other ?? formData.storage_type_other, false) ? 1 : 0,
          summary.modelName,
          summary.serialNo,
          summary.dataDetails || String(formData.dataDetails ?? formData.data_details ?? ''),
        ],
      });
    },
    async findByRequestId(conn, requestId) {
      const rows = await query('SELECT * FROM form_007_data_transfers WHERE request_id = ? LIMIT 1', [requestId], conn);
      return rows[0] || null;
    },
    toFrontendFormData(row, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      const uiStorage = context.uiMeta?.storageTypes || {};
      if (!row) return { approvals, transferItems: [] };
      const uiItems = Array.isArray(context.uiMeta?.transferItems) && context.uiMeta.transferItems.length > 0
        ? context.uiMeta.transferItems.map((it, idx) => ({
            no: toIntOrNull(it?.no) ?? idx + 1,
            modelName: String(it?.modelName ?? ''),
            serialNo: String(it?.serialNo ?? ''),
            dataDetails: String(it?.dataDetails ?? ''),
          }))
        : [
            {
              no: 1,
              modelName: row.model_name || '',
              serialNo: row.serial_no || '',
              dataDetails: row.data_details || '',
            },
          ];
      return {
        docNo: row.doc_no,
        requestDate: formatDateOnly(row.request_date),
        department: reqCtx.department,
        storageTypes: {
          hdd: Boolean(row.storage_type_hdd),
          ssd: Boolean(row.storage_type_ssd),
          cd: Boolean(uiStorage.cd),
          flashDrive: Boolean(row.storage_type_flash),
          memoryCard: Boolean(uiStorage.memoryCard),
          phone: Boolean(uiStorage.phone),
          tablet: Boolean(uiStorage.tablet),
          other: Boolean(row.storage_type_other),
        },
        storageTypeOther: context.uiMeta?.storageTypeOther || '',
        modelName: row.model_name || '',
        serialNo: row.serial_no || '',
        dataDetails: row.data_details || '',
        transferItems: uiItems,
        purpose: context.uiMeta?.purpose || '',
        approvals: {
          ...approvals,
          operatorSign: context.uiMeta?.approvals?.operatorSign || approvals.requesterSign || '',
          operatorPosition: context.uiMeta?.approvals?.operatorPosition || 'เจ้าหน้าที่ผู้ดำเนินการ',
          operatorDate: context.uiMeta?.approvals?.operatorDate || approvals.requesterDate || '',
          custodianSign: context.uiMeta?.approvals?.custodianSign || '',
          custodianPosition: context.uiMeta?.approvals?.custodianPosition || 'ผู้รับมอบและเก็บรักษา',
          custodianDate: context.uiMeta?.approvals?.custodianDate || '',
          approverSign: approvals.executiveSign || context.uiMeta?.approvals?.approverSign || '',
          approverPosition: approvals.executivePosition || context.uiMeta?.approvals?.approverPosition || 'ผู้ตรวจสอบ / อนุมัติ (ผู้จัดการฝ่าย IT)',
          approverDate: approvals.executiveDate || context.uiMeta?.approvals?.approverDate || '',
        },
      };
    },
  },

  'IMH-IT-008': {
    table: 'form_008_maintenance_checklists',
    validateForSubmit(formData = {}) {
      const errors = [];
      if (!String(formData.deviceType ?? formData.device_type ?? '').trim()) {
        errors.push('กรุณาระบุอุปกรณ์ / รหัสเครื่องที่ตรวจ (deviceType)');
      }
      const overall = String(formData.overallResult ?? formData.overall_result ?? 'NORMAL').toUpperCase();
      if (!['NORMAL', 'ABNORMAL'].includes(overall)) {
        errors.push('ผลการประเมินโดยรวมต้องเป็น NORMAL หรือ ABNORMAL');
      }
      return errors;
    },
    async upsert(conn, requestId, formData = {}) {
      const overallRaw = String(formData.overallResult ?? formData.overall_result ?? 'NORMAL').trim().toUpperCase();
      const overallResult = overallRaw === 'ABNORMAL' ? 'ABNORMAL' : 'NORMAL';

      await upsertRecord(conn, {
        table: 'form_008_maintenance_checklists',
        columns: ['request_id', 'device_type', 'check_date', 'overall_result', 'notes'],
        values: [
          requestId,
          String(formData.deviceType ?? formData.device_type ?? 'PC'),
          toMysqlDate(formData.checkDate ?? formData.check_date, todayDateString()),
          overallResult,
          formData.notes ?? null,
        ],
      });

      const items = Array.isArray(formData.checklist) ? formData.checklist : [];
      const rows = items.map((item, idx) => [
        requestId,
        toIntOrNull(item.id ?? item.no ?? item.item_no) ?? idx + 1,
        String(item.title ?? '').slice(0, 200),
        toBool(item.isNormal ?? item.is_normal, true) ? 1 : 0,
        item.detail ?? null,
      ]);

      await replaceChildRows(
        conn,
        'form_008_checklist_items',
        requestId,
        ['request_id', 'item_no', 'title', 'is_normal', 'detail'],
        rows
      );
    },
    async findByRequestId(conn, requestId) {
      const rows = await query(
        'SELECT * FROM form_008_maintenance_checklists WHERE request_id = ? LIMIT 1',
        [requestId],
        conn
      );
      if (!rows[0]) return { header: null, items: [] };
      const items = await query(
        'SELECT * FROM form_008_checklist_items WHERE request_id = ? ORDER BY item_no ASC, id ASC',
        [requestId],
        conn
      );
      return { header: rows[0], items };
    },
    toFrontendFormData(bundle, _children, context) {
      const reqCtx = extractRequesterContext(context);
      const approvals = buildApprovalObject(context.workflows, context.uiMeta?.approvals);
      const header = bundle?.header || null;
      const items = bundle?.items || [];
      const uiChecklist = Array.isArray(context.uiMeta?.checklist) ? context.uiMeta.checklist : [];
      if (!header) return { approvals, checklist: [] };

      return {
        userFullName: reqCtx.fullName,
        empId: reqCtx.empId,
        position: reqCtx.position,
        department: reqCtx.department,
        phone: reqCtx.phone,
        deviceType: header.device_type || '',
        checkDate: formatDateOnly(header.check_date),
        checklist: items.map((item, idx) => {
          const uiMatch = uiChecklist.find((u) => (u.id ?? u.no) === item.item_no) || uiChecklist[idx] || {};
          return {
            id: item.item_no,
            title: item.title,
            desc: uiMatch.desc || '',
            isNormal: Boolean(item.is_normal),
            detail: item.detail || '',
          };
        }),
        overallResult: header.overall_result || 'NORMAL',
        notes: header.notes || '',
        approvals: {
          ...approvals,
          inspectorSign: approvals.itStaffSign || context.uiMeta?.approvals?.inspectorSign || '',
          inspectorPosition: context.uiMeta?.approvals?.inspectorPosition || 'เจ้าหน้าที่ผู้ตรวจสอบ (ฝ่าย IT)',
          inspectorDate: approvals.itStaffDate || context.uiMeta?.approvals?.inspectorDate || '',
          inspectedSign: context.uiMeta?.approvals?.inspectedSign || reqCtx.fullName,
          inspectedPosition: context.uiMeta?.approvals?.inspectedPosition || reqCtx.position || 'ผู้รับการตรวจสอบ (พนักงานผู้ใช้เครื่อง)',
          inspectedDate: context.uiMeta?.approvals?.inspectedDate || formatDateOnly(header.check_date),
        },
      };
    },
  },
};

function getFormHandler(formCode) {
  return FORM_HANDLERS[formCode] || null;
}

module.exports = {
  FORM_HANDLERS,
  getFormHandler,
};
