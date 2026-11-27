const { query } = require('../config/db');

const EMPLOYEE_SELECT_COLUMNS = `
    e.id,
    e.emp_code,
    e.username,
    (CASE WHEN e.password_hash IS NOT NULL AND e.password_hash <> '' THEN 1 ELSE 0 END) AS has_password,
    e.title,
    e.first_name_th,
    e.last_name_th,
    e.nickname,
    e.first_name_en,
    e.last_name_en,
    e.position,
    e.department_id,
    d.code AS department_code,
    d.name_th AS department_name_th,
    d.division AS department_division,
    e.phone,
    e.email,
    e.role_id,
    r.role_code,
    r.role_name_th,
    r.permissions_json AS role_permissions_json,
    e.permissions_json,
    e.account_status,
    e.must_change_password,
    e.is_active,
    e.created_at,
    e.updated_at
`;

const EMPLOYEE_BASE_SELECT = `
  SELECT
    ${EMPLOYEE_SELECT_COLUMNS}
  FROM employees e
  INNER JOIN departments d ON d.id = e.department_id
  INNER JOIN roles r ON r.id = e.role_id
`;

const EMPLOYEE_AUTH_SELECT = `
  SELECT
    ${EMPLOYEE_SELECT_COLUMNS},
    e.password_hash
  FROM employees e
  INNER JOIN departments d ON d.id = e.department_id
  INNER JOIN roles r ON r.id = e.role_id
`;

async function findAllDepartments(executor = null) {
  return query(
    'SELECT id, code, name_th, division, created_at FROM departments ORDER BY id ASC',
    [],
    executor
  );
}

async function findDepartmentById(id, executor = null) {
  const rows = await query(
    'SELECT id, code, name_th, division, created_at FROM departments WHERE id = ? LIMIT 1',
    [id],
    executor
  );
  return rows[0] || null;
}

async function findDepartmentByIdentifier(identifier, executor = null) {
  if (identifier === undefined || identifier === null || identifier === '') return null;
  if (typeof identifier === 'number' || /^\d+$/.test(String(identifier).trim())) {
    const byId = await findDepartmentById(Number(identifier), executor);
    if (byId) return byId;
  }
  const text = String(identifier).trim();
  const rows = await query(
    'SELECT id, code, name_th, division, created_at FROM departments WHERE code = ? OR name_th = ? LIMIT 1',
    [text, text],
    executor
  );
  return rows[0] || null;
}

async function createDepartment({ code, name_th, division = null }, executor = null) {
  const result = await query(
    'INSERT INTO departments (code, name_th, division) VALUES (?, ?, ?)',
    [code, name_th, division],
    executor
  );
  return findDepartmentById(result.insertId, executor);
}

async function findAllRoles(executor = null) {
  return query(
    'SELECT id, role_code, role_name_th, description FROM roles ORDER BY id ASC',
    [],
    executor
  );
}

async function findRoleByCode(roleCode, executor = null) {
  if (!roleCode) return null;
  const rows = await query(
    'SELECT id, role_code, role_name_th, description FROM roles WHERE role_code = ? LIMIT 1',
    [String(roleCode).trim().toUpperCase()],
    executor
  );
  return rows[0] || null;
}

