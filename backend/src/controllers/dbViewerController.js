const fs = require("fs");
const os = require("os");
const path = require("path");
const env = require("../config/env");
const { query, getDialect } = require("../config/db");
const {
  hashSecretIfProvided,
  isMaskedOrEmpty,
  sanitizeForAudit,
  createDigitalSignatureHash,
} = require("../utils/crypto");
const { AUDIT_ACTIONS } = require("../constants/portal");
const { setAuthCookie, clearAuthCookie } = require("../utils/token");
const workflowAuditRepo = require("../repositories/workflowAuditRepo");
const authService = require("../services/authService");
const requestService = require("../services/requestService");
const routineService = require("../services/routineService");
const {
  DEFAULT_ROLE_PERMISSIONS,
  ensureAuthBootstrap,
} = require("../services/authBootstrap");
const {
  ACCOUNT_STATUSES,
  ACCOUNT_STATUS_META,
  getEffectiveAccountStatus,
  resolveEmployeeAccountState,
} = require("../utils/accountStatus");
const { parseXlsxBuffer } = require("../utils/xlsxParser");
const ApiError = require("../utils/ApiError");

const VIEW_DIR = path.resolve(__dirname, "../views/dbViewer");

const ALLOWED_TABLES = [
  "departments",
  "roles",
  "employees",
  "assets",
  "service_requests",
  "form_001_accounts",
  "form_002_repairs",
  "form_003_requests",
  "form_004_assets",
  "form_004_asset_items",
  "form_005_reset_passwords",
  "form_006_media_disposals",
  "form_007_data_transfers",
  "form_008_maintenance_checklists",
  "form_008_checklist_items",
  "approval_workflows",
  "audit_trails",
  "it_helpdesk_messages",
  "it_routine_logs",
];

const READ_ONLY_TABLES = new Set(["audit_trails"]);
const SENSITIVE_COLUMNS = new Set([
  "it_password_hash",
  "temp_password_hash",
  "password_hash",
]);

const FORM_CODE_TO_TABLE = {
  "IMH-IT-001": "form_001_accounts",
  "IMH-IT-002": "form_002_repairs",
  "IMH-IT-003": "form_003_requests",
  "IMH-IT-004": "form_004_assets",
  "IMH-IT-005": "form_005_reset_passwords",
  "IMH-IT-006": "form_006_media_disposals",
  "IMH-IT-007": "form_007_data_transfers",
  "IMH-IT-008": "form_008_maintenance_checklists",
};

function assertMutableTable(table, roleCode = null) {
  if (String(roleCode || "").trim().toUpperCase() === "AUDIT") {
    throw ApiError.forbidden(
      "สิทธิ์ผู้ตรวจสอบ (Audit) สามารถดูและตรวจสอบข้อมูลได้เท่านั้น ไม่อนุญาตให้เพิ่ม แก้ไข หรือลบข้อมูล",
    );
  }
  if (READ_ONLY_TABLES.has(table)) {
    throw ApiError.forbidden(
      "บันทึกการใช้งานระบบ (Log) มีไว้ดูประวัติย้อนหลังเท่านั้น ไม่อนุญาตให้เพิ่ม แก้ไข หรือลบ",
    );
  }
}

async function requireDbAuth(req, _res, next) {
  const session = await authService.requireAuthenticatedUser(req, {
    cookieNames: [env.dbCookieName, env.authCookieName],
    requireAdmin: true,
  });
  if (session.user.mustChangePassword) {
    throw ApiError.forbidden(
      "กรุณาตั้งรหัสผ่านใหม่ก่อนเข้าใช้งานระบบจัดการฐานข้อมูล",
      "PASSWORD_CHANGE_REQUIRED",
    );
  }
  req.dbUser = session.user;
  req.dbPermissions = await getPermissionsForEmployee(session.user);
  req.dbRoleCode = String(session.user.roleCode || "").trim().toUpperCase();
  return next();
}

async function getPermissionsForEmployee(user) {
  if (user?.hasCustomPermissions && Array.isArray(user.permissions)) {
    return new Set(user.permissions.map((p) => String(p).trim()).filter(Boolean));
  }
  return getPermissionsForRole(user?.roleCode);
}

async function getPermissionsForRole(roleCode) {
  const code = String(roleCode || "").trim().toUpperCase();
  if (!code) return new Set();
  try {
    const rows = await query(
      `SELECT permissions_json FROM ${quoteIdent("roles")} WHERE UPPER(role_code) = ? LIMIT 1`,
      [code],
    );
    const raw = rows[0]?.permissions_json;
    if (raw) {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) {
        return new Set(parsed.map((p) => String(p).trim()).filter(Boolean));
      }
    }
  } catch (_err) {
    // Fallback to starter permissions if roles.permissions_json is unavailable
  }
  return new Set(DEFAULT_ROLE_PERMISSIONS[code] || []);
}

function canAccessDbTable(permSet, tableName, roleCode = null) {
  if (!permSet || permSet.size === 0) return false;
  const cleanRole = String(roleCode || "").trim().toUpperCase();
  const isItOfficer = cleanRole === "IT_OFFICER";
  if (tableName === "roles") {
    return (
      permSet.has("db_viewer") &&
      (cleanRole === "IT_MANAGER" || cleanRole === "ADMIN")
    );
  }
  if (permSet.has("db_viewer")) return true;
  if (tableName === "employees") {
    return permSet.has("manage_users") || isItOfficer;
  }
  if (tableName === "departments") {
    return permSet.has("manage_users");
  }
  if (tableName === "audit_trails") {
    return permSet.has("audit_trails");
  }
  if (tableName === "it_routine_logs") {
    return permSet.has("routine_logs");
  }
  if (tableName === "it_helpdesk_messages") {
    return permSet.has("helpdesk_chat");
  }
  return permSet.has("it_action") || permSet.has("view_all_requests");
}

function assertAllowedTable(tableName, permSet = null, roleCode = null) {
  const clean = String(tableName || "").trim();
  if (!ALLOWED_TABLES.includes(clean)) {
    throw ApiError.badRequest(`ไม่พบตารางที่อนุญาตให้จัดการข้อมูล: ${clean}`);
  }
  if (permSet && !canAccessDbTable(permSet, clean, roleCode)) {
    throw ApiError.forbidden(
      `สิทธิ์การใช้งานของคุณไม่สามารถเข้าถึงตาราง "${clean}" ในระบบหลังบ้านได้`,
    );
  }
  return clean;
}

function quoteIdent(ident) {
  return getDialect() === "sqlite" ? `"${ident}"` : `\`${ident}\``;
}

function redactRow(row) {
  const copy = { ...row };
  for (const col of Object.keys(copy)) {
    if (SENSITIVE_COLUMNS.has(col) && copy[col]) {
      copy[col] = "[HASHED ••••••]";
    }
  }
  return copy;
}

async function getTableColumns(table) {
  const qIdent = quoteIdent(table);
  const dialect = getDialect();

  if (dialect === "sqlite") {
    const [info, ddlRows] = await Promise.all([
      query(`PRAGMA table_info(${qIdent})`),
      query(
        `SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1`,
        [table],
      ),
    ]);
    const ddl = String(ddlRows[0]?.sql || "").toUpperCase();
    const hasAutoInc = ddl.includes("AUTOINCREMENT");

    return info.map((c) => {
      const pk = Boolean(c.pk);
      const isIntPk = pk && /INT/i.test(c.type || "");
      return {
        name: c.name,
        type: c.type || "TEXT",
        notNull: Boolean(c.notnull) || pk,
        pk,
        autoIncrement:
          Boolean(isIntPk && hasAutoInc) || (isIntPk && c.name === "id"),
        defaultValue: c.dflt_value ?? null,
      };
    });
  }

  const info = await query(`SHOW COLUMNS FROM ${qIdent}`);
  return info.map((c) => ({
    name: c.Field,
    type: c.Type,
    notNull: c.Null === "NO",
    pk: c.Key === "PRI",
    autoIncrement: String(c.Extra || "")
      .toLowerCase()
      .includes("auto_increment"),
    defaultValue: c.Default ?? null,
  }));
}

function coerceColumnValue(col, rawValue) {
  if (rawValue === null || rawValue === undefined) {
    if (col.notNull && !col.autoIncrement && col.defaultValue === null) {
      throw ApiError.badRequest(`คอลัมน์ "${col.name}" ห้ามเป็นค่าว่าง (NULL)`);
    }
    return null;
  }

  const upperType = String(col.type || "").toUpperCase();
  const strVal = String(rawValue);

  if (upperType.includes("TINYINT(1)") || upperType.includes("BOOLEAN")) {
    if (strVal.trim() === "") return col.notNull ? 0 : null;
    return ["1", "true", "yes", "y"].includes(strVal.trim().toLowerCase())
      ? 1
      : 0;
  }

  if (upperType.includes("INT")) {
    if (strVal.trim() === "") {
      if (col.notNull && col.defaultValue === null) {
        throw ApiError.badRequest(`กรุณาระบุตัวเลขสำหรับคอลัมน์ "${col.name}"`);
      }
      return null;
    }
    const num = Number.parseInt(strVal.trim(), 10);
    if (Number.isNaN(num)) {
      throw ApiError.badRequest(
        `คอลัมน์ "${col.name}" ต้องเป็นตัวเลขจำนวนเต็ม`,
      );
    }
    return num;
  }

  if (
    upperType.includes("DECIMAL") ||
    upperType.includes("REAL") ||
    upperType.includes("FLOAT") ||
    upperType.includes("DOUBLE")
  ) {
    if (strVal.trim() === "") return col.notNull ? 0 : null;
    const num = Number.parseFloat(strVal.replace(/,/g, "").trim());
    if (!Number.isFinite(num)) {
      throw ApiError.badRequest(`คอลัมน์ "${col.name}" ต้องเป็นตัวเลข`);
    }
    return num;
  }

  return strVal;
}

async function sanitizeIncomingValues(
  columns,
  rawValues = {},
  { isUpdate = false, table = "", existingRow = null } = {},
) {
  if (!rawValues || typeof rawValues !== "object" || Array.isArray(rawValues)) {
    throw ApiError.badRequest("รูปแบบข้อมูล values ไม่ถูกต้อง");
  }

  const colMap = new Map(columns.map((c) => [c.name, c]));
  const result = {};
  const normalized = { ...rawValues };
  if (
    table === "employees" &&
    normalized.password !== undefined &&
    normalized.password_hash === undefined
  ) {
    normalized.password_hash = normalized.password;
    delete normalized.password;
  }

  for (const [key, val] of Object.entries(normalized)) {
    const col = colMap.get(key);
    if (!col) continue;
    if (isUpdate && col.pk) continue;
    if (
      !isUpdate &&
      col.autoIncrement &&
      (val === null || val === undefined || String(val).trim() === "")
    ) {
      continue;
    }

    if (
      table === "employees" &&
      (col.name === "account_status" || col.name === "is_active")
    ) {
      continue;
    }

    if (table === "employees" && col.name === "must_change_password") {
      result[col.name] = ["1", "true", "yes", "y"].includes(
        String(val ?? "")
          .trim()
          .toLowerCase(),
      )
        ? 1
        : 0;
      continue;
    }

    if (table === "employees" && col.name === "permissions_json") {
      if (val === null || val === undefined || String(val).trim() === "") {
        result[col.name] = null;
        continue;
      }
      try {
        const parsed = typeof val === "string" ? JSON.parse(val) : val;
        if (!Array.isArray(parsed)) {
          throw new Error("Invalid permissions array");
        }
        const cleaned = parsed.map((p) => String(p).trim()).filter(Boolean);
        result[col.name] = JSON.stringify(cleaned);
      } catch (_err) {
        throw ApiError.badRequest("รูปแบบสิทธิ์ผู้ใช้งาน (permissions_json) ไม่ถูกต้อง");
      }
      continue;
    }

    if (table === "employees" && col.name === "username") {
      if (val === null || val === undefined || String(val).trim() === "") {
        result[col.name] = null;
        continue;
      }
      const cleanUser = String(val).trim();
      if (cleanUser.length < 3 || /\s/.test(cleanUser)) {
        throw ApiError.badRequest(
          "ชื่อผู้ใช้ (User) ต้องมีอย่างน้อย 3 ตัวอักษร และห้ามมีเว้นวรรค",
        );
      }
      result[col.name] = cleanUser;
      continue;
    }

    if (SENSITIVE_COLUMNS.has(col.name)) {
      if (val === "[HASHED ••••••]" || isMaskedOrEmpty(val)) {
        if (isUpdate) continue;
        result[col.name] = val === null ? null : null;
        continue;
      }
      if (col.name === "password_hash" && String(val).length < 6) {
        throw ApiError.badRequest("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร");
      }
      result[col.name] = await hashSecretIfProvided(val);
      continue;
    }

    result[col.name] = coerceColumnValue(col, val);
  }

  if (table === "employees") {
    const hasStatusKey = Object.prototype.hasOwnProperty.call(
      rawValues,
      "account_status",
    );
    const hasActiveKey = Object.prototype.hasOwnProperty.call(
      rawValues,
      "is_active",
    );
    if (!isUpdate || hasStatusKey || hasActiveKey) {
      const resolved = resolveEmployeeAccountState({
        accountStatus: hasStatusKey
          ? rawValues.account_status
          : existingRow?.account_status,
        isActive: hasActiveKey ? rawValues.is_active : existingRow?.is_active,
        currentStatus: isUpdate
          ? existingRow?.account_status
          : ACCOUNT_STATUSES.ACTIVE,
        currentIsActive: isUpdate ? existingRow?.is_active : 1,
      });
      if (colMap.has("account_status"))
        result.account_status = resolved.account_status;
      if (colMap.has("is_active")) result.is_active = resolved.is_active;
    }

    // IT/Admin ตั้งหรือรีเซ็ตรหัสผ่านจากหลังบ้าน -> บังคับผู้ใช้ทุกบัญชีตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งแรก
    if (colMap.has("must_change_password")) {
      if (result.password_hash || !isUpdate) {
        result.must_change_password = 1;
      }
    }
  }

  return result;
}

