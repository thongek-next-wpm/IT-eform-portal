const { getPool, getDialect, query } = require("../config/db");
const routineService = require("./routineService");

// Precomputed bcrypt ($2b$10) hashes for seeded starter accounts
const DEFAULT_ADMIN_HASH =
  "$2b$10$ubj2fO4fKSvZUND4ji7VWe4DmX0lJnZkAk1HQr8cXsuij/kT78XQW"; // admin1234
const DEFAULT_STAFF_HASH =
  "$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS"; // imh1234

const DEFAULT_ROLE_PERMISSIONS = {
  REQUESTER: ["create_request", "view_own_requests", "print_a4"],
  DEPT_HEAD: [
    "create_request",
    "view_own_requests",
    "view_dept_requests",
    "approve_dept_head",
    "print_a4",
  ],
  HR: [
    "create_request",
    "view_own_requests",
    "view_dept_requests",
    "print_a4",
    "manage_users",
  ],
  AUDIT: [
    "create_request",
    "view_own_requests",
    "view_all_requests",
    "print_a4",
    "audit_tracker",
    "audit_trails",
  ],
  IT_OFFICER: [
    "create_request",
    "view_own_requests",
    "view_dept_requests",
    "view_all_requests",
    "it_action",
    "helpdesk_chat",
    "print_a4",
    "routine_logs",
    "audit_tracker",
    "audit_trails",
  ],
  IT_MANAGER: [
    "create_request",
    "view_own_requests",
    "view_dept_requests",
    "view_all_requests",
    "approve_dept_head",
    "it_action",
    "approve_executive",
    "helpdesk_chat",
    "print_a4",
    "routine_logs",
    "audit_tracker",
    "audit_trails",
    "manage_users",
    "db_viewer",
  ],
  EXECUTIVE: [
    "create_request",
    "view_own_requests",
    "view_dept_requests",
    "view_all_requests",
    "approve_dept_head",
    "approve_executive",
    "print_a4",
    "audit_tracker",
    "audit_trails",
    "manage_users",
    "db_viewer",
  ],
  IT_HEAD: [
    "create_request",
    "view_own_requests",
    "view_dept_requests",
    "view_all_requests",
    "approve_dept_head",
    "it_action",
    "approve_executive",
    "helpdesk_chat",
    "print_a4",
    "routine_logs",
    "audit_tracker",
    "audit_trails",
    "manage_users",
    "db_viewer",
  ],
  ADMIN: [
    "create_request",
    "view_own_requests",
    "view_dept_requests",
    "view_all_requests",
    "approve_dept_head",
    "it_action",
    "approve_executive",
    "helpdesk_chat",
    "print_a4",
    "routine_logs",
    "audit_tracker",
    "audit_trails",
    "manage_users",
    "db_viewer",
  ],
};

const STARTER_ROLES = [
  {
    role_code: "REQUESTER",
    role_name_th: "พนักงานทั่วไป (Requester)",
    description: "ผู้ยื่นแบบฟอร์มคำขอด้านไอที",
  },
  {
    role_code: "DEPT_HEAD",
    role_name_th: "หัวหน้าหน่วยงาน (Dept Head)",
    description: "ผู้อนุมัติขั้นต้นระดับแผนก",
  },
  {
    role_code: "IT_OFFICER",
    role_name_th: "เจ้าหน้าที่ฝ่ายไอที (IT Staff)",
    description: "ผู้รับเรื่องและดำเนินการทางเทคนิค",
  },
  {
    role_code: "IT_MANAGER",
    role_name_th: "ผู้จัดการฝ่ายไอที (IT Manager)",
    description: "ผู้จัดการฝ่ายไอที กำกับดูแลและอนุมัติงานสารสนเทศ",
  },
  {
    role_code: "EXECUTIVE",
    role_name_th: "ผู้บริหาร (Executive)",
    description: "ผู้อนุมัติสิทธิ์พิเศษและลงนามจัดซื้อ/ทำลาย",
  },
  {
    role_code: "IT_HEAD",
    role_name_th: "หัวหน้าฝ่ายไอที (IT Head)",
    description: "หัวหน้าฝ่ายไอที ดูแล อนุมัติ และบริหารงานสารสนเทศ",
  },
  {
    role_code: "ADMIN",
    role_name_th: "ผู้ดูแลระบบ (Admin)",
    description: "ผู้ดูแลระบบหลังบ้านและจัดการสิทธิ์ผู้ใช้งานทั้งหมด",
  },
  {
    role_code: "HR",
    role_name_th: "ฝ่ายทรัพยากรบุคคล (HR)",
    description: "จัดการข้อมูลพนักงาน แผนก และนำเข้ารายชื่อบุคลากร",
  },
  {
    role_code: "AUDIT",
    role_name_th: "ผู้ตรวจสอบ (Audit)",
    description: "ผู้ตรวจสอบภายใน ตรวจสอบคำขอ ประวัติการใช้งาน และรายงานสรุป (ดูข้อมูลอย่างเดียว)",
  },
];

