-- ==============================================================================
-- IMH-IT E-Service Portal Database Schema (SQLite / DB Browser for SQLite)
-- Mirrors backend/sql/schema.sql (ITGC-01 - โรงพยาบาล อินเตอร์เมดฯ ประจำปี 2569)
-- ==============================================================================
PRAGMA foreign_keys = ON;

-- ------------------------------------------------------------------------------
-- 1. MASTER TABLES
-- ------------------------------------------------------------------------------
-- แผนกในโรงพยาบาล (Hospital Departments)
CREATE TABLE
    IF NOT EXISTS departments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE,
        name_th TEXT NOT NULL,
        division TEXT DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

-- บทบาทผู้ใช้งาน (User Roles)
CREATE TABLE
    IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role_code TEXT NOT NULL UNIQUE, -- REQUESTER, DEPT_HEAD, IT_OFFICER, IT_MANAGER
        role_name_th TEXT NOT NULL,
        description TEXT DEFAULT NULL,
        permissions_json TEXT DEFAULT NULL
    );

-- ข้อมูลพนักงาน (Hospital Employees & User Accounts)
CREATE TABLE
    IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        emp_code TEXT NOT NULL UNIQUE,
        username TEXT DEFAULT NULL UNIQUE,
        password_hash TEXT DEFAULT NULL,
        title TEXT NOT NULL,
        first_name_th TEXT NOT NULL,
        last_name_th TEXT NOT NULL,
        nickname TEXT DEFAULT NULL,
        first_name_en TEXT DEFAULT NULL,
        last_name_en TEXT DEFAULT NULL,
        position TEXT NOT NULL,
        department_id INTEGER NOT NULL,
        phone TEXT DEFAULT NULL,
        email TEXT DEFAULT NULL,
        role_id INTEGER NOT NULL,
        permissions_json TEXT DEFAULT NULL,
        account_status TEXT NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, SUSPENDED, RESIGNED
        must_change_password INTEGER NOT NULL DEFAULT 0, -- 1 = ต้องตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งถัดไป (สร้างใหม่ / รีเซ็ตโดย IT)
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_emp_dept FOREIGN KEY (department_id) REFERENCES departments (id),
        CONSTRAINT fk_emp_role FOREIGN KEY (role_id) REFERENCES roles (id)
    );

CREATE TRIGGER IF NOT EXISTS trg_employees_updated_at AFTER
UPDATE ON employees FOR EACH ROW BEGIN
UPDATE employees
SET
    updated_at = CURRENT_TIMESTAMP
WHERE
    id = NEW.id;

END;

-- ทะเบียนทรัพย์สินอุปกรณ์ไอที (IT Asset Master)
CREATE TABLE
    IF NOT EXISTS assets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asset_code TEXT NOT NULL UNIQUE,
        serial_number TEXT NOT NULL,
        device_type TEXT NOT NULL, -- PC, Notebook, Printer, Network, Other
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        department_id INTEGER DEFAULT NULL,
        current_holder_emp_id INTEGER DEFAULT NULL,
        status TEXT DEFAULT 'ACTIVE', -- ACTIVE, REPAIRING, DISPOSED
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_asset_dept FOREIGN KEY (department_id) REFERENCES departments (id),
        CONSTRAINT fk_asset_holder FOREIGN KEY (current_holder_emp_id) REFERENCES employees (id)
    );

-- ------------------------------------------------------------------------------
-- 2. TRANSACTIONAL CORE: SERVICE REQUESTS
-- ------------------------------------------------------------------------------
CREATE TABLE
    IF NOT EXISTS service_requests (
        id TEXT NOT NULL PRIMARY KEY, -- e.g. REQ-2569-001
        form_code TEXT NOT NULL, -- IMH-IT-001 to IMH-IT-008
        title TEXT NOT NULL,
        requester_id INTEGER NOT NULL,
        department_id INTEGER NOT NULL,
        current_status TEXT NOT NULL DEFAULT 'DRAFT', -- DRAFT, PENDING_HEAD, PENDING_IT, IN_PROGRESS, COMPLETED, REJECTED
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_req_employee FOREIGN KEY (requester_id) REFERENCES employees (id),
        CONSTRAINT fk_req_dept FOREIGN KEY (department_id) REFERENCES departments (id)
    );