async function logDbAudit({ req, actionType, details }) {
  try {
    await workflowAuditRepo.insertAuditTrail({
      request_id: null,
      action_type: actionType,
      actor_emp_id: req.dbUser ? req.dbUser.id : null,
      ip_address: req.requestMeta?.ipAddress || null,
      user_agent: req.requestMeta?.userAgent || null,
      details_json: sanitizeForAudit(details),
    });
  } catch (_err) {
    // Audit logging should not mask successful DB operation
  }
}

async function listTables(req, res) {
  await ensureAuthBootstrap();
  const visibleTables = ALLOWED_TABLES.filter((name) =>
    canAccessDbTable(req.dbPermissions, name, req.dbRoleCode),
  );
  const tables = [];
  for (const name of visibleTables) {
    try {
      const rows = await query(
        `SELECT COUNT(*) AS cnt FROM ${quoteIdent(name)}`,
      );
      tables.push({
        name,
        rowCount: Number(rows[0]?.cnt || 0),
        readOnly: READ_ONLY_TABLES.has(name) || req.dbRoleCode === "AUDIT",
      });
    } catch (_err) {
      tables.push({
        name,
        rowCount: 0,
        missing: true,
        readOnly: READ_ONLY_TABLES.has(name) || req.dbRoleCode === "AUDIT",
      });
    }
  }

  res.json({
    success: true,
    data: {
      dbClient: getDialect(),
      dbName:
        env.dbClient === "sqlite"
          ? env.sqlite?.path || "./data/imh_it_portal.db"
          : env.db?.database,
      tables,
    },
  });
}

async function getTableData(req, res) {
  await ensureAuthBootstrap();
  const table = assertAllowedTable(req.params.table, req.dbPermissions, req.dbRoleCode);
  const limit = Math.min(
    Math.max(Number.parseInt(req.query.limit || "100", 10) || 100, 1),
    500,
  );
  const offset = Math.max(Number.parseInt(req.query.offset || "0", 10) || 0, 0);
  const qIdent = quoteIdent(table);
  const dialect = getDialect();

  const columns = await getTableColumns(table);

  let whereSql = "";
  const whereParams = [];
  let filterCounts;

  if (table === "employees") {
    const rawFilter = req.query.accountStatus
      ? String(req.query.accountStatus).trim().toUpperCase()
      : "ALL";
    if (rawFilter === ACCOUNT_STATUSES.ACTIVE) {
      whereSql =
        "WHERE COALESCE(account_status, 'ACTIVE') = 'ACTIVE' AND is_active = 1";
    } else if (rawFilter === ACCOUNT_STATUSES.SUSPENDED) {
      whereSql =
        "WHERE (account_status = 'SUSPENDED' OR (is_active = 0 AND COALESCE(account_status, 'ACTIVE') = 'ACTIVE'))";
    } else if (rawFilter === ACCOUNT_STATUSES.RESIGNED) {
      whereSql = "WHERE account_status = 'RESIGNED'";
    } else if (rawFilter === "INACTIVE") {
      whereSql =
        "WHERE (is_active = 0 OR COALESCE(account_status, 'ACTIVE') <> 'ACTIVE')";
    } else if (rawFilter !== "ALL") {
      throw ApiError.badRequest(`ตัวกรองสถานะบัญชีไม่ถูกต้อง: ${rawFilter}`);
    }

    const aggRows = await query(
      `SELECT
         COUNT(*) AS all_count,
         SUM(CASE WHEN COALESCE(account_status, 'ACTIVE') = 'ACTIVE' AND is_active = 1 THEN 1 ELSE 0 END) AS active_count,
         SUM(CASE WHEN account_status = 'SUSPENDED' OR (is_active = 0 AND COALESCE(account_status, 'ACTIVE') = 'ACTIVE') THEN 1 ELSE 0 END) AS suspended_count,
         SUM(CASE WHEN account_status = 'RESIGNED' THEN 1 ELSE 0 END) AS resigned_count
       FROM ${qIdent}`,
    );
    const agg = aggRows[0] || {};
    filterCounts = {
      ALL: Number(agg.all_count || 0),
      ACTIVE: Number(agg.active_count || 0),
      SUSPENDED: Number(agg.suspended_count || 0),
      RESIGNED: Number(agg.resigned_count || 0),
    };
  } else if (table === "it_routine_logs") {
    const rawFormCode = req.query.formCode
      ? String(req.query.formCode).trim().toUpperCase()
      : "ALL";
    if (rawFormCode !== "ALL") {
      whereSql = "WHERE UPPER(form_code) = ?";
      whereParams.push(rawFormCode);
    }

    const [totalRow, groupedRows] = await Promise.all([
      query(`SELECT COUNT(*) AS cnt FROM ${qIdent}`),
      query(
        `SELECT UPPER(form_code) AS code, COUNT(*) AS cnt FROM ${qIdent} GROUP BY UPPER(form_code)`,
      ),
    ]);
    filterCounts = { ALL: Number(totalRow[0]?.cnt || 0) };
    for (const g of groupedRows) {
      if (g.code) filterCounts[g.code] = Number(g.cnt || 0);
    }
  } else if (table === "service_requests") {
    const rawStatus = req.query.statusFilter
      ? String(req.query.statusFilter).trim().toUpperCase()
      : "ALL";
    if (rawStatus !== "ALL") {
      whereSql = "WHERE UPPER(current_status) = ?";
      whereParams.push(rawStatus);
    }

    const [totalRow, groupedRows] = await Promise.all([
      query(`SELECT COUNT(*) AS cnt FROM ${qIdent}`),
      query(
        `SELECT UPPER(current_status) AS st, COUNT(*) AS cnt FROM ${qIdent} GROUP BY UPPER(current_status)`,
      ),
    ]);
    filterCounts = { ALL: Number(totalRow[0]?.cnt || 0) };
    for (const g of groupedRows) {
      if (g.st) filterCounts[g.st] = Number(g.cnt || 0);
    }
  } else if (table === "it_helpdesk_messages") {
    const rawMsgStatus = req.query.messageStatus
      ? String(req.query.messageStatus).trim().toUpperCase()
      : "ALL";
    if (rawMsgStatus !== "ALL") {
      whereSql = "WHERE UPPER(status) = ?";
      whereParams.push(rawMsgStatus);
    }

    const [totalRow, groupedRows] = await Promise.all([
      query(`SELECT COUNT(*) AS cnt FROM ${qIdent}`),
      query(
        `SELECT UPPER(status) AS st, COUNT(*) AS cnt FROM ${qIdent} GROUP BY UPPER(status)`,
      ),
    ]);
    filterCounts = { ALL: Number(totalRow[0]?.cnt || 0) };
    for (const g of groupedRows) {
      if (g.st) filterCounts[g.st] = Number(g.cnt || 0);
    }
  }

  const countRows = await query(
    `SELECT COUNT(*) AS cnt FROM ${qIdent} ${whereSql}`,
    whereParams,
  );
  const total = Number(countRows[0]?.cnt || 0);

  const isMaster = ["departments", "roles", "employees"].includes(table);
  const orderClause =
    dialect === "sqlite"
      ? isMaster
        ? "ORDER BY rowid ASC"
        : "ORDER BY rowid DESC"
      : "";

  const rawRows =
    table === "audit_trails"
      ? await query(
          `SELECT a.*,
                  e.emp_code AS actor_emp_code,
                  e.username AS actor_username,
                  e.title AS actor_title,
                  e.first_name_th AS actor_first_name_th,
                  e.last_name_th AS actor_last_name_th
           FROM ${qIdent} a
           LEFT JOIN ${quoteIdent("employees")} e ON e.id = a.actor_emp_id
           ORDER BY a.id DESC
           LIMIT ${limit} OFFSET ${offset}`,
        )
      : await query(
          `SELECT * FROM ${qIdent} ${whereSql} ${orderClause} LIMIT ${limit} OFFSET ${offset}`,
          whereParams,
        );
  const visibleColumns =
    table === "it_routine_logs"
      ? columns.filter((c) => c.name !== "verifier_name")
      : columns;

  const rows = rawRows.map((r) => {
    const clean = redactRow(r);
    if (table === "it_routine_logs") {
      delete clean.verifier_name;
    }
    return clean;
  });

  res.json({
    success: true,
    data: {
      table,
      readOnly: READ_ONLY_TABLES.has(table) || req.dbRoleCode === "AUDIT",
      columns: visibleColumns,
      rows,
      total,
      limit,
      offset,
      ...(filterCounts ? { filterCounts } : {}),
    },
  });
}

async function syncDbRowToSupportLog(table, reqId, actorEmp = null, comment = '') {
  if (!reqId) return;
  const isFormTable =
    table === "service_requests" || /^form_00[1-8]_/.test(String(table || ""));
  if (!isFormTable) return;
  try {
    const hydrated = await requestService.getRequestById(String(reqId));
    await routineService.syncRequestToSupportLog(hydrated, {
      actorEmp,
      comment,
    });
  } catch (_err) {
    // Non-fatal sync if draft or request no longer exists
  }
}

async function insertRow(req, res) {
  await ensureAuthBootstrap();
  const table = assertAllowedTable(req.params.table, req.dbPermissions, req.dbRoleCode);
  assertMutableTable(table, req.dbRoleCode);
  if (table === "it_helpdesk_messages") {
    throw ApiError.forbidden(
      "กล่องข้อความติดต่อ IT รับข้อความจากผู้ใช้งานทางหน้าบ้านเท่านั้น ไม่อนุญาตให้เพิ่มข้อมูลใหม่จากหลังบ้าน",
    );
  }
  const columns = await getTableColumns(table);
  const cleanValues = await sanitizeIncomingValues(columns, req.body?.values, {
    isUpdate: false,
    table,
  });

  if (
    table === "employees" &&
    !req.dbPermissions?.has("db_viewer") &&
    req.dbRoleCode !== "IT_OFFICER"
  ) {
    const reqRoleRows = await query(
      `SELECT id FROM ${quoteIdent("roles")} WHERE UPPER(role_code) = 'REQUESTER' LIMIT 1`,
    );
    if (reqRoleRows[0]?.id) {
      cleanValues.role_id = reqRoleRows[0].id;
    }
    delete cleanValues.password_hash;
  }

  const insertCols = Object.keys(cleanValues);
  if (insertCols.length === 0) {
    throw ApiError.badRequest("กรุณากรอกข้อมูลอย่างน้อย 1 คอลัมน์");
  }

  const qTable = quoteIdent(table);
  const qCols = insertCols.map(quoteIdent).join(", ");
  const placeholders = insertCols.map(() => "?").join(", ");
  const params = insertCols.map((c) => cleanValues[c]);

  try {
    const result = await query(
      `INSERT INTO ${qTable} (${qCols}) VALUES (${placeholders})`,
      params,
    );
    const pkCol = columns.find((c) => c.pk);
    const recordId =
      result.insertId || (pkCol ? cleanValues[pkCol.name] : null);
    await logDbAudit({
      req,
      actionType: AUDIT_ACTIONS.DB_INSERT,
      details: { table, recordId, values: cleanValues },
    });

    await syncDbRowToSupportLog(
      table,
      cleanValues.request_id || cleanValues.id || recordId,
      req.dbUser,
    );

    res.status(201).json({
      success: true,
      data: {
        table,
        insertId: result.insertId || null,
        affectedRows: result.affectedRows || 1,
      },
    });
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY") {
      throw ApiError.conflict(
        "รหัสหรือข้อมูลนี้มีอยู่แล้วในตาราง กรุณาเปลี่ยนไม่ให้ซ้ำกัน",
      );
    }
    if (err?.code === "ER_NO_REFERENCED_ROW_2") {
      throw ApiError.badRequest(
        "รหัสอ้างอิงที่เลือกไม่ถูกต้อง (ไม่พบข้อมูลในตารางหลัก)",
      );
    }
    throw err;
  }
}