const STARTER_ACCOUNTS = [
  {
    emp_code: "IMH-5012",
    username: "siriporn",
    password_hash: DEFAULT_STAFF_HASH,
    title: "น.ส.",
    first_name_th: "ศิริพร",
    last_name_th: "บุญมี",
    nickname: "แอน",
    position: "เจ้าหน้าที่การเงินอาวุโส",
    deptCode: "FIN",
    roleCode: "REQUESTER",
    email: "siriporn.b@intermed.co.th",
    phone: "081-456-7890",
  },
  {
    emp_code: "IMH-4022",
    username: "somchai",
    password_hash: DEFAULT_STAFF_HASH,
    title: "นาย",
    first_name_th: "สมชาย",
    last_name_th: "วัฒนกุล",
    nickname: "ชาย",
    position: "หัวหน้าแผนกห้องปฏิบัติการแลบ",
    deptCode: "LAB",
    roleCode: "DEPT_HEAD",
    email: "somchai.w@intermed.co.th",
    phone: "089-112-3344",
  },
  {
    emp_code: "IMH-IT-03",
    username: "thanakrit",
    password_hash: DEFAULT_STAFF_HASH,
    title: "นาย",
    first_name_th: "ธนกฤต",
    last_name_th: "สุวรรณดี",
    nickname: "กฤต",
    position: "เจ้าหน้าที่ระบบเครือข่ายและสารสนเทศ",
    deptCode: "IT",
    roleCode: "IT_OFFICER",
    email: "thanakrit.s@intermed.co.th",
    phone: "082-998-8776",
  },
  {
    emp_code: "IMH-EXEC-01",
    username: "sithiwat",
    password_hash: DEFAULT_STAFF_HASH,
    title: "ดร.",
    first_name_th: "สิทธิวัตน์",
    last_name_th: "กำกัดวงษ์",
    nickname: "",
    position: "ประธานเจ้าหน้าที่บริหาร (CEO)",
    deptCode: "EXEC",
    roleCode: "IT_MANAGER",
    email: "sithiwat.k@intermed.co.th",
    phone: "02-123-4567",
  },
  {
    emp_code: "IMH-EXEC-02",
    username: "paramaporn",
    password_hash: DEFAULT_STAFF_HASH,
    title: "น.ส.",
    first_name_th: "ปรมาภรณ์",
    last_name_th: "ปวโรจน์กิจ",
    nickname: "",
    position: "รองประธานเจ้าหน้าที่บริหาร",
    deptCode: "EXEC",
    roleCode: "IT_MANAGER",
    email: "paramaporn.p@intermed.co.th",
    phone: "02-123-4568",
  },
  {
    emp_code: "ADMIN-01",
    username: "admin",
    password_hash: DEFAULT_ADMIN_HASH,
    title: "นาย",
    first_name_th: "ผู้ดูแลระบบ",
    last_name_th: "ฝ่ายสารสนเทศ",
    nickname: "แอดมิน",
    position: "ผู้ดูแลระบบสารสนเทศ (System Admin)",
    deptCode: "IT",
    roleCode: "ADMIN",
    email: "admin@intermed.co.th",
    phone: "02-123-4500",
  },
];