CREATE TRIGGER IF NOT EXISTS trg_service_requests_updated_at AFTER
UPDATE ON service_requests FOR EACH ROW BEGIN
UPDATE service_requests
SET
    updated_at = CURRENT_TIMESTAMP
WHERE
    id = NEW.id;

END;

-- ------------------------------------------------------------------------------
-- 3. FORM SPECIFIC DETAIL TABLES (IMH-IT-001 TO 008)
-- ------------------------------------------------------------------------------
-- IMH-IT-001: ขอใช้งาน Computer และ User Password
CREATE TABLE
    IF NOT EXISTS form_001_accounts (
        request_id TEXT NOT NULL PRIMARY KEY,
        request_date TEXT NOT NULL,
        start_date TEXT DEFAULT NULL,
        req_pc INTEGER DEFAULT 0,
        req_notebook INTEGER DEFAULT 0,
        req_email INTEGER DEFAULT 1,
        req_internet INTEGER DEFAULT 1,
        req_domain_user INTEGER DEFAULT 1,
        req_program INTEGER DEFAULT 0,
        req_portal INTEGER DEFAULT 1,
        it_username TEXT DEFAULT NULL,
        it_password_hash TEXT DEFAULT NULL,
        it_pc_asset_no TEXT DEFAULT NULL,
        it_vpn_required INTEGER DEFAULT 0,
        it_smarthealth_user TEXT DEFAULT NULL,
        it_notes TEXT DEFAULT NULL,
        CONSTRAINT fk_f001_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

-- IMH-IT-002: แจ้งซ่อมและแก้ไขปัญหา
CREATE TABLE
    IF NOT EXISTS form_002_repairs (
        request_id TEXT NOT NULL PRIMARY KEY,
        request_date TEXT NOT NULL,
        issue_computer INTEGER DEFAULT 0,
        issue_program INTEGER DEFAULT 0,
        issue_internet INTEGER DEFAULT 0,
        issue_phone INTEGER DEFAULT 0,
        issue_other INTEGER DEFAULT 0,
        issue_other_desc TEXT DEFAULT NULL,
        problem_description TEXT NOT NULL,
        received_date TEXT DEFAULT NULL,
        action_date TEXT DEFAULT NULL,
        device_type TEXT DEFAULT NULL,
        device_code TEXT DEFAULT NULL,
        brand TEXT DEFAULT NULL,
        model TEXT DEFAULT NULL,
        serial_no TEXT DEFAULT NULL,
        repair_status TEXT DEFAULT 'COMPLETED', -- completed, pending, claim, specialized_shop
        claim_shop TEXT DEFAULT NULL,
        repair_shop TEXT DEFAULT NULL,
        actual_days INTEGER DEFAULT NULL,
        spare_parts_needed INTEGER DEFAULT 0,
        spare_parts_details TEXT DEFAULT NULL,
        cost REAL DEFAULT 0.00,
        it_staff_name TEXT DEFAULT NULL,
        CONSTRAINT fk_f002_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

-- IMH-IT-003: ร้องขอดำเนินการด้าน IT
CREATE TABLE
    IF NOT EXISTS form_003_requests (
        request_id TEXT NOT NULL PRIMARY KEY,
        request_date TEXT NOT NULL,
        purpose_buy_hw INTEGER DEFAULT 0,
        purpose_install_sw INTEGER DEFAULT 0,
        purpose_email INTEGER DEFAULT 0,
        purpose_internet INTEGER DEFAULT 0,
        purpose_phone INTEGER DEFAULT 0,
        purpose_access INTEGER DEFAULT 0,
        purpose_other INTEGER DEFAULT 0,
        purpose_details TEXT NOT NULL,
        reasons TEXT NOT NULL,
        dept_head_opinion TEXT DEFAULT NULL,
        dept_head_approved INTEGER DEFAULT NULL,
        it_opinion TEXT DEFAULT NULL,
        it_feasible INTEGER DEFAULT NULL,
        executive_approved INTEGER DEFAULT NULL,
        CONSTRAINT fk_f003_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

-- IMH-IT-004: รับ-คืนทรัพย์สินอุปกรณ์ไอที
CREATE TABLE
    IF NOT EXISTS form_004_assets (
        request_id TEXT NOT NULL PRIMARY KEY,
        transfer_type TEXT NOT NULL DEFAULT 'RECEIVE', -- RECEIVE or RETURN
        division TEXT DEFAULT NULL,
        evidence_photos TEXT DEFAULT NULL,
        CONSTRAINT fk_f004_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

CREATE TABLE
    IF NOT EXISTS form_004_asset_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id TEXT NOT NULL,
        item_no INTEGER NOT NULL,
        item_name TEXT NOT NULL,
        brand_model TEXT DEFAULT NULL,
        serial_no TEXT DEFAULT NULL,
        peripherals TEXT DEFAULT NULL,
        condition_status TEXT DEFAULT 'ปกติ สมบูรณ์',
        CONSTRAINT fk_f004_items FOREIGN KEY (request_id) REFERENCES form_004_assets (request_id) ON DELETE CASCADE
    );

-- IMH-IT-005: ขอ Reset Password
CREATE TABLE
    IF NOT EXISTS form_005_reset_passwords (
        request_id TEXT NOT NULL PRIMARY KEY,
        request_date TEXT NOT NULL,
        target_username TEXT NOT NULL,
        temp_password_hash TEXT DEFAULT NULL,
        target_ad INTEGER DEFAULT 0,
        target_email INTEGER DEFAULT 0,
        target_vpn INTEGER DEFAULT 0,
        target_smarthealth INTEGER DEFAULT 0,
        target_other INTEGER DEFAULT 0,
        reason TEXT NOT NULL,
        CONSTRAINT fk_f005_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

-- IMH-IT-006: ขอทำลายสื่อบันทึกข้อมูล
CREATE TABLE
    IF NOT EXISTS form_006_media_disposals (
        request_id TEXT NOT NULL PRIMARY KEY,
        doc_no TEXT NOT NULL,
        request_date TEXT NOT NULL,
        media_type_hdd INTEGER DEFAULT 0,
        media_type_ssd INTEGER DEFAULT 0,
        media_type_cd INTEGER DEFAULT 0,
        media_type_flash INTEGER DEFAULT 0,
        model_name TEXT DEFAULT NULL,
        serial_no TEXT DEFAULT NULL,
        capacity TEXT DEFAULT NULL,
        original_owner TEXT DEFAULT NULL,
        reason TEXT NOT NULL,
        destruction_method TEXT NOT NULL, -- physical, wiping, other
        destruction_other_desc TEXT DEFAULT NULL,
        CONSTRAINT fk_f006_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

-- IMH-IT-007: ขอโอนย้ายข้อมูล
CREATE TABLE
    IF NOT EXISTS form_007_data_transfers (
        request_id TEXT NOT NULL PRIMARY KEY,
        doc_no TEXT NOT NULL,
        request_date TEXT NOT NULL,
        storage_type_hdd INTEGER DEFAULT 0,
        storage_type_ssd INTEGER DEFAULT 0,
        storage_type_flash INTEGER DEFAULT 0,
        storage_type_other INTEGER DEFAULT 0,
        model_name TEXT DEFAULT NULL,
        serial_no TEXT DEFAULT NULL,
        data_details TEXT NOT NULL,
        CONSTRAINT fk_f007_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

-- IMH-IT-008: การตรวจสอบและดูแลรักษาคอมพิวเตอร์
CREATE TABLE
    IF NOT EXISTS form_008_maintenance_checklists (
        request_id TEXT NOT NULL PRIMARY KEY,
        device_type TEXT NOT NULL,
        check_date TEXT NOT NULL,
        overall_result TEXT NOT NULL DEFAULT 'NORMAL', -- NORMAL, ABNORMAL
        notes TEXT DEFAULT NULL,
        CONSTRAINT fk_f008_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE
    );

CREATE TABLE
    IF NOT EXISTS form_008_checklist_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id TEXT NOT NULL,
        item_no INTEGER NOT NULL,
        title TEXT NOT NULL,
        is_normal INTEGER NOT NULL DEFAULT 1,
        detail TEXT DEFAULT NULL,
        CONSTRAINT fk_f008_items FOREIGN KEY (request_id) REFERENCES form_008_maintenance_checklists (request_id) ON DELETE CASCADE
    );

-- ------------------------------------------------------------------------------
-- 4. WORKFLOW APPROVALS & AUDIT TRAILS (ITGC & PDPA COMPLIANCE)
-- ------------------------------------------------------------------------------
CREATE TABLE
    IF NOT EXISTS approval_workflows (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id TEXT NOT NULL,
        step_name TEXT NOT NULL, -- REQUESTER, DEPT_HEAD, IT_ACTION, EXECUTIVE
        approver_role TEXT NOT NULL,
        approver_emp_id INTEGER DEFAULT NULL,
        status TEXT NOT NULL, -- PENDING, APPROVED, REJECTED
        decision_timestamp DATETIME DEFAULT NULL,
        digital_signature_hash TEXT DEFAULT NULL,
        comments TEXT DEFAULT NULL,
        CONSTRAINT fk_wf_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
        CONSTRAINT fk_wf_approver FOREIGN KEY (approver_emp_id) REFERENCES employees (id)
    );

CREATE TABLE
    IF NOT EXISTS audit_trails (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id TEXT DEFAULT NULL,
        action_type TEXT NOT NULL, -- CREATE, UPDATE, APPROVE, REJECT, PRINT_EXPORT
        actor_emp_id INTEGER DEFAULT NULL,
        ip_address TEXT DEFAULT NULL,
        user_agent TEXT DEFAULT NULL,
        details_json TEXT DEFAULT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_audit_req FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE SET NULL,
        CONSTRAINT fk_audit_actor FOREIGN KEY (actor_emp_id) REFERENCES employees (id) ON DELETE SET NULL
    );

-- ------------------------------------------------------------------------------
-- 5. INITIAL SEED DATA (ประกาศใช้ 2569)
-- ------------------------------------------------------------------------------
INSERT INTO
    departments (code, name_th, division)
VALUES
    (
        'ENV',
        'แผนกสิ่งแวดล้อม',
        'สายงานสนับสนุนการแพทย์'
    ),
    ('PUR', 'แผนกจัดซื้อ', 'สายงานบริหารและจัดซื้อ'),
    (
        'LAB',
        'แผนกห้องปฏิบัติการแลบ',
        'สายงานการแพทย์และพยาธิวิทยา'
    ),
    ('HR', 'แผนกฝ่ายบุคคล', 'สายงานทรัพยากรบุคคล'),
    ('FIN', 'แผนกฝ่ายการเงิน', 'สายงานการเงินและบัญชี'),
    ('PRC', 'แผนกประมวล', 'สายงานประมวลผลและสถิติ'),
    (
        'OUT',
        'แผนกหน่วยปฏิบัติการนอกสถานที่',
        'สายงานบริการตรวจสุขภาพเคลื่อนที่'
    ),
    ('ACC', 'แผนกบัญชี', 'สายงานการเงินและบัญชี'),
    (
        'MKT',
        'แผนกการตลาด',
        'สายงานพัฒนาธุรกิจและการตลาด'
    ),
    (
        'IT',
        'ฝ่ายบริหารสารสนเทศ (IT)',
        'สายงานเทคโนโลยีสารสนเทศ'
    ),
    (
        'EXEC',
        'ฝ่ายบริหาร / คณะกรรมการบริหาร',
        'สำนักประธานเจ้าหน้าที่บริหาร'
    );

INSERT INTO
    roles (role_code, role_name_th, description)
VALUES
    (
        'REQUESTER',
        'พนักงานทั่วไป (Requester)',
        'ผู้ยื่นแบบฟอร์มคำขอด้านไอที'
    ),
    (
        'DEPT_HEAD',
        'หัวหน้าหน่วยงาน (Dept Head)',
        'ผู้อนุมัติขั้นต้นระดับแผนก'
    ),
    (
        'IT_OFFICER',
        'เจ้าหน้าที่ฝ่ายไอที (IT Staff)',
        'ผู้รับเรื่องและดำเนินการทางเทคนิค'
    ),
    (
        'IT_MANAGER',
        'ผู้จัดการฝ่ายไอที (IT Manager)',
        'ผู้จัดการฝ่ายไอที กำกับดูแลและอนุมัติงานสารสนเทศ'
    ),
    (
        'EXECUTIVE',
        'ผู้บริหาร (Executive)',
        'ผู้อนุมัติสิทธิ์พิเศษและลงนามจัดซื้อ/ทำลาย'
    ),
    (
        'IT_HEAD',
        'หัวหน้าฝ่ายไอที (IT Head)',
        'หัวหน้าฝ่ายไอที ดูแล อนุมัติ และบริหารงานสารสนเทศ'
    ),
    (
        'ADMIN',
        'ผู้ดูแลระบบ (Admin)',
        'ผู้ดูแลระบบหลังบ้านและจัดการสิทธิ์ผู้ใช้งานทั้งหมด'
    ),
    (
        'AUDIT',
        'ผู้ตรวจสอบ (Audit)',
        'ผู้ตรวจสอบภายใน ตรวจสอบคำขอ ประวัติการใช้งาน และรายงานสรุป (ดูข้อมูลอย่างเดียว)'
    );

-- Sample users (default passwords: admin = admin1234, sample staff = imh1234)
INSERT INTO
    employees (
        emp_code,
        username,
        password_hash,
        title,
        first_name_th,
        last_name_th,
        nickname,
        position,
        department_id,
        role_id,
        email,
        phone
    )
VALUES
    (
        'IMH-5012',
        'siriporn',
        '$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS',
        'น.ส.',
        'ศิริพร',
        'บุญมี',
        'แอน',
        'เจ้าหน้าที่การเงินอาวุโส',
        5,
        1,
        'siriporn.b@intermed.co.th',
        '081-456-7890'
    ),
    (
        'IMH-4022',
        'somchai',
        '$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS',
        'นาย',
        'สมชาย',
        'วัฒนกุล',
        'ชาย',
        'หัวหน้าแผนกห้องปฏิบัติการแลบ',
        3,
        2,
        'somchai.w@intermed.co.th',
        '089-112-3344'
    ),
    (
        'IMH-IT-03',
        'thanakrit',
        '$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS',
        'นาย',
        'ธนกฤต',
        'สุวรรณดี',
        'กฤต',
        'เจ้าหน้าที่ระบบเครือข่ายและสารสนเทศ',
        10,
        3,
        'thanakrit.s@intermed.co.th',
        '082-998-8776'
    ),
    (
        'IMH-EXEC-01',
        'sithiwat',
        '$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS',
        'ดร.',
        'สิทธิวัตน์',
        'กำกัดวงษ์',
        '',
        'ประธานเจ้าหน้าที่บริหาร (CEO)',
        11,
        4,
        'sithiwat.k@intermed.co.th',
        '02-123-4567'
    ),
    (
        'IMH-EXEC-02',
        'paramaporn',
        '$2b$10$Ont9Gt3QmjIbeYoLLUJCfeVdwrn.g5FxFF/amUWiVKkDDc9Qwe4dS',
        'น.ส.',
        'ปรมาภรณ์',
        'ปวโรจน์กิจ',
        '',
        'รองประธานเจ้าหน้าที่บริหาร',
        11,
        4,
        'paramaporn.p@intermed.co.th',
        '02-123-4568'
    ),
    (
        'ADMIN-01',
        'admin',
        '$2b$10$ubj2fO4fKSvZUND4ji7VWe4DmX0lJnZkAk1HQr8cXsuij/kT78XQW',
        'นาย',
        'ผู้ดูแลระบบ',
        'ฝ่ายสารสนเทศ',
        'แอดมิน',
        'ผู้ดูแลระบบสารสนเทศ (System Admin)',
        10,
        6,
        'admin@intermed.co.th',
        '02-123-4500'
    );

-- กล่องข้อความติดต่อฝ่ายไอที (IT Helpdesk Messages)
CREATE TABLE
    IF NOT EXISTS it_helpdesk_messages (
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
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

-- สมุดบันทึกงานประจำวันฝ่ายไอที (IT Operational Routine Logs: F-COM-001..008)
CREATE TABLE
    IF NOT EXISTS it_routine_logs (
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
    );