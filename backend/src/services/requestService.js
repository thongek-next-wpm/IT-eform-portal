const { withTransaction } = require("../config/db");
const {
  FORM_CATALOG,
  VALID_FORM_CODES,
  REQUEST_STATUSES,
  ROLE_CODES,
  WORKFLOW_STEPS,
  APPROVAL_STATUSES,
  AUDIT_ACTIONS,
} = require("../constants/portal");
const requestRepo = require("../repositories/requestRepo");
const { getFormHandler } = require("../repositories/formDetailRepo");
const workflowAuditRepo = require("../repositories/workflowAuditRepo");
const masterService = require("./masterService");
const assetService = require("./assetService");
const routineService = require("./routineService");
const { generateRequestId } = require("../utils/idGenerator");
const {
  createDigitalSignatureHash,
  sanitizeForAudit,
} = require("../utils/crypto");
const { toTimestampIso } = require("../utils/date");
const ApiError = require("../utils/ApiError");

function normalizeFormCode(rawCode) {
  const code = String(rawCode || "")
    .trim()
    .toUpperCase();
  if (!VALID_FORM_CODES.includes(code)) {
    throw ApiError.badRequest(
      `รหัสแบบฟอร์มไม่ถูกต้อง: ${rawCode} (รองรับ ${VALID_FORM_CODES.join(", ")})`,
    );
  }
  return code;
}

function getDefaultTitle(formCode, requesterName) {
  const meta = FORM_CATALOG.find((f) => f.code === formCode);
  const baseTitle = meta ? meta.title : formCode;
  return requesterName ? `${baseTitle} - ${requesterName}` : baseTitle;
}

function extractUiMetadata(formData = {}, requesterName = null) {
  return sanitizeForAudit({
    requesterName:
      requesterName ||
      formData.name ||
      formData.employeeName ||
      formData.userFullName ||
      (formData.firstNameTh && formData.lastNameTh
        ? `${formData.title || ""} ${formData.firstNameTh} ${formData.lastNameTh}`.trim()
        : undefined),
    empId: formData.empId,
    title: formData.title,
    firstNameTh: formData.firstNameTh,
    lastNameTh: formData.lastNameTh,
    nickname: formData.nickname,
    firstNameEn: formData.firstNameEn,
    lastNameEn: formData.lastNameEn,
    position: formData.position,
    department: formData.department,
    phone: formData.phone || formData.mobile,
    email: formData.email,
    requestDate: formData.requestDate,
    targetOtherDesc: formData.targetOtherDesc,
    mediaTypes: formData.mediaTypes,
    mediaTypeOther: formData.mediaTypeOther,
    storageTypes: formData.storageTypes,
    storageTypeOther: formData.storageTypeOther,
    transferItems: Array.isArray(formData.transferItems)
      ? formData.transferItems.map((item, idx) => ({
          no: Number(item?.no) || idx + 1,
          modelName: String(item?.modelName ?? item?.model_name ?? "").trim(),
          serialNo: String(item?.serialNo ?? item?.serial_no ?? "").trim(),
          dataDetails: String(item?.dataDetails ?? item?.data_details ?? "").trim(),
        }))
      : undefined,
    purpose: formData.purpose,
    checklist: Array.isArray(formData.checklist)
      ? formData.checklist.map((item) => ({
          id: item.id ?? item.no,
          desc: item.desc || "",
        }))
      : undefined,
    approvals: formData.approvals,
  });
}

function formatWorkflowRow(row) {
  return {
    id: row.id,
    requestId: row.request_id,
    stepName: row.step_name,
    approverRole: row.approver_role,
    approverEmpId: row.approver_emp_id,
    approverEmpCode: row.approver_emp_code || null,
    approverName: row.approver_name_th || null,
    approverPosition: row.approver_position || null,
    status: row.status,
    decisionTimestamp: toTimestampIso(row.decision_timestamp),
    digitalSignatureHash: row.digital_signature_hash || null,
    comments: row.comments || null,
  };
}

