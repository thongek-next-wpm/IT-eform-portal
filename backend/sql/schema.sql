-- ==============================================================================
-- IMH-IT E-Service Portal Database Schema (MariaDB / MySQL 8.0+)
-- Standard: IT General Controls (ITGC-01) - โรงพยาบาล อินเตอร์เมดฯ ประจำปี 2569
-- ==============================================================================
CREATE DATABASE IF NOT EXISTS `imh_it_portal` CHARACTER
SET
  utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `imh_it_portal`;

-- ------------------------------------------------------------------------------
-- 1. MASTER TABLES
-- ------------------------------------------------------------------------------
-- แผนกในโรงพยาบาล (Hospital Departments)
CREATE TABLE
  IF NOT EXISTS `departments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(20) NOT NULL UNIQUE,
    `name_th` VARCHAR(150) NOT NULL,
    `division` VARCHAR(150) DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE = InnoDB;

-- บทบาทผู้ใช้งาน (User Roles)
CREATE TABLE
  IF NOT EXISTS `roles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `role_code` VARCHAR(50) NOT NULL UNIQUE, -- REQUESTER, DEPT_HEAD, IT_OFFICER, IT_MANAGER
    `role_name_th` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) DEFAULT NULL,
    `permissions_json` TEXT DEFAULT NULL
  ) ENGINE = InnoDB;

-- ข้อมูลพนักงาน (Hospital Employees & User Accounts)

CREATE TABLE
  IF NOT EXISTS `employees` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `emp_code` VARCHAR(30) NOT NULL UNIQUE,
    `username` VARCHAR(80) DEFAULT NULL UNIQUE,
    `password_hash` VARCHAR(255) DEFAULT NULL,
    `title` VARCHAR(20) NOT NULL,
    `first_name_th` VARCHAR(100) NOT NULL,
    `last_name_th` VARCHAR(100) NOT NULL,
    `nickname` VARCHAR(50) DEFAULT NULL,
    `first_name_en` VARCHAR(100) DEFAULT NULL,
    `last_name_en` VARCHAR(100) DEFAULT NULL,
    `position` VARCHAR(100) NOT NULL,
    `department_id` INT NOT NULL,
    `phone` VARCHAR(50) DEFAULT NULL,
    `email` VARCHAR(150) DEFAULT NULL,
    `role_id` INT NOT NULL,
    `permissions_json` TEXT DEFAULT NULL,
    `account_status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, SUSPENDED, RESIGNED
    `must_change_password` BOOLEAN NOT NULL DEFAULT FALSE, -- 1 = ต้องตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบครั้งถัดไป (สร้างใหม่ / รีเซ็ตโดย IT)
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_emp_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
    CONSTRAINT `fk_emp_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
  ) ENGINE = InnoDB;