const completedPools = new WeakSet();
const pendingPools = new WeakMap();

async function getTableColumnNames(tableName, dialect) {
  if (dialect === "sqlite") {
    const cols = await query(`PRAGMA table_info("${tableName}")`);
    return new Set(cols.map((c) => String(c.name).toLowerCase()));
  }
  const cols = await query(`SHOW COLUMNS FROM \`${tableName}\``);
  return new Set(cols.map((c) => String(c.Field).toLowerCase()));
}

async function ensureAuthColumns(dialect) {
  const cols = await getTableColumnNames("employees", dialect);
  if (cols.size === 0) return false;

  if (!cols.has("username")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "employees" ADD COLUMN "username" TEXT DEFAULT NULL',
      );
    } else {
      await query(
        "ALTER TABLE `employees` ADD COLUMN `username` VARCHAR(80) DEFAULT NULL UNIQUE",
      );
    }
  }

  if (dialect === "sqlite") {
    await query(
      'CREATE UNIQUE INDEX IF NOT EXISTS "idx_employees_username_unique" ON "employees" ("username")',
    );
  }

  if (!cols.has("password_hash")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "employees" ADD COLUMN "password_hash" TEXT DEFAULT NULL',
      );
    } else {
      await query(
        "ALTER TABLE `employees` ADD COLUMN `password_hash` VARCHAR(255) DEFAULT NULL",
      );
    }
  }

  if (!cols.has("account_status")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "employees" ADD COLUMN "account_status" TEXT NOT NULL DEFAULT \'ACTIVE\'',
      );
    } else {
      await query(
        "ALTER TABLE `employees` ADD COLUMN `account_status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'",
      );
    }
    await query(
      "UPDATE employees SET account_status = CASE WHEN is_active = 1 THEN 'ACTIVE' ELSE 'SUSPENDED' END",
    );
  }

  if (!cols.has("must_change_password")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "employees" ADD COLUMN "must_change_password" INTEGER NOT NULL DEFAULT 0',
      );
    } else {
      await query(
        "ALTER TABLE `employees` ADD COLUMN `must_change_password` BOOLEAN NOT NULL DEFAULT FALSE",
      );
    }
  }

  if (!cols.has("permissions_json")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "employees" ADD COLUMN "permissions_json" TEXT DEFAULT NULL',
      );
    } else {
      await query(
        "ALTER TABLE `employees` ADD COLUMN `permissions_json` TEXT DEFAULT NULL",
      );
    }
  }

  return true;
}

async function ensureMissingRoles(dialect) {
  let roleCols = await getTableColumnNames("roles", dialect);
  if (roleCols.size === 0) return [];

  if (!roleCols.has("permissions_json")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "roles" ADD COLUMN "permissions_json" TEXT DEFAULT NULL',
      );
    } else {
      await query(
        "ALTER TABLE `roles` ADD COLUMN `permissions_json` TEXT DEFAULT NULL",
      );
    }
    roleCols = await getTableColumnNames("roles", dialect);
  }

  const existingRoles = await query(
    "SELECT id, role_code, role_name_th, permissions_json FROM roles ORDER BY id ASC",
  );
  if (existingRoles.length === 0) return existingRoles;

  const hasDesc = roleCols.has("description");
  const existingByCode = new Map(
    existingRoles.map((r) => [String(r.role_code).toUpperCase(), r]),
  );
  let mutated = false;

  for (const role of STARTER_ROLES) {
    const defaultPermsJson = JSON.stringify(
      DEFAULT_ROLE_PERMISSIONS[role.role_code] || [],
    );
    const existing = existingByCode.get(role.role_code);
    if (existing) {
      if (
        role.role_code === "IT_MANAGER" &&
        existing.role_name_th === "ผู้จัดการ IT / ผู้บริหาร (Executive)"
      ) {
        if (hasDesc) {
          await query(
            "UPDATE roles SET role_name_th = ?, description = ? WHERE id = ?",
            [role.role_name_th, role.description, existing.id],
          );
        } else {
          await query("UPDATE roles SET role_name_th = ? WHERE id = ?", [
            role.role_name_th,
            existing.id,
          ]);
        }
        mutated = true;
      }
      if (!existing.permissions_json) {
        await query("UPDATE roles SET permissions_json = ? WHERE id = ?", [
          defaultPermsJson,
          existing.id,
        ]);
        mutated = true;
      }
      continue;
    }

    if (hasDesc) {
      await query(
        "INSERT INTO roles (role_code, role_name_th, description, permissions_json) VALUES (?, ?, ?, ?)",
        [role.role_code, role.role_name_th, role.description, defaultPermsJson],
      );
    } else {
      await query(
        "INSERT INTO roles (role_code, role_name_th, permissions_json) VALUES (?, ?, ?)",
        [role.role_code, role.role_name_th, defaultPermsJson],
      );
    }
    mutated = true;
  }

  return mutated
    ? query("SELECT id, role_code FROM roles ORDER BY id ASC")
    : existingRoles;
}