function formatRequestRow(
  row,
  { formData = null, workflows = null, auditTrails = null } = {},
) {
  const requesterName = [
    row.requester_title,
    row.requester_first_name_th,
    row.requester_last_name_th,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  const formatted = {
    id: row.id,
    formCode: row.form_code,
    title: row.title,
    requesterId: row.requester_id,
    requesterEmpId: row.requester_emp_code,
    requesterName,
    requesterPosition: row.requester_position,
    requesterPhone: row.requester_phone || "",
    requesterEmail: row.requester_email || "",
    departmentId: row.department_id,
    departmentCode: row.department_code,
    department: row.department_name_th,
    division: row.department_division || "",
    status: row.current_status,
    currentStatus: row.current_status,
    createdAt: toTimestampIso(row.created_at),
    updatedAt: toTimestampIso(row.updated_at),
  };

  if (formData !== null) {
    formatted.formData = formData;
  }
  if (workflows !== null) {
    formatted.approvals = workflows.map(formatWorkflowRow);
  }
  if (auditTrails !== null) {
    formatted.auditTrails = auditTrails;
  }
  return formatted;
}

async function hydrateRequest(conn, requestRow, includeAudit = false) {
  const handler = getFormHandler(requestRow.form_code);
  const [rawDetails, workflows, uiMeta] = await Promise.all([
    handler ? handler.findByRequestId(conn, requestRow.id) : null,
    workflowAuditRepo.findWorkflowsByRequestId(requestRow.id, conn),
    workflowAuditRepo.findLatestSnapshotForRequest(requestRow.id, conn),
  ]);

  const context = {
    requester: {
      id: requestRow.requester_id,
      emp_code: requestRow.requester_emp_code,
      title: requestRow.requester_title,
      first_name_th: requestRow.requester_first_name_th,
      last_name_th: requestRow.requester_last_name_th,
      nickname: requestRow.requester_nickname,
      first_name_en: requestRow.requester_first_name_en,
      last_name_en: requestRow.requester_last_name_en,
      position: requestRow.requester_position,
      phone: requestRow.requester_phone,
      email: requestRow.requester_email,
    },
    department: {
      id: requestRow.department_id,
      code: requestRow.department_code,
      name_th: requestRow.department_name_th,
      division: requestRow.department_division,
    },
    workflows,
    uiMeta,
    requestCreatedAt: requestRow.created_at,
  };

  const formData = handler
    ? handler.toFrontendFormData(rawDetails, null, context)
    : {};
  let auditTrails = null;
  if (includeAudit) {
    const rawAudit = await workflowAuditRepo.findAuditTrails(
      { requestId: requestRow.id, limit: 100 },
      conn,
    );
    auditTrails = rawAudit.map((a) => ({
      id: a.id,
      actionType: a.action_type,
      actorEmpId: a.actor_emp_id,
      actorEmpCode: a.actor_emp_code,
      actorName: a.actor_name_th,
      ipAddress: a.ip_address,
      createdAt: toTimestampIso(a.created_at),
    }));
  }

  return formatRequestRow(requestRow, { formData, workflows, auditTrails });
}

async function initializeWorkflowForSubmission(conn, requestRow, requesterEmp) {
  await workflowAuditRepo.deleteWorkflowsByRequestId(requestRow.id, conn);
  const now = new Date();
  const reqSigHash = createDigitalSignatureHash({
    requestId: requestRow.id,
    stepName: WORKFLOW_STEPS.REQUESTER,
    approverRole: ROLE_CODES.REQUESTER,
    empCode: requesterEmp.emp_code,
    timestamp: now.toISOString(),
  });

  const steps = [
    {
      request_id: requestRow.id,
      step_name: WORKFLOW_STEPS.REQUESTER,
      approver_role: ROLE_CODES.REQUESTER,
      approver_emp_id: requesterEmp.id,
      status: APPROVAL_STATUSES.APPROVED,
      decision_timestamp: now,
      digital_signature_hash: reqSigHash,
      comments: "ยื่นคำขอเข้าสู่ระบบ",
    },
    {
      request_id: requestRow.id,
      step_name: WORKFLOW_STEPS.DEPT_HEAD,
      approver_role: ROLE_CODES.DEPT_HEAD,
      approver_emp_id: null,
      status: APPROVAL_STATUSES.PENDING,
    },
    {
      request_id: requestRow.id,
      step_name: WORKFLOW_STEPS.IT_ACTION,
      approver_role: ROLE_CODES.IT_OFFICER,
      approver_emp_id: null,
      status: APPROVAL_STATUSES.PENDING,
    },
    {
      request_id: requestRow.id,
      step_name: WORKFLOW_STEPS.EXECUTIVE,
      approver_role: ROLE_CODES.IT_MANAGER,
      approver_emp_id: null,
      status: APPROVAL_STATUSES.PENDING,
    },
  ];

  for (const step of steps) {
    await workflowAuditRepo.insertWorkflowStep(step, conn);
  }
}

async function listRequests(filters = {}) {
  const includeDetails =
    filters.includeDetails === true ||
    filters.includeDetails === "true" ||
    filters.includeDetails === "1";

  return withTransaction(async (conn) => {
    const [rows, total] = await Promise.all([
      requestRepo.findRequests(filters, conn),
      requestRepo.countRequests(filters, conn),
    ]);

    const items = includeDetails
      ? await Promise.all(rows.map((row) => hydrateRequest(conn, row, false)))
      : rows.map((row) => formatRequestRow(row));

    return { items, total };
  });
}

async function getRequestById(id) {
  return withTransaction(async (conn) => {
    const row = await requestRepo.findRequestById(id, conn);
    if (!row) {
      throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
    }
    return hydrateRequest(conn, row, true);
  });
}

async function createRequest(payload = {}, actorContext = {}, meta = {}) {
  const formCode = normalizeFormCode(payload.formCode ?? payload.form_code);
  const handler = getFormHandler(formCode);
  const formData = payload.formData ?? payload.details ?? payload;

  const requestedStatus = String(
    payload.status ??
      payload.currentStatus ??
      payload.current_status ??
      REQUEST_STATUSES.DRAFT,
  )
    .trim()
    .toUpperCase();

  if (
    ![REQUEST_STATUSES.DRAFT, REQUEST_STATUSES.PENDING_HEAD].includes(
      requestedStatus,
    )
  ) {
    throw ApiError.badRequest(
      "การสร้างคำขอใหม่รองรับเฉพาะสถานะ DRAFT หรือ PENDING_HEAD",
    );
  }

  const result = await withTransaction(async (conn) => {
    const actorEmp = await masterService.resolveActorEmployee(
      conn,
      actorContext,
    );
    const dept = await masterService.resolveDepartmentForWrite(conn, {
      departmentId: payload.departmentId ?? payload.department_id,
      departmentCode: payload.departmentCode ?? payload.department_code,
      departmentName:
        payload.department === "แผนกทั่วไป"
          ? formData.department
          : payload.department || formData.department,
      fallbackId: actorEmp.department_id,
    });

    const requesterEmp = await masterService.resolveRequesterEmployee(
      conn,
      payload,
      formData,
      actorEmp,
      dept,
    );

    if (requestedStatus === REQUEST_STATUSES.PENDING_HEAD) {
      const validationErrors = handler.validateForSubmit(formData, {
        requester: requesterEmp,
      });
      if (validationErrors.length > 0) {
        throw ApiError.badRequest(
          "ข้อมูลแบบฟอร์มยังไม่ครบถ้วนสำหรับการยื่นคำขอ",
          validationErrors,
        );
      }
    }

    const requestId =
      payload.id && /^REQ-\d{4}-\d+/.test(payload.id)
        ? payload.id
        : await generateRequestId(conn);
    const requesterDisplayName =
      payload.requesterName ||
      formData.name ||
      formData.employeeName ||
      formData.userFullName ||
      `${requesterEmp.title} ${requesterEmp.first_name_th} ${requesterEmp.last_name_th}`.trim();

    const title =
      String(payload.title || "").trim() ||
      getDefaultTitle(formCode, requesterDisplayName);

    const createdRow = await requestRepo.insertServiceRequest(
      {
        id: requestId,
        form_code: formCode,
        title,
        requester_id: requesterEmp.id,
        department_id: dept.id,
        current_status: requestedStatus,
      },
      conn,
    );

    await handler.upsert(conn, requestId, formData, {
      requester: requesterEmp,
      department: dept,
    });

    if (requestedStatus === REQUEST_STATUSES.PENDING_HEAD) {
      await initializeWorkflowForSubmission(conn, createdRow, requesterEmp);
    }

    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: requestId,
        action_type:
          requestedStatus === REQUEST_STATUSES.PENDING_HEAD
            ? AUDIT_ACTIONS.SUBMIT
            : AUDIT_ACTIONS.CREATE,
        actor_emp_id: actorEmp.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          formCode,
          status: requestedStatus,
          uiMeta: extractUiMetadata(formData, payload.requesterName),
        },
      },
      conn,
    );

    return hydrateRequest(conn, createdRow, true);
  });

  await routineService.syncRequestToSupportLog(result);
  return result;
}