-- ทะเบียนทรัพย์สินอุปกรณ์ไอที (IT Asset Master)
CREATE TABLE
  IF NOT EXISTS `assets` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `asset_code` VARCHAR(50) NOT NULL UNIQUE,
    `serial_number` VARCHAR(100) NOT NULL,
    `device_type` VARCHAR(50) NOT NULL, -- PC, Notebook, Printer, Network, Other
    `brand` VARCHAR(100) NOT NULL,
    `model` VARCHAR(100) NOT NULL,
    `department_id` INT DEFAULT NULL,
    `current_holder_emp_id` INT DEFAULT NULL,
    `status` VARCHAR(50) DEFAULT 'ACTIVE', -- ACTIVE, REPAIRING, DISPOSED
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_asset_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`),
    CONSTRAINT `fk_asset_holder` FOREIGN KEY (`current_holder_emp_id`) REFERENCES `employees` (`id`)
  ) ENGINE = InnoDB;

-- ------------------------------------------------------------------------------
-- 2. TRANSACTIONAL CORE: SERVICE REQUESTS
-- ------------------------------------------------------------------------------
CREATE TABLE
  IF NOT EXISTS `service_requests` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY, -- e.g. REQ-2569-001
    `form_code` VARCHAR(30) NOT NULL, -- IMH-IT-001 to IMH-IT-008
    `title` VARCHAR(255) NOT NULL,
    `requester_id` INT NOT NULL,
    `department_id` INT NOT NULL,
    `current_status` VARCHAR(50) NOT NULL DEFAULT 'DRAFT', -- DRAFT, PENDING_HEAD, PENDING_IT, IN_PROGRESS, COMPLETED, REJECTED
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_req_employee` FOREIGN KEY (`requester_id`) REFERENCES `employees` (`id`),
    CONSTRAINT `fk_req_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
  ) ENGINE = InnoDB;

-- ------------------------------------------------------------------------------
-- 3. FORM SPECIFIC DETAIL TABLES (IMH-IT-001 TO 008)
-- ------------------------------------------------------------------------------
-- IMH-IT-001: ขอใช้งาน Computer และ User Password
CREATE TABLE
  IF NOT EXISTS `form_001_accounts` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `request_date` DATE NOT NULL,
    `start_date` DATE DEFAULT NULL,
    `req_pc` BOOLEAN DEFAULT FALSE,
    `req_notebook` BOOLEAN DEFAULT FALSE,
    `req_email` BOOLEAN DEFAULT TRUE,
    `req_internet` BOOLEAN DEFAULT TRUE,
    `req_domain_user` BOOLEAN DEFAULT TRUE,
    `req_program` BOOLEAN DEFAULT FALSE,
    `req_portal` BOOLEAN DEFAULT TRUE,
    `it_username` VARCHAR(100) DEFAULT NULL,
    `it_password_hash` VARCHAR(255) DEFAULT NULL,
    `it_pc_asset_no` VARCHAR(100) DEFAULT NULL,
    `it_vpn_required` BOOLEAN DEFAULT FALSE,
    `it_smarthealth_user` VARCHAR(100) DEFAULT NULL,
    `it_notes` TEXT DEFAULT NULL,
    CONSTRAINT `fk_f001_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- IMH-IT-002: แจ้งซ่อมและแก้ไขปัญหา
CREATE TABLE
  IF NOT EXISTS `form_002_repairs` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `request_date` DATE NOT NULL,
    `issue_computer` BOOLEAN DEFAULT FALSE,
    `issue_program` BOOLEAN DEFAULT FALSE,
    `issue_internet` BOOLEAN DEFAULT FALSE,
    `issue_phone` BOOLEAN DEFAULT FALSE,
    `issue_other` BOOLEAN DEFAULT FALSE,
    `issue_other_desc` VARCHAR(255) DEFAULT NULL,
    `problem_description` TEXT NOT NULL,
    `received_date` DATE DEFAULT NULL,
    `action_date` DATE DEFAULT NULL,
    `device_type` VARCHAR(50) DEFAULT NULL,
    `device_code` VARCHAR(100) DEFAULT NULL,
    `brand` VARCHAR(100) DEFAULT NULL,
    `model` VARCHAR(100) DEFAULT NULL,
    `serial_no` VARCHAR(100) DEFAULT NULL,
    `repair_status` VARCHAR(50) DEFAULT 'COMPLETED', -- completed, pending, claim, specialized_shop
    `claim_shop` VARCHAR(150) DEFAULT NULL,
    `repair_shop` VARCHAR(150) DEFAULT NULL,
    `actual_days` INT DEFAULT NULL,
    `spare_parts_needed` BOOLEAN DEFAULT FALSE,
    `spare_parts_details` TEXT DEFAULT NULL,
    `cost` DECIMAL(10, 2) DEFAULT 0.00,
    `it_staff_name` VARCHAR(150) DEFAULT NULL,
    CONSTRAINT `fk_f002_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- IMH-IT-003: ร้องขอดำเนินการด้าน IT
CREATE TABLE
  IF NOT EXISTS `form_003_requests` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `request_date` DATE NOT NULL,
    `purpose_buy_hw` BOOLEAN DEFAULT FALSE,
    `purpose_install_sw` BOOLEAN DEFAULT FALSE,
    `purpose_email` BOOLEAN DEFAULT FALSE,
    `purpose_internet` BOOLEAN DEFAULT FALSE,
    `purpose_phone` BOOLEAN DEFAULT FALSE,
    `purpose_access` BOOLEAN DEFAULT FALSE,
    `purpose_other` BOOLEAN DEFAULT FALSE,
    `purpose_details` TEXT NOT NULL,
    `reasons` TEXT NOT NULL,
    `dept_head_opinion` TEXT DEFAULT NULL,
    `dept_head_approved` BOOLEAN DEFAULT NULL,
    `it_opinion` TEXT DEFAULT NULL,
    `it_feasible` BOOLEAN DEFAULT NULL,
    `executive_approved` BOOLEAN DEFAULT NULL,
    CONSTRAINT `fk_f003_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- IMH-IT-004: รับ-คืนทรัพย์สินอุปกรณ์ไอที