const STARTER_ROUTINE_LOGS = [
  {
    form_code: "F-COM-001",
    log_date: "2026-11-01",
    log_time: "08:30",
    item_name: "ห้องเซิร์ฟเวอร์หลัก ชั้น 3",
    department: "ฝ่ายบริหารสารสนเทศ (IT)",
    status: "NORMAL",
    operator_name: "นาย ธนกฤต สุวรรณดี",
    verifier_name: null,
    details_json: JSON.stringify({
      server_status: "ปกติ",
      ups_status: "ปกติ",
      aircon_status: "ปกติ",
      rack_lock: "ล็อกเรียบร้อย",
    }),
    remark: "ตรวจเช็กห้องเซิร์ฟเวอร์ประจำวันเรียบร้อย",
  },
  {
    form_code: "F-COM-001",
    log_date: "2026-11-02",
    log_time: "08:30",
    item_name: "ห้องเซิร์ฟเวอร์หลัก ชั้น 3",
    department: "ฝ่ายบริหารสารสนเทศ (IT)",
    status: "NORMAL",
    operator_name: "นาย ธนกฤต สุวรรณดี",
    verifier_name: null,
    details_json: JSON.stringify({
      server_status: "ปกติ",
      ups_status: "ปกติ",
      aircon_status: "ปกติ",
      rack_lock: "ล็อกเรียบร้อย",
    }),
    remark: "ระบบไฟและแอร์ทำงานปกติ",
  },
  {
    form_code: "F-COM-001",
    log_date: "2026-11-03",
    log_time: "08:35",
    item_name: "ห้องเซิร์ฟเวอร์หลัก ชั้น 3",
    department: "ฝ่ายบริหารสารสนเทศ (IT)",
    status: "NORMAL",
    operator_name: "นาย ธนกฤต สุวรรณดี",
    verifier_name: null,
    details_json: JSON.stringify({
      server_status: "ปกติ",
      ups_status: "ปกติ",
      aircon_status: "ปกติ",
      rack_lock: "ล็อกเรียบร้อย",
    }),
    remark: "ปกติทุกระบบ",
  },
  {
    form_code: "F-COM-002",
    log_date: "2026-11-03",
    log_time: "09:00",
    item_name: "เครื่องวัดอุณหภูมิห้องเซิร์ฟเวอร์",
    department: "ฝ่ายบริหารสารสนเทศ (IT)",
    status: "NORMAL",
    operator_name: "นาย ธนกฤต สุวรรณดี",
    verifier_name: null,
    details_json: JSON.stringify({
      temperature_c: "20.5",
      humidity_pct: "48",
      aircon_status: "ปกติ",
    }),
    remark: "อุณหภูมิอยู่ในเกณฑ์มาตรฐาน 18-22°C",
  },
  {
    form_code: "F-COM-003",
    log_date: "2026-11-03",
    log_time: "23:00",
    item_name: "HIS SmartHealth Database Backup",
    department: "ฝ่ายบริหารสารสนเทศ (IT)",
    status: "NORMAL",
    operator_name: "นาย ธนกฤต สุวรรณดี",
    verifier_name: null,
    details_json: JSON.stringify({
      backup_type: "Full Backup",
      storage_target: "NAS-01 & Cloud",
      verify_restore: "สำเร็จ",
    }),
    remark: "สำรองข้อมูลประจำวันสำเร็จ",
  },
];

