const FORM_CATALOG = [
  {
    code: 'IMH-IT-001',
    title: 'แบบฟอร์มขอใช้งาน Computer และ User Password',
    titleEn: 'Computer & User Password Request Form',
    category: 'User Access',
    table: 'form_001_accounts',
  },
  {
    code: 'IMH-IT-002',
    title: 'แบบฟอร์มแจ้งซ่อมและแก้ไขปัญหา',
    titleEn: 'IT Repair & Incident Report Form',
    category: 'Helpdesk & Maintenance',
    table: 'form_002_repairs',
  },
  {
    code: 'IMH-IT-003',
    title: 'แบบฟอร์มร้องขอดำเนินการด้าน IT (IT Request Form)',
    titleEn: 'IT Service Request Form',
    category: 'Service Request',
    table: 'form_003_requests',
  },
  {
    code: 'IMH-IT-004',
    title: 'แบบฟอร์มรับ-คืนทรัพย์สินอุปกรณ์ไอที',
    titleEn: 'IT Asset Handover & Return Form',
    category: 'Asset Management',
    table: 'form_004_assets',
  },
  {
    code: 'IMH-IT-005',
    title: 'แบบฟอร์มขอ Reset Password',
    titleEn: 'Password Reset Request Form',
    category: 'Security & Access',
    table: 'form_005_reset_passwords',
  },
  {
    code: 'IMH-IT-006',
    title: 'แบบฟอร์มขอทำลายสื่อบันทึกข้อมูล (IT Media Disposal)',
    titleEn: 'IT Media Disposal Form',
    category: 'Data Security & ITGC',
    table: 'form_006_media_disposals',
  },
  {
    code: 'IMH-IT-007',
    title: 'แบบฟอร์มขอโอนย้ายข้อมูล (Data Transfer Form)',
    titleEn: 'Data Transfer Form',
    category: 'Data Security & PDPA',
    table: 'form_007_data_transfers',
  },
  {
    code: 'IMH-IT-008',
    title: 'แบบฟอร์มการตรวจสอบและดูแลรักษาคอมพิวเตอร์',
    titleEn: 'Preventive Maintenance (PM) Checklist',
    category: 'Quality & Audit',
    table: 'form_008_maintenance_checklists',
  },
];

const VALID_FORM_CODES = FORM_CATALOG.map((item) => item.code);

const REQUEST_STATUSES = {
  DRAFT: 'DRAFT',
  PENDING_HEAD: 'PENDING_HEAD',
  PENDING_IT: 'PENDING_IT',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
};

const VALID_REQUEST_STATUSES = Object.values(REQUEST_STATUSES);

const ROLE_CODES = {
  REQUESTER: 'REQUESTER',
  DEPT_HEAD: 'DEPT_HEAD',
  HR: 'HR',
  IT_OFFICER: 'IT_OFFICER',
  IT_HEAD: 'IT_HEAD',
  IT_MANAGER: 'IT_MANAGER',
  EXECUTIVE: 'EXECUTIVE',
  AUDIT: 'AUDIT',
  ADMIN: 'ADMIN',
};

const VALID_ROLE_CODES = Object.values(ROLE_CODES);

const WORKFLOW_STEPS = {
  REQUESTER: 'REQUESTER',
  DEPT_HEAD: 'DEPT_HEAD',
  IT_ACTION: 'IT_ACTION',
  EXECUTIVE: 'EXECUTIVE',
};

const APPROVAL_STATUSES = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

const ASSET_STATUSES = {
  ACTIVE: 'ACTIVE',
  REPAIRING: 'REPAIRING',
  DISPOSED: 'DISPOSED',
};

const VALID_ASSET_STATUSES = Object.values(ASSET_STATUSES);

const ACCOUNT_STATUSES = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  RESIGNED: 'RESIGNED',
};

const VALID_ACCOUNT_STATUSES = Object.values(ACCOUNT_STATUSES);

const AUDIT_ACTIONS = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  SUBMIT: 'SUBMIT',
  APPROVE: 'APPROVE',
  REJECT: 'REJECT',
  PRINT_EXPORT: 'PRINT_EXPORT',
  DELETE_DRAFT: 'DELETE_DRAFT',
  ASSET_CREATE: 'ASSET_CREATE',
  ASSET_UPDATE: 'ASSET_UPDATE',
  ASSET_DELETE: 'ASSET_DELETE',
  EMPLOYEE_CREATE: 'EMPLOYEE_CREATE',
  EMPLOYEE_UPDATE: 'EMPLOYEE_UPDATE',
  AUTH_LOGIN: 'AUTH_LOGIN',
  AUTH_LOGOUT: 'AUTH_LOGOUT',
  AUTH_REGISTER: 'AUTH_REGISTER',
  AUTH_PASSWORD_CHANGE: 'AUTH_PASSWORD_CHANGE',
  DB_INSERT: 'DB_INSERT',
  DB_UPDATE: 'DB_UPDATE',
  DB_DELETE: 'DB_DELETE',
  DEMO_SEED: 'DEMO_SEED',
  DEMO_RESET: 'DEMO_RESET',
  ADMIN_BULK_TRIAGE: 'ADMIN_BULK_TRIAGE',
};