async function updateRow(req, res) {
  await ensureAuthBootstrap();
  const table = assertAllowedTable(req.params.table, req.dbPermissions, req.dbRoleCode);
  assertMutableTable(table, req.dbRoleCode);
  const columns = await getTableColumns(table);
  const pkCol = columns.find((c) => c.pk);
  if (!pkCol) {
    throw ApiError.badRequest(
      `ตาราง ${table} ไม่มีรหัสหลักสำหรับอ้างอิงการแก้ไข`,
    );
  }

  const pkVal = coerceColumnValue(pkCol, req.params.pk);
  const qTable = quoteIdent(table);
  let existingRow = null;
  if (table === "employees") {
    const existingRows = await query(
      `SELECT id, account_status, is_active FROM ${qTable} WHERE ${quoteIdent(pkCol.name)} = ? LIMIT 1`,
      [pkVal],
    );
    existingRow = existingRows[0] || null;
  }

  const cleanValues = await sanitizeIncomingValues(columns, req.body?.values, {
    isUpdate: true,
    table,
    existingRow,
  });
  const updateCols = Object.keys(cleanValues);
  if (updateCols.length === 0) {
    throw ApiError.badRequest("ไม่มีข้อมูลที่เปลี่ยนแปลงสำหรับบันทึก");
  }

  if (
    table === "employees" &&
    req.dbUser &&
    Number(pkVal) === Number(req.dbUser.id) &&
    cleanValues.is_active === 0
  ) {
    throw ApiError.badRequest(
      "ไม่สามารถปิดการใช้งานบัญชีที่กำลังล็อกอินใช้งานอยู่ได้",
    );
  }

  const sets = updateCols.map((c) => `${quoteIdent(c)} = ?`).join(", ");
  const params = [...updateCols.map((c) => cleanValues[c]), pkVal];

  try {
    const prevRows = await query(
      `SELECT * FROM ${qTable} WHERE ${quoteIdent(pkCol.name)} = ? LIMIT 1`,
      [pkVal],
    );
    const prevRow = prevRows[0] || null;
    if (
    table === "employees" &&
    !req.dbPermissions?.has("db_viewer") &&
    req.dbRoleCode !== "IT_OFFICER"
  ) {
      const changingRole =
        cleanValues.role_id !== undefined &&
        prevRow &&
        Number(cleanValues.role_id) !== Number(prevRow.role_id);
      if (changingRole || cleanValues.password_hash !== undefined) {
        throw ApiError.forbidden(
          "สิทธิ์ของคุณไม่สามารถเปลี่ยนระดับสิทธิ์ (Role) หรือรหัสผ่านของพนักงานได้",
        );
      }
    }
    const changedFields = prevRow
      ? updateCols.filter((c) => {
          if (c === "password_hash") return true;
          const oldVal =
            prevRow[c] === null || prevRow[c] === undefined
              ? ""
              : String(prevRow[c]);
          const newVal =
            cleanValues[c] === null || cleanValues[c] === undefined
              ? ""
              : String(cleanValues[c]);
          return oldVal !== newVal;
        })
      : updateCols;

    const result = await query(
      `UPDATE ${qTable} SET ${sets} WHERE ${quoteIdent(pkCol.name)} = ?`,
      params,
    );
    if (!result.affectedRows) {
      throw ApiError.notFound(`ไม่พบแถวข้อมูลที่ ${pkCol.name} = ${pkVal}`);
    }

    if (
      table === "form_008_maintenance_checklists" &&
      Array.isArray(req.body?.checklistItems)
    ) {
      const targetReqId = String(cleanValues.request_id || pkVal || "").trim();
      if (targetReqId) {
        const itemsTable = quoteIdent("form_008_checklist_items");
        await query(`DELETE FROM ${itemsTable} WHERE request_id = ?`, [
          targetReqId,
        ]);
        for (let idx = 0; idx < req.body.checklistItems.length; idx++) {
          const item = req.body.checklistItems[idx] || {};
          const itemNo = Number(item.id ?? item.no ?? item.item_no) || idx + 1;
          const title = String(item.title || `รายการที่ ${idx + 1}`).slice(
            0,
            200,
          );
          const isNormal = item.isNormal === false || Number(item.is_normal) === 0 ? 0 : 1;
          const detail = item.detail ? String(item.detail) : null;
          await query(
            `INSERT INTO ${itemsTable} (request_id, item_no, title, is_normal, detail) VALUES (?, ?, ?, ?, ?)`,
            [targetReqId, itemNo, title, isNormal, detail],
          );
        }
      }
    }

    await logDbAudit({
      req,
      actionType: AUDIT_ACTIONS.DB_UPDATE,
      details: {
        table,
        recordId: pkVal,
        updatedFields: changedFields.length > 0 ? changedFields : updateCols,
      },
    });

    await syncDbRowToSupportLog(
      table,
      cleanValues.request_id || pkVal,
      req.dbUser,
    );

    res.json({
      success: true,
      data: {
        table,
        pkColumn: pkCol.name,
        pkValue: pkVal,
        affectedRows: result.affectedRows,
      },
    });
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY") {
      throw ApiError.conflict(
        "รหัสหรือชื่อผู้ใช้นี้ซ้ำกับรายการอื่นที่มีอยู่แล้ว",
      );
    }
    if (err?.code === "ER_NO_REFERENCED_ROW_2") {
      throw ApiError.badRequest(
        "รหัสอ้างอิงที่เลือกไม่ถูกต้อง (ไม่พบข้อมูลในตารางหลัก)",
      );
    }
    throw err;
  }
}

async function deleteRow(req, res) {
  await ensureAuthBootstrap();
  const table = assertAllowedTable(req.params.table, req.dbPermissions, req.dbRoleCode);
  assertMutableTable(table, req.dbRoleCode);
  if (table === "it_helpdesk_messages") {
    throw ApiError.forbidden(
      "ไม่อนุญาตให้ลบประวัติแชทติดต่อ IT ออกจากระบบหลังบ้าน เพื่อเก็บเป็นหลักฐานการตรวจสอบ",
    );
  }
  const columns = await getTableColumns(table);
  const pkCol = columns.find((c) => c.pk);
  if (!pkCol) {
    throw ApiError.badRequest(`ตาราง ${table} ไม่มีรหัสหลักสำหรับอ้างอิงการลบ`);
  }

  const pkVal = coerceColumnValue(pkCol, req.params.pk);
  if (
    table === "employees" &&
    req.dbUser &&
    Number(pkVal) === Number(req.dbUser.id)
  ) {
    throw ApiError.badRequest("ไม่สามารถลบบัญชีที่กำลังล็อกอินใช้งานอยู่ได้");
  }

  const qTable = quoteIdent(table);
  const forceDelete = String(req.query?.force || "").toLowerCase() === "true";

  if (table === "employees" && forceDelete) {
    await query(
      `UPDATE ${quoteIdent("assets")} SET current_holder_emp_id = NULL WHERE current_holder_emp_id = ?`,
      [pkVal],
    );
    await query(
      `UPDATE ${quoteIdent("approval_workflows")} SET approver_emp_id = NULL WHERE approver_emp_id = ?`,
      [pkVal],
    );
    await query(
      `UPDATE ${quoteIdent("audit_trails")} SET actor_emp_id = NULL WHERE actor_emp_id = ?`,
      [pkVal],
    );
    const ownedReqs = await query(
      `SELECT id FROM ${quoteIdent("service_requests")} WHERE requester_id = ?`,
      [pkVal],
    );
    for (const r of ownedReqs) {
      await query(
        "DELETE FROM it_routine_logs WHERE form_code = 'F-COM-008' AND item_name = ?",
        [r.id],
      );
    }
    await query(
      `DELETE FROM ${quoteIdent("service_requests")} WHERE requester_id = ?`,
      [pkVal],
    );
  }

  if (table === "departments" && forceDelete) {
    const requestedTargetId = req.query?.targetDeptId
      ? Number(req.query.targetDeptId)
      : null;
    let targetDeptId = null;
    if (requestedTargetId && requestedTargetId !== Number(pkVal)) {
      const checkTarget = await query(
        `SELECT id FROM ${qTable} WHERE id = ? LIMIT 1`,
        [requestedTargetId],
      );
      if (checkTarget[0]) targetDeptId = checkTarget[0].id;
    }
    if (!targetDeptId) {
      const fallbackRows = await query(
        `SELECT id FROM ${qTable} WHERE id <> ? ORDER BY id ASC LIMIT 1`,
        [pkVal],
      );
      targetDeptId = fallbackRows[0]?.id || null;
    }
    if (!targetDeptId) {
      throw ApiError.badRequest("ไม่สามารถลบแผนกสุดท้ายในระบบได้");
    }
    await query(
      `UPDATE ${quoteIdent("assets")} SET department_id = NULL WHERE department_id = ?`,
      [pkVal],
    );
    await query(
      `UPDATE ${quoteIdent("employees")} SET department_id = ? WHERE department_id = ?`,
      [targetDeptId, pkVal],
    );
    await query(
      `UPDATE ${quoteIdent("service_requests")} SET department_id = ? WHERE department_id = ?`,
      [targetDeptId, pkVal],
    );
  }

  try {
    const result = await query(
      `DELETE FROM ${qTable} WHERE ${quoteIdent(pkCol.name)} = ?`,
      [pkVal],
    );
    if (!result.affectedRows) {
      throw ApiError.notFound(`ไม่พบแถวข้อมูลที่ ${pkCol.name} = ${pkVal}`);
    }

    await logDbAudit({
      req,
      actionType: AUDIT_ACTIONS.DB_DELETE,
      details: { table, recordId: pkVal, ...(forceDelete ? { forceDelete: true } : {}) },
    });

    res.json({
      success: true,
      data: {
        table,
        pkColumn: pkCol.name,
        pkValue: pkVal,
        deleted: true,
        ...(forceDelete ? { forceDelete: true } : {}),
      },
    });
  } catch (err) {
    if (
      err?.code === "ER_NO_REFERENCED_ROW_2" ||
      err?.code === "ER_ROW_IS_REFERENCED_2"
    ) {
      if (table === "employees") {
        const [reqRows, wfRows, assetRows] = await Promise.all([
          query(`SELECT COUNT(*) AS cnt FROM ${quoteIdent("service_requests")} WHERE requester_id = ?`, [pkVal]),
          query(`SELECT COUNT(*) AS cnt FROM ${quoteIdent("approval_workflows")} WHERE approver_emp_id = ?`, [pkVal]),
          query(`SELECT COUNT(*) AS cnt FROM ${quoteIdent("assets")} WHERE current_holder_emp_id = ?`, [pkVal]),
        ]);
        const reqCnt = Number(reqRows[0]?.cnt || 0);
        const wfCnt = Number(wfRows[0]?.cnt || 0);
        const assetCnt = Number(assetRows[0]?.cnt || 0);
        const parts = [];
        if (reqCnt > 0) parts.push(`ใบคำขอ ${reqCnt} ใบ`);
        if (wfCnt > 0) parts.push(`ประวัติลงนาม ${wfCnt} รายการ`);
        if (assetCnt > 0) parts.push(`อุปกรณ์ถือครอง ${assetCnt} ชิ้น`);
        const refText = parts.length > 0 ? ` (${parts.join(", ")})` : "";
        throw ApiError.conflict(
          `ลบพนักงานนี้ทันทีไม่ได้ เพราะยังมีข้อมูลอ้างอิง${refText} — แนะนำให้กด "ตั้งสถานะเป็นลาออกแล้ว" เพื่อปิดล็อกอินและเก็บประวัติ หรือกด "ลบถาวร" ด้านล่าง`,
        );
      }
      if (table === "departments") {
        const [empRows, reqRows, assetRows] = await Promise.all([
          query(`SELECT COUNT(*) AS cnt FROM ${quoteIdent("employees")} WHERE department_id = ?`, [pkVal]),
          query(`SELECT COUNT(*) AS cnt FROM ${quoteIdent("service_requests")} WHERE department_id = ?`, [pkVal]),
          query(`SELECT COUNT(*) AS cnt FROM ${quoteIdent("assets")} WHERE department_id = ?`, [pkVal]),
        ]);
        const empCnt = Number(empRows[0]?.cnt || 0);
        const reqCnt = Number(reqRows[0]?.cnt || 0);
        const assetCnt = Number(assetRows[0]?.cnt || 0);
        const parts = [];
        if (empCnt > 0) parts.push(`พนักงาน ${empCnt} คน`);
        if (reqCnt > 0) parts.push(`ใบคำขอ ${reqCnt} ใบ`);
        if (assetCnt > 0) parts.push(`อุปกรณ์ ${assetCnt} ชิ้น`);
        const refText = parts.length > 0 ? ` (${parts.join(", ")})` : "";
        throw ApiError.badRequest(
          `ลบแผนกนี้ทันทีไม่ได้ เพราะยังมีข้อมูลอ้างอิงอยู่${refText} — สามารถกดปุ่มด้านล่างเพื่อย้ายข้อมูลอ้างอิงไปแผนกอื่นแล้วลบแผนกนี้ถาวร`,
        );
      }
      throw ApiError.badRequest(
        "ลบรายการนี้ไม่ได้ เพราะยังถูกนำไปใช้อ้างอิงอยู่ในตารางอื่น (ต้องลบรายการที่เกี่ยวข้องก่อน)",
      );
    }
    throw err;
  }
}

