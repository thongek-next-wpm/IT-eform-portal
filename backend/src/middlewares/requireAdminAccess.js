const { ROLE_CODES } = require('../constants/portal');
const masterRepo = require('../repositories/masterRepo');
const { ensureAuthBootstrap } = require('../services/authBootstrap');
const { isEmployeeActiveRow, getBlockedAccountMessage } = require('../utils/accountStatus');
const ApiError = require('../utils/ApiError');

const READ_ADMIN_ROLES = new Set([
  ROLE_CODES.ADMIN,
  ROLE_CODES.IT_MANAGER,
  ROLE_CODES.IT_HEAD,
  ROLE_CODES.IT_OFFICER,
  ROLE_CODES.EXECUTIVE,
  ROLE_CODES.AUDIT,
]);

const WRITE_ADMIN_ROLES = new Set([
  ROLE_CODES.ADMIN,
  ROLE_CODES.IT_MANAGER,
  ROLE_CODES.IT_HEAD,
  ROLE_CODES.IT_OFFICER,
  ROLE_CODES.EXECUTIVE,
]);

const READ_ADMIN_PERMISSIONS = new Set(['db_viewer', 'audit_tracker', 'it_action']);

function parsePermissionList(raw) {
  if (!raw) return [];
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return Array.isArray(parsed)
      ? parsed.map((item) => String(item || '').trim()).filter(Boolean)
      : [];
  } catch (_err) {
    return [];
  }
}

function isItDepartmentEmployee(emp) {
  if (!emp) return false;
  const deptCode = String(emp.department_code || '').trim().toUpperCase();
  if (deptCode === 'IT') return true;
  const deptName = String(emp.department_name_th || '').trim();
  return (
    deptName.includes('เทคโนโลยีสารสนเทศ') ||
    deptName.includes('สารสนเทศ') ||
    /\bIT\b/i.test(deptName)
  );
}

function hasReadAdminPermission(emp) {
  if (!emp) return false;
  const customPerms = parsePermissionList(emp.permissions_json);
  const effectivePerms =
    customPerms.length > 0 ? customPerms : parsePermissionList(emp.role_permissions_json);
  return effectivePerms.some((perm) => READ_ADMIN_PERMISSIONS.has(perm));
}

function createAdminAccessGuard({ requireWrite = false } = {}) {
  return async function requireAdminAccess(req, _res, next) {
    try {
      await ensureAuthBootstrap();

      const hasAuthClaims = Boolean(
        req.authClaims &&
          (req.authClaims.sub || req.authClaims.empCode || req.authClaims.roleCode)
      );
      const rawHeaderEmpId = req.get('x-actor-emp-id');
      const headerEmpId =
        rawHeaderEmpId && /^\d+$/.test(String(rawHeaderEmpId).trim())
          ? Number(rawHeaderEmpId)
          : null;
      const headerEmpCode =
        String(req.get('x-actor-emp-code') || req.get('x-emp-code') || '').trim() || null;
      const headerRoleCode =
        String(req.get('x-actor-role') || req.get('x-role-code') || '')
          .trim()
          .toUpperCase() || null;

      const hasExplicitIdentity = Boolean(
        hasAuthClaims || headerEmpId || headerEmpCode || headerRoleCode
      );
      if (!hasExplicitIdentity) {
        return next(
          ApiError.unauthorized('กรุณาเข้าสู่ระบบเพื่อเข้าถึงระบบจัดการหลังบ้าน (Admin)')
        );
      }

      const explicitEmpId = req.authClaims?.sub ?? headerEmpId ?? null;
      const explicitEmpCode = req.authClaims?.empCode || headerEmpCode || null;

      let emp = null;
      if (explicitEmpId) {
        emp = await masterRepo.findEmployeeById(explicitEmpId);
      } else if (explicitEmpCode) {
        emp = await masterRepo.findEmployeeByCode(explicitEmpCode);
      }

      if ((hasAuthClaims || explicitEmpId !== null || explicitEmpCode !== null) && !emp) {
        return next(ApiError.unauthorized('ไม่พบข้อมูลบัญชีผู้ใช้งานหรือเซสชันหมดอายุ'));
      }

      if (emp) {
        if (!isEmployeeActiveRow(emp)) {
          return next(ApiError.forbidden(getBlockedAccountMessage(emp)));
        }
        if (hasAuthClaims && Number(emp.must_change_password) === 1) {
          return next(
            ApiError.forbidden(
              'กรุณาตั้งรหัสผ่านใหม่ก่อนเข้าใช้งานระบบหลังบ้าน',
              'PASSWORD_CHANGE_REQUIRED'
            )
          );
        }
      }

      const effectiveRoleCode = emp
        ? String(emp.role_code || '').trim().toUpperCase()
        : String(req.authClaims?.roleCode || headerRoleCode || '').trim().toUpperCase();

      // Security invariant: evaluate AUDIT read-only restriction BEFORE IT department or permission fallback
      if (effectiveRoleCode === ROLE_CODES.AUDIT) {
        if (requireWrite) {
          return next(
            ApiError.forbidden(
              'สิทธิ์ผู้ตรวจสอบ (Audit) สามารถดูข้อมูลได้อย่างเดียว ไม่อนุญาตให้แก้ไขหรือดำเนินการ'
            )
          );
        }
        req.user = emp || null;
        req.actor = {
          empId: emp ? emp.id : explicitEmpId,
          empCode: emp ? emp.emp_code : explicitEmpCode,
          username: emp ? emp.username || null : req.authClaims?.username || null,
          roleCode: effectiveRoleCode,
        };
        return next();
      }

      if (requireWrite) {
        if (!WRITE_ADMIN_ROLES.has(effectiveRoleCode)) {
          return next(
            ApiError.forbidden(
              'เฉพาะผู้ดูแลระบบหรือเจ้าหน้าที่/ผู้บริหารฝ่าย IT เท่านั้นที่ดำเนินการส่วนนี้ได้'
            )
          );
        }
      } else {
        const allowedRead =
          READ_ADMIN_ROLES.has(effectiveRoleCode) ||
          (emp && (isItDepartmentEmployee(emp) || hasReadAdminPermission(emp)));
        if (!allowedRead) {
          return next(
            ApiError.forbidden('ไม่มีสิทธิ์เข้าถึงศูนย์ควบคุมและสาธิตระบบหลังบ้าน')
          );
        }
      }

      req.user = emp || null;
      req.actor = {
        empId: emp ? emp.id : explicitEmpId,
        empCode: emp ? emp.emp_code : explicitEmpCode,
        username: emp ? emp.username || null : req.authClaims?.username || null,
        roleCode: effectiveRoleCode,
      };
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  READ_ADMIN_ROLES,
  WRITE_ADMIN_ROLES,
  READ_ADMIN_PERMISSIONS,
  createAdminAccessGuard,
};
