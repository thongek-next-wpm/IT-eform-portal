const env = require("../config/env");
const { withTransaction } = require("../config/db");
const { AUDIT_ACTIONS, ROLE_CODES } = require("../constants/portal");
const masterRepo = require("../repositories/masterRepo");
const workflowAuditRepo = require("../repositories/workflowAuditRepo");
const { verifySecret } = require("../utils/crypto");
const {
  signAuthToken,
  verifyAuthToken,
  extractRequestToken,
} = require("../utils/token");
const {
  formatEmployee,
  resolveDepartmentForWrite,
  validateUsernameAndHashPassword,
} = require("./masterService");
const { ensureAuthBootstrap } = require("./authBootstrap");
const {
  ACCOUNT_STATUSES,
  getBlockedAccountMessage,
  isEmployeeActiveRow,
} = require("../utils/accountStatus");
const ApiError = require("../utils/ApiError");

const DB_ADMIN_ROLES = new Set([
  ROLE_CODES.HR,
  ROLE_CODES.AUDIT,
  ROLE_CODES.IT_OFFICER,
  ROLE_CODES.IT_HEAD,
  ROLE_CODES.IT_MANAGER,
  ROLE_CODES.EXECUTIVE,
  ROLE_CODES.ADMIN,
]);

const DB_BACKEND_PERMISSIONS = [
  "db_viewer",
  "manage_users",
  "it_action",
  "routine_logs",
  "audit_trails",
  "helpdesk_chat",
  "view_all_requests",
];

function hasDbViewerAccess(user) {
  if (!user) return false;
  if (Array.isArray(user.permissions) && user.permissions.length > 0) {
    return user.permissions.some((p) => DB_BACKEND_PERMISSIONS.includes(p));
  }
  return DB_ADMIN_ROLES.has(user.roleCode);
}

const ADMIN_PRIVILEGE_ROLES = new Set([
  ROLE_CODES.IT_HEAD,
  ROLE_CODES.IT_MANAGER,
  ROLE_CODES.EXECUTIVE,
  ROLE_CODES.ADMIN,
]);

function issueTokenForEmployee(empRow, expiresInSeconds = 43200) {
  return signAuthToken(
    {
      sub: empRow.id,
      empCode: empRow.emp_code,
      username: empRow.username || null,
      roleCode: empRow.role_code,
    },
    { expiresInSeconds },
  );
}

async function resolveVerifiedSessionUser(
  req,
  { cookieNames = [env.authCookieName] } = {},
) {
  const token = extractRequestToken(req, cookieNames);
  if (!token) return null;

  const claims = verifyAuthToken(token);
  if (!claims || !claims.sub) return null;

  await ensureAuthBootstrap();
  const row = await masterRepo.findEmployeeById(claims.sub);
  if (!isEmployeeActiveRow(row)) return null;

  return { token, claims, row, user: formatEmployee(row) };
}