async function getLookups(_req, res) {
  await ensureAuthBootstrap();
  const [departments, roles, employees, requests] = await Promise.all([
    query(
      `SELECT id, code, name_th FROM ${quoteIdent("departments")} ORDER BY id ASC`,
    ),
    query(
      `SELECT id, role_code, role_name_th, permissions_json FROM ${quoteIdent("roles")} ORDER BY id ASC`,
    ),
    query(
      `SELECT id, emp_code, title, first_name_th, last_name_th, account_status, is_active FROM ${quoteIdent("employees")} ORDER BY id ASC`,
    ),
    query(
      `SELECT id, form_code, title FROM ${quoteIdent("service_requests")} ORDER BY created_at DESC LIMIT 200`,
    ),
  ]);

  res.json({
    success: true,
    data: {
      department_id: departments.map((d) => ({
        value: d.id,
        label: `${d.id} - ${d.name_th} (${d.code})`,
      })),
      role_id: roles.map((r) => ({
        value: r.id,
        label: `${r.id} - ${r.role_name_th}`,
        roleCode: r.role_code,
        permissionsJson: r.permissions_json || null,
      })),
      position: roles.map((r) => ({
        value: r.role_name_th,
        label: r.role_name_th,
      })),
      account_status: [
        {
          value: ACCOUNT_STATUSES.ACTIVE,
          label: `${ACCOUNT_STATUS_META.ACTIVE.labelTh} (เปิดใช้งาน)`,
        },
        {
          value: ACCOUNT_STATUSES.SUSPENDED,
          label: `${ACCOUNT_STATUS_META.SUSPENDED.labelTh} (ปิดใช้งาน)`,
        },
        {
          value: ACCOUNT_STATUSES.RESIGNED,
          label: `${ACCOUNT_STATUS_META.RESIGNED.labelTh} (ปิดใช้งานถาวร)`,
        },
      ],
      is_active: [
        { value: "1", label: "1 - เปิดใช้งาน" },
        { value: "0", label: "0 - ปิดใช้งาน" },
      ],
      employees: employees.map((e) => {
        const baseLabel =
          `${e.id} - ${e.emp_code} ${e.title || ""}${e.first_name_th} ${e.last_name_th}`.trim();
        const st = getEffectiveAccountStatus(e);
        if (st === ACCOUNT_STATUSES.RESIGNED)
          return { value: e.id, label: `${baseLabel} [ลาออกแล้ว]` };
        if (st === ACCOUNT_STATUSES.SUSPENDED)
          return { value: e.id, label: `${baseLabel} [ระงับชั่วคราว]` };
        return { value: e.id, label: baseLabel };
      }),
      request_id: requests.map((r) => ({
        value: r.id,
        label: `${r.id} (${r.form_code})`,
      })),
    },
  });
}

async function getNotifications(req, res) {
  await ensureAuthBootstrap();

  let requestRows = [];
  let messageRows = [];
  let newEmployeeRows = [];
  let resignedEmployeeRows = [];

  try {
    requestRows = await query(
      `SELECT
         sr.id,
         sr.form_code,
         sr.title,
         sr.current_status,
         sr.created_at,
         sr.updated_at,
         e.emp_code AS requester_emp_code,
         e.title AS requester_title,
         e.first_name_th AS requester_first_name_th,
         e.last_name_th AS requester_last_name_th,
         d.name_th AS department_name_th
       FROM ${quoteIdent("service_requests")} sr
       LEFT JOIN ${quoteIdent("employees")} e ON e.id = sr.requester_id
       LEFT JOIN ${quoteIdent("departments")} d ON d.id = sr.department_id
       WHERE sr.current_status IN ('PENDING_IT', 'IN_PROGRESS', 'PENDING_HEAD')
       ORDER BY sr.updated_at DESC, sr.created_at DESC
       LIMIT 30`,
    );
  } catch (_err) {
    requestRows = [];
  }

  try {
    messageRows = await query(
      `SELECT id, category, sender_name, department, message, status, created_at
       FROM ${quoteIdent("it_helpdesk_messages")}
       WHERE status = 'NEW' AND COALESCE(is_archived, 0) = 0
       ORDER BY created_at DESC
       LIMIT 20`,
    );
  } catch (_err) {
    messageRows = [];
  }

  try {
    newEmployeeRows = await query(
      `SELECT e.emp_code, e.username, e.title, e.first_name_th, e.last_name_th, e.position, e.created_at,
              d.name_th AS department_name_th
       FROM ${quoteIdent("employees")} e
       LEFT JOIN ${quoteIdent("departments")} d ON d.id = e.department_id
       WHERE e.must_change_password = 1
         AND COALESCE(e.account_status, 'ACTIVE') = 'ACTIVE'
         AND e.is_active = 1
       ORDER BY e.created_at DESC, e.id DESC
       LIMIT 15`,
    );
  } catch (_err) {
    newEmployeeRows = [];
  }

  try {
    resignedEmployeeRows = await query(
      `SELECT e.emp_code, e.username, e.title, e.first_name_th, e.last_name_th, e.position, e.updated_at,
              d.name_th AS department_name_th
       FROM ${quoteIdent("employees")} e
       LEFT JOIN ${quoteIdent("departments")} d ON d.id = e.department_id
       WHERE e.account_status = 'RESIGNED'
       ORDER BY e.updated_at DESC, e.id DESC
       LIMIT 15`,
    );
  } catch (_err) {
    resignedEmployeeRows = [];
  }

  const reqStatusLabel = {
    PENDING_IT: "รอฝ่าย IT ดำเนินการ",
    IN_PROGRESS: "กำลังดำเนินการ",
    PENDING_HEAD: "รอหัวหน้าอนุมัติ",
  };
  const reqStatusTone = {
    PENDING_IT: "blue",
    IN_PROGRESS: "indigo",
    PENDING_HEAD: "amber",
  };

  const items = [];
  let pendingItCount = 0;
  let pendingHeadCount = 0;

  for (const r of requestRows) {
    const status = String(r.current_status || "").toUpperCase();
    if (status === "PENDING_IT" || status === "IN_PROGRESS") pendingItCount++;
    else if (status === "PENDING_HEAD") pendingHeadCount++;

    const requesterName =
      [r.requester_title, r.requester_first_name_th, r.requester_last_name_th]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      r.requester_emp_code ||
      "ผู้ใช้งาน";
    const targetFormTable =
      FORM_CODE_TO_TABLE[r.form_code] || "service_requests";

    items.push({
      notifKey: `REQ:${r.id}:${status}`,
      kind: "request",
      tone: reqStatusTone[status] || "blue",
      badgeLabel: reqStatusLabel[status] || status,
      title: `${r.form_code} • ${r.id}`,
      subtitle: `${requesterName}${r.department_name_th ? " (" + r.department_name_th + ")" : ""} — ${r.title || ""}`,
      time: r.updated_at || r.created_at || "",
      table: targetFormTable,
      secondaryTable: "service_requests",
      searchHint: r.id,
      status,
    });
  }

  for (const m of messageRows) {
    const preview = String(m.message || "").trim();
    const shortMsg =
      preview.length > 70 ? `${preview.slice(0, 70)}...` : preview;
    items.push({
      notifKey: `MSG:${m.id}:NEW`,
      kind: "message",
      tone: "rose",
      badgeLabel: "ข้อความใหม่ IT Helpdesk",
      title: `${m.sender_name || "ผู้ติดต่อ"}${m.department ? " (" + m.department + ")" : ""}`,
      subtitle: `${m.category ? "[" + m.category + "] " : ""}${shortMsg}`,
      time: m.created_at || "",
      table: "it_helpdesk_messages",
      secondaryTable: null,
      searchHint: m.id,
      status: "NEW",
    });
  }

  for (const emp of newEmployeeRows) {
    const fullName = [emp.title, emp.first_name_th, emp.last_name_th]
      .filter(Boolean)
      .join(" ")
      .trim();
    items.push({
      notifKey: `EMP_NEW:${emp.emp_code}`,
      kind: "employee",
      tone: "emerald",
      badgeLabel: "พนักงานใหม่ (HR เพิ่ม)",
      title: `พนักงานใหม่ • ${fullName || emp.emp_code} (${emp.emp_code})`,
      subtitle: `${emp.department_name_th || "-"}${emp.position ? " — " + emp.position : ""}${emp.username ? " • User: " + emp.username : ""}`,
      time: emp.created_at || "",
      table: "employees",
      secondaryTable: null,
      searchHint: emp.emp_code,
      status: "ACTIVE",
    });
  }

  for (const emp of resignedEmployeeRows) {
    const fullName = [emp.title, emp.first_name_th, emp.last_name_th]
      .filter(Boolean)
      .join(" ")
      .trim();
    items.push({
      notifKey: `EMP_RESIGNED:${emp.emp_code}`,
      kind: "employee",
      tone: "amber",
      badgeLabel: "แจ้งลาออก (HR)",
      title: `พนักงานลาออก • ${fullName || emp.emp_code} (${emp.emp_code})`,
      subtitle: `${emp.department_name_th || "-"} — ตรวจสอบระงับสิทธิ์ / เก็บคืนอุปกรณ์ IT`,
      time: emp.updated_at || "",
      table: "employees",
      secondaryTable: null,
      searchHint: emp.emp_code,
      status: "RESIGNED",
    });
  }

  const visibleItems = items.filter((item) =>
    canAccessDbTable(req.dbPermissions, item.table, req.dbRoleCode),
  );

  visibleItems.sort((a, b) =>
    String(b.time || "").localeCompare(String(a.time || "")),
  );

  res.json({
    success: true,
    data: {
      totalCount: visibleItems.length,
      pendingItCount,
      pendingHeadCount,
      newMessageCount: canAccessDbTable(req.dbPermissions, "it_helpdesk_messages")
        ? messageRows.length
        : 0,
      newEmployeeCount: canAccessDbTable(req.dbPermissions, "employees")
        ? newEmployeeRows.length
        : 0,
      resignedEmployeeCount: canAccessDbTable(req.dbPermissions, "employees")
        ? resignedEmployeeRows.length
        : 0,
      items: visibleItems,
    },
  });
}