async function updateRequest(id, payload = {}, actorContext = {}, meta = {}) {
  const result = await withTransaction(async (conn) => {
    const existing = await requestRepo.findRequestById(id, conn);
    if (!existing) {
      throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
    }
    if (
      [REQUEST_STATUSES.COMPLETED, REQUEST_STATUSES.REJECTED].includes(
        existing.current_status,
      )
    ) {
      throw ApiError.badRequest(
        `ไม่สามารถแก้ไขคำขอที่อยู่ในสถานะ ${existing.current_status} ได้ตามมาตรฐาน ITGC`,
      );
    }

    const formData = payload.formData ?? payload.details ?? payload;
    const handler = getFormHandler(existing.form_code);
    const actorEmp = await masterService.resolveActorEmployee(
      conn,
      actorContext,
    );

    const nextStatus =
      payload.status || payload.currentStatus || payload.current_status;
    if (nextStatus && nextStatus !== existing.current_status) {
      if (
        existing.current_status === REQUEST_STATUSES.DRAFT &&
        nextStatus === REQUEST_STATUSES.PENDING_HEAD
      ) {
        const validationErrors = handler.validateForSubmit(formData, {
          requester: actorEmp,
        });
        if (validationErrors.length > 0) {
          throw ApiError.badRequest(
            "ข้อมูลแบบฟอร์มยังไม่ครบถ้วนสำหรับการยื่นคำขอ",
            validationErrors,
          );
        }
      } else {
        throw ApiError.badRequest(
          "กรุณาใช้ endpoint /submit, /approve หรือ /reject สำหรับการเปลี่ยนสถานะ Workflow",
        );
      }
    }

    const dept = await masterService.resolveDepartmentForWrite(conn, {
      departmentId: payload.departmentId ?? payload.department_id,
      departmentCode: payload.departmentCode ?? payload.department_code,
      departmentName: payload.department || formData.department,
      fallbackId: existing.department_id,
    });

    const requesterEmp = await masterService.resolveRequesterEmployee(
      conn,
      payload,
      formData,
      {
        id: existing.requester_id,
        emp_code: existing.requester_emp_code,
        title: existing.requester_title,
        first_name_th: existing.requester_first_name_th,
        last_name_th: existing.requester_last_name_th,
      },
      dept,
    );

    const updatedRow = await requestRepo.updateServiceRequest(
      id,
      {
        title: payload.title !== undefined ? payload.title : existing.title,
        requester_id: requesterEmp.id,
        department_id: dept.id,
        current_status: nextStatus || existing.current_status,
      },
      conn,
    );

    await handler.upsert(conn, id, formData, {
      requester: requesterEmp,
      department: dept,
    });

    if (
      nextStatus === REQUEST_STATUSES.PENDING_HEAD &&
      existing.current_status === REQUEST_STATUSES.DRAFT
    ) {
      await initializeWorkflowForSubmission(conn, updatedRow, requesterEmp);
    }

    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: id,
        action_type:
          nextStatus === REQUEST_STATUSES.PENDING_HEAD
            ? AUDIT_ACTIONS.SUBMIT
            : AUDIT_ACTIONS.UPDATE,
        actor_emp_id: actorEmp.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          formCode: existing.form_code,
          previousStatus: existing.current_status,
          status: updatedRow.current_status,
          uiMeta: extractUiMetadata(formData, payload.requesterName),
        },
      },
      conn,
    );

    return hydrateRequest(conn, updatedRow, true);
  });

  await routineService.syncRequestToSupportLog(result);
  return result;
}

