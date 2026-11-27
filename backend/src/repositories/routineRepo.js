const { query } = require('../config/db');

async function listRoutineLogs({ formCode, startDate, endDate, search, limit = 100, offset = 0 } = {}, executor = null) {
  const conditions = [];
  const params = [];

  if (formCode && formCode !== 'ALL') {
    conditions.push('form_code = ?');
    params.push(formCode);
  }

  if (startDate) {
    conditions.push('log_date >= ?');
    params.push(startDate);
  }

  if (endDate) {
    conditions.push('log_date <= ?');
    params.push(endDate);
  }

  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    conditions.push('(item_name LIKE ? OR department LIKE ? OR operator_name LIKE ? OR verifier_name LIKE ? OR remark LIKE ?)');
    params.push(q, q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT
      id,
      form_code,
      log_date,
      log_time,
      item_name,
      department,
      status,
      operator_name,
      verifier_name,
      details_json,
      remark,
      created_at,
      updated_at
    FROM it_routine_logs
    ${whereClause}
    ORDER BY log_date DESC, log_time DESC, id DESC
    LIMIT ? OFFSET ?
  `;
  params.push(Number(limit), Number(offset));

  return query(sql, params, executor);
}

async function countRoutineLogs({ formCode, startDate, endDate, search } = {}, executor = null) {
  const conditions = [];
  const params = [];

  if (formCode && formCode !== 'ALL') {
    conditions.push('form_code = ?');
    params.push(formCode);
  }

  if (startDate) {
    conditions.push('log_date >= ?');
    params.push(startDate);
  }

  if (endDate) {
    conditions.push('log_date <= ?');
    params.push(endDate);
  }

  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    conditions.push('(item_name LIKE ? OR department LIKE ? OR operator_name LIKE ? OR verifier_name LIKE ? OR remark LIKE ?)');
    params.push(q, q, q, q, q);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `SELECT COUNT(*) AS total FROM it_routine_logs ${whereClause}`;
  const rows = await query(sql, params, executor);
  return Number(rows[0]?.total || 0);
}

async function getSummaryCounts(executor = null) {
  const sql = `
    SELECT form_code, COUNT(*) AS count, MAX(log_date) AS last_log_date
    FROM it_routine_logs
    GROUP BY form_code
  `;
  return query(sql, [], executor);
}

async function findRoutineLogById(id, executor = null) {
  const rows = await query(
    'SELECT * FROM it_routine_logs WHERE id = ? LIMIT 1',
    [id],
    executor
  );
  return rows[0] || null;
}

async function createRoutineLog(data, executor = null) {
  const result = await query(
    `INSERT INTO it_routine_logs (
      form_code, log_date, log_time, item_name, department,
      status, operator_name, verifier_name, details_json, remark
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.form_code,
      data.log_date,
      data.log_time || null,
      data.item_name || null,
      data.department || null,
      data.status || 'NORMAL',
      data.operator_name,
      data.verifier_name || null,
      typeof data.details_json === 'object' ? JSON.stringify(data.details_json) : (data.details_json || '{}'),
      data.remark || null,
    ],
    executor
  );

  const insertId = result?.insertId || result?.lastInsertRowid;
  return findRoutineLogById(insertId, executor);
}

async function updateRoutineLog(id, data, executor = null) {
  const allowed = [
    'log_date',
    'log_time',
    'item_name',
    'department',
    'status',
    'operator_name',
    'verifier_name',
    'details_json',
    'remark',
  ];

  const sets = [];
  const params = [];

  for (const field of allowed) {
    if (data[field] !== undefined) {
      sets.push(`${field} = ?`);
      if (field === 'details_json' && typeof data[field] === 'object') {
        params.push(JSON.stringify(data[field]));
      } else {
        params.push(data[field]);
      }
    }
  }

  if (sets.length === 0) return findRoutineLogById(id, executor);

  sets.push("updated_at = datetime('now', 'localtime')");
  params.push(id);

  await query(
    `UPDATE it_routine_logs SET ${sets.join(', ')} WHERE id = ?`,
    params,
    executor
  );

  return findRoutineLogById(id, executor);
}

async function deleteRoutineLog(id, executor = null) {
  await query('DELETE FROM it_routine_logs WHERE id = ?', [id], executor);
  return true;
}

async function findSupportLogByRequestId(requestId, executor = null) {
  if (!requestId) return null;
  const rows = await query(
    "SELECT * FROM it_routine_logs WHERE form_code = 'F-COM-008' AND item_name = ? LIMIT 1",
    [String(requestId).trim()],
    executor
  );
  return rows[0] || null;
}

module.exports = {
  listRoutineLogs,
  countRoutineLogs,
  getSummaryCounts,
  findRoutineLogById,
  findSupportLogByRequestId,
  createRoutineLog,
  updateRoutineLog,
  deleteRoutineLog,
};
