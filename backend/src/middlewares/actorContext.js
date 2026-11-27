const env = require('../config/env');
const { VALID_ROLE_CODES, ROLE_CODES } = require('../constants/portal');
const { verifyAuthToken, extractRequestToken } = require('../utils/token');
const ApiError = require('../utils/ApiError');

function actorContextMiddleware(req, _res, next) {
  const bearerOrCookieToken = extractRequestToken(req, [env.authCookieName, env.dbCookieName]);
  const verifiedClaims = bearerOrCookieToken ? verifyAuthToken(bearerOrCookieToken) : null;

  if (verifiedClaims) {
    req.authClaims = verifiedClaims;
  }

  const headerRole = req.get('x-actor-role') || req.get('x-role-code');
  const bodyRole = req.body && (req.body.actorRole || req.body.roleCode);
  const rawRole = verifiedClaims?.roleCode || headerRole || bodyRole || null;

  let roleCode = null;
  if (rawRole) {
    const normalized = String(rawRole).trim().toUpperCase();
    if (!VALID_ROLE_CODES.includes(normalized)) {
      return next(
        ApiError.badRequest(
          `บทบาทผู้ใช้งาน (role) ไม่ถูกต้อง: ${rawRole} (ต้องเป็น ${VALID_ROLE_CODES.join(', ')})`
        )
      );
    }
    roleCode = normalized;
  } else {
    roleCode = ROLE_CODES.REQUESTER;
  }

  const rawEmpId =
    verifiedClaims?.sub ??
    req.get('x-actor-emp-id') ??
    (req.body && req.body.actorEmpId);
  const empId = rawEmpId && /^\d+$/.test(String(rawEmpId).trim()) ? Number(rawEmpId) : null;
  const empCode =
    verifiedClaims?.empCode ||
    req.get('x-actor-emp-code') ||
    req.get('x-emp-code') ||
    (req.body && req.body.actorEmpCode) ||
    null;

  req.actor = {
    empId,
    empCode: empCode ? String(empCode).trim() : null,
    username: verifiedClaims?.username || null,
    roleCode,
  };

  req.requestMeta = {
    ipAddress: req.ip || req.socket?.remoteAddress || null,
    userAgent: req.get('user-agent') || null,
  };

  return next();
}

module.exports = actorContextMiddleware;
