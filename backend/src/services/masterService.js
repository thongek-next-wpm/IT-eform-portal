const { withTransaction } = require('../config/db');
const { FORM_CATALOG, AUDIT_ACTIONS, ROLE_CODES, HOSPITAL_INFO, F_COM_CATALOG } = require('../constants/portal');
const masterRepo = require('../repositories/masterRepo');
const workflowAuditRepo = require('../repositories/workflowAuditRepo');
const { hashSecretIfProvided, isMaskedOrEmpty } = require('../utils/crypto');
const { ensureAuthBootstrap, DEFAULT_ROLE_PERMISSIONS } = require('./authBootstrap');
const {
  getEffectiveAccountStatus,
  getAccountStatusLabel,
  resolveEmployeeAccountState,
} = require('../utils/accountStatus');
const ApiError = require('../utils/ApiError');

function parsePermissionList(raw) {
  if (!raw) return null;
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed)) {
      return parsed.map((p) => String(p).trim()).filter(Boolean);
    }
  } catch (_err) {
    return null;
  }
  return null;
}

function formatEmployee(row) {
  if (!row) return null;
  const fullNameTh = [row.title, row.first_name_th, row.last_name_th].filter(Boolean).join(' ').trim();
  const accountStatus = getEffectiveAccountStatus(row);
  const customPerms = parsePermissionList(row.permissions_json);
  const rolePerms =
    parsePermissionList(row.role_permissions_json) ||
    DEFAULT_ROLE_PERMISSIONS[String(row.role_code || '').toUpperCase()] ||
    [];
  return {
    id: row.id,
    empId: row.emp_code,
    empCode: row.emp_code,
    username: row.username || '',
    hasPassword: Boolean(row.has_password || row.password_hash),
    mustChangePassword: Number(row.must_change_password) === 1 || row.must_change_password === true,
    title: row.title,
    firstNameTh: row.first_name_th,
    lastNameTh: row.last_name_th,
    fullNameTh,
    nickname: row.nickname || '',
    firstNameEn: row.first_name_en || '',
    lastNameEn: row.last_name_en || '',
    position: row.position,
    departmentId: row.department_id,
    departmentCode: row.department_code,
    department: row.department_name_th,
    division: row.department_division || '',
    phone: row.phone || '',
    email: row.email || '',
    roleId: row.role_id,
    role: row.role_code,
    roleCode: row.role_code,
    roleNameTh: row.role_name_th,
    hasCustomPermissions: Array.isArray(customPerms),
    permissions: Array.isArray(customPerms) ? customPerms : rolePerms,
    accountStatus,
    accountStatusLabel: getAccountStatusLabel(accountStatus),
    isActive: accountStatus === 'ACTIVE' && Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatDepartment(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code,
    nameTh: row.name_th,
    division: row.division || '',
    createdAt: row.created_at,
  };
}

async function listDepartments() {
  const rows = await masterRepo.findAllDepartments();
  return rows.map(formatDepartment);
}

async function createDepartment(payload) {
  const code = String(payload.code || '').trim().toUpperCase();
  const nameTh = String(payload.nameTh ?? payload.name_th ?? '').trim();
  const division = payload.division ? String(payload.division).trim() : null;

  if (!code || !nameTh) {
    throw ApiError.badRequest('กรุณาระบุรหัสแผนก (code) และชื่อแผนกภาษาไทย (nameTh)');
  }

  const existing = await masterRepo.findDepartmentByIdentifier(code);
  if (existing) {
    throw ApiError.conflict(`รหัสแผนก ${code} มีอยู่ในระบบแล้ว`);
  }

  const created = await masterRepo.createDepartment({ code, name_th: nameTh, division });
  return formatDepartment(created);
}

async function listRoles() {
  const rows = await masterRepo.findAllRoles();
  return rows.map((r) => ({
    id: r.id,
    roleCode: r.role_code,
    roleNameTh: r.role_name_th,
    description: r.description || '',
  }));
}

async function listEmployees(filters = {}) {
  await ensureAuthBootstrap();
  const rows = await masterRepo.findEmployees(filters);
  return rows.map(formatEmployee);
}

async function getEmployee(idOrCode) {
  await ensureAuthBootstrap();
  let row = null;
  if (/^\d+$/.test(String(idOrCode).trim())) {
    row = await masterRepo.findEmployeeById(Number(idOrCode));
  }
  if (!row) {
    row = await masterRepo.findEmployeeByCode(idOrCode);
  }
  if (!row) {
    throw ApiError.notFound(`ไม่พบข้อมูลพนักงาน: ${idOrCode}`);
  }
  return formatEmployee(row);
}

async function resolveDepartmentForWrite(conn, { departmentId, departmentCode, departmentName, fallbackId = null }) {
  if (departmentId !== undefined && departmentId !== null && departmentId !== '') {
    const dept = await masterRepo.findDepartmentById(Number(departmentId), conn);
    if (!dept) {
      throw ApiError.badRequest(`ไม่พบข้อมูลแผนกรหัส id=${departmentId}`);
    }
    return dept;
  }

  const textIdentifier = departmentCode || departmentName;
  if (textIdentifier) {
    const dept = await masterRepo.findDepartmentByIdentifier(textIdentifier, conn);
    if (dept) return dept;
  }

  if (fallbackId) {
    const fallback = await masterRepo.findDepartmentById(fallbackId, conn);
    if (fallback) return fallback;
  }

  const allDepts = await masterRepo.findAllDepartments(conn);
  if (allDepts.length === 0) {
    throw ApiError.badRequest('ไม่พบข้อมูลแผนกตั้งต้นในฐานข้อมูล (departments)');
  }
  return allDepts[0];
}

async function resolveActorEmployee(conn, actorContext = {}) {
  if (actorContext.empId) {
    const byId = await masterRepo.findEmployeeById(actorContext.empId, conn);
    if (byId) return byId;
  }
  if (actorContext.empCode) {
    const byCode = await masterRepo.findEmployeeByCode(actorContext.empCode, conn);
    if (byCode) return byCode;
  }
  const roleCode = actorContext.roleCode || ROLE_CODES.REQUESTER;
  const byRole = await masterRepo.findFirstActiveEmployeeByRole(roleCode, conn);
  if (byRole) return byRole;

  const fallback = await masterRepo.findFallbackActiveEmployee(conn);
  if (!fallback) {
    throw ApiError.badRequest('ไม่พบข้อมูลพนักงานตั้งต้นในฐานข้อมูล (employees)');
  }
  return fallback;
}

async function resolveRequesterEmployee(conn, payload = {}, formData = {}, actorEmp = null, dept = null) {
  const explicitId = payload.requesterId ?? payload.requester_id;
  if (explicitId !== undefined && explicitId !== null && explicitId !== '') {
    const emp = await masterRepo.findEmployeeById(Number(explicitId), conn);
    if (!emp) {
      throw ApiError.badRequest(`ไม่พบข้อมูลพนักงานผู้ขอ id=${explicitId}`);
    }
    return emp;
  }

  const empCode =
    payload.requesterEmpCode ??
    payload.requesterEmpId ??
    payload.empCode ??
    formData.empId ??
    formData.emp_code;

  if (empCode && String(empCode).trim()) {
    const existing = await masterRepo.findEmployeeByCode(empCode, conn);
    if (existing) return existing;

    // For Form 001 (new hire / transfer) or explicit new employee details, register into employees table
    const firstNameTh = String(formData.firstNameTh ?? formData.first_name_th ?? '').trim();
    const lastNameTh = String(formData.lastNameTh ?? formData.last_name_th ?? '').trim();
    if (firstNameTh && lastNameTh) {
      const requesterRole = await masterRepo.findRoleByCode(ROLE_CODES.REQUESTER, conn);
      const targetDept = dept || (await resolveDepartmentForWrite(conn, { departmentName: formData.department }));
      if (requesterRole && targetDept) {
        return masterRepo.createEmployee(
          {
            emp_code: String(empCode).trim(),
            title: String(formData.title || 'นาย').trim(),
            first_name_th: firstNameTh,
            last_name_th: lastNameTh,
            nickname: formData.nickname || null,
            first_name_en: formData.firstNameEn || null,
            last_name_en: formData.lastNameEn || null,
            position: String(formData.position || 'พนักงาน').trim(),
            department_id: targetDept.id,
            phone: formData.mobile || formData.phone || null,
            email: formData.email || null,
            role_id: requesterRole.id,
            account_status: 'ACTIVE',
            is_active: true,
            must_change_password: 1,
          },
          conn
        );
      }
    }
  }

  const nameCandidates = [
    payload.requesterName,
    formData.name,
    formData.employeeName,
    formData.userFullName,
    formData.firstNameTh && formData.lastNameTh
      ? `${formData.title || ''} ${formData.firstNameTh} ${formData.lastNameTh}`.trim()
      : null,
  ].filter(Boolean);

  for (const name of nameCandidates) {
    const matched = await masterRepo.findEmployeeByFullName(name, conn);
    if (matched) return matched;
  }

  if (actorEmp) return actorEmp;

  const fallback = await masterRepo.findFallbackActiveEmployee(conn);
  if (!fallback) {
    throw ApiError.badRequest('ไม่พบข้อมูลพนักงานในฐานข้อมูล (employees)');
  }
  return fallback;
}

async function validateUsernameAndHashPassword({ username, password, excludeEmpId = null, conn = null }) {
  let normalizedUsername;
  if (username !== undefined) {
    const clean = username === null ? '' : String(username).trim();
    if (!clean) {
      normalizedUsername = null;
    } else {
      if (clean.length < 3 || /\s/.test(clean)) {
        throw ApiError.badRequest('ชื่อผู้ใช้ (User) ต้องมีอย่างน้อย 3 ตัวอักษร และห้ามมีเว้นวรรค');
      }
      const existingUser = await masterRepo.findEmployeeByUsername(clean, conn);
      if (existingUser && existingUser.id !== excludeEmpId) {
        throw ApiError.conflict(`ชื่อผู้ใช้ "${clean}" ถูกใช้งานแล้ว`);
      }
      normalizedUsername = clean;
    }
  }

  let passwordHash;
  if (password !== undefined && !isMaskedOrEmpty(password)) {
    const rawPw = String(password);
    if (rawPw.length < 6) {
      throw ApiError.badRequest('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
    }
    passwordHash = await hashSecretIfProvided(rawPw);
  }

  return { normalizedUsername, passwordHash };
}

async function createEmployee(payload, actorContext = {}, meta = {}) {
  await ensureAuthBootstrap();
  const empCode = String(payload.empCode ?? payload.emp_code ?? '').trim();
  const title = String(payload.title || 'นาย').trim();
  const firstNameTh = String(payload.firstNameTh ?? payload.first_name_th ?? '').trim();
  const lastNameTh = String(payload.lastNameTh ?? payload.last_name_th ?? '').trim();
  const position = String(payload.position || '').trim();

  if (!empCode || !firstNameTh || !lastNameTh || !position) {
    throw ApiError.badRequest('กรุณาระบุ empCode, firstNameTh, lastNameTh และ position ให้ครบถ้วน');
  }

  const firstNameEn = String(payload.firstNameEn ?? payload.first_name_en ?? '').trim();
  const lastNameEn = String(payload.lastNameEn ?? payload.last_name_en ?? '').trim();
  let candidateUsername = payload.username;
  if ((!candidateUsername || !String(candidateUsername).trim()) && firstNameEn) {
    const fn = firstNameEn.replace(/[^A-Za-z0-9]/g, '');
    const ln = lastNameEn.replace(/[^A-Za-z0-9]/g, '');
    if (fn) {
      const formattedFn = fn.charAt(0).toUpperCase() + fn.slice(1).toLowerCase();
      candidateUsername = ln ? `${formattedFn}.${ln.charAt(0).toUpperCase()}` : formattedFn;
    }
  }

  return withTransaction(async (conn) => {
    const existing = await masterRepo.findEmployeeByCode(empCode, conn);
    if (existing) {
      throw ApiError.conflict(`รหัสพนักงาน ${empCode} มีอยู่ในระบบแล้ว`);
    }

    const { normalizedUsername, passwordHash } = await validateUsernameAndHashPassword({
      username: candidateUsername,
      password: payload.password,
      conn,
    });

    const dept = await resolveDepartmentForWrite(conn, {
      departmentId: payload.departmentId ?? payload.department_id,
      departmentCode: payload.departmentCode ?? payload.department_code,
      departmentName: payload.department ?? payload.departmentName,
    });

    const actorRole = String(actorContext?.role || actorContext?.roleCode || '').trim().toUpperCase();
    const roleCode =
      actorRole === ROLE_CODES.HR
        ? ROLE_CODES.REQUESTER
        : String(payload.roleCode ?? payload.role ?? ROLE_CODES.REQUESTER).trim().toUpperCase();
    const role = await masterRepo.findRoleByCode(roleCode, conn);
    if (!role) {
      throw ApiError.badRequest(`ไม่พบบทบาทผู้ใช้งาน: ${roleCode}`);
    }

    const accountState = resolveEmployeeAccountState({
      accountStatus: payload.accountStatus ?? payload.account_status,
      isActive: payload.isActive !== undefined ? payload.isActive : payload.is_active,
      currentStatus: 'ACTIVE',
      currentIsActive: 1,
    });
    const defaultPasswordHash = passwordHash ? null : await hashSecretIfProvided('Imh@2569');

    const created = await masterRepo.createEmployee(
      {
        emp_code: empCode,
        username: normalizedUsername ?? null,
        password_hash: passwordHash ?? defaultPasswordHash,
        title,
        first_name_th: firstNameTh,
        last_name_th: lastNameTh,
        nickname: payload.nickname ?? null,
        first_name_en: payload.firstNameEn ?? payload.first_name_en ?? null,
        last_name_en: payload.lastNameEn ?? payload.last_name_en ?? null,
        position,
        department_id: dept.id,
        phone: payload.phone ?? null,
        email: payload.email ?? null,
        role_id: role.id,
        account_status: accountState.account_status,
        is_active: accountState.is_active,
        // บัญชีที่ IT/Admin สร้างให้ ต้องตั้งรหัสผ่านใหม่เองเมื่อเข้าสู่ระบบครั้งแรก
        must_change_password: 1,
      },
      conn
    );

    const actorEmp = await resolveActorEmployee(conn, actorContext);
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.EMPLOYEE_CREATE,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: { empCode: created.emp_code, id: created.id, username: created.username || null },
      },
      conn
    );

    return formatEmployee(created);
  });
}