async function login(payload = {}, meta = {}, { requireAdmin = false } = {}) {
  await ensureAuthBootstrap();

  const rawId =
    payload.identifier ??
    payload.username ??
    payload.empCode ??
    payload.emp_code ??
    "";
  const identifier = String(rawId).trim();
  const password =
    payload.password !== undefined && payload.password !== null
      ? String(payload.password)
      : "";

  if (!identifier || !password) {
    throw ApiError.badRequest(
      "กรุณากรอกชื่อผู้ใช้ (หรือรหัสพนักงาน) และรหัสผ่าน",
    );
  }

  const empRow = await masterRepo.findEmployeeAuthByIdentifier(identifier);
  if (!empRow) {
    throw ApiError.unauthorized("ไม่พบรหัสพนักงานหรือชื่อผู้ใช้ (User) นี้ หรือรหัสผ่านไม่ถูกต้อง");
  }

  if (!isEmployeeActiveRow(empRow)) {
    throw ApiError.forbidden(getBlockedAccountMessage(empRow));
  }

  if (!empRow.password_hash) {
    if (password !== "Imh@2569" && !(empRow.username === "admin" && password.toLowerCase() === "admin1234")) {
      throw ApiError.unauthorized(
        "รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง (หรือบัญชีนี้ยังไม่ได้ตั้งรหัสผ่าน)",
      );
    }
  } else {
    const matched = await verifySecret(password, empRow.password_hash);
    if (!matched) {
      throw ApiError.unauthorized("รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง");
    }
  }

  const formattedUser = formatEmployee(empRow);
  if (requireAdmin && !hasDbViewerAccess(formattedUser)) {
    throw ApiError.forbidden(
      "บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบหลังบ้าน (กรุณาเปิดสิทธิ์การใช้งานในตารางสิทธิ์ผู้ใช้งาน)",
    );
  }

  const token = issueTokenForEmployee(empRow);

  // บัญชีที่ยังไม่มีรหัสผ่าน (เช่น ลงทะเบียนอัตโนมัติจากฟอร์ม) ให้บังคับตั้งรหัสผ่านใหม่ด้วย
  if (!empRow.password_hash && Number(empRow.must_change_password) !== 1) {
    await masterRepo.updateEmployee(empRow.id, { must_change_password: 1 });
    empRow.must_change_password = 1;
    formattedUser.mustChangePassword = true;
  }

  await workflowAuditRepo.insertAuditTrail({
    request_id: null,
    action_type: AUDIT_ACTIONS.AUTH_LOGIN,
    actor_emp_id: empRow.id,
    ip_address: meta.ipAddress,
    user_agent: meta.userAgent,
    details_json: {
      username: empRow.username || null,
      empCode: empRow.emp_code,
      scope: requireAdmin ? "DB_VIEWER" : "PORTAL",
    },
  });

  return {
    token,
    user: formattedUser,
  };
}

async function registerUser(payload = {}, req = null, meta = {}) {
  await ensureAuthBootstrap();

  const usernameRaw = String(payload.username ?? "").trim();
  const passwordRaw =
    payload.password !== undefined && payload.password !== null
      ? String(payload.password)
      : "";
  const firstNameTh = String(
    payload.firstNameTh ?? payload.first_name_th ?? "",
  ).trim();
  const lastNameTh = String(
    payload.lastNameTh ?? payload.last_name_th ?? "",
  ).trim();
  const title = String(payload.title || "นาย").trim();
  const position = String(payload.position || "พนักงาน").trim();

  if (!usernameRaw || !passwordRaw || !firstNameTh || !lastNameTh) {
    throw ApiError.badRequest(
      "กรุณากรอกชื่อผู้ใช้ (User), รหัสผ่าน, ชื่อ และนามสกุลให้ครบถ้วน",
    );
  }

  const session = req
    ? await resolveVerifiedSessionUser(req, {
        cookieNames: [env.authCookieName, env.dbCookieName],
      })
    : null;

  const requestedRole = payload.roleCode ?? payload.role;
  let targetRoleCode = ROLE_CODES.REQUESTER;
  if (requestedRole) {
    const cleanRole = String(requestedRole).trim().toUpperCase();
    if (
      cleanRole !== ROLE_CODES.REQUESTER &&
      !ADMIN_PRIVILEGE_ROLES.has(session?.user?.roleCode)
    ) {
      throw ApiError.forbidden(
        "การกำหนดสิทธิ์ระดับสูงทำได้เฉพาะหัวหน้า IT หรือผู้ดูแลระบบเท่านั้น",
      );
    }
    targetRoleCode = cleanRole;
  }

  const providedEmpCode = String(
    payload.empCode ?? payload.emp_code ?? "",
  ).trim();
  const empCode = providedEmpCode || `USR-${Date.now().toString().slice(-6)}`;

  return withTransaction(async (conn) => {
    const existingCode = await masterRepo.findEmployeeByCode(empCode, conn);
    if (existingCode) {
      throw ApiError.conflict(`รหัสพนักงาน ${empCode} มีอยู่ในระบบแล้ว`);
    }

    const { normalizedUsername, passwordHash } =
      await validateUsernameAndHashPassword({
        username: usernameRaw,
        password: passwordRaw,
        conn,
      });

    const dept = await resolveDepartmentForWrite(conn, {
      departmentId: payload.departmentId ?? payload.department_id,
      departmentCode: payload.departmentCode ?? payload.department_code,
      departmentName: payload.department ?? payload.departmentName,
    });

    const role = await masterRepo.findRoleByCode(targetRoleCode, conn);
    if (!role) {
      throw ApiError.badRequest(`ไม่พบบทบาทผู้ใช้งาน: ${targetRoleCode}`);
    }

    const created = await masterRepo.createEmployee(
      {
        emp_code: empCode,
        username: normalizedUsername,
        password_hash: passwordHash,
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
        account_status: ACCOUNT_STATUSES.ACTIVE,
        is_active: true,
        // ถ้า IT/Admin เป็นผู้สร้างบัญชีให้ -> ผู้ใช้ต้องตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งแรก
        must_change_password: session?.user?.id ? 1 : 0,
      },
      conn,
    );

    const token = issueTokenForEmployee(created);
    await workflowAuditRepo.insertAuditTrail(
      {
        request_id: null,
        action_type: AUDIT_ACTIONS.AUTH_REGISTER,
        actor_emp_id: session?.user?.id || created.id,
        ip_address: meta.ipAddress,
        user_agent: meta.userAgent,
        details_json: {
          empCode: created.emp_code,
          username: created.username,
          roleCode: created.role_code,
        },
      },
      conn,
    );

    return {
      token,
      user: formatEmployee(created),
    };
  });
}