async function submitRequest(id, payload = {}, actorContext = {}, meta = {}) {
  const result = await withTransaction(async (conn) => {
    const existing = await requestRepo.findRequestById(id, conn);
    if (!existing) {
      throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
    }
    if (
      ![REQUEST_STATUSES.DRAFT, REQUEST_STATUSES.REJECTED].includes(
        existing.current_status,
      )
    ) {
      throw ApiError.badRequest(
        `ไม่สามารถยื่นคำขอซ้ำได้เนื่องจากสถานะปัจจุบันคือ ${existing.current_status}`,
      );
    }

    const actorEmp = await masterService.resolveActorEmployee(
      conn,
      actorContext,
    );
    const handler = getFormHandler(existing.form_code);

    const formData = payload.formData ?? payload.details;
    if (formData) {
      await handler.upsert(conn, id, formData, {
        requester: {
          id: existing.requester_id,
          first_name_th: existing.requester_first_name_th,
          last_name_th: existing.requester_last_name_th,
        },
      });
    }

    const hydrated = await hydrateRequest(conn, existing, false);
    const validationErrors = handler.validateForSubmit(hydrated.formData, {
      requester: {
        first_name_th: existing.requester_first_name_th,
        last_name_th: existing.requester_last_name_th,
      },
    });
    if (validationErrors.length > 0) {
      throw ApiError.badRequest(
        "ข้อมูลแบบฟอร์มยังไม่ครบถ้วนสำหรับการยื่นคำขอ",
        validationErrors,
      );
    }

    const updatedRow = await requestRepo.updateServiceRequest(
      id,
      { current_status: REQUEST_STATUSES.PENDING_HEAD },
      conn,
    );

    await initializeWorkflowForSubmission(conn, updatedRow, {
      id: existing.requester_id,
      emp_code: existing.requester_emp_code,
    });

    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: id,
        action_type: AUDIT_ACTIONS.SUBMIT,
        actor_emp_id: actorEmp.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          previousStatus: existing.current_status,
          status: REQUEST_STATUSES.PENDING_HEAD,
          uiMeta: formData ? extractUiMetadata(formData) : undefined,
        },
      },
      conn,
    );

    return hydrateRequest(conn, updatedRow, true);
  });

  await routineService.syncRequestToSupportLog(result);
  return result;
}