CREATE TABLE
  IF NOT EXISTS `form_004_assets` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `transfer_type` VARCHAR(20) NOT NULL DEFAULT 'RECEIVE', -- RECEIVE or RETURN
    `division` VARCHAR(150) DEFAULT NULL,
    `evidence_photos` LONGTEXT DEFAULT NULL,
    CONSTRAINT `fk_f004_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  IF NOT EXISTS `form_004_asset_items` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `request_id` VARCHAR(50) NOT NULL,
    `item_no` INT NOT NULL,
    `item_name` VARCHAR(150) NOT NULL,
    `brand_model` VARCHAR(150) DEFAULT NULL,
    `serial_no` VARCHAR(100) DEFAULT NULL,
    `peripherals` VARCHAR(255) DEFAULT NULL,
    `condition_status` VARCHAR(100) DEFAULT 'ปกติ สมบูรณ์',
    CONSTRAINT `fk_f004_items` FOREIGN KEY (`request_id`) REFERENCES `form_004_assets` (`request_id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- IMH-IT-005: ขอ Reset Password
CREATE TABLE
  IF NOT EXISTS `form_005_reset_passwords` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `request_date` DATE NOT NULL,
    `target_username` VARCHAR(100) NOT NULL,
    `temp_password_hash` VARCHAR(255) DEFAULT NULL,
    `target_ad` BOOLEAN DEFAULT FALSE,
    `target_email` BOOLEAN DEFAULT FALSE,
    `target_vpn` BOOLEAN DEFAULT FALSE,
    `target_smarthealth` BOOLEAN DEFAULT FALSE,
    `target_other` BOOLEAN DEFAULT FALSE,
    `reason` TEXT NOT NULL,
    CONSTRAINT `fk_f005_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- IMH-IT-006: ขอทำลายสื่อบันทึกข้อมูล
CREATE TABLE
  IF NOT EXISTS `form_006_media_disposals` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `doc_no` VARCHAR(50) NOT NULL,
    `request_date` DATE NOT NULL,
    `media_type_hdd` BOOLEAN DEFAULT FALSE,
    `media_type_ssd` BOOLEAN DEFAULT FALSE,
    `media_type_cd` BOOLEAN DEFAULT FALSE,
    `media_type_flash` BOOLEAN DEFAULT FALSE,
    `model_name` VARCHAR(150) DEFAULT NULL,
    `serial_no` VARCHAR(150) DEFAULT NULL,
    `capacity` VARCHAR(100) DEFAULT NULL,
    `original_owner` VARCHAR(150) DEFAULT NULL,
    `reason` TEXT NOT NULL,
    `destruction_method` VARCHAR(50) NOT NULL, -- physical, wiping, other
    `destruction_other_desc` VARCHAR(255) DEFAULT NULL,
    CONSTRAINT `fk_f006_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- IMH-IT-007: ขอโอนย้ายข้อมูล