async function findEmployees(filters = {}, executor = null) {
  const conditions = [];
  const params = [];

  if (filters.departmentId) {
    conditions.push('e.department_id = ?');
    params.push(Number(filters.departmentId));
  }
  if (filters.roleCode) {
    conditions.push('r.role_code = ?');
    params.push(String(filters.roleCode).trim().toUpperCase());
  }
  if (filters.active !== undefined && filters.active !== null && filters.active !== '') {
    conditions.push('e.is_active = ?');
    params.push(filters.active === true || filters.active === 'true' || filters.active === '1' ? 1 : 0);
  }
  if (filters.accountStatus) {
    conditions.push('e.account_status = ?');
    params.push(String(filters.accountStatus).trim().toUpperCase());
  }
  if (filters.search) {
    const like = `%${String(filters.search).trim()}%`;
    conditions.push(
      '(e.emp_code LIKE ? OR e.username LIKE ? OR e.first_name_th LIKE ? OR e.last_name_th LIKE ? OR e.nickname LIKE ? OR e.email LIKE ?)'
    );
    params.push(like, like, like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return query(`${EMPLOYEE_BASE_SELECT} ${whereClause} ORDER BY e.id ASC`, params, executor);
}

async function findEmployeeById(id, executor = null) {
  const rows = await query(`${EMPLOYEE_BASE_SELECT} WHERE e.id = ? LIMIT 1`, [Number(id)], executor);
  return rows[0] || null;
}

async function findEmployeeByCode(empCode, executor = null) {
  if (!empCode) return null;
  const rows = await query(
    `${EMPLOYEE_BASE_SELECT} WHERE e.emp_code = ? LIMIT 1`,
    [String(empCode).trim()],
    executor
  );
  return rows[0] || null;
}

async function findEmployeeByUsername(username, executor = null) {
  if (!username) return null;
  const clean = String(username).trim().toLowerCase();
  if (!clean) return null;
  const rows = await query(
    `${EMPLOYEE_BASE_SELECT} WHERE LOWER(e.username) = ? LIMIT 1`,
    [clean],
    executor
  );
  return rows[0] || null;
}

async function findEmployeeAuthByIdentifier(identifier, executor = null) {
  if (!identifier) return null;
  const clean = String(identifier).trim().toLowerCase();
  if (!clean) return null;
  const rows = await query(
    `${EMPLOYEE_AUTH_SELECT}
     WHERE LOWER(e.username) = ? OR LOWER(e.emp_code) = ?
     LIMIT 1`,
    [clean, clean],
    executor
  );
  return rows[0] || null;
}

async function findEmployeeAuthById(id, executor = null) {
  const rows = await query(`${EMPLOYEE_AUTH_SELECT} WHERE e.id = ? LIMIT 1`, [Number(id)], executor);
  return rows[0] || null;
}

async function findEmployeeByFullName(fullName, executor = null) {
  if (!fullName) return null;
  const cleaned = String(fullName).trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;

  const rows = await query(
    `${EMPLOYEE_BASE_SELECT}
     WHERE TRIM(CONCAT(e.title, ' ', e.first_name_th, ' ', e.last_name_th)) = ?
        OR TRIM(CONCAT(e.title, e.first_name_th, ' ', e.last_name_th)) = ?
        OR TRIM(CONCAT(e.first_name_th, ' ', e.last_name_th)) = ?
     LIMIT 1`,
    [cleaned, cleaned, cleaned],
    executor
  );
  return rows[0] || null;
}

async function findFirstActiveEmployeeByRole(roleCode, executor = null) {
  if (!roleCode) return null;
  const rows = await query(
    `${EMPLOYEE_BASE_SELECT}
     WHERE r.role_code = ? AND e.is_active = TRUE
     ORDER BY e.id ASC
     LIMIT 1`,
    [String(roleCode).trim().toUpperCase()],
    executor
  );
  return rows[0] || null;
}

async function findFallbackActiveEmployee(executor = null) {
  const rows = await query(
    `${EMPLOYEE_BASE_SELECT} WHERE e.is_active = TRUE ORDER BY e.id ASC LIMIT 1`,
    [],
    executor
  );
  return rows[0] || null;
}

async function createEmployee(data, executor = null) {
  const cleanUsername = data.username ? String(data.username).trim() : null;
  const result = await query(
    `INSERT INTO employees (
      emp_code, username, password_hash, title, first_name_th, last_name_th, nickname,
      first_name_en, last_name_en, position, department_id,
      phone, email, role_id, is_active, account_status, must_change_password
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.emp_code,
      cleanUsername || null,
      data.password_hash || null,
      data.title || 'นาย',
      data.first_name_th,
      data.last_name_th,
      data.nickname || null,
      data.first_name_en || null,
      data.last_name_en || null,
      data.position || 'พนักงาน',
      data.department_id,
      data.phone || null,
      data.email || null,
      data.role_id,
      data.is_active !== undefined ? (data.is_active ? 1 : 0) : 1,
      data.account_status || 'ACTIVE',
      data.must_change_password ? 1 : 0,
    ],
    executor
  );
  return findEmployeeById(result.insertId, executor);
}

async function updateEmployee(id, data, executor = null) {
  const allowedFields = [
    'emp_code',
    'username',
    'password_hash',
    'title',
    'first_name_th',
    'last_name_th',
    'nickname',
    'first_name_en',
    'last_name_en',
    'position',
    'department_id',
    'phone',
    'email',
    'role_id',
    'account_status',
    'must_change_password',
    'is_active',
  ];

  const sets = [];
  const params = [];
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(data, field) && data[field] !== undefined) {
      sets.push(`${field} = ?`);
      if (field === 'is_active' || field === 'must_change_password') {
        params.push(data[field] ? 1 : 0);
      } else if (field === 'username') {
        const clean = data[field] ? String(data[field]).trim() : '';
        params.push(clean || null);
      } else {
        params.push(data[field]);
      }
    }
  }

  if (sets.length > 0) {
    params.push(Number(id));
    await query(`UPDATE employees SET ${sets.join(', ')} WHERE id = ?`, params, executor);
  }
  return findEmployeeById(id, executor);
}

module.exports = {
  findAllDepartments,
  findDepartmentById,
  findDepartmentByIdentifier,
  createDepartment,
  findAllRoles,
  findRoleByCode,
  findEmployees,
  findEmployeeById,
  findEmployeeByCode,
  findEmployeeByUsername,
  findEmployeeAuthByIdentifier,
  findEmployeeAuthById,
  findEmployeeByFullName,
  findFirstActiveEmployeeByRole,
  findFallbackActiveEmployee,
  createEmployee,
  updateEmployee,
};