function resolveApprovalTransition(roleCode, currentStatus, payload = {}) {
  if (roleCode === ROLE_CODES.REQUESTER) {
    throw ApiError.forbidden(
      "ผู้ใช้งานทั่วไป (REQUESTER) ไม่มีสิทธิ์อนุมัติคำขอ",
    );
  }

  if (
    [
      REQUEST_STATUSES.DRAFT,
      REQUEST_STATUSES.COMPLETED,
      REQUEST_STATUSES.REJECTED,
    ].includes(currentStatus)
  ) {
    throw ApiError.badRequest(
      `ไม่สามารถอนุมัติคำขอในสถานะ ${currentStatus} ได้`,
    );
  }

  if (roleCode === ROLE_CODES.DEPT_HEAD) {
    if (currentStatus === REQUEST_STATUSES.PENDING_HEAD) {
      return {
        nextStatus: REQUEST_STATUSES.PENDING_IT,
        stepName: WORKFLOW_STEPS.DEPT_HEAD,
      };
    }
    // Allow dept head to complete their pending signature if IT started early via /db
    if (
      payload.allowPendingDeptHeadStep === true &&
      [REQUEST_STATUSES.PENDING_IT, REQUEST_STATUSES.IN_PROGRESS].includes(currentStatus)
    ) {
      return {
        nextStatus: currentStatus,
        stepName: WORKFLOW_STEPS.DEPT_HEAD,
      };
    }
    throw ApiError.forbidden(
      "หัวหน้าแผนกสามารถอนุมัติได้เฉพาะคำขอที่อยู่ในสถานะ PENDING_HEAD",
    );
  }

  if (roleCode === ROLE_CODES.IT_OFFICER) {
    if (currentStatus === REQUEST_STATUSES.PENDING_IT) {
      const nextStatus = payload.completeImmediately
        ? REQUEST_STATUSES.COMPLETED
        : REQUEST_STATUSES.IN_PROGRESS;
      return { nextStatus, stepName: WORKFLOW_STEPS.IT_ACTION };
    }
    if (currentStatus === REQUEST_STATUSES.IN_PROGRESS) {
      return {
        nextStatus: REQUEST_STATUSES.COMPLETED,
        stepName: WORKFLOW_STEPS.IT_ACTION,
      };
    }
    throw ApiError.forbidden(
      "เจ้าหน้าที่ IT สามารถดำเนินการได้เฉพาะคำขอในสถานะ PENDING_IT หรือ IN_PROGRESS",
    );
  }

  if (roleCode === ROLE_CODES.IT_HEAD) {
    if (currentStatus === REQUEST_STATUSES.PENDING_HEAD) {
      return {
        nextStatus: REQUEST_STATUSES.PENDING_IT,
        stepName: WORKFLOW_STEPS.DEPT_HEAD,
      };
    }
    const nextStatus =
      payload.nextStatus &&
      [REQUEST_STATUSES.IN_PROGRESS, REQUEST_STATUSES.COMPLETED].includes(
        payload.nextStatus,
      )
        ? payload.nextStatus
        : REQUEST_STATUSES.COMPLETED;
    return { nextStatus, stepName: WORKFLOW_STEPS.IT_ACTION };
  }

  if (
    roleCode === ROLE_CODES.IT_MANAGER ||
    roleCode === ROLE_CODES.EXECUTIVE ||
    roleCode === ROLE_CODES.ADMIN
  ) {
    const allowedOverride = [
      REQUEST_STATUSES.PENDING_IT,
      REQUEST_STATUSES.IN_PROGRESS,
      REQUEST_STATUSES.COMPLETED,
    ];
    const nextStatus =
      payload.nextStatus && allowedOverride.includes(payload.nextStatus)
        ? payload.nextStatus
        : REQUEST_STATUSES.COMPLETED;
    return { nextStatus, stepName: WORKFLOW_STEPS.EXECUTIVE };
  }

  throw ApiError.forbidden("บทบาทผู้ใช้งานไม่รองรับการอนุมัติ");
}

