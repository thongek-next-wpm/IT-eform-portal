const { ROLE_CODES } = require('../constants/portal');
const masterRepo = require('../repositories/masterRepo');
const ApiError = require('../utils/ApiError');

const IT_ACCESS_ROLES = new Set([
  ROLE_CODES.IT_OFFICER,
  ROLE_CODES.IT_HEAD,
  ROLE_CODES.IT_MANAGER,
  ROLE_CODES.ADMIN,
]);

function isItEmployeeRecord(emp) {
  if (!emp) return false;
  const roleCode = String(emp.role_code || '').trim().toUpperCase();
  if (IT_ACCESS_ROLES.has(roleCode)) return true;

  const deptCode = String(emp.department_code || '').trim().toUpperCase();
  if (deptCode === 'IT') return true;

  const deptName = String(emp.department_name_th || '').trim();
  return (
    deptName.includes('เทคโนโลยีสารสนเทศ') ||
    deptName.includes('สารสนเทศ') ||
    /\bIT\b/i.test(deptName)
  );
}

/**
 * Blocks identified non-IT department users from IT-only endpoints.
 * Set { requireIdentity: true } on strictly protected IT endpoints (e.g. /api/routine).
 */
function createItDepartmentGuard({ requireIdentity = false } = {}) {
  return async function requireItDepartment(req, _res, next) {
    try {
      let emp = null;
      if (req.actor?.empId) {
        emp = await masterRepo.findEmployeeById(req.actor.empId);
      } else if (req.actor?.empCode) {
        emp = await masterRepo.findEmployeeByCode(req.actor.empCode);
      }

      if (emp) {
        if (!isItEmployeeRecord(emp)) {
          return next(
            ApiError.forbidden('เฉพาะพนักงานแผนกไอที (IT) เท่านั้นที่เข้าใช้งานส่วนนี้ได้')
          );
        }
        req.user = emp;
        return next();
      }

      const hasExplicitIdentity = Boolean(
        req.authClaims ||
          req.actor?.empId ||
          req.actor?.empCode ||
          req.get('x-actor-role') ||
          req.get('x-role-code')
      );

      if (hasExplicitIdentity) {
        if (!IT_ACCESS_ROLES.has(String(req.actor?.roleCode || '').toUpperCase())) {
          return next(
            ApiError.forbidden('เฉพาะพนักงานแผนกไอที (IT) เท่านั้นที่เข้าใช้งานส่วนนี้ได้')
          );
        }
        return next();
      }

      if (requireIdentity) {
        return next(
          ApiError.forbidden('กรุณาเข้าสู่ระบบด้วยบัญชีแผนกไอที (IT) เพื่อเข้าใช้งานส่วนนี้')
        );
      }

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  IT_ACCESS_ROLES,
  isItEmployeeRecord,
  createItDepartmentGuard,
};