async function ensureAuxTables(dialect) {
  if (dialect === "sqlite") {
    await query(`
      CREATE TABLE IF NOT EXISTS it_helpdesk_messages (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        sender_name TEXT NOT NULL,
        emp_code TEXT DEFAULT NULL,
        department TEXT DEFAULT NULL,
        phone TEXT DEFAULT NULL,
        email TEXT DEFAULT NULL,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'NEW',
        it_note TEXT DEFAULT NULL,
        resolved_by TEXT DEFAULT NULL,
        is_archived INTEGER NOT NULL DEFAULT 0,
        archived_at DATETIME DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await query(`
      CREATE TABLE IF NOT EXISTS it_routine_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        form_code TEXT NOT NULL,
        log_date TEXT NOT NULL,
        log_time TEXT DEFAULT NULL,
        item_name TEXT DEFAULT NULL,
        department TEXT DEFAULT NULL,
        status TEXT NOT NULL DEFAULT 'NORMAL',
        operator_name TEXT NOT NULL,
        verifier_name TEXT DEFAULT NULL,
        details_json TEXT DEFAULT '{}',
        remark TEXT DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } else {
    await query(`
      CREATE TABLE IF NOT EXISTS \`it_helpdesk_messages\` (
        \`id\` VARCHAR(50) PRIMARY KEY,
        \`category\` VARCHAR(150) NOT NULL,
        \`sender_name\` VARCHAR(150) NOT NULL,
        \`emp_code\` VARCHAR(30) DEFAULT NULL,
        \`department\` VARCHAR(150) DEFAULT NULL,
        \`phone\` VARCHAR(50) DEFAULT NULL,
        \`email\` VARCHAR(150) DEFAULT NULL,
        \`message\` TEXT NOT NULL,
        \`status\` VARCHAR(50) NOT NULL DEFAULT 'NEW',
        \`it_note\` TEXT DEFAULT NULL,
        \`resolved_by\` VARCHAR(150) DEFAULT NULL,
        \`is_archived\` BOOLEAN NOT NULL DEFAULT FALSE,
        \`archived_at\` DATETIME DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB
    `);
    await query(`
      CREATE TABLE IF NOT EXISTS \`it_routine_logs\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`form_code\` VARCHAR(50) NOT NULL,
        \`log_date\` VARCHAR(20) NOT NULL,
        \`log_time\` VARCHAR(20) DEFAULT NULL,
        \`item_name\` VARCHAR(255) DEFAULT NULL,
        \`department\` VARCHAR(150) DEFAULT NULL,
        \`status\` VARCHAR(50) NOT NULL DEFAULT 'NORMAL',
        \`operator_name\` VARCHAR(150) NOT NULL,
        \`verifier_name\` VARCHAR(150) DEFAULT NULL,
        \`details_json\` LONGTEXT DEFAULT NULL,
        \`remark\` TEXT DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB
    `);
  }

  const countRows = await query("SELECT COUNT(*) AS cnt FROM it_routine_logs");
  if (Number(countRows[0]?.cnt || 0) === 0) {
    for (const item of STARTER_ROUTINE_LOGS) {
      await query(
        `INSERT INTO it_routine_logs (
          form_code, log_date, log_time, item_name, department,
          status, operator_name, verifier_name, details_json, remark
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.form_code,
          item.log_date,
          item.log_time,
          item.item_name,
          item.department,
          item.status,
          item.operator_name,
          item.verifier_name,
          item.details_json,
          item.remark,
        ],
      );
    }
  }

  // Backfill existing non-draft IMH-IT-001..008 requests into F-COM-008 if missing
  try {
    const reqRows = await query(`
      SELECT
        sr.id, sr.form_code, sr.title, sr.current_status, sr.created_at, sr.updated_at,
        e.title AS req_title, e.first_name_th AS req_fn, e.last_name_th AS req_ln,
        d.name_th AS dept_name
      FROM service_requests sr
      LEFT JOIN employees e ON e.id = sr.requester_id
      LEFT JOIN departments d ON d.id = sr.department_id
      WHERE UPPER(sr.current_status) <> 'DRAFT'
    `);
    if (reqRows.length > 0) {
      const existingLogs = await query(
        "SELECT item_name FROM it_routine_logs WHERE form_code = 'F-COM-008' AND item_name IS NOT NULL",
      );
      const loggedIds = new Set(
        existingLogs.map((r) => String(r.item_name).trim()),
      );
      for (const r of reqRows) {
        if (loggedIds.has(String(r.id).trim())) continue;
        const requesterName = [r.req_title, r.req_fn, r.req_ln]
          .filter(Boolean)
          .join(" ")
          .trim();
        await routineService.syncRequestToSupportLog({
          id: r.id,
          formCode: r.form_code,
          title: r.title,
          status: r.current_status,
          requesterName,
          department: r.dept_name || "-",
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          formData: {},
          approvals: [],
        });
      }
    }
  } catch (_err) {
    // Non-fatal if service_requests table is absent during schema upgrade tests
  }

  // Ensure it_helpdesk_messages has archive columns for permanent backend retention
  const msgCols = await getTableColumnNames("it_helpdesk_messages", dialect);
  if (msgCols.size > 0 && !msgCols.has("is_archived")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "it_helpdesk_messages" ADD COLUMN "is_archived" INTEGER NOT NULL DEFAULT 0',
      );
      await query(
        'ALTER TABLE "it_helpdesk_messages" ADD COLUMN "archived_at" DATETIME DEFAULT NULL',
      );
    } else {
      await query(
        "ALTER TABLE `it_helpdesk_messages` ADD COLUMN `is_archived` BOOLEAN NOT NULL DEFAULT FALSE",
      );
      await query(
        "ALTER TABLE `it_helpdesk_messages` ADD COLUMN `archived_at` DATETIME DEFAULT NULL",
      );
    }
  }
}

async function ensureForm001Columns(dialect) {
  const cols = await getTableColumnNames("form_001_accounts", dialect);
  if (cols.size === 0) return;

  if (!cols.has("req_program")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "form_001_accounts" ADD COLUMN "req_program" INTEGER DEFAULT 0',
      );
    } else {
      await query(
        "ALTER TABLE `form_001_accounts` ADD COLUMN `req_program` BOOLEAN DEFAULT FALSE",
      );
    }
  }

  if (!cols.has("req_portal")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "form_001_accounts" ADD COLUMN "req_portal" INTEGER DEFAULT 1',
      );
    } else {
      await query(
        "ALTER TABLE `form_001_accounts` ADD COLUMN `req_portal` BOOLEAN DEFAULT TRUE",
      );
    }
  }
}

async function ensureForm004Columns(dialect) {
  const cols = await getTableColumnNames("form_004_assets", dialect);
  if (cols.size === 0) return;

  if (!cols.has("evidence_photos")) {
    if (dialect === "sqlite") {
      await query(
        'ALTER TABLE "form_004_assets" ADD COLUMN "evidence_photos" TEXT DEFAULT NULL',
      );
    } else {
      await query(
        "ALTER TABLE `form_004_assets` ADD COLUMN `evidence_photos` LONGTEXT DEFAULT NULL",
      );
    }
  }
}

async function runBootstrap() {
  const pool = getPool();
  if (!pool || pool.isMock) return;

  const dialect = getDialect();
  await ensureAuxTables(dialect);
  await ensureForm001Columns(dialect);
  await ensureForm004Columns(dialect);
  const hasEmployeesTable = await ensureAuthColumns(dialect);
  if (!hasEmployeesTable) return;

  const [departments, roles, existingEmps] = await Promise.all([
    query("SELECT id, code FROM departments ORDER BY id ASC"),
    ensureMissingRoles(dialect),
    query(
      "SELECT id, emp_code, username, password_hash, role_id, is_active FROM employees",
    ),
  ]);

  if (departments.length === 0 || roles.length === 0) return;

  const deptByCode = new Map(
    departments.map((d) => [String(d.code).toUpperCase(), d.id]),
  );
  const fallbackDeptId = departments[0].id;
  const roleByCode = new Map(
    roles.map((r) => [String(r.role_code).toUpperCase(), r.id]),
  );
  const fallbackRoleId = roles[0].id;

  const empByCode = new Map(
    existingEmps.map((e) => [String(e.emp_code).toUpperCase(), e]),
  );
  const usedUsernames = new Set(
    existingEmps
      .map((e) => (e.username ? String(e.username).toLowerCase() : ""))
      .filter(Boolean),
  );

  // Backfill username / password_hash onto upgraded starter rows if missing
  for (const seed of STARTER_ACCOUNTS) {
    const existing = empByCode.get(seed.emp_code.toUpperCase());
    if (!existing) continue;

    const updates = [];
    const params = [];
    if (!existing.username && !usedUsernames.has(seed.username.toLowerCase())) {
      updates.push("username = ?");
      params.push(seed.username);
      usedUsernames.add(seed.username.toLowerCase());
    }
    if (!existing.password_hash) {
      updates.push("password_hash = ?");
      params.push(seed.password_hash);
    }
    if (updates.length > 0) {
      params.push(existing.id);
      await query(
        `UPDATE employees SET ${updates.join(", ")} WHERE id = ?`,
        params,
      );
    }
  }

  const adminRows = await query(
    `SELECT e.id
     FROM employees e
     INNER JOIN roles r ON r.id = e.role_id
     WHERE e.is_active = 1
       AND e.account_status = 'ACTIVE'
       AND e.password_hash IS NOT NULL
       AND e.password_hash <> ''
       AND r.role_code IN ('IT_OFFICER', 'IT_HEAD', 'IT_MANAGER', 'ADMIN')
     LIMIT 1`,
  );
  const hasAdminLogin = adminRows.length > 0;

  const isEmptyEmployees = existingEmps.length === 0;
  const accountsToSeed = isEmptyEmployees
    ? STARTER_ACCOUNTS
    : !hasAdminLogin
      ? [STARTER_ACCOUNTS.find((a) => a.username === "admin")].filter(Boolean)
      : [];

  for (const seed of accountsToSeed) {
    if (
      empByCode.has(seed.emp_code.toUpperCase()) ||
      usedUsernames.has(seed.username.toLowerCase())
    ) {
      continue;
    }

    const departmentId = deptByCode.get(seed.deptCode) || fallbackDeptId;
    const roleId = roleByCode.get(seed.roleCode) || fallbackRoleId;

    await query(
      `INSERT INTO employees (
        emp_code, username, password_hash, title, first_name_th, last_name_th,
        nickname, position, department_id, phone, email, role_id, is_active, account_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'ACTIVE')`,
      [
        seed.emp_code,
        seed.username,
        seed.password_hash,
        seed.title,
        seed.first_name_th,
        seed.last_name_th,
        seed.nickname,
        seed.position,
        departmentId,
        seed.phone,
        seed.email,
        roleId,
      ],
    );
    usedUsernames.add(seed.username.toLowerCase());
  }
}

/**
 * Ensure `employees.username` / `employees.password_hash` columns and starter login
 * accounts exist for the active database pool (safe and idempotent).
 */
async function ensureAuthBootstrap() {
  const pool = getPool();
  if (!pool || pool.isMock) return;
  if (completedPools.has(pool)) return;

  if (!pendingPools.has(pool)) {
    const task = runBootstrap()
      .then(() => {
        completedPools.add(pool);
      })
      .finally(() => {
        pendingPools.delete(pool);
      });
    pendingPools.set(pool, task);
  }

  return pendingPools.get(pool);
}

module.exports = {
  DEFAULT_ADMIN_HASH,
  DEFAULT_STAFF_HASH,
  DEFAULT_ROLE_PERMISSIONS,
  STARTER_ROLES,
  STARTER_ACCOUNTS,
  ensureAuthBootstrap,
};