function resolveRejectionStep(roleCode, currentStatus, payload = {}) {
  if (roleCode === ROLE_CODES.REQUESTER) {
    throw ApiError.forbidden(
      "ผู้ใช้งานทั่วไป (REQUESTER) ไม่มีสิทธิ์ปฏิเสธคำขอ",
    );
  }
  if (
    [
      REQUEST_STATUSES.DRAFT,
      REQUEST_STATUSES.COMPLETED,
      REQUEST_STATUSES.REJECTED,
    ].includes(currentStatus)
  ) {
    throw ApiError.badRequest(
      `ไม่สามารถปฏิเสธคำขอในสถานะ ${currentStatus} ได้`,
    );
  }
  if (roleCode === ROLE_CODES.DEPT_HEAD) {
    if (
      currentStatus === REQUEST_STATUSES.PENDING_HEAD ||
      (payload.allowPendingDeptHeadStep === true &&
        [REQUEST_STATUSES.PENDING_IT, REQUEST_STATUSES.IN_PROGRESS].includes(currentStatus))
    ) {
      return WORKFLOW_STEPS.DEPT_HEAD;
    }
    throw ApiError.forbidden(
      "หัวหน้าแผนกสามารถพิจารณาได้เฉพาะคำขอที่อยู่ในสถานะ PENDING_HEAD",
    );
  }
  if (roleCode === ROLE_CODES.IT_OFFICER) {
    if (
      ![REQUEST_STATUSES.PENDING_IT, REQUEST_STATUSES.IN_PROGRESS].includes(
        currentStatus,
      )
    ) {
      throw ApiError.forbidden(
        "เจ้าหน้าที่ IT สามารถพิจารณาได้เฉพาะคำขอในสถานะ PENDING_IT หรือ IN_PROGRESS",
      );
    }
    return WORKFLOW_STEPS.IT_ACTION;
  }
  if (roleCode === ROLE_CODES.IT_HEAD) {
    return currentStatus === REQUEST_STATUSES.PENDING_HEAD
      ? WORKFLOW_STEPS.DEPT_HEAD
      : WORKFLOW_STEPS.IT_ACTION;
  }
  if (
    roleCode === ROLE_CODES.IT_MANAGER ||
    roleCode === ROLE_CODES.EXECUTIVE ||
    roleCode === ROLE_CODES.ADMIN
  ) {
    return WORKFLOW_STEPS.EXECUTIVE;
  }
  throw ApiError.forbidden("บทบาทผู้ใช้งานไม่รองรับการปฏิเสธคำขอ");
}

async function syncForm003ApprovalColumns(
  conn,
  requestId,
  stepName,
  approved,
  comment,
) {
  const rows = await getFormHandler("IMH-IT-003").findByRequestId(
    conn,
    requestId,
  );
  if (!rows) return;

  const updates = [];
  const params = [];

  if (stepName === WORKFLOW_STEPS.DEPT_HEAD) {
    updates.push("dept_head_approved = ?");
    params.push(approved ? 1 : 0);
    if (comment) {
      updates.push("dept_head_opinion = ?");
      params.push(comment);
    }
  } else if (stepName === WORKFLOW_STEPS.IT_ACTION) {
    updates.push("it_feasible = ?");
    params.push(approved ? 1 : 0);
    if (comment) {
      updates.push("it_opinion = ?");
      params.push(comment);
    }
  } else if (stepName === WORKFLOW_STEPS.EXECUTIVE) {
    updates.push("executive_approved = ?");
    params.push(approved ? 1 : 0);
  }

  if (updates.length > 0) {
    params.push(requestId);
    await conn.execute(
      `UPDATE form_003_requests SET ${updates.join(", ")} WHERE request_id = ?`,
      params,
    );
  }
}