CREATE TABLE
  IF NOT EXISTS `form_007_data_transfers` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `doc_no` VARCHAR(50) NOT NULL,
    `request_date` DATE NOT NULL,
    `storage_type_hdd` BOOLEAN DEFAULT FALSE,
    `storage_type_ssd` BOOLEAN DEFAULT FALSE,
    `storage_type_flash` BOOLEAN DEFAULT FALSE,
    `storage_type_other` BOOLEAN DEFAULT FALSE,
    `model_name` VARCHAR(150) DEFAULT NULL,
    `serial_no` VARCHAR(150) DEFAULT NULL,
    `data_details` TEXT NOT NULL,
    CONSTRAINT `fk_f007_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- IMH-IT-008: การตรวจสอบและดูแลรักษาคอมพิวเตอร์
CREATE TABLE
  IF NOT EXISTS `form_008_maintenance_checklists` (
    `request_id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `device_type` VARCHAR(150) NOT NULL,
    `check_date` DATE NOT NULL,
    `overall_result` VARCHAR(50) NOT NULL DEFAULT 'NORMAL', -- NORMAL, ABNORMAL
    `notes` TEXT DEFAULT NULL,
    CONSTRAINT `fk_f008_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

CREATE TABLE
  IF NOT EXISTS `form_008_checklist_items` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `request_id` VARCHAR(50) NOT NULL,
    `item_no` INT NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `is_normal` BOOLEAN NOT NULL DEFAULT TRUE,
    `detail` TEXT DEFAULT NULL,
    CONSTRAINT `fk_f008_items` FOREIGN KEY (`request_id`) REFERENCES `form_008_maintenance_checklists` (`request_id`) ON DELETE CASCADE
  ) ENGINE = InnoDB;

-- ------------------------------------------------------------------------------
-- 4. WORKFLOW APPROVALS & AUDIT TRAILS (ITGC & PDPA COMPLIANCE)
-- ------------------------------------------------------------------------------
CREATE TABLE
  IF NOT EXISTS `approval_workflows` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `request_id` VARCHAR(50) NOT NULL,
    `step_name` VARCHAR(100) NOT NULL, -- REQUESTER, DEPT_HEAD, IT_ACTION, EXECUTIVE
    `approver_role` VARCHAR(50) NOT NULL,
    `approver_emp_id` INT DEFAULT NULL,
    `status` VARCHAR(50) NOT NULL, -- PENDING, APPROVED, REJECTED
    `decision_timestamp` TIMESTAMP NULL DEFAULT NULL,
    `digital_signature_hash` VARCHAR(255) DEFAULT NULL,
    `comments` TEXT DEFAULT NULL,
    CONSTRAINT `fk_wf_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_wf_approver` FOREIGN KEY (`approver_emp_id`) REFERENCES `employees` (`id`)
  ) ENGINE = InnoDB;

CREATE TABLE
  IF NOT EXISTS `audit_trails` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `request_id` VARCHAR(50) DEFAULT NULL,
    `action_type` VARCHAR(100) NOT NULL, -- CREATE, UPDATE, APPROVE, REJECT, PRINT_EXPORT
    `actor_emp_id` INT DEFAULT NULL,
    `ip_address` VARCHAR(50) DEFAULT NULL,
    `user_agent` VARCHAR(255) DEFAULT NULL,
    `details_json` LONGTEXT DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_audit_req` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE SET NULL,
    CONSTRAINT `fk_audit_actor` FOREIGN KEY (`actor_emp_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL
  ) ENGINE = InnoDB;

-- ------------------------------------------------------------------------------
-- 5. INITIAL SEED DATA (ประกาศใช้ 2569)
-- ------------------------------------------------------------------------------
INSERT INTO
  `departments` (`code`, `name_th`, `division`)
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
  `roles` (`role_code`, `role_name_th`, `description`)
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
  `employees` (
    `emp_code`,
    `username`,
    `password_hash`,
    `title`,
    `first_name_th`,
    `last_name_th`,
    `nickname`,
    `position`,
    `department_id`,
    `role_id`,
    `email`,
    `phone`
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

CREATE TABLE
  IF NOT EXISTS `it_helpdesk_messages` (
    `id` VARCHAR(50) PRIMARY KEY,
    `category` VARCHAR(150) NOT NULL,
    `sender_name` VARCHAR(150) NOT NULL,
    `emp_code` VARCHAR(30) DEFAULT NULL,
    `department` VARCHAR(150) DEFAULT NULL,
    `phone` VARCHAR(50) DEFAULT NULL,
    `email` VARCHAR(150) DEFAULT NULL,
    `message` TEXT NOT NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'NEW',
    `it_note` TEXT DEFAULT NULL,
    `resolved_by` VARCHAR(150) DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE = InnoDB;

CREATE TABLE
  IF NOT EXISTS `it_routine_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `form_code` VARCHAR(50) NOT NULL,
    `log_date` VARCHAR(20) NOT NULL,
    `log_time` VARCHAR(20) DEFAULT NULL,
    `item_name` VARCHAR(255) DEFAULT NULL,
    `department` VARCHAR(150) DEFAULT NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'NORMAL',
    `operator_name` VARCHAR(150) NOT NULL,
    `verifier_name` VARCHAR(150) DEFAULT NULL,
    `details_json` LONGTEXT DEFAULT NULL,
    `remark` TEXT DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE = InnoDB;