async function requireAuthenticatedUser(
  req,
  { cookieNames = [env.authCookieName], requireAdmin = false } = {},
) {
  const session = await resolveVerifiedSessionUser(req, { cookieNames });
  if (!session) {
    throw ApiError.unauthorized("กรุณาเข้าสู่ระบบก่อนใช้งาน");
  }

  if (requireAdmin && !hasDbViewerAccess(session.user)) {
    throw ApiError.forbidden(
      "บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบหลังบ้าน (กรุณาเปิดสิทธิ์การใช้งานในตารางสิทธิ์ผู้ใช้งาน)",
    );
  }

  return session;
}

async function changePassword(
  req,
  payload = {},
  meta = {},
  { cookieNames = [env.authCookieName], requireAdmin = false } = {},
) {
  const session = await requireAuthenticatedUser(req, {
    cookieNames,
    requireAdmin,
  });

  const currentPassword =
    payload.currentPassword !== undefined && payload.currentPassword !== null
      ? String(payload.currentPassword)
      : "";
  const newPassword =
    payload.newPassword !== undefined && payload.newPassword !== null
      ? String(payload.newPassword)
      : "";

  if (!newPassword) {
    throw ApiError.badRequest("กรุณากรอกรหัสผ่านใหม่");
  }

  const targetEmpId = payload.targetEmpId ?? payload.empId ?? null;
  const targetEmpCode = payload.targetEmpCode ?? payload.empCode ?? null;

  let targetRow = null;
  if (targetEmpId && Number(targetEmpId) !== session.user.id) {
    if (!ADMIN_PRIVILEGE_ROLES.has(session.user.roleCode)) {
      throw ApiError.forbidden("ไม่มีสิทธิ์เปลี่ยนรหัสผ่านของพนักงานคนอื่น");
    }
    targetRow = await masterRepo.findEmployeeAuthById(Number(targetEmpId));
  } else if (
    targetEmpCode &&
    String(targetEmpCode).trim().toUpperCase() !==
      session.user.empCode.toUpperCase()
  ) {
    if (!ADMIN_PRIVILEGE_ROLES.has(session.user.roleCode)) {
      throw ApiError.forbidden("ไม่มีสิทธิ์เปลี่ยนรหัสผ่านของพนักงานคนอื่น");
    }
    const found = await masterRepo.findEmployeeByCode(targetEmpCode);
    targetRow = found ? await masterRepo.findEmployeeAuthById(found.id) : null;
  } else {
    targetRow = await masterRepo.findEmployeeAuthById(session.user.id);
  }

  if (!targetRow) {
    throw ApiError.notFound("ไม่พบบัญชีพนักงานที่ต้องการเปลี่ยนรหัสผ่าน");
  }

  const isSelf = targetRow.id === session.user.id;
  const pendingForcedChange =
    Number(targetRow.must_change_password) === 1 || !targetRow.password_hash;

  if (isSelf) {
    // กรณีถูกบังคับตั้งรหัสผ่านใหม่ (สร้างใหม่ / ถูกรีเซ็ต) ผู้ใช้เพิ่งยืนยันตัวตนด้วยรหัสชั่วคราวตอนล็อกอินแล้ว
    if (!pendingForcedChange) {
      if (!currentPassword) {
        throw ApiError.badRequest("กรุณากรอกรหัสผ่านเดิมเพื่อยืนยัน");
      }
      const valid = await verifySecret(currentPassword, targetRow.password_hash);
      if (!valid) {
        throw ApiError.unauthorized("รหัสผ่านเดิมไม่ถูกต้อง");
      }
    }
    if (newPassword === "Imh@2569") {
      throw ApiError.badRequest(
        "ไม่อนุญาตให้ใช้รหัสผ่านเริ่มต้นของระบบ (Imh@2569) กรุณาตั้งรหัสผ่านใหม่ของคุณเอง",
      );
    }
    if (
      targetRow.password_hash &&
      (await verifySecret(newPassword, targetRow.password_hash))
    ) {
      throw ApiError.badRequest("รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม");
    }
  }

  const { passwordHash } = await validateUsernameAndHashPassword({
    password: newPassword,
    excludeEmpId: targetRow.id,
  });

  const updatedRow = await masterRepo.updateEmployee(targetRow.id, {
    password_hash: passwordHash,
    // เจ้าของบัญชีเปลี่ยนเอง = ปลดล็อก, IT/Admin เปลี่ยนให้ = ต้องตั้งใหม่อีกครั้งเมื่อเข้าสู่ระบบ
    must_change_password: isSelf ? 0 : 1,
  });

  await workflowAuditRepo.insertAuditTrail({
    request_id: null,
    action_type: AUDIT_ACTIONS.AUTH_PASSWORD_CHANGE,
    actor_emp_id: session.user.id,
    ip_address: meta.ipAddress,
    user_agent: meta.userAgent,
    details_json: {
      targetEmpCode: targetRow.emp_code,
      selfChange: isSelf,
      forcedFirstLoginChange: isSelf && pendingForcedChange,
    },
  });

  return {
    changed: true,
    empCode: targetRow.emp_code,
    username: targetRow.username || "",
    user: updatedRow ? formatEmployee(updatedRow) : null,
  };
}