async function getDashboardSummary(_req, res) {
  await ensureAuthBootstrap();

  let statusRows = [];
  let recentRequests = [];
  let recentMessages = [];
  let routineStats = { total: 0, abnormal: 0, todayCount: 0 };
  let empActiveCount = 0;
  let assetStats = { total: 0, repairing: 0 };
  let newMessageCount = 0;

  try {
    statusRows = await query(
      `SELECT UPPER(current_status) AS st, COUNT(*) AS cnt FROM ${quoteIdent("service_requests")} GROUP BY UPPER(current_status)`,
    );
  } catch (_err) {
    statusRows = [];
  }

  try {
    recentRequests = await query(
      `SELECT
         sr.id, sr.form_code, sr.title, sr.current_status, sr.created_at, sr.updated_at,
         e.emp_code AS requester_emp_code, e.title AS requester_title,
         e.first_name_th AS requester_first_name_th, e.last_name_th AS requester_last_name_th,
         d.name_th AS department_name_th
       FROM ${quoteIdent("service_requests")} sr
       LEFT JOIN ${quoteIdent("employees")} e ON e.id = sr.requester_id
       LEFT JOIN ${quoteIdent("departments")} d ON d.id = sr.department_id
       ORDER BY sr.updated_at DESC, sr.created_at DESC
       LIMIT 20`,
    );
  } catch (_err) {
    recentRequests = [];
  }

  try {
    const todayStr = new Date().toISOString().slice(0, 10);
    const [rTotal] = await query(
      `SELECT COUNT(*) AS cnt FROM ${quoteIdent("it_routine_logs")}`,
    );
    const [rAbn] = await query(
      `SELECT COUNT(*) AS cnt FROM ${quoteIdent("it_routine_logs")} WHERE UPPER(status) <> 'NORMAL'`,
    );
    const [rToday] = await query(
      `SELECT COUNT(*) AS cnt FROM ${quoteIdent("it_routine_logs")} WHERE log_date = ?`,
      [todayStr],
    );
    routineStats = {
      total: Number(rTotal?.cnt || 0),
      abnormal: Number(rAbn?.cnt || 0),
      todayCount: Number(rToday?.cnt || 0),
    };
  } catch (_err) {
    // ignore missing routine logs table
  }

  try {
    const [msgCnt] = await query(
      `SELECT COUNT(*) AS cnt FROM ${quoteIdent("it_helpdesk_messages")} WHERE status = 'NEW'`,
    );
    newMessageCount = Number(msgCnt?.cnt || 0);
    recentMessages = await query(
      `SELECT id, category, sender_name, emp_code, department, phone, email, message, status, it_note, resolved_by, created_at, updated_at
       FROM ${quoteIdent("it_helpdesk_messages")}
       ORDER BY CASE WHEN status = 'NEW' THEN 0 ELSE 1 END, COALESCE(updated_at, created_at) DESC
       LIMIT 6`,
    );
  } catch (_err) {
    recentMessages = [];
  }

  try {
    const [empCnt] = await query(
      `SELECT COUNT(*) AS cnt FROM ${quoteIdent("employees")} WHERE COALESCE(account_status, 'ACTIVE') = 'ACTIVE' AND is_active = 1`,
    );
    empActiveCount = Number(empCnt?.cnt || 0);
  } catch (_err) {
    empActiveCount = 0;
  }

  try {
    const [aTotal] = await query(
      `SELECT COUNT(*) AS cnt FROM ${quoteIdent("assets")}`,
    );
    const [aRep] = await query(
      `SELECT COUNT(*) AS cnt FROM ${quoteIdent("assets")} WHERE UPPER(status) = 'REPAIRING'`,
    );
    assetStats = {
      total: Number(aTotal?.cnt || 0),
      repairing: Number(aRep?.cnt || 0),
    };
  } catch (_err) {
    // ignore missing assets table
  }

  const byStatus = {
    DRAFT: 0,
    PENDING_HEAD: 0,
    PENDING_IT: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    REJECTED: 0,
  };
  let totalRequests = 0;
  for (const r of statusRows) {
    const k = String(r.st || "").toUpperCase();
    const n = Number(r.cnt || 0);
    totalRequests += n;
    if (Object.prototype.hasOwnProperty.call(byStatus, k)) byStatus[k] = n;
  }

  const mappedRequests = recentRequests.map((r) => ({
    id: r.id,
    formCode: r.form_code,
    title: r.title,
    status: String(r.current_status || "DRAFT").toUpperCase(),
    requesterName:
      [r.requester_title, r.requester_first_name_th, r.requester_last_name_th]
        .filter(Boolean)
        .join(" ")
        .trim() ||
      r.requester_emp_code ||
      "-",
    department: r.department_name_th || "-",
    targetFormTable: FORM_CODE_TO_TABLE[r.form_code] || "service_requests",
    updatedAt: r.updated_at || r.created_at || "",
  }));

  res.json({
    success: true,
    data: {
      stats: {
        totalRequests,
        pendingCount: byStatus.PENDING_HEAD + byStatus.PENDING_IT,
        pendingHeadCount: byStatus.PENDING_HEAD,
        pendingItCount: byStatus.PENDING_IT,
        inProgressCount: byStatus.IN_PROGRESS,
        completedCount: byStatus.COMPLETED,
        rejectedCount: byStatus.REJECTED,
        routineTotal: routineStats.total,
        routineTodayCount: routineStats.todayCount,
        routineAbnormalCount: routineStats.abnormal,
        newMessageCount,
        employeeActiveCount: empActiveCount,
        assetTotalCount: assetStats.total,
        assetRepairingCount: assetStats.repairing,
      },
      recentRequests: mappedRequests,
      recentMessages,
    },
  });
}

function parseChatReplies(
  itNote,
  defaultSender = "เจ้าหน้าที่ IT",
  defaultTime = null,
) {
  if (!itNote || !String(itNote).trim()) return [];
  const raw = String(itNote).trim();
  if (raw.startsWith("[") && raw.endsWith("]")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item, idx) => ({
          id: item?.id || `reply-${idx + 1}`,
          text: String(item?.text || "").trim(),
          sender: String(
            item?.sender || defaultSender || "เจ้าหน้าที่ IT",
          ).trim(),
          senderRole:
            String(item?.senderRole || "IT").toUpperCase() === "USER"
              ? "USER"
              : "IT",
          createdAt: item?.createdAt || defaultTime || new Date().toISOString(),
          ...(item?.formCode ? { formCode: String(item.formCode).trim() } : {}),
          ...(item?.formTitle
            ? { formTitle: String(item.formTitle).trim() }
            : {}),
        }));
      }
    } catch (_err) {
      // fall through to plain text wrapper
    }
  }
  return [
    {
      id: "legacy-1",
      text: raw,
      sender: defaultSender || "เจ้าหน้าที่ IT",
      senderRole: "IT",
      createdAt: defaultTime || new Date().toISOString(),
    },
  ];
}