const HOSPITAL_INFO = {
  nameTh: 'ฝ่ายสารสนเทศ',
  nameEn: 'IT Department',
  organization: '',
  departmentIt: 'ฝ่ายสารสนเทศ (IT Department)',
  year: '2569',
  standardCode: 'ITGC-01',
};

const F_COM_CATALOG = [
  {
    code: 'F-COM-001',
    title: 'แบบฟอร์มบันทึกการตรวจเช็คห้องเซิร์ฟเวอร์',
    frequency: 'ทุกวัน (Daily)',
    description: 'ตรวจเช็คสถานะทางกายภาพของเซิร์ฟเวอร์, Network Switch, ระบบไฟสำรอง UPS และความสะอาดห้องเซิร์ฟเวอร์',
    icon: 'Server',
    color: 'blue',
  },
  {
    code: 'F-COM-002',
    title: 'แบบฟอร์มบันทึกอุณหภูมิห้องเซิร์ฟเวอร์',
    frequency: 'ทุกวัน (Daily)',
    description: 'บันทึกค่าอุณหภูมิ (°C) ภายในห้องเซิร์ฟเวอร์ และตรวจเช็คการทำงานของเครื่องปรับอากาศตามเกณฑ์มาตรฐาน',
    icon: 'Thermometer',
    color: 'cyan',
  },
  {
    code: 'F-COM-003',
    title: 'แบบฟอร์มบันทึกการ Back UP ข้อมูลเซิร์ฟเวอร์',
    frequency: 'ทุกวัน (Daily)',
    description: 'บันทึกการสำรองฐานข้อมูล HIS SmartHealth, File Server, Active Directory พร้อมขนาดไฟล์และ Storage Path',
    icon: 'HardDrive',
    color: 'emerald',
  },
  {
    code: 'F-COM-004',
    title: 'แบบฟอร์มตรวจเช็คและซ่อมบำรุง MD (ทุก 6 เดือน)',
    frequency: 'ทุก 6 เดือน (Semi-Annual)',
    description: 'ตรวจเช็คอุปกรณ์คอมพิวเตอร์ประจำห้องตรวจแพทย์และห้องปฏิบัติการ MD เป่าฝุ่น ทดสอบฮาร์ดแวร์ อัปเดตแพตช์',
    icon: 'Wrench',
    color: 'amber',
  },
  {
    code: 'F-COM-005',
    title: 'แบบฟอร์มตรวจสอบโปรแกรม Antivirus',
    frequency: 'ทุกเดือน (Monthly)',
    description: 'ตรวจสอบสถานะการอัปเดตนโยบายความปลอดภัยและ Virus Definition ของ Endpoint Protection ทุกเครื่องในโรงพยาบาล',
    icon: 'Shield',
    color: 'indigo',
  },
  {
    code: 'F-COM-006',
    title: 'แบบฟอร์มตรวจสอบตัวระบบ Firewall',
    frequency: 'ทุกเดือน (Monthly)',
    description: 'ตรวจสอบการทำงานของไฟร์วอลล์ อัตราการใช้ CPU, Memory, สถานะวงจร Leased Line และการเชื่อมต่อ VPN',
    icon: 'Activity',
    color: 'rose',
  },
  {
    code: 'F-COM-007',
    title: 'แบบฟอร์มบันทึกการเก็บ Log ข้อมูลระบบ Firewall',
    frequency: 'ทุกเดือน (Monthly / 90 วัน)',
    description: 'บันทึกการส่งออก (Export) และสำรอง Traffic Log ของระบบเครือข่ายตามข้อกำหนด พ.ร.บ. ว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์',
    icon: 'Archive',
    color: 'violet',
  },
  {
    code: 'F-COM-008',
    title: 'แบบฟอร์มบันทึกงานบริการ Support',
    frequency: 'ประจำวัน (Helpdesk Service Log)',
    description: 'บันทึกสมุดรับแจ้งซ่อมและบริการด้านเทคนิคประจำวัน การแก้ไขปัญหาเบื้องต้น และการลงนามตรวจรับโดยผู้รับบริการ',
    icon: 'Headphones',
    color: 'teal',
  },
];

module.exports = {
  FORM_CATALOG,
  VALID_FORM_CODES,
  REQUEST_STATUSES,
  VALID_REQUEST_STATUSES,
  ROLE_CODES,
  VALID_ROLE_CODES,
  WORKFLOW_STEPS,
  APPROVAL_STATUSES,
  ASSET_STATUSES,
  VALID_ASSET_STATUSES,
  ACCOUNT_STATUSES,
  VALID_ACCOUNT_STATUSES,
  AUDIT_ACTIONS,
  HOSPITAL_INFO,
  F_COM_CATALOG,
};
