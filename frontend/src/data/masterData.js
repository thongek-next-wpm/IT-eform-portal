// ============================================================================
// IMH Portal - Dynamic Master Data Client Adapter
// Synchronizes automatically with Backend Database (/api/master/bootstrap)
// Standard: ITGC-01 / PDPA - Hospital Information Systems
// ============================================================================

const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  "/api";

// ----------------------------------------------------------------------------
// 1. UI Presentation Metadata (Frontend-Owned: Icons, Colors, Themes)
// ----------------------------------------------------------------------------

export const ROLE_UI_META = {
  REQUESTER: {
    shortLabel: "พนักงานทั่วไป",
    badgeColor: "bg-blue-100 text-blue-800",
  },
  DEPT_HEAD: {
    shortLabel: "หัวหน้าหน่วยงาน",
    badgeColor: "bg-amber-100 text-amber-800",
  },
  HR: { shortLabel: "ฝ่ายบุคคล (HR)", badgeColor: "bg-pink-100 text-pink-800" },
  AUDIT: {
    shortLabel: "ผู้ตรวจสอบ (Audit)",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  IT_OFFICER: {
    shortLabel: "เจ้าหน้าที่ IT",
    badgeColor: "bg-emerald-100 text-emerald-800",
  },
  IT_HEAD: {
    shortLabel: "หัวหน้าฝ่ายไอที",
    badgeColor: "bg-cyan-100 text-cyan-800",
  },
  IT_MANAGER: {
    shortLabel: "ผู้จัดการฝ่ายไอที",
    badgeColor: "bg-indigo-100 text-indigo-800",
  },
  EXECUTIVE: {
    shortLabel: "ผู้บริหาร",
    badgeColor: "bg-purple-100 text-purple-800",
  },
  ADMIN: {
    shortLabel: "ผู้ดูแลระบบ (Admin)",
    badgeColor: "bg-rose-100 text-rose-800",
  },
};

export const FORM_UI_META = {
  "IMH-IT-001": { icon: "UserCheck", color: "sky" },
  "IMH-IT-002": { icon: "Wrench", color: "amber" },
  "IMH-IT-003": { icon: "FileText", color: "indigo" },
  "IMH-IT-004": { icon: "Laptop", color: "emerald" },
  "IMH-IT-005": { icon: "KeyRound", color: "rose" },
  "IMH-IT-006": { icon: "Trash2", color: "red" },
  "IMH-IT-007": { icon: "ArrowRightLeft", color: "purple" },
  "IMH-IT-008": { icon: "CheckSquare", color: "teal" },
};

// ----------------------------------------------------------------------------
// 2. Master Data In-Memory State (Initialized with Fallbacks, Synced from DB)
// ----------------------------------------------------------------------------

export function formatFormCode(code) {
  return String(code || "").replace(/^IMH-/i, "");
}

export const HOSPITAL_INFO = {
  nameTh: "ฝ่ายสารสนเทศ",
  nameEn: "IT Department",
  organization: "",
  departmentIt: "ฝ่ายสารสนเทศ (IT Department)",
  year: "2569",
  standardCode: "ITGC-01",
};

export const DEPARTMENTS = [
  "แผนกสิ่งแวดล้อม",
  "แผนกจัดซื้อ",
  "แผนกห้องปฏิบัติการแลบ",
  "แผนกฝ่ายบุคคล",
  "แผนกฝ่ายการเงิน",
  "แผนกประมวล",
  "แผนกหน่วยปฏิบัติการนอกสถานที่",
  "แผนกบัญชี",
  "แผนกการตลาด",
  "ฝ่ายสารสนเทศ (IT)",
  "ฝ่ายบริหาร / คณะกรรมการบริหาร",
];

export const USER_ROLES = [
  {
    id: "REQUESTER",
    label: "พนักงานผู้ขอ (Requester)",
    shortLabel: "พนักงานทั่วไป",
    badgeColor: "bg-blue-100 text-blue-800",
  },
  {
    id: "DEPT_HEAD",
    label: "หัวหน้าหน่วยงาน (Dept Head)",
    shortLabel: "หัวหน้าหน่วยงาน",
    badgeColor: "bg-amber-100 text-amber-800",
  },
  {
    id: "HR",
    label: "ฝ่ายทรัพยากรบุคคล (HR)",
    shortLabel: "ฝ่ายบุคคล (HR)",
    badgeColor: "bg-pink-100 text-pink-800",
  },
  {
    id: "AUDIT",
    label: "ผู้ตรวจสอบ (Audit)",
    shortLabel: "ผู้ตรวจสอบ (Audit)",
    badgeColor: "bg-teal-100 text-teal-800",
  },
  {
    id: "IT_OFFICER",
    label: "เจ้าหน้าที่ไอที (IT Staff)",
    shortLabel: "เจ้าหน้าที่ IT",
    badgeColor: "bg-emerald-100 text-emerald-800",
  },
  {
    id: "IT_HEAD",
    label: "หัวหน้าฝ่ายไอที (IT Head)",
    shortLabel: "หัวหน้าฝ่ายไอที",
    badgeColor: "bg-cyan-100 text-cyan-800",
  },
  {
    id: "IT_MANAGER",
    label: "ผู้จัดการฝ่ายไอที (IT Manager)",
    shortLabel: "ผู้จัดการฝ่ายไอที",
    badgeColor: "bg-indigo-100 text-indigo-800",
  },
  {
    id: "EXECUTIVE",
    label: "ผู้บริหาร (Executive)",
    shortLabel: "ผู้บริหาร",
    badgeColor: "bg-purple-100 text-purple-800",
  },
  {
    id: "ADMIN",
    label: "ผู้ดูแลระบบ (Admin)",
    shortLabel: "ผู้ดูแลระบบ (Admin)",
    badgeColor: "bg-rose-100 text-rose-800",
  },
];

export const IT_STAFF_ROLES = ["IT_OFFICER", "IT_HEAD", "IT_MANAGER", "ADMIN"];
export const EXECUTIVE_ADMIN_ROLES = ["IT_MANAGER", "EXECUTIVE", "ADMIN"];
export const USER_MANAGEMENT_ROLES = [
  "HR",
  "IT_HEAD",
  "IT_MANAGER",
  "EXECUTIVE",
  "ADMIN",
];
export const APPROVER_ROLES = [
  "DEPT_HEAD",
  "IT_OFFICER",
  "IT_HEAD",
  "IT_MANAGER",
  "EXECUTIVE",
  "ADMIN",
];

export function canManageUsersRole(roleCode) {
  return USER_MANAGEMENT_ROLES.includes(String(roleCode || "").toUpperCase());
}

export const FORM_CATALOG = [
  {
    code: "IMH-IT-001",
    title: "แบบฟอร์มขอใช้งาน Computer และ User Password",
    titleEn: "Computer & User Password Request Form",
    category: "User Access",
    description:
      "ขอบัญชีผู้ใช้งานระบบ อีเมล อินเทอร์เน็ต คอมพิวเตอร์ PC/Notebook, VPN และสิทธิ์ Smart Health",
    icon: "UserCheck",
    color: "sky",
  },
  {
    code: "IMH-IT-002",
    title: "แบบฟอร์มแจ้งซ่อมและแก้ไขปัญหา",
    titleEn: "IT Repair & Incident Report Form",
    category: "Helpdesk & Maintenance",
    description:
      "แจ้งปัญหาขัดข้องของคอมพิวเตอร์ โปรแกรมโรงพยาบาล ระบบเน็ตเวิร์ก โทรศัพท์ และปริ้นเตอร์",
    icon: "Wrench",
    color: "amber",
  },
  {
    code: "IMH-IT-003",
    title: "แบบฟอร์มร้องขอดำเนินการด้าน IT (IT Request Form)",
    titleEn: "IT Service Request Form",
    category: "Service Request",
    description:
      "ขอจัดซื้ออุปกรณ์ ติดตั้งโปรแกรม ขอ Email เพิ่ม เบอร์โทรศัพท์โต๊ะทำงาน และขอสิทธิ์ระบบงาน",
    icon: "FileText",
    color: "indigo",
  },
  {
    code: "IMH-IT-004",
    title: "แบบฟอร์มรับ-คืนทรัพย์สินอุปกรณ์ไอที",
    titleEn: "IT Asset Handover & Return Form",
    category: "Asset Management",
    description:
      "บันทึกการส่งมอบและรับคืนทรัพย์สินคอมพิวเตอร์ อุปกรณ์ต่อพ่วง พร้อมระบุ Serial No. และสภาพเครื่อง",
    icon: "Laptop",
    color: "emerald",
  },
  {
    code: "IMH-IT-005",
    title: "แบบฟอร์มขอ Reset Password",
    titleEn: "Password Reset Request Form",
    category: "Security & Access",
    description:
      "ขอกู้คืนหรือรีเซ็ตรหัสผ่านกรณีลืมรหัสผ่านหรือบัญชีถูกล็อค (Active Directory, Email, VPN, Smart Health)",
    icon: "KeyRound",
    color: "rose",
  },
  {
    code: "IMH-IT-006",
    title: "แบบฟอร์มขอทำลายสื่อบันทึกข้อมูล (IT Media Disposal)",
    titleEn: "IT Media Disposal Form",
    category: "Data Security & ITGC",
    description:
      "ขออนุมัติทำลายสื่อบันทึกข้อมูล (HDD, SSD, CD, Flash Drive) ทางกายภาพหรือเขียนทับ ตามเกณฑ์ความปลอดภัย",
    icon: "Trash2",
    color: "red",
  },
  {
    code: "IMH-IT-007",
    title: "แบบฟอร์มขอโอนย้ายข้อมูล (Data Transfer Form)",
    titleEn: "Data Transfer Form",
    category: "Data Security & PDPA",
    description:
      "บันทึกขอโอนย้ายข้อมูลสำคัญระหว่างอุปกรณ์หรือเซิร์ฟเวอร์ เพื่อการควบคุมและสอดคล้องกับ พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล",
    icon: "ArrowRightLeft",
    color: "purple",
  },
  {
    code: "IMH-IT-008",
    title: "แบบฟอร์มการตรวจสอบและดูแลรักษาคอมพิวเตอร์",
    titleEn: "Preventive Maintenance (PM) Checklist",
    category: "Quality & Audit",
    description:
      "Checklist การตรวจเช็คบำรุงรักษาคอมพิวเตอร์ประจำรอบ 10 รายการ สภาพเครื่อง, OS, AD, Winspeed, Smart Health, ไดรฟ์กลาง",
    icon: "CheckSquare",
    color: "teal",
  },
];

// F-COM Operational Routine Forms Schema (F-COM-001 ถึง F-COM-008)
export const F_COM_CATALOG = [
  {
    code: "F-COM-001",
    title: "แบบฟอร์มบันทึกการตรวจเช็คห้องเซิร์ฟเวอร์",
    frequency: "ทุกวัน (Daily)",
    description:
      "ตรวจเช็คสถานะทางกายภาพของเซิร์ฟเวอร์, Network Switch, ระบบไฟสำรอง UPS และความสะอาดห้องเซิร์ฟเวอร์",
    icon: "Server",
    color: "blue",
    fields: [
      { key: "logDate", label: "วันที่", type: "date", required: true },
      { key: "logTime", label: "เวลา", type: "time", required: true },
      {
        key: "server_status",
        label: "สถานะเซิร์ฟเวอร์",
        type: "select",
        options: ["ปกติ", "ผิดปกติ"],
        default: "ปกติ",
      },
      {
        key: "switch_status",
        label: "สถานะ Network Switch",
        type: "select",
        options: ["ปกติ", "ผิดปกติ"],
        default: "ปกติ",
      },
      {
        key: "cleanliness_status",
        label: "ความสะอาดห้อง",
        type: "select",
        options: ["สะอาด", "ยังไม่ทำความสะอาด"],
        default: "สะอาด",
      },
      {
        key: "operatorName",
        label: "ผู้ตรวจเช็ค",
        type: "text",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
  {
    code: "F-COM-002",
    title: "แบบฟอร์มบันทึกอุณหภูมิห้องเซิร์ฟเวอร์",
    frequency: "ทุกวัน (Daily)",
    description:
      "บันทึกค่าอุณหภูมิ (°C) ภายในห้องเซิร์ฟเวอร์ และตรวจเช็คการทำงานของเครื่องปรับอากาศตามเกณฑ์มาตรฐาน",
    icon: "Thermometer",
    color: "cyan",
    fields: [
      { key: "logDate", label: "วันที่", type: "date", required: true },
      { key: "logTime", label: "เวลา", type: "time", required: true },
      {
        key: "temperature_c",
        label: "อุณหภูมิ (°C)",
        type: "number",
        placeholder: "เช่น 21.5",
        required: true,
      },
      {
        key: "aircon_status",
        label: "สถานะเครื่องปรับอากาศ",
        type: "select",
        options: ["ปกติ", "ผิดปกติ"],
        default: "ปกติ",
      },
      {
        key: "operatorName",
        label: "ผู้ตรวจเช็ค",
        type: "text",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
  {
    code: "F-COM-003",
    title: "แบบฟอร์มบันทึกการ Back UP ข้อมูลเซิร์ฟเวอร์",
    frequency: "ทุกวัน (Daily)",
    description:
      "บันทึกการสำรองฐานข้อมูล HIS SmartHealth, File Server, Active Directory พร้อมขนาดไฟล์และ Storage Path",
    icon: "HardDrive",
    color: "emerald",
    fields: [
      { key: "logDate", label: "วันที่สำรอง", type: "date", required: true },
      {
        key: "job_name",
        label: "ชื่องาน Backup (Job Name)",
        type: "text",
        placeholder: "เช่น SmartHealth Database",
        required: true,
      },
      {
        key: "backup_status",
        label: "สถานะ",
        type: "select",
        options: ["SUCCESS", "FAILED"],
        default: "SUCCESS",
      },
      {
        key: "file_size_gb",
        label: "ขนาดไฟล์ (GB)",
        type: "text",
        placeholder: "เช่น 45.2",
      },
      {
        key: "storage_path",
        label: "พื้นที่จัดเก็บ (Storage Path)",
        type: "text",
        placeholder: "เช่น 192.168.3.20/Backup",
      },
      {
        key: "operatorName",
        label: "ผู้ดำเนินการ",
        type: "text",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
  {
    code: "F-COM-004",
    title: "แบบฟอร์มตรวจเช็คและซ่อมบำรุง MD (ทุก 6 เดือน)",
    frequency: "ทุก 6 เดือน (Semi-Annual)",
    description:
      "ตรวจเช็คอุปกรณ์คอมพิวเตอร์ประจำห้องตรวจแพทย์และห้องปฏิบัติการ MD เป่าฝุ่น ทดสอบฮาร์ดแวร์ อัปเดตแพตช์",
    icon: "Wrench",
    color: "amber",
    fields: [
      { key: "logDate", label: "วันที่ตรวจเช็ค", type: "date", required: true },
      {
        key: "device_info",
        label: "รหัสอุปกรณ์ / ยี่ห้อ / รุ่น",
        type: "text",
        placeholder: "เช่น Dell OptiPlex 7000 (ห้อง MD-01)",
        required: true,
      },
      {
        key: "inspection_details",
        label: "รายละเอียดการตรวจเช็ค",
        type: "text",
        placeholder: "เช่น เป่าฝุ่น ตรวจพัดลม CPU ทดสอบ RAM",
      },
      {
        key: "replaced_parts",
        label: "อะไหล่ที่เปลี่ยน (ถ้ามี)",
        type: "text",
        placeholder: "เช่น ซิลิโคนระบายความร้อน",
      },
      { key: "next_due_date", label: "กำหนดตรวจรอบถัดไป", type: "date" },
      {
        key: "operatorName",
        label: "ช่างผู้ดำเนินการ",
        type: "text",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
  {
    code: "F-COM-005",
    title: "แบบฟอร์มตรวจสอบโปรแกรม Antivirus",
    frequency: "ทุกเดือน (Monthly)",
    description:
      "ตรวจสอบสถานะการอัปเดตนโยบายความปลอดภัยและ Virus Definition ของ Endpoint Protection ทุกเครื่องในโรงพยาบาล",
    icon: "Shield",
    color: "indigo",
    fields: [
      { key: "logDate", label: "วันที่ตรวจสอบ", type: "date", required: true },
      {
        key: "itemName",
        label: "ชื่อเครื่อง PC / แผนก",
        type: "text",
        placeholder: "เช่น PC แผนกฝ่ายการเงิน (12 เครื่อง)",
        required: true,
      },
      {
        key: "update_status",
        label: "สถานะอัปเดต",
        type: "select",
        options: ["อัปเดตล่าสุด", "ต้องอัปเดต"],
        default: "อัปเดตล่าสุด",
      },
      {
        key: "scan_result",
        label: "ผลการสแกน",
        type: "select",
        options: ["ไม่พบภัยคุกคาม", "พบภัยคุกคาม"],
        default: "ไม่พบภัยคุกคาม",
      },
      {
        key: "action_taken",
        label: "การจัดการ",
        type: "text",
        placeholder: "เช่น ปลอดภัย / กักกันไฟล์แล้ว",
      },
      {
        key: "operatorName",
        label: "ผู้ตรวจสอบ",
        type: "text",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
  {
    code: "F-COM-006",
    title: "แบบฟอร์มตรวจสอบตัวระบบ Firewall",
    frequency: "ทุกเดือน (Monthly)",
    description:
      "ตรวจสอบการทำงานของไฟร์วอลล์ อัตราการใช้ CPU, Memory, สถานะวงจร Leased Line และการเชื่อมต่อ VPN",
    icon: "Activity",
    color: "rose",
    fields: [
      { key: "logDate", label: "วันที่ตรวจสอบ", type: "date", required: true },
      {
        key: "cpu_usage_pct",
        label: "CPU Usage (%)",
        type: "number",
        placeholder: "เช่น 15",
      },
      {
        key: "memory_usage_pct",
        label: "Memory Usage (%)",
        type: "number",
        placeholder: "เช่น 40",
      },
      {
        key: "link_status",
        label: "Internet Link",
        type: "select",
        options: ["ปกติ", "ขัดข้อง"],
        default: "ปกติ",
      },
      {
        key: "vpn_status",
        label: "VPN Connection",
        type: "select",
        options: ["ปกติ", "ขัดข้อง"],
        default: "ปกติ",
      },
      {
        key: "operatorName",
        label: "ผู้ตรวจสอบ",
        type: "text",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
  {
    code: "F-COM-007",
    title: "แบบฟอร์มบันทึกการเก็บ Log ข้อมูลระบบ Firewall",
    frequency: "ทุกเดือน (Monthly / 90 วัน)",
    description:
      "บันทึกการส่งออก (Export) และสำรอง Traffic Log ของระบบเครือข่ายตามข้อกำหนด พ.ร.บ. ว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์",
    icon: "Archive",
    color: "violet",
    fields: [
      {
        key: "logDate",
        label: "วันที่ดำเนินการ",
        type: "date",
        required: true,
      },
      {
        key: "log_range",
        label: "ช่วงวันที่ของ Log",
        type: "text",
        placeholder: "เช่น 2026-10-01 ถึง 2026-10-31",
        required: true,
      },
      {
        key: "exported_file_name",
        label: "ชื่อไฟล์ Log ที่ส่งออก",
        type: "text",
        placeholder: "เช่น fw_traffic_log_202610.tar.gz",
      },
      {
        key: "storage_path",
        label: "ตำแหน่งที่จัดเก็บ",
        type: "text",
        placeholder: "เช่น /Volumes/Archive/Log_Firewall_90days",
      },
      {
        key: "operatorName",
        label: "ผู้ดำเนินการ",
        type: "text",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
  {
    code: "F-COM-008",
    title: "แบบฟอร์มบันทึกงานบริการ Support",
    frequency: "ประจำวัน (Helpdesk Service Log)",
    description:
      "บันทึกสมุดรับแจ้งซ่อมและบริการด้านเทคนิคประจำวัน การแก้ไขปัญหาเบื้องต้น และการลงนามตรวจรับโดยผู้รับบริการ",
    icon: "Headphones",
    color: "teal",
    fields: [
      { key: "logDate", label: "วันที่แจ้ง", type: "date", required: true },
      { key: "logTime", label: "เวลา", type: "time", required: true },
      {
        key: "department",
        label: "ผู้แจ้ง / แผนก",
        type: "text",
        placeholder: "เช่น แผนกห้องแลบ (คุณสมชาย)",
        required: true,
      },
      {
        key: "service_status",
        label: "สถานะ",
        type: "select",
        options: ["เรียบร้อย", "รอดำเนินการ"],
        default: "เรียบร้อย",
      },
      {
        key: "issue_description",
        label: "รายละเอียดปัญหา",
        type: "text",
        placeholder: "เช่น ปริ้นเตอร์ฉลากยาไม่พิมพ์",
        required: true,
      },
      {
        key: "solution_description",
        label: "วิธีแก้ไขเบื้องต้น",
        type: "text",
        placeholder: "เช่น เปลี่ยนตลับผ้าหมึกและทดสอบ",
      },
      {
        key: "service_recipient",
        label: "ผู้รับบริการ / ตรวจรับ",
        type: "signature",
      },
      {
        key: "operatorName",
        label: "ผู้ดำเนินการ (ไอที)",
        type: "signature",
        required: true,
      },
      { key: "remark", label: "หมายเหตุ", type: "text" },
    ],
  },
];

// ----------------------------------------------------------------------------
// 3. Permission & Role Helper Functions (Pure Business Logic)
// ----------------------------------------------------------------------------

export function isItRole(role) {
  return IT_STAFF_ROLES.includes(
    String(role || "")
      .trim()
      .toUpperCase(),
  );
}

export function isExecutiveOrAdminRole(role) {
  return EXECUTIVE_ADMIN_ROLES.includes(
    String(role || "")
      .trim()
      .toUpperCase(),
  );
}

export function isApproverRole(role) {
  return APPROVER_ROLES.includes(
    String(role || "")
      .trim()
      .toUpperCase(),
  );
}

export function isSameDepartment(user, request) {
  if (!user || !request) return false;
  if (
    user.departmentId &&
    request.departmentId &&
    Number(user.departmentId) === Number(request.departmentId)
  ) {
    return true;
  }
  const userDept = String(user.department || "").trim();
  const reqDept = String(request.department || "").trim();
  return Boolean(userDept && reqDept && userDept === reqDept);
}

export function isOwnRequest(user, request) {
  if (!user || !request) return false;
  if (
    user.id &&
    request.requesterId &&
    Number(user.id) === Number(request.requesterId)
  ) {
    return true;
  }
  const myEmp = String(user.empCode || user.empId || "")
    .trim()
    .toUpperCase();
  const reqEmp = String(
    request.requesterEmpId || request.requesterEmpCode || "",
  )
    .trim()
    .toUpperCase();
  return Boolean(myEmp && reqEmp && myEmp === reqEmp);
}

export function hasPendingDeptHeadStep(request) {
  if (!request || !Array.isArray(request.approvals)) return false;
  const step = request.approvals.find(
    (s) =>
      String(s.stepName || s.step_name || "")
        .trim()
        .toUpperCase() === "DEPT_HEAD",
  );
  return Boolean(
    step &&
    String(step.status || "")
      .trim()
      .toUpperCase() === "PENDING",
  );
}

export function canUserApproveRequest(user, request) {
  if (!user || !request) return false;
  const role = String(user.roleCode || user.role || "")
    .trim()
    .toUpperCase();
  const status = String(request.status || request.currentStatus || "")
    .trim()
    .toUpperCase();
  if (["DRAFT", "COMPLETED", "REJECTED"].includes(status)) return false;

  if (role === "DEPT_HEAD") {
    const deptMatch =
      !user.department && !user.departmentId
        ? true
        : isSameDepartment(user, request);
    if (!deptMatch) return false;
    if (status === "PENDING_HEAD") return true;
    return (
      (status === "PENDING_IT" || status === "IN_PROGRESS") &&
      hasPendingDeptHeadStep(request)
    );
  }
  if (role === "IT_OFFICER") {
    return status === "PENDING_IT" || status === "IN_PROGRESS";
  }
  if (role === "IT_HEAD" || role === "IT_MANAGER" || role === "ADMIN") {
    return (
      status === "PENDING_HEAD" ||
      status === "PENDING_IT" ||
      status === "IN_PROGRESS"
    );
  }
  return false;
}

export function filterRequestsForUser(requests = [], user = null) {
  if (!user) return [];
  const role = String(user.roleCode || user.role || "")
    .trim()
    .toUpperCase();
  if (isItRole(role) || isItDepartmentUser(user)) {
    return requests;
  }
  if (role === "DEPT_HEAD") {
    return requests.filter(
      (r) => isSameDepartment(user, r) || isOwnRequest(user, r),
    );
  }
  return requests.filter((r) => isOwnRequest(user, r));
}

export function getPendingApprovalRequests(requests = [], user = null) {
  if (!user) return [];
  return requests.filter((r) => canUserApproveRequest(user, r));
}

export function isItDepartmentUser(user) {
  if (!user) return false;
  const roleCode = String(user.roleCode || user.role || "")
    .trim()
    .toUpperCase();
  if (isItRole(roleCode)) return true;

  const deptCode = String(user.departmentCode || "")
    .trim()
    .toUpperCase();
  if (deptCode === "IT") return true;

  const deptName = String(user.department || "").trim();
  return (
    deptName.includes("เทคโนโลยีสารสนเทศ") ||
    deptName.includes("สารสนเทศ") ||
    /\bIT\b/i.test(deptName)
  );
}

export function getRoleDisplayLabel(roleCode, dbRoles = []) {
  const fromDb = dbRoles.find((r) => (r.roleCode || r.id) === roleCode);
  if (fromDb) return fromDb.roleNameTh || fromDb.label || roleCode;
  const fallback = USER_ROLES.find((r) => r.id === roleCode);
  return fallback ? fallback.label : roleCode || "พนักงานทั่วไป";
}

// ----------------------------------------------------------------------------
// 4. Dynamic Sync & Event Subscriptions
// ----------------------------------------------------------------------------

const listeners = new Set();

export function onMasterDataChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notifyListeners() {
  listeners.forEach((fn) => {
    try {
      fn({
        departments: DEPARTMENTS,
        hospitalInfo: HOSPITAL_INFO,
        roles: USER_ROLES,
        formCatalog: FORM_CATALOG,
        fComCatalog: F_COM_CATALOG,
      });
    } catch (e) {
      console.error("[MasterData] Listener error:", e);
    }
  });
}

/**
 * Fetch and synchronize Master Data directly from Backend Database (/api/master/bootstrap)
 * Merges Backend truth with Frontend UI presentation metadata.
 */
export async function refreshMasterData() {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_DEMO_MODE === "true") {
    return true;
  }
  try {
    const res = await fetch(`${API_BASE}/master/bootstrap`, {
      credentials: "include",
    });
    if (!res.ok) return false;
    const json = await res.json();
    if (!json.success || !json.data) return false;

    const data = json.data;

    // 1. Sync Departments from Database
    if (Array.isArray(data.departments) && data.departments.length > 0) {
      const deptNames = data.departments
        .map((d) => (typeof d === "string" ? d : d.nameTh || d.code))
        .filter(Boolean);
      if (deptNames.length > 0) {
        DEPARTMENTS.length = 0;
        DEPARTMENTS.push(...deptNames);
      }
    }

    // 2. Sync Roles from Database & Attach UI Badges
    if (Array.isArray(data.roles) && data.roles.length > 0) {
      data.roles.forEach((r) => {
        const roleId = r.roleCode || r.id;
        const uiMeta = ROLE_UI_META[roleId] || {
          badgeColor: "bg-slate-100 text-slate-800",
          shortLabel: r.roleNameTh || roleId,
        };
        const existing = USER_ROLES.find((u) => u.id === roleId);
        if (existing) {
          if (r.roleNameTh) existing.label = r.roleNameTh;
          if (uiMeta.shortLabel) existing.shortLabel = uiMeta.shortLabel;
          if (uiMeta.badgeColor) existing.badgeColor = uiMeta.badgeColor;
        } else {
          USER_ROLES.push({
            id: roleId,
            label: r.roleNameTh || roleId,
            shortLabel: uiMeta.shortLabel || r.roleNameTh || roleId,
            badgeColor: uiMeta.badgeColor || "bg-slate-100 text-slate-800",
          });
        }
      });
    }

    // 3. Sync Hospital Info
    if (data.hospitalInfo && typeof data.hospitalInfo === "object") {
      Object.assign(HOSPITAL_INFO, data.hospitalInfo);
    }

    // 4. Sync Form Catalog & Preserve Frontend Icons/Colors
    if (Array.isArray(data.formCatalog) && data.formCatalog.length > 0) {
      data.formCatalog.forEach((fc) => {
        const found = FORM_CATALOG.find((f) => f.code === fc.code);
        const uiMeta = FORM_UI_META[fc.code] || {};
        if (found) {
          Object.assign(found, fc, uiMeta);
        } else {
          FORM_CATALOG.push({
            ...fc,
            icon: uiMeta.icon || "FileText",
            color: uiMeta.color || "blue",
          });
        }
      });
    }

    // 5. Sync F-COM Catalog & Preserve Fields Schema
    if (Array.isArray(data.fComCatalog) && data.fComCatalog.length > 0) {
      data.fComCatalog.forEach((fcc) => {
        const found = F_COM_CATALOG.find((f) => f.code === fcc.code);
        if (found) {
          const preservedFields = found.fields;
          Object.assign(found, fcc);
          if (preservedFields && !found.fields) {
            found.fields = preservedFields;
          }
        }
      });
    }

    notifyListeners();
    return true;
  } catch (err) {
    console.warn(
      "[MasterData] Could not sync with backend API, using cached state:",
      err.message,
    );
    return false;
  }
}

// Automatically initiate sync in browser environment
if (typeof window !== "undefined") {
  setTimeout(() => {
    refreshMasterData();
  }, 50);
}