async function applyStepDecisionToWorkflow(
  conn,
  { requestId, stepName, actorEmp, status, comment },
) {
  const existingSteps = await workflowAuditRepo.findWorkflowsByRequestId(
    requestId,
    conn,
  );
  const now = new Date();
  const signatureHash = createDigitalSignatureHash({
    requestId,
    stepName,
    approverRole: actorEmp.role_code,
    empCode: actorEmp.emp_code,
    timestamp: now.toISOString(),
  });

  const targetStep = existingSteps.find((s) => s.step_name === stepName);
  if (targetStep) {
    await workflowAuditRepo.updateWorkflowStep(
      targetStep.id,
      {
        approver_emp_id: actorEmp.id,
        status,
        decision_timestamp: now,
        digital_signature_hash: signatureHash,
        comments: comment || null,
      },
      conn,
    );
  } else {
    await workflowAuditRepo.insertWorkflowStep(
      {
        request_id: requestId,
        step_name: stepName,
        approver_role: actorEmp.role_code,
        approver_emp_id: actorEmp.id,
        status,
        decision_timestamp: now,
        digital_signature_hash: signatureHash,
        comments: comment || null,
      },
      conn,
    );
  }

  return signatureHash;
}

async function approveRequest(id, payload = {}, actorContext = {}, meta = {}, options = {}) {
  let actorEmpForLog = null;
  const result = await withTransaction(async (conn) => {
    const existing = await requestRepo.findRequestById(id, conn);
    if (!existing) {
      throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
    }

    const actorEmp = await masterService.resolveActorEmployee(
      conn,
      actorContext,
    );
    actorEmpForLog = actorEmp;
    const actingRole = actorContext.roleCode || actorEmp.role_code;
    let allowPendingDeptHeadStep = false;
    if (
      actingRole === ROLE_CODES.DEPT_HEAD &&
      [REQUEST_STATUSES.PENDING_IT, REQUEST_STATUSES.IN_PROGRESS].includes(
        existing.current_status,
      )
    ) {
      const steps = await workflowAuditRepo.findWorkflowsByRequestId(id, conn);
      const headStep = steps.find(
        (s) => s.step_name === WORKFLOW_STEPS.DEPT_HEAD,
      );
      allowPendingDeptHeadStep = Boolean(
        !headStep || headStep.status === APPROVAL_STATUSES.PENDING,
      );
    }
    const override = options?.transitionOverride;
    const { nextStatus, stepName } =
      override && override.nextStatus && override.stepName
        ? { nextStatus: override.nextStatus, stepName: override.stepName }
        : resolveApprovalTransition(
            actingRole,
            existing.current_status,
            { ...payload, allowPendingDeptHeadStep },
          );

    const handler = getFormHandler(existing.form_code);
    if (payload.formData && handler) {
      const currentHydrated = await hydrateRequest(conn, existing, false);
      const mergedFormData = {
        ...currentHydrated.formData,
        ...payload.formData,
      };
      for (const nestedKey of [
        "usage",
        "itSetup",
        "issueTypes",
        "itAction",
        "purposes",
        "targetSystems",
        "mediaTypes",
        "storageTypes",
        "approvals",
      ]) {
        if (
          currentHydrated.formData?.[nestedKey] ||
          payload.formData?.[nestedKey]
        ) {
          mergedFormData[nestedKey] = {
            ...(currentHydrated.formData?.[nestedKey] || {}),
            ...(payload.formData?.[nestedKey] || {}),
          };
        }
      }
      await handler.upsert(conn, id, mergedFormData, {
        requester: {
          id: existing.requester_id,
          first_name_th: existing.requester_first_name_th,
          last_name_th: existing.requester_last_name_th,
        },
      });
    }

    const comment = payload.comment
      ? String(payload.comment).trim()
      : "อนุมัติเรียบร้อย";
    const signatureHash = await applyStepDecisionToWorkflow(conn, {
      requestId: id,
      stepName,
      actorEmp,
      status: APPROVAL_STATUSES.APPROVED,
      comment,
    });

    if (existing.form_code === "IMH-IT-003") {
      await syncForm003ApprovalColumns(
        conn,
        id,
        stepName,
        true,
        payload.comment,
      );
    }

    const updatedRow = await requestRepo.updateServiceRequest(
      id,
      { current_status: nextStatus },
      conn,
    );

    const hydratedBeforeSync = await hydrateRequest(conn, updatedRow, false);
    await assetService.syncAssetsForRequest(conn, {
      formCode: existing.form_code,
      formData: hydratedBeforeSync.formData,
      requestRow: updatedRow,
      newStatus: nextStatus,
    });

    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: id,
        action_type: AUDIT_ACTIONS.APPROVE,
        actor_emp_id: actorEmp.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          stepName,
          actingRole,
          previousStatus: existing.current_status,
          newStatus: nextStatus,
          digitalSignatureHash: signatureHash,
          comment,
        },
      },
      conn,
    );

    return hydrateRequest(conn, updatedRow, true);
  });

  await routineService.syncRequestToSupportLog(result, {
    actorEmp: actorEmpForLog,
    comment: payload.comment,
  });
  return result;
}

