const { query } = require('../config/db');

const REQUEST_BASE_SELECT = `
  SELECT
    sr.id,
    sr.form_code,
    sr.title,
    sr.requester_id,
    e.emp_code AS requester_emp_code,
    e.title AS requester_title,
    e.first_name_th AS requester_first_name_th,
    e.last_name_th AS requester_last_name_th,
    e.nickname AS requester_nickname,
    e.first_name_en AS requester_first_name_en,
    e.last_name_en AS requester_last_name_en,
    e.position AS requester_position,
    e.phone AS requester_phone,
    e.email AS requester_email,
    sr.department_id,
    d.code AS department_code,
    d.name_th AS department_name_th,
    d.division AS department_division,
    sr.current_status,
    sr.created_at,
    sr.updated_at
  FROM service_requests sr
  INNER JOIN employees e ON e.id = sr.requester_id
  INNER JOIN departments d ON d.id = sr.department_id
`;

function buildListFilterClause(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.formCode && filters.formCode !== 'ALL') {
    conditions.push('sr.form_code = ?');
    params.push(String(filters.formCode).trim().toUpperCase());
  }
  if (filters.status && filters.status !== 'ALL') {
    conditions.push('sr.current_status = ?');
    params.push(String(filters.status).trim().toUpperCase());
  }
  if (filters.departmentId) {
    conditions.push('sr.department_id = ?');
    params.push(Number(filters.departmentId));
  } else if (filters.department && filters.department !== 'ALL') {
    conditions.push('(d.name_th = ? OR d.code = ?)');
    const deptText = String(filters.department).trim();
    params.push(deptText, deptText);
  }
  if (filters.requesterId) {
    conditions.push('sr.requester_id = ?');
    params.push(Number(filters.requesterId));
  }
  if (filters.search) {
    const like = `%${String(filters.search).trim()}%`;
    conditions.push(
      `(sr.id LIKE ?
        OR sr.form_code LIKE ?
        OR sr.title LIKE ?
        OR d.name_th LIKE ?
        OR e.emp_code LIKE ?
        OR CONCAT_WS(' ', e.title, e.first_name_th, e.last_name_th) LIKE ?)`
    );
    params.push(like, like, like, like, like, like);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
}

async function findRequests(filters = {}, executor = null) {
  const { whereClause, params } = buildListFilterClause(filters);
  const limit = Math.min(Math.max(Number.parseInt(filters.limit || '100', 10) || 100, 1), 500);
  const page = Math.max(Number.parseInt(filters.page || '1', 10) || 1, 1);
  const offset = filters.offset !== undefined ? Math.max(Number.parseInt(filters.offset, 10) || 0, 0) : (page - 1) * limit;

  return query(
    `${REQUEST_BASE_SELECT} ${whereClause} ORDER BY sr.created_at DESC, sr.id DESC LIMIT ${limit} OFFSET ${offset}`,
    params,
    executor
  );
}

async function countRequests(filters = {}, executor = null) {
  const { whereClause, params } = buildListFilterClause(filters);
  const rows = await query(
    `SELECT COUNT(*) AS total
     FROM service_requests sr
     INNER JOIN employees e ON e.id = sr.requester_id
     INNER JOIN departments d ON d.id = sr.department_id
     ${whereClause}`,
    params,
    executor
  );
  return Number(rows[0]?.total || 0);
}

async function findRequestById(id, executor = null) {
  const rows = await query(
    `${REQUEST_BASE_SELECT} WHERE sr.id = ? LIMIT 1`,
    [String(id).trim()],
    executor
  );
  return rows[0] || null;
}

async function insertServiceRequest(data, executor = null) {
  await query(
    `INSERT INTO service_requests (
      id, form_code, title, requester_id, department_id, current_status
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      data.id,
      data.form_code,
      data.title,
      Number(data.requester_id),
      Number(data.department_id),
      data.current_status || 'DRAFT',
    ],
    executor
  );
  return findRequestById(data.id, executor);
}

async function updateServiceRequest(id, data, executor = null) {
  const allowed = ['title', 'requester_id', 'department_id', 'current_status'];
  const sets = [];
  const params = [];

  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, field) && data[field] !== undefined) {
      sets.push(`${field} = ?`);
      params.push(data[field]);
    }
  }

  if (sets.length > 0) {
    params.push(id);
    await query(`UPDATE service_requests SET ${sets.join(', ')} WHERE id = ?`, params, executor);
  }
  return findRequestById(id, executor);
}

async function deleteServiceRequest(id, executor = null) {
  const result = await query('DELETE FROM service_requests WHERE id = ?', [id], executor);
  return result.affectedRows > 0;
}

async function getSummaryStats(executor = null) {
  const statusRows = await query(
    `SELECT current_status, COUNT(*) AS count
     FROM service_requests
     GROUP BY current_status`,
    [],
    executor
  );
  const formRows = await query(
    `SELECT form_code, COUNT(*) AS count
     FROM service_requests
     GROUP BY form_code
     ORDER BY form_code ASC`,
    [],
    executor
  );
  const deptRows = await query(
    `SELECT d.code, d.name_th, COUNT(sr.id) AS count
     FROM departments d
     LEFT JOIN service_requests sr ON sr.department_id = d.id
     GROUP BY d.id, d.code, d.name_th
     ORDER BY d.id ASC`,
    [],
    executor
  );

  const byStatus = {
    DRAFT: 0,
    PENDING_HEAD: 0,
    PENDING_IT: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    REJECTED: 0,
  };
  let total = 0;
  for (const row of statusRows) {
    const cnt = Number(row.count || 0);
    byStatus[row.current_status] = cnt;
    total += cnt;
  }

  return {
    total,
    pendingApproval: byStatus.PENDING_HEAD + byStatus.PENDING_IT,
    inProgress: byStatus.IN_PROGRESS,
    completed: byStatus.COMPLETED,
    rejected: byStatus.REJECTED,
    draft: byStatus.DRAFT,
    byStatus,
    byFormCode: formRows.map((r) => ({ formCode: r.form_code, count: Number(r.count || 0) })),
    byDepartment: deptRows.map((r) => ({
      code: r.code,
      nameTh: r.name_th,
      count: Number(r.count || 0),
    })),
  };
}

module.exports = {
  findRequests,
  countRequests,
  findRequestById,
  insertServiceRequest,
  updateServiceRequest,
  deleteServiceRequest,
  getSummaryStats,
};