async function updateEmployee(idOrCode, payload, actorContext = {}, meta = {}) {
  await ensureAuthBootstrap();
  const actorRole = String(actorContext?.role || actorContext?.roleCode || '').trim().toUpperCase();
  if (actorRole === ROLE_CODES.HR) {
    if (payload.roleCode !== undefined || payload.role !== undefined) {
      throw ApiError.forbidden('สิทธิ์ HR ไม่สามารถแก้ไขระดับสิทธิ์ผู้ใช้งานได้');
    }
    if (payload.resetDefaultPassword || (payload.password !== undefined && !isMaskedOrEmpty(payload.password))) {
      throw ApiError.forbidden('สิทธิ์ HR ไม่สามารถรีเซ็ตหรือเปลี่ยนรหัสผ่านพนักงานได้');
    }
  }
  return withTransaction(async (conn) => {
    let target = null;
    if (/^\d+$/.test(String(idOrCode).trim())) {
      target = await masterRepo.findEmployeeById(Number(idOrCode), conn);
    }
    if (!target) {
      target = await masterRepo.findEmployeeByCode(idOrCode, conn);
    }
    if (!target) {
      throw ApiError.notFound(`ไม่พบข้อมูลพนักงาน: ${idOrCode}`);
    }

    const { normalizedUsername, passwordHash } = await validateUsernameAndHashPassword({
      username: payload.username,
      password: payload.password,
      excludeEmpId: target.id,
      conn,
    });

    const updates = {};
    if (normalizedUsername !== undefined) updates.username = normalizedUsername;
    if (passwordHash !== undefined) {
      updates.password_hash = passwordHash;
    } else if (payload.resetDefaultPassword) {
      updates.password_hash = await hashSecretIfProvided('Imh@2569');
    }
    if (updates.password_hash !== undefined) {
      // IT/Admin ตั้งหรือรีเซ็ตรหัสผ่านให้ทุกบัญชี -> ผู้ใช้ต้องตั้งรหัสผ่านใหม่เองเมื่อเข้าสู่ระบบครั้งถัดไป
      updates.must_change_password = 1;
    }
    if (payload.title !== undefined) updates.title = payload.title;
    if (payload.firstNameTh !== undefined || payload.first_name_th !== undefined) {
      updates.first_name_th = payload.firstNameTh ?? payload.first_name_th;
    }
    if (payload.lastNameTh !== undefined || payload.last_name_th !== undefined) {
      updates.last_name_th = payload.lastNameTh ?? payload.last_name_th;
    }
    if (payload.nickname !== undefined) updates.nickname = payload.nickname;
    if (payload.firstNameEn !== undefined || payload.first_name_en !== undefined) {
      updates.first_name_en = payload.firstNameEn ?? payload.first_name_en;
    }
    if (payload.lastNameEn !== undefined || payload.last_name_en !== undefined) {
      updates.last_name_en = payload.lastNameEn ?? payload.last_name_en;
    }
    if (payload.position !== undefined) updates.position = payload.position;
    if (payload.phone !== undefined) updates.phone = payload.phone;
    if (payload.email !== undefined) updates.email = payload.email;
    if (
      payload.accountStatus !== undefined ||
      payload.account_status !== undefined ||
      payload.isActive !== undefined ||
      payload.is_active !== undefined
    ) {
      const nextState = resolveEmployeeAccountState({
        accountStatus: payload.accountStatus ?? payload.account_status,
        isActive: payload.isActive !== undefined ? payload.isActive : payload.is_active,
        currentStatus: target.account_status,
        currentIsActive: target.is_active,
      });
      updates.account_status = nextState.account_status;
      updates.is_active = nextState.is_active;
    }

    if (payload.departmentId || payload.department_id || payload.departmentCode || payload.department) {
      const dept = await resolveDepartmentForWrite(conn, {
        departmentId: payload.departmentId ?? payload.department_id,
        departmentCode: payload.departmentCode ?? payload.department_code,
        departmentName: payload.department ?? payload.departmentName,
      });
      updates.department_id = dept.id;
    }

    if (payload.roleCode || payload.role) {
      const roleCode = String(payload.roleCode ?? payload.role).trim().toUpperCase();
      const role = await masterRepo.findRoleByCode(roleCode, conn);
      if (!role) {
        throw ApiError.badRequest(`ไม่พบบทบาทผู้ใช้งาน: ${roleCode}`);
      }
      updates.role_id = role.id;
    }

    const updated = await masterRepo.updateEmployee(target.id, updates, conn);
    const actorEmp = await resolveActorEmployee(conn, actorContext);
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.EMPLOYEE_UPDATE,
        actor_emp_id: actorEmp?.id ?? null,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          empCode: updated.emp_code,
          updatedFields: Object.keys(updates).map((k) => (k === 'password_hash' ? 'password' : k)),
        },
      },
      conn
    );

    return formatEmployee(updated);
  });
}

async function getBootstrapData() {
  await ensureAuthBootstrap();
  const [departments, roles, employees] = await Promise.all([
    listDepartments(),
    listRoles(),
    listEmployees({ active: true }),
  ]);

  return {
    departments,
    roles,
    employees,
    hospitalInfo: HOSPITAL_INFO,
    formCatalog: FORM_CATALOG,
    fComCatalog: F_COM_CATALOG,
  };
}

module.exports = {
  formatEmployee,
  formatDepartment,
  listDepartments,
  createDepartment,
  listRoles,
  listEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  getBootstrapData,
  validateUsernameAndHashPassword,
  resolveDepartmentForWrite,
  resolveActorEmployee,
  resolveRequesterEmployee,
};