async function rejectRequest(id, payload = {}, actorContext = {}, meta = {}) {
  let actorEmpForLog = null;
  const result = await withTransaction(async (conn) => {
    const existing = await requestRepo.findRequestById(id, conn);
    if (!existing) {
      throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
    }

    const actorEmp = await masterService.resolveActorEmployee(
      conn,
      actorContext,
    );
    actorEmpForLog = actorEmp;
    const actingRole = actorContext.roleCode || actorEmp.role_code;
    let allowPendingDeptHeadStep = false;
    if (
      actingRole === ROLE_CODES.DEPT_HEAD &&
      [REQUEST_STATUSES.PENDING_IT, REQUEST_STATUSES.IN_PROGRESS].includes(
        existing.current_status,
      )
    ) {
      const steps = await workflowAuditRepo.findWorkflowsByRequestId(id, conn);
      const headStep = steps.find(
        (s) => s.step_name === WORKFLOW_STEPS.DEPT_HEAD,
      );
      allowPendingDeptHeadStep = Boolean(
        !headStep || headStep.status === APPROVAL_STATUSES.PENDING,
      );
    }
    const stepName = resolveRejectionStep(actingRole, existing.current_status, {
      allowPendingDeptHeadStep,
    });
    const comment = String(payload.comment || "").trim();

    if (!comment) {
      throw ApiError.badRequest("กรุณาระบุเหตุผลการไม่อนุมัติ (comment)");
    }

    const signatureHash = await applyStepDecisionToWorkflow(conn, {
      requestId: id,
      stepName,
      actorEmp,
      status: APPROVAL_STATUSES.REJECTED,
      comment,
    });

    if (existing.form_code === "IMH-IT-003") {
      await syncForm003ApprovalColumns(conn, id, stepName, false, comment);
    }

    const updatedRow = await requestRepo.updateServiceRequest(
      id,
      { current_status: REQUEST_STATUSES.REJECTED },
      conn,
    );

    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: id,
        action_type: AUDIT_ACTIONS.REJECT,
        actor_emp_id: actorEmp.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          stepName,
          actingRole,
          previousStatus: existing.current_status,
          newStatus: REQUEST_STATUSES.REJECTED,
          digitalSignatureHash: signatureHash,
          comment,
        },
      },
      conn,
    );

    return hydrateRequest(conn, updatedRow, true);
  });

  await routineService.syncRequestToSupportLog(result, {
    actorEmp: actorEmpForLog,
    comment: payload.comment,
  });
  return result;
}

async function deleteDraftRequest(id, actorContext = {}, meta = {}) {
  return withTransaction(async (conn) => {
    const existing = await requestRepo.findRequestById(id, conn);
    if (!existing) {
      throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
    }
    if (existing.current_status !== REQUEST_STATUSES.DRAFT) {
      throw ApiError.forbidden(
        "ไม่สามารถลบเอกสารที่ยื่นเข้าสู่ระบบแล้วได้ (อนุญาตให้ลบเฉพาะ DRAFT ตามหลักเกณฑ์ ITGC)",
      );
    }

    const actorEmp = await masterService.resolveActorEmployee(
      conn,
      actorContext,
    );
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.DELETE_DRAFT,
        actor_emp_id: actorEmp.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: { deletedRequestId: id, formCode: existing.form_code },
      },
      conn,
    );

    await requestRepo.deleteServiceRequest(id, conn);
    return { deleted: true, id };
  });
}

async function recordPrintExport(id, actorContext = {}, meta = {}) {
  return withTransaction(async (conn) => {
    const existing = await requestRepo.findRequestById(id, conn);
    if (!existing) {
      throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
    }

    const actorEmp = await masterService.resolveActorEmployee(
      conn,
      actorContext,
    );
    const auditId = await workflowAuditRepo.insertAuditTrail(
      {
        request_id: id,
        action_type: AUDIT_ACTIONS.PRINT_EXPORT,
        actor_emp_id: actorEmp.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          formCode: existing.form_code,
          status: existing.current_status,
        },
      },
      conn,
    );

    return { recorded: true, auditId, requestId: id };
  });
}

module.exports = {
  listRequests,
  getRequestById,
  createRequest,
  updateRequest,
  submitRequest,
  approveRequest,
  rejectRequest,
  deleteDraftRequest,
  recordPrintExport,
  resolveApprovalTransition,
  resolveRejectionStep,
};
