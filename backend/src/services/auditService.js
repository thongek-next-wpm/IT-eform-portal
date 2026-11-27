const workflowAuditRepo = require('../repositories/workflowAuditRepo');
const requestRepo = require('../repositories/requestRepo');

function parseJsonSafe(raw) {
  if (!raw) return null;
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch (_e) {
    return raw;
  }
}

async function listAuditTrails(filters = {}) {
  const rows = await workflowAuditRepo.findAuditTrails(filters);
  return rows.map((row) => ({
    id: row.id,
    requestId: row.request_id,
    formCode: row.form_code || null,
    requestTitle: row.request_title || null,
    requestStatus: row.request_status || null,
    actionType: row.action_type,
    actorEmpId: row.actor_emp_id,
    actorEmpCode: row.actor_emp_code || null,
    actorName: row.actor_name_th || null,
    ipAddress: row.ip_address || null,
    userAgent: row.user_agent || null,
    details: parseJsonSafe(row.details_json),
    createdAt: row.created_at,
  }));
}

async function getDashboardSummary() {
  return requestRepo.getSummaryStats();
}

module.exports = {
  listAuditTrails,
  getDashboardSummary,
};
