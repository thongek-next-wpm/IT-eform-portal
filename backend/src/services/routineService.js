const { getPool } = require("../config/db");
const routineRepo = require("../repositories/routineRepo");
const ApiError = require("../utils/ApiError");

function formatRoutineLog(row) {
  if (!row) return null;
  let details = {};
  if (row.details_json) {
    try {
      details =
        typeof row.details_json === "string"
          ? JSON.parse(row.details_json)
          : row.details_json;
    } catch (_e) {
      details = { issue_description: String(row.details_json) };
    }
  }

  return {
    id: row.id,
    formCode: row.form_code,
    logDate: row.log_date,
    logTime: row.log_time || "",
    itemName: row.item_name || "",
    department: row.department || "",
    status: row.status || "NORMAL",
    operatorName: row.operator_name,
    verifierName: row.verifier_name || "",
    details,
    remark: row.remark || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function listLogs(filters = {}) {
  const rows = await routineRepo.listRoutineLogs(filters);
  const total = await routineRepo.countRoutineLogs(filters);
  return {
    items: rows.map(formatRoutineLog),
    total,
  };
}

async function getLogSummary() {
  const counts = await routineRepo.getSummaryCounts();
  const summaryMap = {};
  for (let i = 1; i <= 8; i++) {
    const code = `F-COM-00${i}`;
    summaryMap[code] = {
      formCode: code,
      count: 0,
      lastLogDate: null,
    };
  }

  counts.forEach((c) => {
    if (summaryMap[c.form_code]) {
      summaryMap[c.form_code].count = Number(c.count);
      summaryMap[c.form_code].lastLogDate = c.last_log_date;
    }
  });

  return Object.values(summaryMap);
}

async function createLog(payload, user = null) {
  if (!payload.formCode) {
    throw ApiError.badRequest(
      "กรุณาระบุรหัสแบบฟอร์ม (formCode e.g. F-COM-001)",
    );
  }
  if (!payload.logDate) {
    throw ApiError.badRequest("กรุณาระบุวันที่บันทึก (logDate)");
  }

  const operatorName =
    payload.operatorName ||
    (user
      ? `${user.title || ""}${user.firstNameTh} ${user.lastNameTh}`.trim()
      : "เจ้าหน้าที่ฝ่ายไอที");

  const data = {
    form_code: payload.formCode,
    log_date: payload.logDate,
    log_time: payload.logTime || null,
    item_name: payload.itemName || null,
    department: payload.department || null,
    status: payload.status || "NORMAL",
    operator_name: operatorName,
    verifier_name: payload.verifierName || null,
    details_json: payload.details || payload.details_json || {},
    remark: payload.remark || null,
  };

  const created = await routineRepo.createRoutineLog(data);
  return formatRoutineLog(created);
}

async function updateLog(id, payload) {
  const existing = await routineRepo.findRoutineLogById(id);
  if (!existing) {
    throw ApiError.notFound("ไม่พบบันทึกงานประจำที่ระบุ");
  }

  const data = {};
  if (payload.logDate !== undefined) data.log_date = payload.logDate;
  if (payload.logTime !== undefined) data.log_time = payload.logTime;
  if (payload.itemName !== undefined) data.item_name = payload.itemName;
  if (payload.department !== undefined) data.department = payload.department;
  if (payload.status !== undefined) data.status = payload.status;
  if (payload.operatorName !== undefined)
    data.operator_name = payload.operatorName;
  if (payload.verifierName !== undefined)
    data.verifier_name = payload.verifierName;
  if (payload.details !== undefined) data.details_json = payload.details;
  if (payload.remark !== undefined) data.remark = payload.remark;

  const updated = await routineRepo.updateRoutineLog(id, data);
  return formatRoutineLog(updated);
}

async function deleteLog(id) {
  const existing = await routineRepo.findRoutineLogById(id);
  if (!existing) {
    throw ApiError.notFound("ไม่พบบันทึกงานประจำที่ระบุ");
  }
  await routineRepo.deleteRoutineLog(id);
  return { success: true, id };
}

function formatEmpDisplayName(emp) {
  if (!emp) return "";
  if (emp.fullName) return String(emp.fullName).trim();
  const title = emp.title || "";
  const fn = emp.first_name_th || emp.firstNameTh || "";
  const ln = emp.last_name_th || emp.lastNameTh || "";
  return `${title}${fn} ${ln}`.trim();
}

function summarizeFormIssue(formCode, title, formData = {}) {
  const code = String(formCode || "").toUpperCase();
  const prefix = code ? `[${code}] ` : "";

  if (code === "IMH-IT-001") {
    const usage = formData.usage || {};
    const reqItems = [];
    if (usage.pc) reqItems.push("PC");
    if (usage.notebook) reqItems.push("Notebook");
    if (usage.email) reqItems.push("Email");
    if (usage.internet) reqItems.push("Internet");
    if (usage.domainUser) reqItems.push("User AD");
    if (usage.program) reqItems.push("Smart Health / HIS");
    if (usage.portal) reqItems.push("IMH-IT Portal");
    const detail = reqItems.length > 0 ? `(${reqItems.join(", ")})` : "";
    return `${prefix}ขอใช้งาน Computer & User ${detail}`.trim();
  }
  if (code === "IMH-IT-002") {
    const prob =
      formData.problemDescription || formData.problem || formData.details || "";
    return `${prefix}${prob || title || "แจ้งซ่อมและแก้ไขปัญหา"}`;
  }
  if (code === "IMH-IT-003") {
    const detail = formData.purposeDetails || formData.reasons || "";
    return `${prefix}${detail || title || "ร้องขอดำเนินการด้าน IT"}`;
  }
  if (code === "IMH-IT-004") {
    const tLabel =
      String(formData.transferType || "").toLowerCase() === "return"
        ? "ส่งคืนอุปกรณ์"
        : "ส่งมอบอุปกรณ์";
    const itemNames = Array.isArray(formData.items)
      ? formData.items
          .map((it) => it.itemName || it.item_name)
          .filter(Boolean)
          .join(", ")
      : "";
    return `${prefix}${tLabel}${itemNames ? `: ${itemNames}` : ""}`;
  }
  if (code === "IMH-IT-005") {
    const targetUser = formData.username || formData.targetUser || "";
    const reason = formData.reason || "";
    return `${prefix}ขอ Reset Password${targetUser ? ` (${targetUser})` : ""}${reason ? ` - ${reason}` : ""}`;
  }
  if (code === "IMH-IT-006") {
    const model = formData.modelName || formData.serialNo || "";
    const reason = formData.reason || "";
    return `${prefix}ขอทำลายสื่อบันทึกข้อมูล${model ? ` (${model})` : ""}${reason ? ` - ${reason}` : ""}`;
  }
  if (code === "IMH-IT-007") {
    const items = Array.isArray(formData.transferItems) ? formData.transferItems : [];
    const details =
      formData.dataDetails ||
      formData.purpose ||
      items
        .map((it) => [it.modelName, it.dataDetails].filter(Boolean).join(": "))
        .filter(Boolean)
        .join(" | ");
    const countSuffix = items.length > 1 ? ` (${items.length} รายการ)` : "";
    return `${prefix}ขอโอนย้ายข้อมูล${countSuffix}${details ? `: ${details}` : ""}`;
  }
  if (code === "IMH-IT-008") {
    const dev = formData.deviceType || "";
    const res = formData.overallResult || "";
    return `${prefix}ตรวจเช็กและบำรุงรักษาคอมพิวเตอร์ (PM)${dev ? ` ${dev}` : ""}${res ? ` (${res})` : ""}`;
  }
  return `${prefix}${title || "งานบริการ Support ด้าน IT"}`;
}

function summarizeFormSolution(
  formCode,
  status,
  formData = {},
  approvals = [],
  extraNote = "",
) {
  const itStep = Array.isArray(approvals)
    ? approvals.find(
        (a) => a.stepName === "IT_ACTION" && a.status !== "PENDING",
      )
    : null;
  const execStep = Array.isArray(approvals)
    ? approvals.find(
        (a) => a.stepName === "EXECUTIVE" && a.status !== "PENDING",
      )
    : null;
  const notes = [];

  if (extraNote && String(extraNote).trim()) {
    notes.push(String(extraNote).trim());
  }
  if (itStep?.comments && itStep.comments !== "อนุมัติเรียบร้อย") {
    notes.push(itStep.comments);
  }
  if (
    execStep?.comments &&
    execStep.comments !== "อนุมัติเรียบร้อย" &&
    execStep.comments !== itStep?.comments
  ) {
    notes.push(execStep.comments);
  }

  if (formCode === "IMH-IT-001" && formData.itSetup) {
    const setup = formData.itSetup;
    const parts = [];
    if (setup.username) parts.push(`User: ${setup.username}`);
    if (setup.pcAssetNo) parts.push(`เครื่อง: ${setup.pcAssetNo}`);
    if (setup.otherNotes) parts.push(setup.otherNotes);
    if (parts.length > 0) notes.push(parts.join(" / "));
  } else if (formCode === "IMH-IT-002") {
    if (formData.sparePartsDetails)
      notes.push(`อะไหล่: ${formData.sparePartsDetails}`);
    if (formData.repairStatus) notes.push(`ผลซ่อม: ${formData.repairStatus}`);
  } else if (formCode === "IMH-IT-003" && formData.approvals?.itOpinion) {
    notes.push(formData.approvals.itOpinion);
  }

  if (notes.length > 0) return notes.join(" • ");
  if (status === "COMPLETED") return "ฝ่าย IT ดำเนินการเรียบร้อยแล้ว";
  if (status === "IN_PROGRESS") return "ฝ่าย IT รับเรื่องและกำลังดำเนินการ";
  if (status === "PENDING_IT")
    return "ผ่านหัวหน้าอนุมัติแล้ว รอฝ่าย IT ดำเนินการ";
  if (status === "REJECTED") return "ไม่อนุมัติ / ยกเลิกคำขอ";
  return "รอหัวหน้าหน่วยงานอนุมัติเพื่อส่งต่อฝ่าย IT";
}

function buildSupportLogPayload(requestObj, options = {}) {
  const status = String(
    requestObj.status || requestObj.currentStatus || "PENDING_HEAD",
  ).toUpperCase();
  const approvals = Array.isArray(requestObj.approvals)
    ? requestObj.approvals
    : [];
  const formData = requestObj.formData || {};
  const itStep = approvals.find(
    (a) => a.stepName === "IT_ACTION" && a.status !== "PENDING",
  );
  const execStep = approvals.find(
    (a) => a.stepName === "EXECUTIVE" && a.status !== "PENDING",
  );
  const headStep = approvals.find(
    (a) => a.stepName === "DEPT_HEAD" && a.status !== "PENDING",
  );

  const ts = requestObj.updatedAt || requestObj.createdAt || new Date();
  const dt = ts instanceof Date ? ts : new Date(ts);
  const validDate = !Number.isNaN(dt.getTime()) ? dt : new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const logDate = `${validDate.getFullYear()}-${pad(validDate.getMonth() + 1)}-${pad(validDate.getDate())}`;
  const logTime = `${pad(validDate.getHours())}:${pad(validDate.getMinutes())}`;

  const actorName = formatEmpDisplayName(options.actorEmp);
  const itOperator =
    (itStep && itStep.approverName) ||
    (execStep && execStep.approverName) ||
    (["IN_PROGRESS", "COMPLETED"].includes(status) && actorName) ||
    "รอฝ่าย IT ดำเนินการ";

  const recipientName = requestObj.requesterName || "";
  const deptDisplay = `${requestObj.department || "-"}${recipientName ? ` (${recipientName})` : ""}`;

  const serviceStatusLabel =
    status === "COMPLETED"
      ? "เรียบร้อย"
      : status === "REJECTED"
        ? "ไม่อนุมัติ"
        : "รอดำเนินการ";

  const issueDescription = summarizeFormIssue(
    requestObj.formCode,
    requestObj.title,
    formData,
  );
  const solutionDescription = summarizeFormSolution(
    requestObj.formCode,
    status,
    formData,
    approvals,
    options.comment,
  );

  return {
    form_code: "F-COM-008",
    log_date: logDate,
    log_time: logTime,
    item_name: String(requestObj.id),
    department: deptDisplay,
    status: status === "REJECTED" ? "ABNORMAL" : "NORMAL",
    operator_name: itOperator,
    verifier_name: null,
    details_json: {
      source_request_id: String(requestObj.id),
      source_form_code: String(requestObj.formCode || ""),
      department: deptDisplay,
      service_status: serviceStatusLabel,
      issue_description: issueDescription,
      solution_description: solutionDescription,
      service_recipient: recipientName || "-",
      operatorName: itOperator,
    },
    remark: `บันทึกอัตโนมัติจาก ${requestObj.formCode} (${requestObj.id}) • ${status}`,
  };
}

/**
 * Mirror any non-draft IMH-IT-001..008 service request into F-COM-008
 * (it_routine_logs) as an idempotent daily IT Support log record.
 */
async function syncRequestToSupportLog(requestObj, options = {}) {
  const pool = getPool();
  if (!pool || pool.isMock) return null;
  if (!requestObj || !requestObj.id) return null;

  const status = String(
    requestObj.status || requestObj.currentStatus || "",
  ).toUpperCase();
  if (!status || status === "DRAFT") return null;

  const payload = buildSupportLogPayload(requestObj, options);
  const existing = await routineRepo.findSupportLogByRequestId(requestObj.id);
  if (existing) {
    const updated = await routineRepo.updateRoutineLog(existing.id, payload);
    return formatRoutineLog(updated);
  }
  const created = await routineRepo.createRoutineLog(payload);
  return formatRoutineLog(created);
}

module.exports = {
  listLogs,
  getLogSummary,
  createLog,
  updateLog,
  deleteLog,
  buildSupportLogPayload,
  syncRequestToSupportLog,
};
