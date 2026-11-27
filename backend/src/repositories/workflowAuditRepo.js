const { query } = require('../config/db');

async function findWorkflowsByRequestId(requestId, executor = null) {
  return query(
    `SELECT
      aw.id,
      aw.request_id,
      aw.step_name,
      aw.approver_role,
      aw.approver_emp_id,
      e.emp_code AS approver_emp_code,
      TRIM(CONCAT_WS(' ', e.title, e.first_name_th, e.last_name_th)) AS approver_name_th,
      e.position AS approver_position,
      aw.status,
      aw.decision_timestamp,
      aw.digital_signature_hash,
      aw.comments
    FROM approval_workflows aw
    LEFT JOIN employees e ON e.id = aw.approver_emp_id
    WHERE aw.request_id = ?
    ORDER BY aw.id ASC`,
    [requestId],
    executor
  );
}

async function insertWorkflowStep(step, executor = null) {
  const result = await query(
    `INSERT INTO approval_workflows (
      request_id, step_name, approver_role, approver_emp_id,
      status, decision_timestamp, digital_signature_hash, comments
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      step.request_id,
      step.step_name,
      step.approver_role,
      step.approver_emp_id ?? null,
      step.status,
      step.decision_timestamp ?? null,
      step.digital_signature_hash ?? null,
      step.comments ?? null,
    ],
    executor
  );
  return result.insertId;
}

async function updateWorkflowStep(id, fields, executor = null) {
  const allowed = [
    'approver_emp_id',
    'status',
    'decision_timestamp',
    'digital_signature_hash',
    'comments',
  ];
  const sets = [];
  const params = [];
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(fields, key) && fields[key] !== undefined) {
      sets.push(`${key} = ?`);
      params.push(fields[key]);
    }
  }
  if (sets.length === 0) return;
  params.push(Number(id));
  await query(`UPDATE approval_workflows SET ${sets.join(', ')} WHERE id = ?`, params, executor);
}

async function deleteWorkflowsByRequestId(requestId, executor = null) {
  await query('DELETE FROM approval_workflows WHERE request_id = ?', [requestId], executor);
}

async function insertAuditTrail(entry, executor = null) {
  const detailsString =
    entry.details_json === undefined || entry.details_json === null
      ? null
      : typeof entry.details_json === 'string'
        ? entry.details_json
        : JSON.stringify(entry.details_json);

  const result = await query(
    `INSERT INTO audit_trails (
      request_id, action_type, actor_emp_id, ip_address, user_agent, details_json
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      entry.request_id ?? null,
      entry.action_type,
      entry.actor_emp_id ?? null,
      entry.ip_address ? String(entry.ip_address).slice(0, 50) : null,
      entry.user_agent ? String(entry.user_agent).slice(0, 255) : null,
      detailsString,
    ],
    executor
  );
  return result.insertId;
}

async function findAuditTrails(filters = {}, executor = null) {
  const conditions = [];
  const params = [];

  if (filters.requestId) {
    conditions.push('at.request_id = ?');
    params.push(String(filters.requestId).trim());
  }
  if (filters.actionType) {
    conditions.push('at.action_type = ?');
    params.push(String(filters.actionType).trim().toUpperCase());
  }
  if (filters.actorEmpId) {
    conditions.push('at.actor_emp_id = ?');
    params.push(Number(filters.actorEmpId));
  }

  const limit = Math.min(Math.max(Number.parseInt(filters.limit || '100', 10) || 100, 1), 500);
  const offset = Math.max(Number.parseInt(filters.offset || '0', 10) || 0, 0);

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return query(
    `SELECT
      at.id,
      at.request_id,
      sr.form_code,
      sr.title AS request_title,
      sr.current_status AS request_status,
      at.action_type,
      at.actor_emp_id,
      e.emp_code AS actor_emp_code,
      TRIM(CONCAT_WS(' ', e.title, e.first_name_th, e.last_name_th)) AS actor_name_th,
      at.ip_address,
      at.user_agent,
      at.details_json,
      at.created_at
    FROM audit_trails at
    LEFT JOIN employees e ON e.id = at.actor_emp_id
    LEFT JOIN service_requests sr ON sr.id = at.request_id
    ${whereClause}
    ORDER BY at.created_at DESC, at.id DESC
    LIMIT ${limit} OFFSET ${offset}`,
    params,
    executor
  );
}

async function findLatestSnapshotForRequest(requestId, executor = null) {
  const rows = await query(
    `SELECT details_json
     FROM audit_trails
     WHERE request_id = ?
       AND action_type IN ('CREATE', 'UPDATE', 'SUBMIT')
       AND details_json IS NOT NULL
     ORDER BY id DESC
     LIMIT 1`,
    [requestId],
    executor
  );
  if (rows.length === 0 || !rows[0].details_json) return null;
  try {
    const parsed = JSON.parse(rows[0].details_json);
    return parsed && parsed.uiMeta ? parsed.uiMeta : null;
  } catch (_e) {
    return null;
  }
}

module.exports = {
  findWorkflowsByRequestId,
  insertWorkflowStep,
  updateWorkflowStep,
  deleteWorkflowsByRequestId,
  insertAuditTrail,
  findAuditTrails,
  findLatestSnapshotForRequest,
};
