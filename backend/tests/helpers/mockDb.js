const { setPool } = require("../../src/config/db");

function createSeededState() {
  return {
    departments: [
      {
        id: 1,
        code: "ENV",
        name_th: "แผนกสิ่งแวดล้อม",
        division: "สายงานสนับสนุนการแพทย์",
        created_at: new Date(),
      },
      {
        id: 2,
        code: "PUR",
        name_th: "แผนกจัดซื้อ",
        division: "สายงานบริหารและจัดซื้อ",
        created_at: new Date(),
      },
      {
        id: 3,
        code: "LAB",
        name_th: "แผนกห้องปฏิบัติการแลบ",
        division: "สายงานการแพทย์และพยาธิวิทยา",
        created_at: new Date(),
      },
      {
        id: 4,
        code: "HR",
        name_th: "แผนกฝ่ายบุคคล",
        division: "สายงานทรัพยากรบุคคล",
        created_at: new Date(),
      },
      {
        id: 5,
        code: "FIN",
        name_th: "แผนกฝ่ายการเงิน",
        division: "สายงานการเงินและบัญชี",
        created_at: new Date(),
      },
      {
        id: 6,
        code: "PRC",
        name_th: "แผนกประมวล",
        division: "สายงานประมวลผลและสถิติ",
        created_at: new Date(),
      },
      {
        id: 7,
        code: "OUT",
        name_th: "แผนกหน่วยปฏิบัติการนอกสถานที่",
        division: "สายงานบริการตรวจสุขภาพเคลื่อนที่",
        created_at: new Date(),
      },
      {
        id: 8,
        code: "ACC",
        name_th: "แผนกบัญชี",
        division: "สายงานการเงินและบัญชี",
        created_at: new Date(),
      },
      {
        id: 9,
        code: "MKT",
        name_th: "แผนกการตลาด",
        division: "สายงานพัฒนาธุรกิจและการตลาด",
        created_at: new Date(),
      },
      {
        id: 10,
        code: "IT",
        name_th: "ฝ่ายบริหารสารสนเทศ (IT)",
        division: "สายงานเทคโนโลยีสารสนเทศ",
        created_at: new Date(),
      },
      {
        id: 11,
        code: "EXEC",
        name_th: "ฝ่ายบริหาร / คณะกรรมการบริหาร",
        division: "สำนักประธานเจ้าหน้าที่บริหาร",
        created_at: new Date(),
      },
    ],
    roles: [
      {
        id: 1,
        role_code: "REQUESTER",
        role_name_th: "พนักงานทั่วไป (Requester)",
        description: "ผู้ยื่นแบบฟอร์มคำขอด้านไอที",
      },
      {
        id: 2,
        role_code: "DEPT_HEAD",
        role_name_th: "หัวหน้าหน่วยงาน (Dept Head)",
        description: "ผู้อนุมัติขั้นต้นระดับแผนก",
      },
      {
        id: 3,
        role_code: "IT_OFFICER",
        role_name_th: "เจ้าหน้าที่ฝ่ายไอที (IT Staff)",
        description: "ผู้รับเรื่องและดำเนินการทางเทคนิค",
      },
      {
        id: 4,
        role_code: "IT_MANAGER",
        role_name_th: "ผู้จัดการ IT / ผู้บริหาร (Executive)",
        description: "ผู้อนุมัติสิทธิ์พิเศษและลงนามจัดซื้อ/ทำลาย",
      },
      {
        id: 5,
        role_code: "IT_HEAD",
        role_name_th: "หัวหน้าฝ่ายไอที (IT Head)",
        description: "หัวหน้าฝ่ายไอที ดูแล อนุมัติ และบริหารงานสารสนเทศ",
      },
      {
        id: 6,
        role_code: "ADMIN",
        role_name_th: "ผู้ดูแลระบบ (Admin)",
        description: "ผู้ดูแลระบบหลังบ้านและจัดการสิทธิ์ผู้ใช้งานทั้งหมด",
      },
    ],
    employees: [
      {
        id: 1,
        emp_code: "IMH-5012",
        username: "siriporn",
        password_hash:
          "$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS",
        title: "น.ส.",
        first_name_th: "ศิริพร",
        last_name_th: "บุญมี",
        nickname: "แอน",
        first_name_en: null,
        last_name_en: null,
        position: "เจ้าหน้าที่การเงินอาวุโส",
        department_id: 5,
        phone: "081-456-7890",
        email: "siriporn.b@intermed.co.th",
        role_id: 1,
        account_status: "ACTIVE",
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 2,
        emp_code: "IMH-4022",
        username: "somchai",
        password_hash:
          "$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS",
        title: "นาย",
        first_name_th: "สมชาย",
        last_name_th: "วัฒนกุล",
        nickname: "ชาย",
        first_name_en: null,
        last_name_en: null,
        position: "หัวหน้าแผนกห้องปฏิบัติการแลบ",
        department_id: 3,
        phone: "089-112-3344",
        email: "somchai.w@intermed.co.th",
        role_id: 2,
        account_status: "ACTIVE",
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 3,
        emp_code: "IMH-IT-03",
        username: "thanakrit",
        password_hash:
          "$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS",
        title: "นาย",
        first_name_th: "ธนกฤต",
        last_name_th: "สุวรรณดี",
        nickname: "กฤต",
        first_name_en: null,
        last_name_en: null,
        position: "เจ้าหน้าที่ระบบเครือข่ายและสารสนเทศ",
        department_id: 10,
        phone: "082-998-8776",
        email: "thanakrit.s@intermed.co.th",
        role_id: 3,
        account_status: "ACTIVE",
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 4,
        emp_code: "IMH-EXEC-01",
        username: "sithiwat",
        password_hash:
          "$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS",
        title: "ดร.",
        first_name_th: "สิทธิวัตน์",
        last_name_th: "กำกัดวงษ์",
        nickname: "",
        first_name_en: null,
        last_name_en: null,
        position: "ประธานเจ้าหน้าที่บริหาร (CEO)",
        department_id: 11,
        phone: "02-123-4567",
        email: "sithiwat.k@intermed.co.th",
        role_id: 4,
        account_status: "ACTIVE",
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 5,
        emp_code: "IMH-EXEC-02",
        username: "paramaporn",
        password_hash:
          "$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS",
        title: "น.ส.",
        first_name_th: "ปรมาภรณ์",
        last_name_th: "ปวโรจน์กิจ",
        nickname: "",
        first_name_en: null,
        last_name_en: null,
        position: "รองประธานเจ้าหน้าที่บริหาร",
        department_id: 11,
        phone: "02-123-4568",
        email: "paramaporn.p@intermed.co.th",
        role_id: 4,
        account_status: "ACTIVE",
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: 6,
        emp_code: "ADMIN-01",
        username: "admin",
        password_hash:
          "$2b$10$ubj2fO4fKSvZUND4ji7VWe4DmX0lJnZkAk1HQr8cXsuij/kT78XQW",
        title: "นาย",
        first_name_th: "ผู้ดูแลระบบ",
        last_name_th: "ฝ่ายสารสนเทศ",
        nickname: "แอดมิน",
        first_name_en: null,
        last_name_en: null,
        position: "ผู้ดูแลระบบสารสนเทศ (System Admin)",
        department_id: 10,
        phone: "02-123-4500",
        email: "admin@intermed.co.th",
        role_id: 6,
        account_status: "ACTIVE",
        is_active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ],
    assets: [],
    service_requests: [],
    form_001_accounts: [],
    form_002_repairs: [],
    form_003_requests: [],
    form_004_assets: [],
    form_004_asset_items: [],
    form_005_reset_passwords: [],
    form_006_media_disposals: [],
    form_007_data_transfers: [],
    form_008_maintenance_checklists: [],
    form_008_checklist_items: [],
    approval_workflows: [],
    audit_trails: [],
    _seqs: {
      departments: 11,
      employees: 6,
      assets: 0,
      form_004_asset_items: 0,
      form_008_checklist_items: 0,
      approval_workflows: 0,
      audit_trails: 0,
    },
  };
}

function createInMemoryPool() {
  const state = createSeededState();

  function hydrateEmployee(e, includeHash = false) {
    const d = state.departments.find((x) => x.id === e.department_id) || {};
    const r = state.roles.find((x) => x.id === e.role_id) || {};
    const row = {
      ...e,
      has_password: e.password_hash ? 1 : 0,
      department_code: d.code,
      department_name_th: d.name_th,
      department_division: d.division,
      role_code: r.role_code,
      role_name_th: r.role_name_th,
    };
    if (!includeHash) delete row.password_hash;
    return row;
  }

  function hydrateAsset(a) {
    const d = state.departments.find((x) => x.id === a.department_id) || null;
    const e =
      state.employees.find((x) => x.id === a.current_holder_emp_id) || null;
    return {
      ...a,
      department_code: d ? d.code : null,
      department_name_th: d ? d.name_th : null,
      holder_emp_code: e ? e.emp_code : null,
      holder_name_th: e
        ? [e.title, e.first_name_th, e.last_name_th]
            .filter(Boolean)
            .join(" ")
            .trim()
        : null,
    };
  }

  function hydrateRequest(sr) {
    const e = state.employees.find((x) => x.id === sr.requester_id) || {};
    const d = state.departments.find((x) => x.id === sr.department_id) || {};
    return {
      ...sr,
      requester_emp_code: e.emp_code,
      requester_title: e.title,
      requester_first_name_th: e.first_name_th,
      requester_last_name_th: e.last_name_th,
      requester_nickname: e.nickname,
      requester_first_name_en: e.first_name_en,
      requester_last_name_en: e.last_name_en,
      requester_position: e.position,
      requester_phone: e.phone,
      requester_email: e.email,
      department_code: d.code,
      department_name_th: d.name_th,
      department_division: d.division,
    };
  }

  function upsertRow(table, pkField, pkVal, row) {
    const idx = state[table].findIndex((r) => r[pkField] === pkVal);
    if (idx >= 0) {
      const merged = { ...state[table][idx] };
      for (const [k, v] of Object.entries(row)) {
        if (
          (k === "it_password_hash" || k === "temp_password_hash") &&
          v === null
        ) {
          continue; // mimics COALESCE(VALUES(...), existing)
        }
        merged[k] = v;
      }
      state[table][idx] = merged;
    } else {
      state[table].push(row);
    }
  }

  async function execute(rawSql, params = []) {
    const sql = rawSql.replace(/\s+/g, " ").trim();

    if (sql === "SELECT 1 AS ok") return [[{ ok: 1 }]];

    // Departments
    if (
      sql.startsWith(
        "SELECT id, code, name_th, division, created_at FROM departments ORDER BY",
      )
    ) {
      return [state.departments.slice()];
    }
    if (
      sql.startsWith(
        "SELECT id, code, name_th, division, created_at FROM departments WHERE id = ?",
      )
    ) {
      const found = state.departments.find((d) => d.id === Number(params[0]));
      return [found ? [found] : []];
    }
    if (
      sql.startsWith(
        "SELECT id, code, name_th, division, created_at FROM departments WHERE code = ? OR name_th = ?",
      )
    ) {
      const found = state.departments.find(
        (d) => d.code === params[0] || d.name_th === params[1],
      );
      return [found ? [found] : []];
    }
    if (sql.startsWith("INSERT INTO departments")) {
      if (state.departments.some((d) => d.code === params[0])) {
        const err = new Error("Duplicate");
        err.code = "ER_DUP_ENTRY";
        throw err;
      }
      const id = ++state._seqs.departments;
      state.departments.push({
        id,
        code: params[0],
        name_th: params[1],
        division: params[2],
        created_at: new Date(),
      });
      return [{ insertId: id }];
    }

    // Roles
    if (
      sql.startsWith(
        "SELECT id, role_code, role_name_th, description FROM roles ORDER BY",
      )
    ) {
      return [state.roles.slice()];
    }
    if (
      sql.startsWith(
        "SELECT id, role_code, role_name_th, description FROM roles WHERE role_code = ?",
      )
    ) {
      const found = state.roles.find((r) => r.role_code === params[0]);
      return [found ? [found] : []];
    }

    // Employees
    if (sql.includes("FROM employees e") && sql.includes("WHERE e.id = ?")) {
      const includeHash = sql.includes(", e.password_hash FROM employees");
      const found = state.employees.find((e) => e.id === Number(params[0]));
      return [found ? [hydrateEmployee(found, includeHash)] : []];
    }
    if (
      sql.includes("FROM employees e") &&
      sql.includes("WHERE e.emp_code = ?")
    ) {
      const found = state.employees.find((e) => e.emp_code === params[0]);
      return [found ? [hydrateEmployee(found)] : []];
    }
    if (
      sql.includes("FROM employees e") &&
      sql.includes(
        "WHERE LOWER(e.username) = ? OR LOWER(e.emp_code) = ?",
      )
    ) {
      const needle = String(params[0] || "").toLowerCase();
      const found = state.employees.find(
        (e) =>
          (e.username && e.username.toLowerCase() === needle) ||
          (e.emp_code && e.emp_code.toLowerCase() === needle),
      );
      return [found ? [hydrateEmployee(found, true)] : []];
    }
    if (
      sql.includes("FROM employees e") &&
      sql.includes("WHERE LOWER(e.username) = ?")
    ) {
      const needle = String(params[0] || "").toLowerCase();
      const found = state.employees.find(
        (e) => e.username && e.username.toLowerCase() === needle,
      );
      return [found ? [hydrateEmployee(found)] : []];
    }
    if (
      sql.includes("FROM employees e") &&
      sql.includes("WHERE r.role_code = ? AND e.is_active = TRUE")
    ) {
      const list = state.employees
        .map((e) => hydrateEmployee(e))
        .filter((e) => e.role_code === params[0] && e.is_active);
      return [list.slice(0, 1)];
    }
    if (
      sql.includes("FROM employees e") &&
      sql.includes("WHERE e.is_active = TRUE ORDER BY")
    ) {
      const list = state.employees
        .map((e) => hydrateEmployee(e))
        .filter((e) => e.is_active);
      return [list.slice(0, 1)];
    }
    if (sql.includes("FROM employees e") && sql.includes("TRIM(CONCAT")) {
      const cleaned = params[0];
      const found = state.employees.find((e) => {
        const a = `${e.title} ${e.first_name_th} ${e.last_name_th}`
          .replace(/\s+/g, " ")
          .trim();
        const b = `${e.title}${e.first_name_th} ${e.last_name_th}`
          .replace(/\s+/g, " ")
          .trim();
        const c = `${e.first_name_th} ${e.last_name_th}`
          .replace(/\s+/g, " ")
          .trim();
        return a === cleaned || b === cleaned || c === cleaned;
      });
      return [found ? [hydrateEmployee(found)] : []];
    }
    if (sql.includes("FROM employees e")) {
      let list = state.employees.map((e) => hydrateEmployee(e));
      let idx = 0;
      if (sql.includes("e.department_id = ?")) {
        const val = params[idx++];
        list = list.filter((e) => e.department_id === val);
      }
      if (sql.includes("r.role_code = ?")) {
        const val = params[idx++];
        list = list.filter((e) => e.role_code === val);
      }
      if (sql.includes("e.is_active = ?")) {
        const val = params[idx++];
        list = list.filter((e) => e.is_active === val);
      }
      if (sql.includes("e.account_status = ?")) {
        const val = params[idx++];
        list = list.filter((e) => (e.account_status || "ACTIVE") === val);
      }
      if (sql.includes("e.emp_code LIKE ?")) {
        const needle = String(params[idx]).replace(/%/g, "").toLowerCase();
        list = list.filter((e) =>
          [
            e.emp_code,
            e.username,
            e.first_name_th,
            e.last_name_th,
            e.nickname,
            e.email,
          ]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(needle)),
        );
      }
      return [list];
    }
    if (sql.startsWith("INSERT INTO employees")) {
      const id = ++state._seqs.employees;
      state.employees.push({
        id,
        emp_code: params[0],
        username: params[1],
        password_hash: params[2],
        title: params[3],
        first_name_th: params[4],
        last_name_th: params[5],
        nickname: params[6],
        first_name_en: params[7],
        last_name_en: params[8],
        position: params[9],
        department_id: params[10],
        phone: params[11],
        email: params[12],
        role_id: params[13],
        is_active: params[14],
        account_status: params[15] || (params[14] ? "ACTIVE" : "SUSPENDED"),
        must_change_password: params[16] ? 1 : 0,
        created_at: new Date(),
        updated_at: new Date(),
      });
      return [{ insertId: id }];
    }
    if (sql.startsWith("UPDATE employees SET")) {
      const id = Number(params[params.length - 1]);
      const target = state.employees.find((e) => e.id === id);
      if (target) {
        const setPart = sql.slice(
          "UPDATE employees SET ".length,
          sql.indexOf(" WHERE id = ?"),
        );
        const fields = setPart.split(",").map((s) => s.trim().split(" = ")[0]);
        fields.forEach((f, i) => {
          target[f] = params[i];
        });
        target.updated_at = new Date();
      }
      return [{ affectedRows: target ? 1 : 0 }];
    }

    // Assets
    if (sql.includes("FROM assets a") && sql.includes("WHERE a.id = ?")) {
      const found = state.assets.find((a) => a.id === Number(params[0]));
      return [found ? [hydrateAsset(found)] : []];
    }
    if (
      sql.includes("FROM assets a") &&
      sql.includes("WHERE a.asset_code = ?")
    ) {
      const found = state.assets.find((a) => a.asset_code === params[0]);
      return [found ? [hydrateAsset(found)] : []];
    }
    if (
      sql.includes("FROM assets a") &&
      sql.includes("WHERE a.serial_number = ?")
    ) {
      const found = state.assets.find((a) => a.serial_number === params[0]);
      return [found ? [hydrateAsset(found)] : []];
    }
    if (sql.includes("FROM assets a")) {
      return [state.assets.map(hydrateAsset)];
    }
    if (sql.startsWith("INSERT INTO assets")) {
      const id = ++state._seqs.assets;
      state.assets.push({
        id,
        asset_code: params[0],
        serial_number: params[1],
        device_type: params[2],
        brand: params[3],
        model: params[4],
        department_id: params[5],
        current_holder_emp_id: params[6],
        status: params[7],
        created_at: new Date(),
      });
      return [{ insertId: id }];
    }
    if (sql.startsWith("UPDATE assets SET")) {
      const id = Number(params[params.length - 1]);
      const target = state.assets.find((a) => a.id === id);
      if (target) {
        const setPart = sql.slice(
          "UPDATE assets SET ".length,
          sql.indexOf(" WHERE id = ?"),
        );
        const fields = setPart.split(",").map((s) => s.trim().split(" = ")[0]);
        fields.forEach((f, i) => {
          target[f] = params[i];
        });
      }
      return [{ affectedRows: target ? 1 : 0 }];
    }

    // Sequence ID generator
    if (sql.includes("AS code FROM service_requests WHERE id LIKE ?")) {
      const prefix = String(params[0]).replace("%", "");
      const matches = state.service_requests
        .filter((r) => r.id.startsWith(prefix))
        .sort((a, b) => b.id.length - a.id.length || b.id.localeCompare(a.id));
      return [matches.length ? [{ code: matches[0].id }] : []];
    }
    if (
      sql.includes("AS code FROM form_006_media_disposals WHERE doc_no LIKE ?")
    ) {
      const prefix = String(params[0]).replace("%", "");
      const matches = state.form_006_media_disposals
        .filter((r) => r.doc_no.startsWith(prefix))
        .sort(
          (a, b) =>
            b.doc_no.length - a.doc_no.length ||
            b.doc_no.localeCompare(a.doc_no),
        );
      return [matches.length ? [{ code: matches[0].doc_no }] : []];
    }
    if (
      sql.includes("AS code FROM form_007_data_transfers WHERE doc_no LIKE ?")
    ) {
      const prefix = String(params[0]).replace("%", "");
      const matches = state.form_007_data_transfers
        .filter((r) => r.doc_no.startsWith(prefix))
        .sort(
          (a, b) =>
            b.doc_no.length - a.doc_no.length ||
            b.doc_no.localeCompare(a.doc_no),
        );
      return [matches.length ? [{ code: matches[0].doc_no }] : []];
    }

    // Summary stats
    if (
      sql.startsWith(
        "SELECT current_status, COUNT(*) AS count FROM service_requests",
      )
    ) {
      const map = new Map();
      for (const r of state.service_requests) {
        map.set(r.current_status, (map.get(r.current_status) || 0) + 1);
      }
      return [
        Array.from(map.entries()).map(([current_status, count]) => ({
          current_status,
          count,
        })),
      ];
    }
    if (
      sql.startsWith(
        "SELECT form_code, COUNT(*) AS count FROM service_requests",
      )
    ) {
      const map = new Map();
      for (const r of state.service_requests) {
        map.set(r.form_code, (map.get(r.form_code) || 0) + 1);
      }
      return [
        Array.from(map.entries()).map(([form_code, count]) => ({
          form_code,
          count,
        })),
      ];
    }
    if (sql.includes("FROM departments d LEFT JOIN service_requests sr")) {
      return [
        state.departments.map((d) => ({
          code: d.code,
          name_th: d.name_th,
          count: state.service_requests.filter((r) => r.department_id === d.id)
            .length,
        })),
      ];
    }

    // service_requests CRUD
    if (
      sql.includes("FROM service_requests sr") &&
      sql.includes("WHERE sr.id = ?")
    ) {
      const found = state.service_requests.find((r) => r.id === params[0]);
      return [found ? [hydrateRequest(found)] : []];
    }
    if (sql.startsWith("SELECT COUNT(*) AS total FROM service_requests sr")) {
      return [[{ total: state.service_requests.length }]];
    }
    if (sql.includes("FROM service_requests sr")) {
      let list = state.service_requests.map(hydrateRequest);
      let idx = 0;
      if (sql.includes("sr.form_code = ?")) {
        const val = params[idx++];
        list = list.filter((r) => r.form_code === val);
      }
      if (sql.includes("sr.current_status = ?")) {
        const val = params[idx++];
        list = list.filter((r) => r.current_status === val);
      }
      if (sql.includes("sr.department_id = ?")) {
        const val = params[idx++];
        list = list.filter((r) => r.department_id === val);
      }
      return [list];
    }
    if (sql.startsWith("INSERT INTO service_requests")) {
      state.service_requests.push({
        id: params[0],
        form_code: params[1],
        title: params[2],
        requester_id: params[3],
        department_id: params[4],
        current_status: params[5],
        created_at: new Date(),
        updated_at: new Date(),
      });
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith("UPDATE service_requests SET")) {
      const id = params[params.length - 1];
      const target = state.service_requests.find((r) => r.id === id);
      if (target) {
        const setPart = sql.slice(
          "UPDATE service_requests SET ".length,
          sql.indexOf(" WHERE id = ?"),
        );
        const fields = setPart.split(",").map((s) => s.trim().split(" = ")[0]);
        fields.forEach((f, i) => {
          target[f] = params[i];
        });
        target.updated_at = new Date();
      }
      return [{ affectedRows: target ? 1 : 0 }];
    }
    if (sql.startsWith("DELETE FROM service_requests WHERE id = ?")) {
      const id = params[0];
      const before = state.service_requests.length;
      state.service_requests = state.service_requests.filter(
        (r) => r.id !== id,
      );
      state.approval_workflows = state.approval_workflows.filter(
        (w) => w.request_id !== id,
      );
      return [{ affectedRows: before - state.service_requests.length }];
    }

    // Form detail tables
    if (sql.startsWith("INSERT INTO form_001_accounts")) {
      upsertRow("form_001_accounts", "request_id", params[0], {
        request_id: params[0],
        request_date: params[1],
        start_date: params[2],
        req_pc: params[3],
        req_notebook: params[4],
        req_email: params[5],
        req_internet: params[6],
        req_domain_user: params[7],
        req_program: params[8],
        req_portal: params[9],
        it_username: params[10],
        it_password_hash: params[11],
        it_pc_asset_no: params[12],
        it_vpn_required: params[13],
        it_smarthealth_user: params[14],
        it_notes: params[15],
      });
      return [{ affectedRows: 1 }];
    }
    if (
      sql.startsWith("SELECT * FROM form_001_accounts WHERE request_id = ?")
    ) {
      return [
        state.form_001_accounts.filter((r) => r.request_id === params[0]),
      ];
    }

    if (sql.startsWith("INSERT INTO form_002_repairs")) {
      upsertRow("form_002_repairs", "request_id", params[0], {
        request_id: params[0],
        request_date: params[1],
        issue_computer: params[2],
        issue_program: params[3],
        issue_internet: params[4],
        issue_phone: params[5],
        issue_other: params[6],
        issue_other_desc: params[7],
        problem_description: params[8],
        received_date: params[9],
        action_date: params[10],
        device_type: params[11],
        device_code: params[12],
        brand: params[13],
        model: params[14],
        serial_no: params[15],
        repair_status: params[16],
        claim_shop: params[17],
        repair_shop: params[18],
        actual_days: params[19],
        spare_parts_needed: params[20],
        spare_parts_details: params[21],
        cost: params[22],
        it_staff_name: params[23],
      });
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith("SELECT * FROM form_002_repairs WHERE request_id = ?")) {
      return [state.form_002_repairs.filter((r) => r.request_id === params[0])];
    }

    if (sql.startsWith("INSERT INTO form_003_requests")) {
      upsertRow("form_003_requests", "request_id", params[0], {
        request_id: params[0],
        request_date: params[1],
        purpose_buy_hw: params[2],
        purpose_install_sw: params[3],
        purpose_email: params[4],
        purpose_internet: params[5],
        purpose_phone: params[6],
        purpose_access: params[7],
        purpose_other: params[8],
        purpose_details: params[9],
        reasons: params[10],
        dept_head_opinion: params[11],
        dept_head_approved: params[12],
        it_opinion: params[13],
        it_feasible: params[14],
        executive_approved: params[15],
      });
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith("UPDATE form_003_requests SET")) {
      const id = params[params.length - 1];
      const target = state.form_003_requests.find((r) => r.request_id === id);
      if (target) {
        const setPart = sql.slice(
          "UPDATE form_003_requests SET ".length,
          sql.indexOf(" WHERE request_id = ?"),
        );
        const fields = setPart.split(",").map((s) => s.trim().split(" = ")[0]);
        fields.forEach((f, i) => {
          target[f] = params[i];
        });
      }
      return [{ affectedRows: 1 }];
    }
    if (
      sql.startsWith("SELECT * FROM form_003_requests WHERE request_id = ?")
    ) {
      return [
        state.form_003_requests.filter((r) => r.request_id === params[0]),
      ];
    }

    if (sql.startsWith("INSERT INTO form_004_assets")) {
      upsertRow("form_004_assets", "request_id", params[0], {
        request_id: params[0],
        transfer_type: params[1],
        division: params[2],
        evidence_photos: params[3] ?? null,
      });
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith("SELECT * FROM form_004_assets WHERE request_id = ?")) {
      return [state.form_004_assets.filter((r) => r.request_id === params[0])];
    }
    if (
      sql.startsWith("DELETE FROM form_004_asset_items WHERE request_id = ?")
    ) {
      state.form_004_asset_items = state.form_004_asset_items.filter(
        (r) => r.request_id !== params[0],
      );
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith("INSERT INTO form_004_asset_items")) {
      for (let i = 0; i < params.length; i += 7) {
        state.form_004_asset_items.push({
          id: ++state._seqs.form_004_asset_items,
          request_id: params[i],
          item_no: params[i + 1],
          item_name: params[i + 2],
          brand_model: params[i + 3],
          serial_no: params[i + 4],
          peripherals: params[i + 5],
          condition_status: params[i + 6],
        });
      }
      return [{ affectedRows: params.length / 7 }];
    }
    if (
      sql.startsWith("SELECT * FROM form_004_asset_items WHERE request_id = ?")
    ) {
      return [
        state.form_004_asset_items.filter((r) => r.request_id === params[0]),
      ];
    }

    if (sql.startsWith("INSERT INTO form_005_reset_passwords")) {
      upsertRow("form_005_reset_passwords", "request_id", params[0], {
        request_id: params[0],
        request_date: params[1],
        target_username: params[2],
        temp_password_hash: params[3],
        target_ad: params[4],
        target_email: params[5],
        target_vpn: params[6],
        target_smarthealth: params[7],
        target_other: params[8],
        reason: params[9],
      });
      return [{ affectedRows: 1 }];
    }
    if (
      sql.startsWith(
        "SELECT * FROM form_005_reset_passwords WHERE request_id = ?",
      )
    ) {
      return [
        state.form_005_reset_passwords.filter(
          (r) => r.request_id === params[0],
        ),
      ];
    }

    if (sql.startsWith("INSERT INTO form_006_media_disposals")) {
      upsertRow("form_006_media_disposals", "request_id", params[0], {
        request_id: params[0],
        doc_no: params[1],
        request_date: params[2],
        media_type_hdd: params[3],
        media_type_ssd: params[4],
        media_type_cd: params[5],
        media_type_flash: params[6],
        model_name: params[7],
        serial_no: params[8],
        capacity: params[9],
        original_owner: params[10],
        reason: params[11],
        destruction_method: params[12],
        destruction_other_desc: params[13],
      });
      return [{ affectedRows: 1 }];
    }
    if (
      sql.startsWith(
        "SELECT * FROM form_006_media_disposals WHERE request_id = ?",
      )
    ) {
      return [
        state.form_006_media_disposals.filter(
          (r) => r.request_id === params[0],
        ),
      ];
    }

    if (sql.startsWith("INSERT INTO form_007_data_transfers")) {
      upsertRow("form_007_data_transfers", "request_id", params[0], {
        request_id: params[0],
        doc_no: params[1],
        request_date: params[2],
        storage_type_hdd: params[3],
        storage_type_ssd: params[4],
        storage_type_flash: params[5],
        storage_type_other: params[6],
        model_name: params[7],
        serial_no: params[8],
        data_details: params[9],
      });
      return [{ affectedRows: 1 }];
    }
    if (
      sql.startsWith(
        "SELECT * FROM form_007_data_transfers WHERE request_id = ?",
      )
    ) {
      return [
        state.form_007_data_transfers.filter((r) => r.request_id === params[0]),
      ];
    }

    if (sql.startsWith("INSERT INTO form_008_maintenance_checklists")) {
      upsertRow("form_008_maintenance_checklists", "request_id", params[0], {
        request_id: params[0],
        device_type: params[1],
        check_date: params[2],
        overall_result: params[3],
        notes: params[4],
      });
      return [{ affectedRows: 1 }];
    }
    if (
      sql.startsWith(
        "SELECT * FROM form_008_maintenance_checklists WHERE request_id = ?",
      )
    ) {
      return [
        state.form_008_maintenance_checklists.filter(
          (r) => r.request_id === params[0],
        ),
      ];
    }
    if (
      sql.startsWith(
        "DELETE FROM form_008_checklist_items WHERE request_id = ?",
      )
    ) {
      state.form_008_checklist_items = state.form_008_checklist_items.filter(
        (r) => r.request_id !== params[0],
      );
      return [{ affectedRows: 1 }];
    }
    if (sql.startsWith("INSERT INTO form_008_checklist_items")) {
      for (let i = 0; i < params.length; i += 5) {
        state.form_008_checklist_items.push({
          id: ++state._seqs.form_008_checklist_items,
          request_id: params[i],
          item_no: params[i + 1],
          title: params[i + 2],
          is_normal: params[i + 3],
          detail: params[i + 4],
        });
      }
      return [{ affectedRows: params.length / 5 }];
    }
    if (
      sql.startsWith(
        "SELECT * FROM form_008_checklist_items WHERE request_id = ?",
      )
    ) {
      return [
        state.form_008_checklist_items.filter(
          (r) => r.request_id === params[0],
        ),
      ];
    }

    // approval_workflows
    if (sql.includes("FROM approval_workflows aw")) {
      const rows = state.approval_workflows
        .filter((w) => w.request_id === params[0])
        .map((w) => {
          const e =
            state.employees.find((x) => x.id === w.approver_emp_id) || null;
          return {
            ...w,
            approver_emp_code: e ? e.emp_code : null,
            approver_name_th: e
              ? [e.title, e.first_name_th, e.last_name_th]
                  .filter(Boolean)
                  .join(" ")
                  .trim()
              : null,
            approver_position: e ? e.position : null,
          };
        });
      return [rows];
    }
    if (sql.startsWith("INSERT INTO approval_workflows")) {
      const id = ++state._seqs.approval_workflows;
      state.approval_workflows.push({
        id,
        request_id: params[0],
        step_name: params[1],
        approver_role: params[2],
        approver_emp_id: params[3],
        status: params[4],
        decision_timestamp: params[5],
        digital_signature_hash: params[6],
        comments: params[7],
      });
      return [{ insertId: id }];
    }
    if (sql.startsWith("UPDATE approval_workflows SET")) {
      const id = Number(params[params.length - 1]);
      const target = state.approval_workflows.find((w) => w.id === id);
      if (target) {
        const setPart = sql.slice(
          "UPDATE approval_workflows SET ".length,
          sql.indexOf(" WHERE id = ?"),
        );
        const fields = setPart.split(",").map((s) => s.trim().split(" = ")[0]);
        fields.forEach((f, i) => {
          target[f] = params[i];
        });
      }
      return [{ affectedRows: target ? 1 : 0 }];
    }
    if (sql.startsWith("DELETE FROM approval_workflows WHERE request_id = ?")) {
      state.approval_workflows = state.approval_workflows.filter(
        (w) => w.request_id !== params[0],
      );
      return [{ affectedRows: 1 }];
    }

    // audit_trails
    if (sql.startsWith("INSERT INTO audit_trails")) {
      const id = ++state._seqs.audit_trails;
      state.audit_trails.push({
        id,
        request_id: params[0],
        action_type: params[1],
        actor_emp_id: params[2],
        ip_address: params[3],
        user_agent: params[4],
        details_json: params[5],
        created_at: new Date(),
      });
      return [{ insertId: id }];
    }
    if (sql.startsWith("SELECT details_json FROM audit_trails")) {
      const matches = state.audit_trails
        .filter(
          (a) =>
            a.request_id === params[0] &&
            ["CREATE", "UPDATE", "SUBMIT"].includes(a.action_type) &&
            a.details_json,
        )
        .sort((a, b) => b.id - a.id);
      return [
        matches.length ? [{ details_json: matches[0].details_json }] : [],
      ];
    }
    if (sql.includes("FROM audit_trails at")) {
      let list = state.audit_trails.slice().sort((a, b) => b.id - a.id);
      let idx = 0;
      if (sql.includes("at.request_id = ?")) {
        const val = params[idx++];
        list = list.filter((a) => a.request_id === val);
      }
      if (sql.includes("at.action_type = ?")) {
        const val = params[idx++];
        list = list.filter((a) => a.action_type === val);
      }
      if (sql.includes("at.actor_emp_id = ?")) {
        const val = Number(params[idx++]);
        list = list.filter((a) => a.actor_emp_id === val);
      }

      return [
        list.map((a) => {
          const e =
            state.employees.find((x) => x.id === a.actor_emp_id) || null;
          const sr =
            state.service_requests.find((x) => x.id === a.request_id) || null;
          return {
            ...a,
            form_code: sr ? sr.form_code : null,
            request_title: sr ? sr.title : null,
            request_status: sr ? sr.current_status : null,
            actor_emp_code: e ? e.emp_code : null,
            actor_name_th: e
              ? [e.title, e.first_name_th, e.last_name_th]
                  .filter(Boolean)
                  .join(" ")
                  .trim()
              : null,
          };
        }),
      ];
    }

    throw new Error(`MockDB unhandled SQL: ${sql}`);
  }

  const mockConnection = {
    execute,
    beginTransaction: async () => {},
    commit: async () => {},
    rollback: async () => {},
    release: () => {},
  };

  const pool = {
    isMock: true,
    execute,
    getConnection: async () => mockConnection,
    end: async () => {},
    state,
  };

  setPool(pool);
  return pool;
}

module.exports = { createInMemoryPool };
