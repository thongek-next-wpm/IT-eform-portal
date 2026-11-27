const { query } = require('../config/db');

const ASSET_BASE_SELECT = `
  SELECT
    a.id,
    a.asset_code,
    a.serial_number,
    a.device_type,
    a.brand,
    a.model,
    a.department_id,
    d.code AS department_code,
    d.name_th AS department_name_th,
    a.current_holder_emp_id,
    e.emp_code AS holder_emp_code,
    TRIM(CONCAT_WS(' ', e.title, e.first_name_th, e.last_name_th)) AS holder_name_th,
    a.status,
    a.created_at
  FROM assets a
  LEFT JOIN departments d ON d.id = a.department_id
  LEFT JOIN employees e ON e.id = a.current_holder_emp_id
`;

async function findAssets(filters = {}, executor = null) {
  const conditions = [];
  const params = [];

  if (filters.status) {
    conditions.push('a.status = ?');
    params.push(String(filters.status).trim().toUpperCase());
  }
  if (filters.deviceType) {
    conditions.push('a.device_type = ?');
    params.push(String(filters.deviceType).trim());
  }
  if (filters.departmentId) {
    conditions.push('a.department_id = ?');
    params.push(Number(filters.departmentId));
  }
  if (filters.holderEmpId) {
    conditions.push('a.current_holder_emp_id = ?');
    params.push(Number(filters.holderEmpId));
  }
  if (filters.search) {
    const like = `%${String(filters.search).trim()}%`;
    conditions.push('(a.asset_code LIKE ? OR a.serial_number LIKE ? OR a.brand LIKE ? OR a.model LIKE ?)');
    params.push(like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return query(`${ASSET_BASE_SELECT} ${whereClause} ORDER BY a.id DESC`, params, executor);
}

async function findAssetById(id, executor = null) {
  const rows = await query(`${ASSET_BASE_SELECT} WHERE a.id = ? LIMIT 1`, [Number(id)], executor);
  return rows[0] || null;
}

async function findAssetByCode(assetCode, executor = null) {
  if (!assetCode) return null;
  const rows = await query(
    `${ASSET_BASE_SELECT} WHERE a.asset_code = ? LIMIT 1`,
    [String(assetCode).trim()],
    executor
  );
  return rows[0] || null;
}

async function findAssetBySerial(serialNumber, executor = null) {
  if (!serialNumber) return null;
  const rows = await query(
    `${ASSET_BASE_SELECT} WHERE a.serial_number = ? LIMIT 1`,
    [String(serialNumber).trim()],
    executor
  );
  return rows[0] || null;
}

async function createAsset(data, executor = null) {
  const result = await query(
    `INSERT INTO assets (
      asset_code, serial_number, device_type, brand, model,
      department_id, current_holder_emp_id, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.asset_code,
      data.serial_number,
      data.device_type,
      data.brand,
      data.model,
      data.department_id ?? null,
      data.current_holder_emp_id ?? null,
      data.status || 'ACTIVE',
    ],
    executor
  );
  return findAssetById(result.insertId, executor);
}

async function updateAsset(id, data, executor = null) {
  const allowedFields = [
    'asset_code',
    'serial_number',
    'device_type',
    'brand',
    'model',
    'department_id',
    'current_holder_emp_id',
    'status',
  ];

  const sets = [];
  const params = [];
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(data, field) && data[field] !== undefined) {
      sets.push(`${field} = ?`);
      params.push(data[field]);
    }
  }

  if (sets.length > 0) {
    params.push(Number(id));
    await query(`UPDATE assets SET ${sets.join(', ')} WHERE id = ?`, params, executor);
  }
  return findAssetById(id, executor);
}

async function deleteAsset(id, executor = null) {
  const result = await query('DELETE FROM assets WHERE id = ?', [Number(id)], executor);
  return result.affectedRows > 0;
}

async function syncAssetMatch({ assetCode, serialNumber, updates }, executor = null) {
  let asset = null;
  if (assetCode) {
    asset = await findAssetByCode(assetCode, executor);
  }
  if (!asset && serialNumber) {
    asset = await findAssetBySerial(serialNumber, executor);
  }
  if (!asset) return null;
  return updateAsset(asset.id, updates, executor);
}

module.exports = {
  findAssets,
  findAssetById,
  findAssetByCode,
  findAssetBySerial,
  createAsset,
  updateAsset,
  deleteAsset,
  syncAssetMatch,
};