async function logout(
  req,
  meta = {},
  { cookieNames = [env.authCookieName] } = {},
) {
  const session = await resolveVerifiedSessionUser(req, { cookieNames });
  let actorId = session?.user?.id ?? null;
  let actorCode =
    session?.user?.empCode ??
    req?.actor?.empCode ??
    (req?.headers && req.headers['x-actor-emp-code']) ??
    null;

  if (!actorId) {
    const rawHeaderId =
      req?.actor?.id ??
      (req?.headers && req.headers['x-actor-emp-id']
        ? Number(req.headers['x-actor-emp-id'])
        : null);
    if (rawHeaderId) {
      const byId = await masterRepo.findEmployeeById(rawHeaderId);
      if (byId) {
        actorId = byId.id;
        actorCode = actorCode || byId.emp_code;
      }
    }
    if (!actorId && actorCode) {
      const byCode = await masterRepo.findEmployeeByCode(actorCode);
      if (byCode) {
        actorId = byCode.id;
      }
    }
  }

  if (actorId || actorCode) {
    await workflowAuditRepo.insertAuditTrail({
      request_id: null,
      action_type: AUDIT_ACTIONS.AUTH_LOGOUT,
      actor_emp_id: actorId,
      ip_address: meta.ipAddress,
      user_agent: meta.userAgent,
      details_json: { empCode: actorCode },
    });
  }
  return { loggedOut: true };
}

module.exports = {
  DB_ADMIN_ROLES,
  resolveVerifiedSessionUser,
  requireAuthenticatedUser,
  login,
  registerUser,
  changePassword,
  logout,
};