async function reportMessageStatus(req, res) {
  await ensureAuthBootstrap();
  const id = String(req.params.id || "").trim();
  if (!id) throw ApiError.badRequest("กรุณาระบุรหัสข้อความ");

  const body = req.body || {};
  const formCode = body.formCode
    ? String(body.formCode).trim().toUpperCase()
    : "";
  const formTitle = body.formTitle ? String(body.formTitle).trim() : "";
  if (formCode && !/^IMH-IT-00[1-8]$/.test(formCode)) {
    throw ApiError.badRequest("รหัสแบบฟอร์มต้องเป็น IMH-IT-001 ถึง IMH-IT-008");
  }

  let replyText = String(
    body.replyText ?? body.message ?? body.itNote ?? "",
  ).trim();
  if (!replyText && formCode) {
    replyText = `กรุณากรอกแบบฟอร์ม ${formCode}${formTitle ? ` (${formTitle})` : ""} เพื่อดำเนินการต่อครับ`;
  }
  const mode = String(body.mode || "append")
    .trim()
    .toLowerCase();

  const existing = await query(
    `SELECT id, status, it_note, resolved_by, updated_at FROM ${quoteIdent("it_helpdesk_messages")} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!existing[0]) {
    throw ApiError.notFound(`ไม่พบข้อความรหัส: ${id}`);
  }

  let nextStatus = body.status ? String(body.status).trim().toUpperCase() : "";
  if (!nextStatus) {
    nextStatus =
      existing[0].status === "NEW" && replyText
        ? "IN_PROGRESS"
        : existing[0].status;
  }
  if (!["NEW", "IN_PROGRESS", "RESOLVED"].includes(nextStatus)) {
    throw ApiError.badRequest(
      "สถานะข้อความต้องเป็น NEW, IN_PROGRESS หรือ RESOLVED",
    );
  }

  const actorName =
    (body.resolvedBy && String(body.resolvedBy).trim()) ||
    [req.dbUser?.title, req.dbUser?.firstNameTh, req.dbUser?.lastNameTh]
      .filter(Boolean)
      .join(" ")
      .trim() ||
    req.dbUser?.username ||
    req.dbUser?.empCode ||
    "เจ้าหน้าที่ IT";

  let replies = parseChatReplies(
    existing[0].it_note,
    existing[0].resolved_by,
    existing[0].updated_at,
  );
  if (replyText) {
    const newBubble = {
      id: Date.now(),
      text: replyText,
      sender: actorName,
      senderRole: "IT",
      createdAt: new Date().toISOString(),
      ...(formCode ? { formCode } : {}),
      ...(formTitle ? { formTitle } : {}),
    };
    replies = mode === "replace" ? [newBubble] : [...replies, newBubble];
  }

  const nextItNote =
    replies.length > 0 ? JSON.stringify(replies) : existing[0].it_note || null;
  const dialect = getDialect();
  const updatedAtExpr =
    dialect === "sqlite" ? "datetime('now', 'localtime')" : "NOW()";

  const isArchived = nextStatus === "RESOLVED" ? 1 : 0;
  await query(
    `UPDATE ${quoteIdent("it_helpdesk_messages")}
     SET status = ?, it_note = ?, resolved_by = ?, is_archived = ?, archived_at = ${isArchived ? updatedAtExpr : "NULL"}, updated_at = ${updatedAtExpr}
     WHERE id = ?`,
    [nextStatus, nextItNote, actorName, isArchived, id],
  );

  await logDbAudit({
    req,
    actionType: AUDIT_ACTIONS.DB_UPDATE,
    details: {
      table: "it_helpdesk_messages",
      recordId: id,
      updatedFields: replyText
        ? ["status", "it_note", "resolved_by"]
        : ["status", "resolved_by"],
      previousStatus: existing[0].status,
      newStatus: nextStatus,
      replyAppended: Boolean(replyText),
    },
  });

  const rows = await query(
    `SELECT * FROM ${quoteIdent("it_helpdesk_messages")} WHERE id = ? LIMIT 1`,
    [id],
  );
  const updatedRow = rows[0];
  res.json({
    success: true,
    data: {
      ...updatedRow,
      replies: parseChatReplies(
        updatedRow.it_note,
        updatedRow.resolved_by,
        updatedRow.updated_at,
      ),
    },
  });
}

async function reportRequestStatus(req, res) {
  await ensureAuthBootstrap();
  const id = String(req.params.id || "").trim();
  if (!id) throw ApiError.badRequest("กรุณาระบุรหัสคำขอ");

  const body = req.body || {};
  const nextStatus = String(body.status || "")
    .trim()
    .toUpperCase();
  if (
    ![
      "PENDING_HEAD",
      "PENDING_IT",
      "IN_PROGRESS",
      "COMPLETED",
      "REJECTED",
    ].includes(nextStatus)
  ) {
    throw ApiError.badRequest("สถานะคำขอไม่ถูกต้อง");
  }

  const existingRows = await query(
    `SELECT id, form_code, current_status FROM ${quoteIdent("service_requests")} WHERE id = ? LIMIT 1`,
    [id],
  );
  if (!existingRows[0]) {
    throw ApiError.notFound(`ไม่พบคำขอรหัส: ${id}`);
  }

  const comment = body.comment ? String(body.comment).trim() : null;
  await query(
    `UPDATE ${quoteIdent("service_requests")} SET current_status = ? WHERE id = ?`,
    [nextStatus, id],
  );

  // Sync workflow approval signature step when IT reports progress or completion
  if (req.dbUser?.id) {
    const stepName = nextStatus === "COMPLETED" ? "EXECUTIVE" : "IT_ACTION";
    const wfStatus = nextStatus === "REJECTED" ? "REJECTED" : "APPROVED";
    const now = new Date();
    const sigHash = createDigitalSignatureHash({
      requestId: id,
      stepName,
      approverRole: req.dbUser.roleCode || req.dbUser.role || "IT_OFFICER",
      empCode: req.dbUser.empCode || "IT",
      timestamp: now.toISOString(),
    });
    const steps = await workflowAuditRepo.findWorkflowsByRequestId(id);
    const targetStep = steps.find((s) => s.step_name === stepName);
    if (targetStep) {
      await workflowAuditRepo.updateWorkflowStep(targetStep.id, {
        approver_emp_id: req.dbUser.id,
        status: wfStatus,
        decision_timestamp: now,
        digital_signature_hash: sigHash,
        comments:
          comment ||
          (nextStatus === "COMPLETED"
            ? "IT ดำเนินการเสร็จสมบูรณ์"
            : "IT รับเรื่องและกำลังดำเนินการ"),
      });
    } else {
      await workflowAuditRepo.insertWorkflowStep({
        request_id: id,
        step_name: stepName,
        approver_role: req.dbUser.roleCode || req.dbUser.role || "IT_OFFICER",
        approver_emp_id: req.dbUser.id,
        status: wfStatus,
        decision_timestamp: now,
        digital_signature_hash: sigHash,
        comments:
          comment ||
          (nextStatus === "COMPLETED"
            ? "IT ดำเนินการเสร็จสมบูรณ์"
            : "IT รับเรื่องและกำลังดำเนินการ"),
      });
    }
  }

  await logDbAudit({
    req,
    actionType:
      nextStatus === "REJECTED" ? AUDIT_ACTIONS.REJECT : AUDIT_ACTIONS.APPROVE,
    details: {
      table: "service_requests",
      recordId: id,
      previousStatus: existingRows[0].current_status,
      newStatus: nextStatus,
      comment: comment || "",
    },
  });

  const updated = await query(
    `SELECT * FROM ${quoteIdent("service_requests")} WHERE id = ? LIMIT 1`,
    [id],
  );
  await syncDbRowToSupportLog(
    "service_requests",
    id,
    req.dbUser,
    comment || "",
  );
  res.json({ success: true, data: updated[0] });
}

async function dbAuthMe(req, res) {
  const session = await authService.requireAuthenticatedUser(req, {
    cookieNames: [env.dbCookieName, env.authCookieName],
    requireAdmin: true,
  });
  res.json({
    success: true,
    data: { authenticated: true, user: session.user },
  });
}

async function dbLogin(req, res) {
  const result = await authService.login(req.body || {}, req.requestMeta, {
    requireAdmin: true,
  });
  setAuthCookie(res, env.dbCookieName, result.token);
  res.json({ success: true, data: result });
}

async function dbLogout(req, res) {
  const result = await authService.logout(req, req.requestMeta, {
    cookieNames: [env.dbCookieName, env.authCookieName],
  });
  clearAuthCookie(res, env.dbCookieName);
  res.json({ success: true, data: result });
}

async function dbChangePassword(req, res) {
  const result = await authService.changePassword(
    req,
    req.body || {},
    req.requestMeta,
    {
      cookieNames: [env.dbCookieName, env.authCookieName],
      requireAdmin: true,
    },
  );
  res.json({ success: true, data: result });
}

function getViewerHtml(_req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.sendFile(path.join(VIEW_DIR, "index.html"));
}

function getViewerCss(_req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.sendFile(path.join(VIEW_DIR, "styles.css"));
}

function getViewerJs(_req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.sendFile(path.join(VIEW_DIR, "app.js"));
}

function pickField(row, candidates) {
  for (const key of candidates) {
    if (
      row[key] !== undefined &&
      row[key] !== null &&
      String(row[key]).trim() !== ""
    ) {
      return String(row[key]).trim();
    }
  }
  const lowerMap = {};
  for (const [k, v] of Object.entries(row)) {
    lowerMap[String(k).trim().toLowerCase()] = v;
  }
  for (const key of candidates) {
    const val = lowerMap[String(key).trim().toLowerCase()];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return "";
}

function mapThaiAccountStatus(raw) {
  if (!raw) return undefined;
  const s = String(raw).trim();
  const upper = s.toUpperCase();
  if (
    upper === "ACTIVE" ||
    s.includes("ใช้งานปกติ") ||
    s === "ปกติ" ||
    s === "เปิด"
  )
    return ACCOUNT_STATUSES.ACTIVE;
  if (upper === "SUSPENDED" || s.includes("ระงับ"))
    return ACCOUNT_STATUSES.SUSPENDED;
  if (upper === "RESIGNED" || s.includes("ลาออก"))
    return ACCOUNT_STATUSES.RESIGNED;
  return upper;
}

function mapThaiAssetStatus(raw) {
  if (!raw) return "ACTIVE";
  const s = String(raw).trim();
  const upper = s.toUpperCase();
  if (
    upper === "ACTIVE" ||
    s.includes("ใช้งาน") ||
    s.includes("ปกติ") ||
    s.includes("พร้อม")
  )
    return "ACTIVE";
  if (upper === "REPAIRING" || s.includes("ซ่อม")) return "REPAIRING";
  if (
    upper === "DISPOSED" ||
    s.includes("จำหน่าย") ||
    s.includes("ปลดระวาง") ||
    s.includes("ตัด")
  )
    return "DISPOSED";
  return "ACTIVE";
}

async function importRows(req, res) {
  await ensureAuthBootstrap();
  const table = assertAllowedTable(req.params.table, req.dbPermissions, req.dbRoleCode);
  assertMutableTable(table, req.dbRoleCode);

  if (!["departments", "employees", "assets"].includes(table)) {
    throw ApiError.badRequest(
      'รองรับการนำเข้าไฟล์เฉพาะตาราง "แผนกในโรงพยาบาล", "รายชื่อพนักงาน" และ "ทะเบียนอุปกรณ์ไอที"',
    );
  }

  const incomingRows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  if (incomingRows.length === 0) {
    throw ApiError.badRequest(
      "ไม่พบข้อมูลในไฟล์สำหรับนำเข้า กรุณาตรวจสอบไฟล์อีกครั้ง",
    );
  }
  if (incomingRows.length > 1000) {
    throw ApiError.badRequest("นำเข้าได้สูงสุดไม่เกิน 1,000 รายการต่อครั้ง");
  }

  let insertedCount = 0;
  let updatedCount = 0;
  const qTable = quoteIdent(table);

  if (table === "departments") {
    const existingDepts = await query(
      `SELECT id, code, name_th FROM ${qTable}`,
    );
    const byCode = new Map(
      existingDepts.map((d) => [String(d.code).trim().toUpperCase(), d]),
    );

    for (let i = 0; i < incomingRows.length; i++) {
      const r = incomingRows[i] || {};
      const code = pickField(r, [
        "code",
        "รหัสย่อ",
        "รหัสแผนก",
        "รหัส",
      ]).toUpperCase();
      const nameTh = pickField(r, [
        "name_th",
        "nameTh",
        "ชื่อภาษาไทย",
        "ชื่อแผนก",
        "แผนก",
        "name",
      ]);
      const division =
        pickField(r, ["division", "ฝ่าย / สายงาน", "ฝ่าย", "สายงาน"]) || null;

      if (!code && !nameTh) continue;
      if (!code || !nameTh) {
        throw ApiError.badRequest(
          `แถวที่ ${i + 1}: กรุณาระบุทั้ง "รหัสย่อ" และ "ชื่อภาษาไทย" ของแผนก`,
        );
      }

      const existing = byCode.get(code);
      if (existing) {
        await query(
          `UPDATE ${qTable} SET ${quoteIdent("name_th")} = ?, ${quoteIdent("division")} = ? WHERE ${quoteIdent("id")} = ?`,
          [nameTh, division, existing.id],
        );
        updatedCount++;
      } else {
        const ins = await query(
          `INSERT INTO ${qTable} (${quoteIdent("code")}, ${quoteIdent("name_th")}, ${quoteIdent("division")}) VALUES (?, ?, ?)`,
          [code, nameTh, division],
        );
        byCode.set(code, { id: ins.insertId, code, name_th: nameTh });
        insertedCount++;
      }
    }
  } else if (table === "employees") {
    const [depts, roles, existingEmps] = await Promise.all([
      query(
        `SELECT id, code, name_th FROM ${quoteIdent("departments")} ORDER BY id ASC`,
      ),
      query(
        `SELECT id, role_code, role_name_th FROM ${quoteIdent("roles")} ORDER BY id ASC`,
      ),
      query(
        `SELECT id, emp_code, username, account_status, is_active FROM ${qTable}`,
      ),
    ]);

    if (depts.length === 0 || roles.length === 0) {
      throw ApiError.badRequest("ยังไม่มีข้อมูลแผนกหรือสิทธิ์ตั้งต้นในระบบ");
    }

    const fallbackDeptId = depts[0].id;
    const requesterRole =
      roles.find((r) => r.role_code === "REQUESTER") || roles[0];
    const empByCode = new Map(
      existingEmps.map((e) => [String(e.emp_code).trim().toUpperCase(), e]),
    );
    const usedUsernames = new Map(
      existingEmps
        .filter((e) => e.username)
        .map((e) => [String(e.username).trim().toLowerCase(), e.id]),
    );
    const defaultPwHash = await hashSecretIfProvided("Imh@2569");

    const resolveDeptId = async (raw) => {
      if (!raw) return fallbackDeptId;
      const text = String(raw).trim();
      if (!text || text === "-" || text === "(ว่าง)") return fallbackDeptId;
      const numMatch = text.match(/^(\d+)\b/);
      if (numMatch) {
        const byId = depts.find((d) => Number(d.id) === Number(numMatch[1]));
        if (byId) return byId.id;
      }
      const upper = text.toUpperCase();
      const stripDeptPrefix = (s) => String(s || "").trim().replace(/^แผนก\s*/, "");
      const strippedText = stripDeptPrefix(text);
      const byCodeOrName = depts.find((d) => {
        const nameTh = String(d.name_th || "").trim();
        const strippedDb = stripDeptPrefix(nameTh);
        return (
          String(d.code).toUpperCase() === upper ||
          nameTh === text ||
          strippedDb === strippedText ||
          text.includes(nameTh) ||
          nameTh.includes(text) ||
          (strippedText.length >= 2 && strippedDb.includes(strippedText))
        );
      });
      if (byCodeOrName) return byCodeOrName.id;

      if (text.length >= 2 && text.length <= 120) {
        const usedCodes = new Set(depts.map((d) => String(d.code).trim().toUpperCase()));
        let seq = depts.length + 1;
        let genCode = `DEPT${seq}`;
        while (usedCodes.has(genCode)) {
          seq++;
          genCode = `DEPT${seq}`;
        }
        const insDept = await query(
          `INSERT INTO ${quoteIdent("departments")} (${quoteIdent("code")}, ${quoteIdent("name_th")}, ${quoteIdent("division")}) VALUES (?, ?, ?)`,
          [genCode, text, null],
        );
        const created = { id: insDept.insertId, code: genCode, name_th: text };
        depts.push(created);
        return created.id;
      }
      return fallbackDeptId;
    };

    const buildUsernameFromEnglishName = (fnEn, lnEn, excludeEmpId = null) => {
      const firstClean = String(fnEn || "").trim().replace(/[^A-Za-z0-9]/g, "");
      if (!firstClean) return null;
      const lastClean = String(lnEn || "").trim().replace(/[^A-Za-z0-9]/g, "");
      const capFirst = firstClean.charAt(0).toUpperCase() + firstClean.slice(1);
      const capLast = lastClean ? lastClean.charAt(0).toUpperCase() + lastClean.slice(1) : "";

      const isAvailable = (cand) => {
        if (!cand || cand.length < 3) return false;
        const ownerId = usedUsernames.get(cand.toLowerCase());
        return !ownerId || (excludeEmpId && ownerId === excludeEmpId);
      };

      if (capLast) {
        for (let len = 1; len <= capLast.length; len++) {
          const cand = `${capFirst}.${capLast.slice(0, len)}`;
          if (isAvailable(cand)) return cand;
        }
        const base = `${capFirst}.${capLast.charAt(0)}`;
        for (let n = 2; n < 100; n++) {
          const cand = `${base}${n}`;
          if (isAvailable(cand)) return cand;
        }
      } else {
        if (isAvailable(capFirst)) return capFirst;
        for (let n = 2; n < 100; n++) {
          const cand = `${capFirst}${n}`;
          if (isAvailable(cand)) return cand;
        }
      }
      return null;
    };

    const resolveRoleId = (raw) => {
      if (!raw) return requesterRole.id;
      const text = String(raw).trim();
      const numMatch = text.match(/^(\d+)\b/);
      if (numMatch) {
        const byId = roles.find((r) => Number(r.id) === Number(numMatch[1]));
        if (byId) return byId.id;
      }
      const upper = text.toUpperCase();
      const byCode = roles.find(
        (r) =>
          String(r.role_code).toUpperCase() === upper ||
          String(r.role_name_th).trim() === text,
      );
      if (byCode) return byCode.id;

      let targetCode = "REQUESTER";
      if (
        upper.includes("ADMIN") ||
        text.includes("ผู้ดูแลระบบ") ||
        text.includes("แอดมิน")
      )
        targetCode = "ADMIN";
      else if (
        upper.includes("IT_MANAGER") ||
        text.includes("ผู้บริหาร") ||
        text.includes("ผู้จัดการ")
      )
        targetCode = "IT_MANAGER";
      else if (
        upper.includes("IT_HEAD") ||
        text.includes("หัวหน้าฝ่ายไอที") ||
        text.includes("หัวหน้าไอที")
      )
        targetCode = "IT_HEAD";
      else if (
        upper.includes("IT_OFFICER") ||
        text.includes("เจ้าหน้าที่ฝ่ายไอที") ||
        text.includes("เจ้าหน้าที่ไอที")
      )
        targetCode = "IT_OFFICER";
      else if (upper.includes("DEPT_HEAD") || text.includes("หัวหน้า"))
        targetCode = "DEPT_HEAD";

      const matched = roles.find((r) => r.role_code === targetCode);
      return matched ? matched.id : requesterRole.id;
    };

    for (let i = 0; i < incomingRows.length; i++) {
      const r = incomingRows[i] || {};
      const empCode = pickField(r, [
        "emp_code",
        "empCode",
        "รหัสพนักงาน",
        "รหัสประจำตัว",
        "รหัส",
      ]);
      let title = pickField(r, [
        "title",
        "คำนำหน้า",
        "คำนำหน้าชื่อ",
        "ชื่อต้น",
        "คำนำหน้า / หัวข้อ",
      ]);
      let firstNameTh = pickField(r, [
        "first_name_th",
        "firstNameTh",
        "ชื่อ (ไทย)",
        "ชื่อตัว",
        "ชื่อจริง",
        "ชื่อ",
      ]);
      let lastNameTh = pickField(r, [
        "last_name_th",
        "lastNameTh",
        "นามสกุล (ไทย)",
        "ชื่อสกุล",
        "นามสกุล",
      ]);

      if (!firstNameTh || !lastNameTh) {
        const combined = pickField(r, [
          "full_name",
          "fullNameTh",
          "ชื่อ-นามสกุล",
          "ชื่อ - นามสกุล",
          "ชื่อผู้ใช้ (ไทย)",
          "ชื่อผู้ใช้",
          "พนักงาน",
        ]);
        if (combined) {
          const parts = combined.split(/\s+/).filter(Boolean);
          if (parts.length >= 3 && !title) {
            title = parts[0];
            firstNameTh = parts[1];
            lastNameTh = parts.slice(2).join(" ");
          } else if (parts.length >= 2) {
            firstNameTh = firstNameTh || parts[0];
            lastNameTh = lastNameTh || parts.slice(1).join(" ");
          } else if (parts.length === 1) {
            firstNameTh = firstNameTh || parts[0];
            lastNameTh = lastNameTh || "-";
          }
        }
      }

      if (!empCode && !firstNameTh && !lastNameTh) continue;
      if (!empCode || !firstNameTh) {
        throw ApiError.badRequest(
          `แถวที่ ${i + 1}: กรุณาระบุ "รหัสพนักงาน" และ "ชื่อ (ไทย)" ให้ครบถ้วน`,
        );
      }
      if (!lastNameTh) lastNameTh = "-";
      if (!title) title = "นาย";

      let firstNameEn =
        pickField(r, [
          "first_name_en",
          "firstNameEn",
          "ชื่อ (อังกฤษ)",
          "ชื่อตัว (อังกฤษ)",
        ]) || null;
      let lastNameEn =
        pickField(r, [
          "last_name_en",
          "lastNameEn",
          "นามสกุล (อังกฤษ)",
          "ชื่อสกุล (อังกฤษ)",
        ]) || null;

      if (!firstNameEn || !lastNameEn) {
        let combinedEn = pickField(r, [
          "full_name_en",
          "fullNameEn",
          "english_name",
          "name_en",
          "Name EN",
          "English Name",
          "ชื่อผู้ใช้ (อังกฤษ)",
          "ชื่อ-นามสกุล (อังกฤษ)",
          "ชื่อภาษาอังกฤษ",
        ]);
        if (!combinedEn && firstNameEn && /\s+/.test(firstNameEn)) {
          combinedEn = firstNameEn;
        }
        if (!combinedEn && !firstNameEn) {
          for (const [colK, colV] of Object.entries(r)) {
            if (!/^คอลัมน์\s*\d+$/.test(String(colK))) continue;
            const trimmedV = String(colV || "").trim();
            if (/^[A-Za-z][A-Za-z'.-]*\s+[A-Za-z][A-Za-z'.\-\s]*$/.test(trimmedV)) {
              combinedEn = trimmedV;
              break;
            }
          }
        }
        if (combinedEn) {
          const enParts = combinedEn.trim().split(/\s+/).filter(Boolean);
          if (enParts.length >= 2) {
            firstNameEn = enParts[0];
            lastNameEn = enParts.slice(1).join(" ");
          } else if (enParts.length === 1 && !firstNameEn) {
            firstNameEn = enParts[0];
          }
        }
      }

      const rawUser = pickField(r, [
        "username",
        "user",
        "ชื่อผู้ใช้ (User)",
        "ชื่อผู้ใช้",
        "User",
      ]);
      const existing = empByCode.get(empCode.toUpperCase());
      let cleanUsername = rawUser ? rawUser.replace(/\s+/g, "") : null;
      if (!cleanUsername && (!existing || !existing.username) && firstNameEn) {
        cleanUsername = buildUsernameFromEnglishName(
          firstNameEn,
          lastNameEn,
          existing ? existing.id : null,
        );
      }
      if (cleanUsername && cleanUsername.length < 3) {
        throw ApiError.badRequest(
          `แถวที่ ${i + 1}: ชื่อผู้ใช้ "${cleanUsername}" ต้องมีอย่างน้อย 3 ตัวอักษร`,
        );
      }

      const rawPw = pickField(r, [
        "password",
        "password_hash",
        "รหัสผ่าน (Password)",
        "รหัสผ่าน",
        "Password",
      ]);
      let pwHash = null;
      if (rawPw && rawPw !== "[HASHED ••••••]" && !isMaskedOrEmpty(rawPw)) {
        if (rawPw.length < 6) {
          throw ApiError.badRequest(
            `แถวที่ ${i + 1}: รหัสผ่านของ "${empCode}" ต้องมีอย่างน้อย 6 ตัวอักษร`,
          );
        }
        pwHash = await hashSecretIfProvided(rawPw);
      }

      const nickname = pickField(r, ["nickname", "ชื่อเล่น"]) || null;
      const position =
        pickField(r, ["position", "ตำแหน่ง", "ชื่อตำแหน่ง", "ตำแหน่งงาน"]) ||
        "พนักงาน";
      const phone =
        pickField(r, [
          "phone",
          "เบอร์โทรศัพท์",
          "เบอร์โทร",
          "เบอร์มือถือ",
          "โทรศัพท์",
        ]) || null;
      const email =
        pickField(r, ["email", "อีเมล", "E-mail", "Email"]) || null;
      const departmentId = await resolveDeptId(
        pickField(r, [
          "department_id",
          "department",
          "department_code",
          "ชื่อแผนก",
          "ฝ่าย/แผนก",
          "ฝ่าย / แผนก",
          "แผนก / ฝ่าย",
          "แผนก",
          "หน่วยงาน",
          "ชื่อหน่วยงาน",
          "รหัสแผนก",
        ]),
      );
      const roleId = resolveRoleId(
        pickField(r, [
          "role_id",
          "role",
          "role_code",
          "สิทธิ์ผู้ใช้งาน",
          "สิทธิ์",
        ]),
      );

      const rawStatus = mapThaiAccountStatus(
        pickField(r, ["account_status", "accountStatus", "สถานะบัญชี"]),
      );
      const rawActive = pickField(r, [
        "is_active",
        "isActive",
        "สถานะใช้งาน (1=เปิด, 0=ปิด)",
        "สถานะใช้งาน",
      ]);

      if (cleanUsername) {
        const ownerId = usedUsernames.get(cleanUsername.toLowerCase());
        if (ownerId && (!existing || ownerId !== existing.id)) {
          throw ApiError.conflict(
            `แถวที่ ${i + 1}: ชื่อผู้ใช้ "${cleanUsername}" ซ้ำกับพนักงานคนอื่นในระบบ`,
          );
        }
      }

      if (existing) {
        const resolvedState = resolveEmployeeAccountState({
          accountStatus: rawStatus,
          isActive: rawActive !== "" ? rawActive : undefined,
          currentStatus: existing.account_status,
          currentIsActive: existing.is_active,
        });
        const updateSets = [
          "title = ?",
          "first_name_th = ?",
          "last_name_th = ?",
          "nickname = ?",
          "first_name_en = ?",
          "last_name_en = ?",
          "position = ?",
          "department_id = ?",
          "phone = ?",
          "email = ?",
          "role_id = ?",
          "account_status = ?",
          "is_active = ?",
        ];
        const updateParams = [
          title,
          firstNameTh,
          lastNameTh,
          nickname,
          firstNameEn,
          lastNameEn,
          position,
          departmentId,
          phone,
          email,
          roleId,
          resolvedState.account_status,
          resolvedState.is_active,
        ];
        if (cleanUsername !== null) {
          updateSets.push("username = ?");
          updateParams.push(cleanUsername);
          usedUsernames.set(cleanUsername.toLowerCase(), existing.id);
        }
        if (pwHash) {
          updateSets.push("password_hash = ?");
          updateParams.push(pwHash);
          updateSets.push("must_change_password = ?");
          updateParams.push(1);
        }
        updateParams.push(existing.id);
        await query(
          `UPDATE ${qTable} SET ${updateSets.join(", ")} WHERE id = ?`,
          updateParams,
        );
        updatedCount++;
      } else {
        const resolvedState = resolveEmployeeAccountState({
          accountStatus: rawStatus,
          isActive: rawActive !== "" ? rawActive : undefined,
        });
        const ins = await query(
          `INSERT INTO ${qTable} (
            emp_code, username, password_hash, title, first_name_th, last_name_th,
            nickname, first_name_en, last_name_en, position, department_id,
            phone, email, role_id, account_status, is_active, must_change_password
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
          [
            empCode,
            cleanUsername,
            pwHash || defaultPwHash,
            title,
            firstNameTh,
            lastNameTh,
            nickname,
            firstNameEn,
            lastNameEn,
            position,
            departmentId,
            phone,
            email,
            roleId,
            resolvedState.account_status,
            resolvedState.is_active,
          ],
        );
        empByCode.set(empCode.toUpperCase(), {
          id: ins.insertId,
          emp_code: empCode,
          username: cleanUsername,
          account_status: resolvedState.account_status,
          is_active: resolvedState.is_active,
        });
        if (cleanUsername) {
          usedUsernames.set(cleanUsername.toLowerCase(), ins.insertId);
        }
        insertedCount++;
      }
    }
  } else if (table === "assets") {
    const [depts, emps, existingAssets] = await Promise.all([
      query(
        `SELECT id, code, name_th FROM ${quoteIdent("departments")} ORDER BY id ASC`,
      ),
      query(
        `SELECT id, emp_code, username, title, first_name_th, last_name_th FROM ${quoteIdent("employees")} ORDER BY id ASC`,
      ),
      query(`SELECT id, asset_code FROM ${qTable}`),
    ]);

    const assetByCode = new Map(
      existingAssets.map((a) => [String(a.asset_code).trim().toUpperCase(), a]),
    );

    const resolveOptionalDeptId = async (raw) => {
      if (!raw) return null;
      const text = String(raw).trim();
      if (!text || text === "-" || text === "(ว่าง)") return null;
      const numMatch = text.match(/^(\d+)\b/);
      if (numMatch) {
        const byId = depts.find((d) => Number(d.id) === Number(numMatch[1]));
        if (byId) return byId.id;
      }
      const upper = text.toUpperCase();
      const stripDeptPrefix = (s) => String(s || "").trim().replace(/^แผนก\s*/, "");
      const strippedText = stripDeptPrefix(text);
      const matched = depts.find((d) => {
        const nameTh = String(d.name_th || "").trim();
        const strippedDb = stripDeptPrefix(nameTh);
        return (
          String(d.code).trim().toUpperCase() === upper ||
          nameTh === text ||
          strippedDb === strippedText ||
          nameTh.includes(text) ||
          (strippedText.length >= 2 && strippedDb.includes(strippedText))
        );
      });
      if (matched) return matched.id;

      // Auto-register missing hospital departments from asset inventory sheets
      if (text.length >= 2 && text.length <= 120) {
        const usedCodes = new Set(depts.map((d) => String(d.code).trim().toUpperCase()));
        let seq = depts.length + 1;
        let genCode = `DEPT${seq}`;
        while (usedCodes.has(genCode)) {
          seq++;
          genCode = `DEPT${seq}`;
        }
        const insDept = await query(
          `INSERT INTO ${quoteIdent("departments")} (${quoteIdent("code")}, ${quoteIdent("name_th")}, ${quoteIdent("division")}) VALUES (?, ?, ?)`,
          [genCode, text, null],
        );
        const created = { id: insDept.insertId, code: genCode, name_th: text };
        depts.push(created);
        return created.id;
      }
      return null;
    };

    const resolveOptionalHolderEmpId = (raw, altHolder = "") => {
      const candidates = [raw, altHolder].filter(Boolean);
      for (const candidate of candidates) {
        const text = String(candidate).trim();
        if (!text || text === "-" || text === "(ว่าง)") continue;
        const upper = text.toUpperCase();
        const lower = text.toLowerCase();
        const matched = emps.find((e) => {
          if (
            String(e.emp_code || "")
              .trim()
              .toUpperCase() === upper
          )
            return true;
          if (e.username && String(e.username).trim().toLowerCase() === lower)
            return true;
          const fullNoTitle =
            `${e.first_name_th || ""} ${e.last_name_th || ""}`.trim();
          const fullWithTitle = `${e.title || ""}${fullNoTitle}`.trim();
          return (
            (fullNoTitle && (fullNoTitle === text || fullNoTitle.includes(text))) ||
            (fullWithTitle && fullWithTitle === text) ||
            (e.emp_code && text.includes(String(e.emp_code).trim()))
          );
        });
        if (matched) return matched.id;
      }
      return null;
    };

    const ASSET_CODE_ALIASES = [
      "asset_code",
      "assetCode",
      "รหัสทรัพย์สิน",
      "รหัสอุปกรณ์",
      "รหัสเครื่อง",
      "Asset Code",
      "Asset No",
      "Computer Name",
      "Hostname",
    ];

    // Pre-scan occurrences of base asset codes in this batch.
    // Many hospital sheets store a shared site/prefix tag (e.g. "IMH-BW") across every row;
    // suffix repeated codes (-001, -002, ...) deterministically so rows never overwrite each other.
    const batchCodeCounts = new Map();
    for (const r of incomingRows) {
      const baseCode = pickField(r || {}, ASSET_CODE_ALIASES).toUpperCase();
      if (baseCode) {
        batchCodeCounts.set(baseCode, (batchCodeCounts.get(baseCode) || 0) + 1);
      }
    }
    const batchCodeSeq = new Map();

    for (let i = 0; i < incomingRows.length; i++) {
      const r = incomingRows[i] || {};
      const baseAssetCode = pickField(r, ASSET_CODE_ALIASES).toUpperCase();
      const serialNumber = pickField(r, [
        "serial_number",
        "serialNo",
        "serial_no",
        "หมายเลขเครื่อง (S/N)",
        "หมายเลขเครื่อง",
        "S/N",
        "SN",
        "Serial",
        "Serial No",
        "Serial Number",
        "Service Tag",
      ]);
      const deviceType = pickField(r, [
        "device_type",
        "deviceType",
        "ประเภทอุปกรณ์",
        "ประเภท",
        "Type",
        "Category",
      ]);
      const brand = pickField(r, ["brand", "ยี่ห้อ", "Brand", "Manufacturer", "Make"]);
      const model = pickField(r, ["model", "model_name", "รุ่น", "Model"]);
      const rawDept = pickField(r, [
        "department_id",
        "department",
        "ชื่อแผนก",
        "ฝ่าย/แผนก",
        "ฝ่าย / แผนก",
        "แผนก / ฝ่าย",
        "แผนก",
        "หน่วยงาน",
        "ชื่อหน่วยงาน",
        "Department",
        "Dept",
      ]);
      const rawHolder = pickField(r, [
        "current_holder_emp_id",
        "holder",
        "พนักงานผู้ถือครอง",
        "ผู้ถือครอง",
        "รหัสพนักงาน",
        "รหัสผู้ใช้",
        "User",
        "Emp Code",
        "Employee",
      ]);
      const rawHolderName = pickField(r, [
        "ชื่อผู้ใช้ (ไทย)",
        "ชื่อผู้ใช้",
        "ชื่อ-นามสกุล",
      ]);
      const rawStatus = pickField(r, ["status", "สถานะ", "Status"]);

      if (!baseAssetCode && !serialNumber && !deviceType && !brand && !model)
        continue;
      if (!baseAssetCode) {
        throw ApiError.badRequest(`แถวที่ ${i + 1}: กรุณาระบุ "รหัสทรัพย์สิน"`);
      }

      const totalForBase = batchCodeCounts.get(baseAssetCode) || 1;
      let assetCode = baseAssetCode;
      if (totalForBase > 1) {
        const nextIdx = (batchCodeSeq.get(baseAssetCode) || 0) + 1;
        batchCodeSeq.set(baseAssetCode, nextIdx);
        const padWidth = Math.max(3, String(totalForBase).length);
        assetCode = `${baseAssetCode}-${String(nextIdx).padStart(padWidth, "0")}`;
      }

      const cleanSerial = serialNumber || "-";
      const cleanDeviceType = deviceType || "PC";
      const cleanBrand = brand || "-";
      const cleanModel = model || "-";
      const deptId = await resolveOptionalDeptId(rawDept);
      const holderEmpId = resolveOptionalHolderEmpId(rawHolder, rawHolderName);
      const cleanStatus = mapThaiAssetStatus(rawStatus);

      const existing = assetByCode.get(assetCode);
      if (existing) {
        const updateSets = [
          "serial_number = ?",
          "device_type = ?",
          "brand = ?",
          "model = ?",
          "department_id = ?",
          "current_holder_emp_id = ?",
          "status = ?",
        ];
        await query(
          `UPDATE ${qTable} SET ${updateSets.join(", ")} WHERE id = ?`,
          [
            cleanSerial,
            cleanDeviceType,
            cleanBrand,
            cleanModel,
            deptId,
            holderEmpId,
            cleanStatus,
            existing.id,
          ],
        );
        updatedCount++;
      } else {
        const ins = await query(
          `INSERT INTO ${qTable} (
            asset_code, serial_number, device_type, brand, model,
            department_id, current_holder_emp_id, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            assetCode,
            cleanSerial,
            cleanDeviceType,
            cleanBrand,
            cleanModel,
            deptId,
            holderEmpId,
            cleanStatus,
          ],
        );
        assetByCode.set(assetCode, { id: ins.insertId, asset_code: assetCode });
        insertedCount++;
      }
    }
  }

  const totalProcessed = insertedCount + updatedCount;
  if (totalProcessed === 0) {
    throw ApiError.badRequest("ไม่พบแถวข้อมูลที่สมบูรณ์สำหรับนำเข้า");
  }

  await logDbAudit({
    req,
    actionType: AUDIT_ACTIONS.DB_INSERT,
    details: {
      table,
      recordId: `IMPORT (${totalProcessed} รายการ: เพิ่ม ${insertedCount}, อัปเดต ${updatedCount})`,
    },
  });

  res.status(201).json({
    success: true,
    data: {
      table,
      insertedCount,
      updatedCount,
      totalProcessed,
    },
  });
}

async function parseXlsxUpload(req, res) {
  await ensureAuthBootstrap();
  const base64 = String(req.body?.base64 || "").trim();
  if (!base64) {
    throw ApiError.badRequest("กรุณาเลือกไฟล์ .xlsx ก่อนอัปโหลด");
  }
  const cleanB64 = base64.includes(",") ? base64.split(",").pop() : base64;
  const buffer = Buffer.from(cleanB64, "base64");
  if (!buffer || buffer.length === 0) {
    throw ApiError.badRequest("ไฟล์ .xlsx ว่างเปล่าหรือไม่สามารถอ่านข้อมูลได้");
  }
  try {
    const parsed = parseXlsxBuffer(buffer);
    res.json({
      success: true,
      data: parsed,
    });
  } catch (err) {
    throw ApiError.badRequest(err?.message || "ไม่สามารถอ่านไฟล์ .xlsx ได้");
  }
}

async function downloadBackup(req, res) {
  await ensureAuthBootstrap();
  if (!req.dbPermissions?.has("db_viewer")) {
    throw ApiError.forbidden("สิทธิ์การใช้งานของคุณไม่สามารถสำรองฐานข้อมูลทั้งหมดได้");
  }

  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const dialect = getDialect();

  if (dialect === "sqlite") {
    const filename = `imh-it-portal-backup-${stamp}.sqlite`;
    const tempFile = path.join(
      os.tmpdir(),
      `imh-backup-${stamp}-${Math.random().toString(36).slice(2, 8)}.sqlite`,
    );
    const escapedPath = tempFile.replace(/'/g, "''");
    try {
      await query(`VACUUM INTO '${escapedPath}'`);
      const buf = await fs.promises.readFile(tempFile);
      await logDbAudit({
        req,
        actionType: AUDIT_ACTIONS.DB_BACKUP || "DB_BACKUP",
        details: { dialect, filename, bytes: buf.length },
      });
      res.setHeader("Content-Type", "application/x-sqlite3");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`,
      );
      res.setHeader("Cache-Control", "no-store");
      return res.send(buf);
    } finally {
      await fs.promises.unlink(tempFile).catch(() => {});
    }
  }

  const filename = `imh-it-portal-backup-${stamp}.json`;
  const dump = {
    exportedAt: now.toISOString(),
    dialect,
    tables: {},
  };
  for (const tbl of ALLOWED_TABLES) {
    try {
      dump.tables[tbl] = await query(`SELECT * FROM ${quoteIdent(tbl)}`);
    } catch (_err) {
      dump.tables[tbl] = [];
    }
  }
  const jsonBuf = Buffer.from(JSON.stringify(dump, null, 2), "utf8");
  await logDbAudit({
    req,
    actionType: AUDIT_ACTIONS.DB_BACKUP || "DB_BACKUP",
    details: { dialect, filename, bytes: jsonBuf.length },
  });
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.setHeader("Cache-Control", "no-store");
  return res.send(jsonBuf);
}

module.exports = {
  ALLOWED_TABLES,
  requireDbAuth,
  dbAuthMe,
  dbLogin,
  dbLogout,
  dbChangePassword,
  downloadBackup,
  listTables,
  getTableData,
  getLookups,
  getNotifications,
  getDashboardSummary,
  reportMessageStatus,
  reportRequestStatus,
  parseXlsxUpload,
  importRows,
  insertRow,
  updateRow,
  deleteRow,
  getViewerHtml,
  getViewerCss,
  getViewerJs,
};
