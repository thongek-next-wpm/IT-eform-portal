// ============================================================================
// IMH-IT E-Service Portal — Demo Mode Store (Static / GitHub Pages Sales Demo)
// Activated when VITE_DEMO_MODE === 'true'
// ============================================================================

export const isDemoMode = () =>
  typeof import.meta !== "undefined" &&
  import.meta.env?.VITE_DEMO_MODE === "true";

const KEYS = {
  REQUESTS: "imh_demo_requests_v1",
  MESSAGES: "imh_demo_messages_v1",
  EMPLOYEES: "imh_demo_employees_v1",
  ROUTINE_LOGS: "imh_demo_routine_logs_v1",
  ASSETS: "imh_demo_assets_v1",
  AUDIT_TRAILS: "imh_demo_audit_trails_v1",
};

export const DEMO_DEFAULT_ROLE_PERMISSIONS = {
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

const DEMO_ROLE_METADATA = [
  {
    roleCode: "REQUESTER",
    roleNameTh: "พนักงานทั่วไป (Requester)",
    description: "ผู้ยื่นแบบฟอร์มคำขอด้านไอที",
  },
  {
    roleCode: "DEPT_HEAD",
    roleNameTh: "หัวหน้าหน่วยงาน (Dept Head)",
    description: "ผู้อนุมัติขั้นต้นระดับแผนก",
  },
  {
    roleCode: "HR",
    roleNameTh: "ฝ่ายทรัพยากรบุคคล (HR)",
    description: "จัดการข้อมูลพนักงาน แผนก และนำเข้ารายชื่อบุคลากร",
  },
  {
    roleCode: "AUDIT",
    roleNameTh: "ผู้ตรวจสอบ (Audit)",
    description: "ผู้ตรวจสอบภายใน ตรวจสอบคำขอ ประวัติการใช้งาน และรายงานสรุป (ดูข้อมูลอย่างเดียว)",
  },
  {
    roleCode: "IT_OFFICER",
    roleNameTh: "เจ้าหน้าที่ฝ่ายไอที (IT Staff)",
    description: "ผู้รับเรื่องและดำเนินการทางเทคนิค",
  },
  {
    roleCode: "IT_HEAD",
    roleNameTh: "หัวหน้าฝ่ายไอที (IT Head)",
    description: "หัวหน้าฝ่ายไอที ดูแล อนุมัติ และบริหารงานสารสนเทศ",
  },
  {
    roleCode: "IT_MANAGER",
    roleNameTh: "ผู้จัดการฝ่ายไอที (IT Manager)",
    description: "ผู้จัดการฝ่ายไอที กำกับดูแลและอนุมัติงานสารสนเทศ",
  },
  {
    roleCode: "EXECUTIVE",
    roleNameTh: "ผู้บริหาร (Executive)",
    description: "ผู้อนุมัติสิทธิ์พิเศษและลงนามจัดซื้อ/ทำลาย",
  },
  {
    roleCode: "ADMIN",
    roleNameTh: "ผู้ดูแลระบบ (Admin)",
    description: "ผู้ดูแลระบบหลังบ้านและจัดการสิทธิ์ผู้ใช้งานทั้งหมด",
  },
];

const DEMO_DEPARTMENTS = [
  { id: 1, code: "ENV", nameTh: "แผนกสิ่งแวดล้อม" },
  { id: 2, code: "PUR", nameTh: "แผนกจัดซื้อ" },
  { id: 3, code: "LAB", nameTh: "แผนกห้องปฏิบัติการแลบ" },
  { id: 4, code: "HR", nameTh: "แผนกฝ่ายบุคคล" },
  { id: 5, code: "FIN", nameTh: "แผนกฝ่ายการเงิน" },
  { id: 6, code: "PRC", nameTh: "แผนกประมวล" },
  { id: 7, code: "OUT", nameTh: "แผนกหน่วยปฏิบัติการนอกสถานที่" },
  { id: 8, code: "ACC", nameTh: "แผนกบัญชี" },
  { id: 9, code: "MKT", nameTh: "แผนกการตลาด" },
  { id: 10, code: "IT", nameTh: "ฝ่ายสารสนเทศ (IT)" },
  { id: 11, code: "EXEC", nameTh: "ฝ่ายบริหาร / คณะกรรมการบริหาร" },
];

const DEMO_TABLE_NAMES = [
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

export function createDemoSignatureHash(seedInput = "") {
  const input = String(seedInput || "IMH-SIG");
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b) >>> 0;
    h3 = Math.imul(h3 ^ (ch * 31 + i), 0xc2b2ae35) >>> 0;
  }
  const hex24 =
    h1.toString(16).padStart(8, "0") +
    h2.toString(16).padStart(8, "0") +
    h3.toString(16).padStart(8, "0");
  return `IMH-${hex24.toUpperCase()}`;
}

export const DEMO_USERS = [
  {
    id: 101,
    empId: "IMH-5012",
    empCode: "IMH-5012",
    username: "somchai",
    fullName: "สมชาย ใจดี",
    name: "สมชาย ใจดี",
    position: "นักบัญชีอาวุโส",
    department: "แผนกบัญชี",
    departmentId: 8,
    departmentCode: "ACC",
    roleCode: "REQUESTER",
    role: "REQUESTER",
    email: "somchai.j@intermed.co.th",
    phone: "1204",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.REQUESTER],
  },
  {
    id: 102,
    empId: "IMH-4022",
    empCode: "IMH-4022",
    username: "wichai",
    fullName: "วิชัย มั่นคง",
    name: "วิชัย มั่นคง",
    position: "หัวหน้าแผนกบัญชี",
    department: "แผนกบัญชี",
    departmentId: 8,
    departmentCode: "ACC",
    roleCode: "DEPT_HEAD",
    role: "DEPT_HEAD",
    email: "wichai.m@intermed.co.th",
    phone: "1201",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.DEPT_HEAD],
  },
  {
    id: 103,
    empId: "IMH-3011",
    empCode: "IMH-3011",
    username: "napa",
    fullName: "นภา รักงาน",
    name: "นภา รักงาน",
    position: "เจ้าหน้าที่ฝ่ายบุคคลอาวุโส",
    department: "แผนกฝ่ายบุคคล",
    departmentId: 4,
    departmentCode: "HR",
    roleCode: "HR",
    role: "HR",
    email: "napa.r@intermed.co.th",
    phone: "1105",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.HR],
  },
  {
    id: 104,
    empId: "IMH-2015",
    empCode: "IMH-2015",
    username: "thanakit",
    fullName: "ธนกฤต ไอที",
    name: "ธนกฤต ไอที",
    position: "เจ้าหน้าที่สารสนเทศ (IT Support)",
    department: "ฝ่ายสารสนเทศ (IT)",
    departmentId: 10,
    departmentCode: "IT",
    roleCode: "IT_OFFICER",
    role: "IT_OFFICER",
    email: "thanakit.it@intermed.co.th",
    phone: "101",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.IT_OFFICER],
  },
  {
    id: 105,
    empId: "IMH-1002",
    empCode: "IMH-1002",
    username: "surasak",
    fullName: "สุรศักดิ์ ดูแลระบบ",
    name: "สุรศักดิ์ ดูแลระบบ",
    position: "หัวหน้าฝ่ายสารสนเทศ",
    department: "ฝ่ายสารสนเทศ (IT)",
    departmentId: 10,
    departmentCode: "IT",
    roleCode: "IT_HEAD",
    role: "IT_HEAD",
    email: "surasak.it@intermed.co.th",
    phone: "102",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.IT_HEAD],
  },
  {
    id: 106,
    empId: "IMH-1001",
    empCode: "IMH-1001",
    username: "prasit",
    fullName: "ประสิทธิ์ บริหาร",
    name: "ประสิทธิ์ บริหาร",
    position: "ผู้จัดการฝ่ายสารสนเทศ",
    department: "ฝ่ายสารสนเทศ (IT)",
    departmentId: 10,
    departmentCode: "IT",
    roleCode: "IT_MANAGER",
    role: "IT_MANAGER",
    email: "prasit.it@intermed.co.th",
    phone: "100",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.IT_MANAGER],
  },
  {
    id: 107,
    empId: "IMH-0001",
    empCode: "IMH-0001",
    username: "anan",
    fullName: "ดร.อนันต์ วิสัยทัศน์",
    name: "ดร.อนันต์ วิสัยทัศน์",
    position: "ผู้อำนวยการโรงพยาบาล",
    department: "ฝ่ายบริหาร / คณะกรรมการบริหาร",
    departmentId: 11,
    departmentCode: "EXEC",
    roleCode: "EXECUTIVE",
    role: "EXECUTIVE",
    email: "anan.exec@intermed.co.th",
    phone: "900",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.EXECUTIVE],
  },
  {
    id: 108,
    empId: "IMH-9999",
    empCode: "IMH-9999",
    username: "kanlaya",
    fullName: "กัลยา ตรวจสอบ",
    name: "กัลยา ตรวจสอบ",
    position: "ผู้ตรวจสอบภายใน (IT Audit)",
    department: "แผนกประมวล",
    departmentId: 6,
    departmentCode: "AUD",
    roleCode: "AUDIT",
    role: "AUDIT",
    email: "kanlaya.a@intermed.co.th",
    phone: "1501",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.AUDIT],
  },
  {
    id: 109,
    empId: "ADMIN",
    empCode: "ADMIN",
    username: "admin",
    fullName: "ผู้ดูแลระบบ (System Admin)",
    name: "ผู้ดูแลระบบ (System Admin)",
    position: "System Administrator",
    department: "ฝ่ายสารสนเทศ (IT)",
    departmentId: 10,
    departmentCode: "IT",
    roleCode: "ADMIN",
    role: "ADMIN",
    email: "admin@intermed.co.th",
    phone: "100",
    isActive: true,
    mustChangePassword: false,
    permissions: [...DEMO_DEFAULT_ROLE_PERMISSIONS.ADMIN],
  },
];

export const DEMO_INITIAL_REQUESTS = [
  {
    id: "REQ-2569-0001",
    requestNo: "REQ-2569-0001",
    formCode: "IMH-IT-001",
    formTitle: "แบบฟอร์มขอใช้งาน Computer และ User Password",
    requesterId: 101,
    requesterEmpId: "IMH-5012",
    requesterEmpCode: "IMH-5012",
    requesterName: "สมชาย ใจดี",
    department: "แผนกบัญชี",
    departmentId: 8,
    status: "PENDING_HEAD",
    createdAt: "2026-12-05T09:15:00.000Z",
    updatedAt: "2026-12-05T09:15:00.000Z",
    submittedAt: "2026-12-05T09:15:00.000Z",
    formData: {
      requestType: "NEW_USER",
      empName: "ศิริพร สุขสันต์",
      empCode: "IMH-5098",
      position: "เจ้าหน้าที่บัญชี",
      department: "แผนกบัญชี",
      startDate: "2026-12-10",
      services: ["AD_USER", "EMAIL", "INTERNET", "WINSPEED"],
      hardwareType: "PC",
      reason: "พนักงานใหม่เข้าเริ่มงานวันที่ 10 ธ.ค. 2569",
    },
    approvals: [
      { stepOrder: 1, stepName: "DEPT_HEAD", roleCode: "DEPT_HEAD", status: "PENDING" },
      { stepOrder: 2, stepName: "IT_REVIEW", roleCode: "IT_OFFICER", status: "WAITING" },
    ],
  },
  {
    id: "REQ-2569-0002",
    requestNo: "REQ-2569-0002",
    formCode: "IMH-IT-002",
    formTitle: "แบบฟอร์มการแจ้งซ่อม และแก้ไขปัญหาต่าง ๆ",
    requesterId: 101,
    requesterEmpId: "IMH-5012",
    requesterEmpCode: "IMH-5012",
    requesterName: "สมชาย ใจดี",
    department: "แผนกบัญชี",
    departmentId: 8,
    status: "PENDING_IT",
    createdAt: "2026-12-04T14:20:00.000Z",
    updatedAt: "2026-12-04T15:00:00.000Z",
    submittedAt: "2026-12-04T14:20:00.000Z",
    formData: {
      issueCategory: "HARDWARE",
      assetCode: "IMH-PC-084",
      location: "ชั้น 2 แผนกบัญชี",
      urgency: "HIGH",
      problemDetail: "เครื่องพิมพ์ใบเสร็จ Epson LQ-310 พิมพ์ไม่ออก ขึ้นไฟ Error สีส้มกะพริบ",
    },
    approvals: [
      {
        stepOrder: 1,
        stepName: "DEPT_HEAD",
        roleCode: "DEPT_HEAD",
        status: "APPROVED",
        approverName: "วิชัย มั่นคง",
        approverRole: "DEPT_HEAD",
        actedAt: "2026-12-04T15:00:00.000Z",
        comments: "รับทราบ รบกวนฝ่าย IT เร่งตรวจสอบเนื่องจากใช้งานออกใบเสร็จ",
      },
      { stepOrder: 2, stepName: "IT_REVIEW", roleCode: "IT_OFFICER", status: "PENDING" },
    ],
  },
  {
    id: "REQ-2569-0003",
    requestNo: "REQ-2569-0003",
    formCode: "IMH-IT-003",
    formTitle: "แบบฟอร์มร้องขอดำเนินการด้าน IT (IT Request Form)",
    requesterId: 102,
    requesterEmpId: "IMH-4022",
    requesterEmpCode: "IMH-4022",
    requesterName: "วิชัย มั่นคง",
    department: "แผนกบัญชี",
    departmentId: 8,
    status: "COMPLETED",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-02T16:30:00.000Z",
    submittedAt: "2026-12-01T10:00:00.000Z",
    formData: {
      requestCategory: "SOFTWARE_INSTALL",
      subject: "ขอติดตั้งโปรแกรม Adobe Acrobat Pro สำหรับจัดทำเอกสารปิดงบ",
      justification: "ใช้สำหรับรวมไฟล์ PDF และลงนามอิเล็กทรอนิกส์ส่งผู้สอบบัญชี",
      estimatedCost: "0 (ใช้ License กลาง)",
    },
    approvals: [
      {
        stepOrder: 1,
        stepName: "DEPT_HEAD",
        roleCode: "DEPT_HEAD",
        status: "APPROVED",
        approverName: "วิชัย มั่นคง",
        actedAt: "2026-12-01T10:05:00.000Z",
        comments: "เห็นควรอนุมัติ",
      },
      {
        stepOrder: 2,
        stepName: "IT_REVIEW",
        roleCode: "IT_HEAD",
        status: "APPROVED",
        approverName: "สุรศักดิ์ ดูแลระบบ",
        actedAt: "2026-12-02T16:30:00.000Z",
        comments: "ติดตั้งและทดสอบใช้งานเรียบร้อยแล้ว",
      },
    ],
  },
  {
    id: "REQ-2569-0004",
    requestNo: "REQ-2569-0004",
    formCode: "IMH-IT-004",
    formTitle: "แบบฟอร์มรับ-คืนทรัพย์สินอุปกรณ์ไอทีของบริษัท",
    requesterId: 103,
    requesterEmpId: "IMH-3011",
    requesterEmpCode: "IMH-3011",
    requesterName: "นภา รักงาน",
    department: "แผนกฝ่ายบุคคล",
    departmentId: 4,
    status: "COMPLETED",
    createdAt: "2026-11-28T11:00:00.000Z",
    updatedAt: "2026-11-29T14:00:00.000Z",
    submittedAt: "2026-11-28T11:00:00.000Z",
    formData: {
      actionType: "HANDOVER",
      receiverName: "ณัฐพงษ์ พัฒนา",
      receiverDepartment: "แผนกการตลาด",
      items: [
        { itemName: "Notebook Dell Latitude 5440", serialNo: "DL5440-99218", condition: "ปกติ 100%" },
        { itemName: "Adapter + กระเป๋า", serialNo: "ACC-DL-01", condition: "ครบชุด" },
      ],
    },
    approvals: [
      {
        stepOrder: 1,
        stepName: "IT_REVIEW",
        roleCode: "IT_OFFICER",
        status: "APPROVED",
        approverName: "ธนกฤต ไอที",
        actedAt: "2026-11-29T14:00:00.000Z",
        comments: "ส่งมอบอุปกรณ์พร้อมลงทะเบียนทรัพย์สินเรียบร้อย",
      },
    ],
  },
  {
    id: "REQ-2569-0005",
    requestNo: "REQ-2569-0005",
    formCode: "IMH-IT-005",
    formTitle: "แบบฟอร์มการ RESET PASSWORD",
    requesterId: 101,
    requesterEmpId: "IMH-5012",
    requesterEmpCode: "IMH-5012",
    requesterName: "สมชาย ใจดี",
    department: "แผนกบัญชี",
    departmentId: 8,
    status: "COMPLETED",
    createdAt: "2026-12-03T08:30:00.000Z",
    updatedAt: "2026-12-03T09:10:00.000Z",
    submittedAt: "2026-12-03T08:30:00.000Z",
    formData: {
      targetSystem: ["AD_DOMAIN", "EMAIL"],
      reason: "รหัสผ่านหมดอายุตามรอบนโยบาย 90 วัน",
      contactPhone: "1204",
    },
    approvals: [
      {
        stepOrder: 1,
        stepName: "IT_REVIEW",
        roleCode: "IT_OFFICER",
        status: "APPROVED",
        approverName: "ธนกฤต ไอที",
        actedAt: "2026-12-03T09:10:00.000Z",
        comments: "รีเซ็ตรหัสผ่านชั่วคราวและแจ้งผู้ใช้เรียบร้อย",
      },
    ],
  },
  {
    id: "REQ-2569-0006",
    requestNo: "REQ-2569-0006",
    formCode: "IMH-IT-006",
    formTitle: "แบบฟอร์มการทำลายสื่อบันทึกข้อมูล (Media Disposal)",
    requesterId: 104,
    requesterEmpId: "IMH-2015",
    requesterEmpCode: "IMH-2015",
    requesterName: "ธนกฤต ไอที",
    department: "ฝ่ายสารสนเทศ (IT)",
    departmentId: 10,
    status: "PENDING_IT",
    createdAt: "2026-12-05T13:45:00.000Z",
    updatedAt: "2026-12-05T13:45:00.000Z",
    submittedAt: "2026-12-05T13:45:00.000Z",
    formData: {
      mediaType: "HDD 3.5 SATA 500GB",
      serialNo: "WD-WCAV982341",
      disposalMethod: "PHYSICAL_DESTRUCTION",
      reason: "ฮาร์ดดิสก์เสื่อมสภาพ (Bad Sector) จากเครื่องแผนกห้องปฏิบัติการแลบ",
    },
    approvals: [
      { stepOrder: 1, stepName: "IT_REVIEW", roleCode: "IT_MANAGER", status: "PENDING" },
    ],
  },
  {
    id: "REQ-2569-0007",
    requestNo: "REQ-2569-0007",
    formCode: "IMH-IT-007",
    formTitle: "แบบฟอร์มการโอนย้ายข้อมูล (Data Transfer Form)",
    requesterId: 101,
    requesterEmpId: "IMH-5012",
    requesterEmpCode: "IMH-5012",
    requesterName: "สมชาย ใจดี",
    department: "แผนกบัญชี",
    departmentId: 8,
    status: "REJECTED",
    createdAt: "2026-11-25T10:15:00.000Z",
    updatedAt: "2026-11-25T16:00:00.000Z",
    submittedAt: "2026-11-25T10:15:00.000Z",
    formData: {
      sourceSystem: "File Server (Drive Z:)",
      destination: "Personal USB Flash Drive",
      dataDescription: "รายงานสรุปค่าใช้จ่ายประจำเดือน",
      pdpaCheck: false,
    },
    approvals: [
      {
        stepOrder: 1,
        stepName: "IT_REVIEW",
        roleCode: "IT_HEAD",
        status: "REJECTED",
        approverName: "สุรศักดิ์ ดูแลระบบ",
        actedAt: "2026-11-25T16:00:00.000Z",
        comments: "ไม่อนุญาตให้นำข้อมูลออกผ่าน USB ส่วนตัวตามนโยบาย PDPA/ITGC กรุณาใช้ระบบ Shared Folder ภายใน",
      },
    ],
  },
  {
    id: "REQ-2569-0008",
    requestNo: "REQ-2569-0008",
    formCode: "IMH-IT-008",
    formTitle: "การตรวจสอบและดูแลรักษาคอมพิวเตอร์ในองค์กร",
    requesterId: 104,
    requesterEmpId: "IMH-2015",
    requesterEmpCode: "IMH-2015",
    requesterName: "ธนกฤต ไอที",
    department: "ฝ่ายสารสนเทศ (IT)",
    departmentId: 10,
    status: "COMPLETED",
    createdAt: "2026-12-02T09:00:00.000Z",
    updatedAt: "2026-12-02T11:30:00.000Z",
    submittedAt: "2026-12-02T09:00:00.000Z",
    formData: {
      assetCode: "IMH-PC-012",
      department: "แผนกห้องปฏิบัติการแลบ",
      inspector: "ธนกฤต ไอที",
      checkResult: "PASS",
    },
    approvals: [
      {
        stepOrder: 1,
        stepName: "IT_REVIEW",
        roleCode: "IT_HEAD",
        status: "APPROVED",
        approverName: "สุรศักดิ์ ดูแลระบบ",
        actedAt: "2026-12-02T11:30:00.000Z",
        comments: "ตรวจเช็ค PM รอบไตรมาส 4/2569 ครบถ้วน",
      },
    ],
  },
];

export const DEMO_INITIAL_MESSAGES = [
  {
    id: "MSG-2569-001",
    subject: "สอบถามสิทธิ์การเข้าถึงโฟลเดอร์กลางแผนกบัญชี (Drive Z:)",
    category: "สิทธิ์การใช้งานระบบ (Access Rights)",
    senderName: "สมชาย ใจดี",
    senderEmpCode: "IMH-5012",
    department: "แผนกบัญชี",
    status: "IN_PROGRESS",
    createdAt: "2026-12-06T10:15:00.000Z",
    updatedAt: "2026-12-06T10:45:00.000Z",
    replies: [
      {
        id: "R-1",
        sender: "สมชาย ใจดี",
        role: "REQUESTER",
        text: "สวัสดีครับ รบกวนสอบถามเรื่องสิทธิ์เข้า Drive Z:\\Accounting\\2569 ตอนนี้เปิดอ่านได้แต่แก้ไขไม่ได้ครับ",
        createdAt: "2026-12-06T10:15:00.000Z",
      },
      {
        id: "R-2",
        sender: "ธนกฤต ไอที",
        role: "IT_OFFICER",
        text: "รับเรื่องตรวจสอบแล้วครับ รบกวนคุณสมชายยื่นแบบฟอร์ม IMH-IT-003 เพื่อให้หัวหน้าแผนกอนุมัติสิทธิ์ Modify เพิ่มเติมได้เลยครับ",
        createdAt: "2026-12-06T10:45:00.000Z",
      },
    ],
  },
  {
    id: "MSG-2569-002",
    subject: "แจ้งขอเปลี่ยนสาย LAN ห้องตรวจ 3",
    category: "เครือข่าย / อินเทอร์เน็ต (Network)",
    senderName: "นภา รักงาน",
    senderEmpCode: "IMH-3011",
    department: "แผนกฝ่ายบุคคล",
    status: "RESOLVED",
    createdAt: "2026-12-04T09:00:00.000Z",
    updatedAt: "2026-12-04T11:20:00.000Z",
    replies: [
      {
        id: "R-3",
        sender: "นภา รักงาน",
        role: "REQUESTER",
        text: "สาย LAN เดิมหลุดบ่อย ต้องการให้ช่าง IT เข้ามาเปลี่ยนหัว RJ45 ให้หน่อยค่ะ",
        createdAt: "2026-12-04T09:00:00.000Z",
      },
      {
        id: "R-4",
        sender: "ธนกฤต ไอที",
        role: "IT_OFFICER",
        text: "เข้าดำเนินการเปลี่ยนสายและทดสอบความเร็วเรียบร้อยแล้วครับ",
        createdAt: "2026-12-04T11:20:00.000Z",
      },
    ],
  },
];

export const DEMO_INITIAL_ROUTINE_LOGS = [
  {
    id: 1,
    formCode: "F-COM-001",
    logDate: "2026-12-06",
    logTime: "08:30",
    itemName: "ตรวจเช็คสถานะ Server ห้อง Data Center ประจำวัน",
    department: "ฝ่ายสารสนเทศ (IT)",
    status: "NORMAL",
    operatorName: "ธนกฤต ไอที",
    remark: "อุณหภูมิห้อง 21.5°C, UPS 100%, RAID Status Healthy",
    details: {
      server_status: "ปกติ",
      switch_status: "ปกติ",
      cleanliness_status: "สะอาด",
    },
    createdAt: "2026-12-06T08:30:00.000Z",
  },
  {
    id: 2,
    formCode: "F-COM-002",
    logDate: "2026-12-06",
    logTime: "09:00",
    itemName: "เครื่องวัดอุณหภูมิห้องเซิร์ฟเวอร์",
    department: "ฝ่ายสารสนเทศ (IT)",
    status: "NORMAL",
    operatorName: "สุรศักดิ์ ดูแลระบบ",
    remark: "อุณหภูมิอยู่ในเกณฑ์มาตรฐาน 18-22°C",
    details: {
      temperature_c: "21.5",
      aircon_status: "ปกติ",
    },
    createdAt: "2026-12-06T09:00:00.000Z",
  },
  {
    id: 3,
    formCode: "F-COM-003",
    logDate: "2026-12-05",
    logTime: "23:00",
    itemName: "HIS & Accounting Daily Backup",
    department: "ฝ่ายสารสนเทศ (IT)",
    status: "NORMAL",
    operatorName: "ธนกฤต ไอที",
    remark: "HIS & Accounting DB Backup สำเร็จ 100% (NAS + Offsite)",
    details: {
      job_name: "HIS SmartHealth & Accounting DB",
      backup_status: "SUCCESS",
      file_size_gb: "48.6",
      storage_path: "192.168.3.20/Backup",
    },
    createdAt: "2026-12-05T16:00:00.000Z",
  },
];

export const DEMO_ASSETS = [
  {
    id: 1,
    assetCode: "IMH-PC-012",
    name: "Dell OptiPlex 7010",
    category: "Desktop PC",
    department: "แผนกห้องปฏิบัติการแลบ",
    serialNo: "DL7010-0012",
    status: "ACTIVE",
  },
  {
    id: 2,
    assetCode: "IMH-PC-084",
    name: "HP ProDesk 400 G9",
    category: "Desktop PC",
    department: "แผนกบัญชี",
    serialNo: "HP400-0084",
    status: "REPAIRING",
  },
  {
    id: 3,
    assetCode: "IMH-NB-021",
    name: "Dell Latitude 5440",
    category: "Notebook",
    department: "แผนกการตลาด",
    serialNo: "DL5440-99218",
    status: "ACTIVE",
  },
];

export const DEMO_INITIAL_AUDIT_TRAILS = [];

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return JSON.parse(JSON.stringify(fallback));
    }
    return JSON.parse(raw);
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function writeStore(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn("Demo store write failed:", e);
  }
}

export function resetAllDemoData() {
  writeStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  writeStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES);
  writeStore(KEYS.EMPLOYEES, DEMO_USERS);
  writeStore(KEYS.ROUTINE_LOGS, DEMO_INITIAL_ROUTINE_LOGS);
  writeStore(KEYS.ASSETS, DEMO_ASSETS);
  writeStore(KEYS.AUDIT_TRAILS, DEMO_INITIAL_AUDIT_TRAILS);
}

// --- Requests ---
export function demoGetRequests(filters = {}) {
  let list = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  if (filters.formCode && filters.formCode !== "ALL") {
    list = list.filter((r) => r.formCode === filters.formCode);
  }
  if (filters.status && filters.status !== "ALL") {
    list = list.filter((r) => r.status === filters.status);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (r) =>
        r.id?.toLowerCase().includes(q) ||
        r.formCode?.toLowerCase().includes(q) ||
        r.requesterName?.toLowerCase().includes(q) ||
        r.department?.toLowerCase().includes(q),
    );
  }
  return list;
}

export function demoGetRequestById(id) {
  const list = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  return list.find((r) => r.id === id) || null;
}

export function demoSaveRequest(requestData, statusOverride, currentUser) {
  const list = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  const now = new Date().toISOString();
  const nextStatus = statusOverride || requestData.status || "PENDING_HEAD";

  if (requestData.id) {
    const idx = list.findIndex((r) => r.id === requestData.id);
    if (idx >= 0) {
      const updated = {
        ...list[idx],
        ...requestData,
        status: nextStatus,
        updatedAt: now,
      };
      list[idx] = updated;
      writeStore(KEYS.REQUESTS, list);
      return updated;
    }
  }

  const nextNum = String(list.length + 1).padStart(4, "0");
  const newId = `REQ-2569-${nextNum}`;
  const created = {
    ...requestData,
    id: newId,
    requestNo: newId,
    requesterId: currentUser?.id || 101,
    requesterEmpId: requestData.requesterEmpId || currentUser?.empId || "IMH-5012",
    requesterEmpCode: requestData.requesterEmpCode || currentUser?.empCode || "IMH-5012",
    requesterName: requestData.requesterName || currentUser?.fullName || "สมชาย ใจดี",
    department: requestData.department || currentUser?.department || "แผนกบัญชี",
    departmentId: currentUser?.departmentId || 8,
    status: nextStatus,
    createdAt: now,
    updatedAt: now,
    submittedAt: nextStatus === "DRAFT" ? null : now,
    approvals: requestData.approvals || [
      { stepOrder: 1, stepName: "DEPT_HEAD", roleCode: "DEPT_HEAD", status: "PENDING" },
      { stepOrder: 2, stepName: "IT_REVIEW", roleCode: "IT_OFFICER", status: "WAITING" },
    ],
  };

  list.unshift(created);
  writeStore(KEYS.REQUESTS, list);
  return created;
}

export function demoActOnRequest(id, action, actorRole, currentUser, comment = "") {
  const list = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) return null;

  const req = { ...list[idx] };
  const now = new Date().toISOString();
  const actorName = currentUser?.fullName || currentUser?.name || "ผู้ดูแลระบบ";
  const approvals = Array.isArray(req.approvals) ? [...req.approvals] : [];

  if (action === "REJECT") {
    req.status = "REJECTED";
    approvals.push({
      stepOrder: approvals.length + 1,
      stepName: actorRole === "DEPT_HEAD" ? "DEPT_HEAD" : "IT_REVIEW",
      roleCode: actorRole,
      status: "REJECTED",
      approverName: actorName,
      approverRole: actorRole,
      actedAt: now,
      comments: comment || "ไม่อนุมัติ",
    });
  } else {
    // APPROVE
    if (req.status === "PENDING_HEAD" && actorRole === "DEPT_HEAD") {
      req.status = "PENDING_IT";
    } else {
      req.status = "COMPLETED";
    }
    const pendingIdx = approvals.findIndex((s) => s.status === "PENDING");
    if (pendingIdx >= 0) {
      approvals[pendingIdx] = {
        ...approvals[pendingIdx],
        status: "APPROVED",
        approverName: actorName,
        approverRole: actorRole,
        actedAt: now,
        comments: comment || "อนุมัติเรียบร้อย",
      };
      if (req.status === "PENDING_IT" && approvals[pendingIdx + 1]) {
        approvals[pendingIdx + 1] = {
          ...approvals[pendingIdx + 1],
          status: "PENDING",
        };
      }
    } else {
      approvals.push({
        stepOrder: approvals.length + 1,
        stepName: actorRole === "DEPT_HEAD" ? "DEPT_HEAD" : "IT_REVIEW",
        roleCode: actorRole,
        status: "APPROVED",
        approverName: actorName,
        approverRole: actorRole,
        actedAt: now,
        comments: comment || "อนุมัติเรียบร้อย",
      });
    }
  }

  req.approvals = approvals;
  req.updatedAt = now;
  list[idx] = req;
  writeStore(KEYS.REQUESTS, list);
  return req;
}

// --- Messages ---
export function demoGetMessages() {
  return readStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES);
}

export function demoSendMessage(payload, currentUser) {
  const list = readStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES);
  const now = new Date().toISOString();
  const newMsg = {
    id: `MSG-2569-${String(list.length + 1).padStart(3, "0")}`,
    subject: payload.subject || payload.category || "ติดต่อฝ่าย IT",
    category: payload.category || "สอบถามทั่วไป",
    senderName: payload.senderName || currentUser?.fullName || "ผู้ใช้งานทั่วไป",
    senderEmpCode: payload.senderEmpCode || currentUser?.empCode || "GUEST",
    department: payload.department || currentUser?.department || "-",
    status: "OPEN",
    guestToken: `demo-guest-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    replies: [
      {
        id: `R-${Date.now()}`,
        sender: payload.senderName || currentUser?.fullName || "ผู้ใช้งาน",
        role: currentUser?.roleCode || "REQUESTER",
        text: payload.message || payload.text || "",
        createdAt: now,
      },
    ],
  };
  list.unshift(newMsg);
  writeStore(KEYS.MESSAGES, list);
  return newMsg;
}

export function demoReplyMessage(msgId, { text, sender, status }, currentUser) {
  const list = readStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES);
  const idx = list.findIndex((m) => m.id === msgId);
  if (idx < 0) return null;
  const now = new Date().toISOString();
  const msg = { ...list[idx] };
  msg.replies = [
    ...(msg.replies || []),
    {
      id: `R-${Date.now()}`,
      sender: sender || currentUser?.fullName || "เจ้าหน้าที่ IT",
      role: currentUser?.roleCode || "IT_OFFICER",
      text,
      createdAt: now,
    },
  ];
  if (status) msg.status = status;
  msg.updatedAt = now;
  list[idx] = msg;
  writeStore(KEYS.MESSAGES, list);
  return msg;
}

export function demoUpdateMessageStatus(msgId, status) {
  const list = readStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES);
  const idx = list.findIndex((m) => m.id === msgId);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], status, updatedAt: new Date().toISOString() };
  writeStore(KEYS.MESSAGES, list);
  return list[idx];
}

export function demoDeleteMessage(msgId) {
  const list = readStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES).filter((m) => m.id !== msgId);
  writeStore(KEYS.MESSAGES, list);
  return true;
}

// --- Employees ---
export function demoGetEmployees(filters = {}) {
  let list = readStore(KEYS.EMPLOYEES, DEMO_USERS);
  if (filters.roleCode && filters.roleCode !== "ALL") {
    list = list.filter((e) => e.roleCode === filters.roleCode);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      (e) =>
        e.empCode?.toLowerCase().includes(q) ||
        e.fullName?.toLowerCase().includes(q) ||
        e.department?.toLowerCase().includes(q),
    );
  }
  return list;
}

export function demoCreateEmployee(data) {
  const list = readStore(KEYS.EMPLOYEES, DEMO_USERS);
  const created = {
    ...data,
    id: Date.now(),
    empId: data.empCode || `IMH-${Math.floor(6000 + Math.random() * 999)}`,
    isActive: true,
    mustChangePassword: false,
  };
  list.push(created);
  writeStore(KEYS.EMPLOYEES, list);
  return created;
}

export function demoUpdateEmployee(empId, payload) {
  const list = readStore(KEYS.EMPLOYEES, DEMO_USERS);
  const idx = list.findIndex(
    (e) => String(e.id) === String(empId) || e.empCode === empId || e.empId === empId,
  );
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...payload };
  writeStore(KEYS.EMPLOYEES, list);
  return list[idx];
}

// --- Routine Logs ---
export function demoGetRoutineLogs(params = {}) {
  let list = readStore(KEYS.ROUTINE_LOGS, DEMO_INITIAL_ROUTINE_LOGS);
  if (params.formCode) {
    list = list.filter((l) => l.formCode === params.formCode);
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    list = list.filter(
      (l) =>
        l.itemName?.toLowerCase().includes(q) ||
        l.operatorName?.toLowerCase().includes(q) ||
        l.remark?.toLowerCase().includes(q) ||
        l.department?.toLowerCase().includes(q) ||
        l.title?.toLowerCase().includes(q) ||
        l.notes?.toLowerCase().includes(q) ||
        l.performedBy?.toLowerCase().includes(q),
    );
  }
  return list;
}

export function demoCreateRoutineLog(payload) {
  const list = readStore(KEYS.ROUTINE_LOGS, DEMO_INITIAL_ROUTINE_LOGS);
  const created = {
    ...payload,
    id: Date.now(),
    createdAt: new Date().toISOString(),
  };
  list.unshift(created);
  writeStore(KEYS.ROUTINE_LOGS, list);
  return created;
}

export function demoUpdateRoutineLog(id, payload) {
  const list = readStore(KEYS.ROUTINE_LOGS, DEMO_INITIAL_ROUTINE_LOGS);
  const idx = list.findIndex((l) => String(l.id) === String(id));
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...payload };
  writeStore(KEYS.ROUTINE_LOGS, list);
  return list[idx];
}

export function demoDeleteRoutineLog(id) {
  const list = readStore(KEYS.ROUTINE_LOGS, DEMO_INITIAL_ROUTINE_LOGS).filter(
    (l) => String(l.id) !== String(id),
  );
  writeStore(KEYS.ROUTINE_LOGS, list);
  return true;
}

// --- Auth ---
export function demoLogin(identifier) {
  const q = String(identifier || "").trim().toLowerCase();
  const list = readStore(KEYS.EMPLOYEES, DEMO_USERS);
  const found =
    list.find(
      (u) =>
        u.empCode?.toLowerCase() === q ||
        u.username?.toLowerCase() === q ||
        u.email?.toLowerCase() === q,
    ) || list[0];
  return found;
}

// --- Admin Showcase & Operations Parity ---

const ADMIN_READ_ROLES = new Set([
  "ADMIN",
  "IT_MANAGER",
  "IT_HEAD",
  "IT_OFFICER",
  "EXECUTIVE",
  "AUDIT",
]);

const ADMIN_WRITE_ROLES = new Set([
  "ADMIN",
  "IT_MANAGER",
  "IT_HEAD",
  "IT_OFFICER",
  "EXECUTIVE",
]);

const SHOWCASE_SCENARIOS = new Set([
  "FULL_ITGC_SUITE",
  "APPROVAL_BACKLOG",
  "SECURITY_INCIDENT_AUDIT",
]);

function resolveDemoActor(actorOverride = null) {
  if (actorOverride && (actorOverride.roleCode || actorOverride.role)) {
    return actorOverride;
  }
  try {
    const raw = localStorage.getItem("imh_current_user_v1");
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function getDemoActorAccess(actorOverride = null) {
  const actor = resolveDemoActor(actorOverride);
  if (!actor) {
    return { ok: false, status: 401, error: "Authentication required" };
  }
  const roleCode = String(actor.roleCode || actor.role || "REQUESTER")
    .trim()
    .toUpperCase();
  const canRead = ADMIN_READ_ROLES.has(roleCode);
  const canWrite = roleCode !== "AUDIT" && ADMIN_WRITE_ROLES.has(roleCode);
  return {
    ok: true,
    actor,
    roleCode,
    empCode: actor.empCode || actor.empId || "ADMIN",
    empId: actor.id || 109,
    empName: actor.fullName || actor.name || actor.firstNameTh || "System Admin",
    position: actor.position || roleCode,
    canRead,
    canWrite,
  };
}

function buildFourStageApprovals({
  requestId,
  requesterName = "ศิริพร บุญมี",
  submittedAt = "2026-12-10T08:30:00.000Z",
  status = "PENDING_HEAD",
  headApprover = { name: "สมชาย วัฒนกุล", position: "หัวหน้าแผนก", at: "2026-12-10T09:15:00.000Z" },
  itApprover = { name: "ธนกฤต สุวรรณดี", position: "เจ้าหน้าที่สารสนเทศ", at: "2026-12-10T11:00:00.000Z" },
  execApprover = { name: "ดร.สิทธิวัตน์ กำกัดวงษ์", position: "ผู้บริหาร / IT Manager", at: "2026-12-10T14:30:00.000Z" },
  rejectComment = "",
}) {
  const requesterDone = status !== "DRAFT";
  const headApproved = ["PENDING_IT", "IN_PROGRESS", "COMPLETED"].includes(status);
  const itApproved = ["IN_PROGRESS", "COMPLETED"].includes(status);
  const execApproved = status === "COMPLETED";

  return [
    {
      stepOrder: 1,
      stepName: "REQUESTER",
      roleCode: "REQUESTER",
      status: requesterDone ? "APPROVED" : "PENDING",
      approverName: requesterDone ? requesterName : "",
      approverPosition: requesterDone ? "ผู้ยื่นคำขอ" : "",
      decisionTimestamp: requesterDone ? submittedAt : null,
      actedAt: requesterDone ? submittedAt : null,
      digitalSignatureHash: requesterDone
        ? createDemoSignatureHash(`${requestId}:REQUESTER:${submittedAt}`)
        : "",
      comments: requesterDone ? "ยื่นคำขอเข้าสู่ระบบ" : "",
    },
    {
      stepOrder: 2,
      stepName: "DEPT_HEAD",
      roleCode: "DEPT_HEAD",
      status:
        status === "REJECTED" && !headApproved
          ? "REJECTED"
          : headApproved
            ? "APPROVED"
            : "PENDING",
      approverName: headApproved || status === "REJECTED" ? headApprover.name : "",
      approverPosition: headApproved || status === "REJECTED" ? headApprover.position : "",
      decisionTimestamp: headApproved ? headApprover.at : status === "REJECTED" && !headApproved ? headApprover.at : null,
      actedAt: headApproved ? headApprover.at : status === "REJECTED" && !headApproved ? headApprover.at : null,
      digitalSignatureHash: headApproved
        ? createDemoSignatureHash(`${requestId}:DEPT_HEAD:${headApprover.at}`)
        : "",
      comments:
        status === "REJECTED" && !headApproved
          ? rejectComment || "ไม่อนุมัติ"
          : headApproved
            ? "เห็นควรอนุมัติตามความจำเป็นของหน่วยงาน"
            : "",
    },
    {
      stepOrder: 3,
      stepName: "IT_ACTION",
      roleCode: "IT_OFFICER",
      status:
        status === "REJECTED" && headApproved && !itApproved
          ? "REJECTED"
          : itApproved
            ? "APPROVED"
            : headApproved
              ? "PENDING"
              : "WAITING",
      approverName:
        itApproved || (status === "REJECTED" && headApproved && !itApproved)
          ? itApprover.name
          : "",
      approverPosition:
        itApproved || (status === "REJECTED" && headApproved && !itApproved)
          ? itApprover.position
          : "",
      decisionTimestamp:
        itApproved || (status === "REJECTED" && headApproved && !itApproved)
          ? itApprover.at
          : null,
      actedAt:
        itApproved || (status === "REJECTED" && headApproved && !itApproved)
          ? itApprover.at
          : null,
      digitalSignatureHash: itApproved
        ? createDemoSignatureHash(`${requestId}:IT_ACTION:${itApprover.at}`)
        : "",
      comments:
        status === "REJECTED" && headApproved && !itApproved
          ? rejectComment || "ไม่ผ่านเกณฑ์ความปลอดภัย ITGC"
          : itApproved
            ? "ตรวจสอบทางเทคนิคและดำเนินการแล้ว"
            : "",
    },
    {
      stepOrder: 4,
      stepName: "EXECUTIVE",
      roleCode: "EXECUTIVE",
      status:
        status === "REJECTED" && itApproved
          ? "REJECTED"
          : execApproved
            ? "APPROVED"
            : itApproved
              ? "PENDING"
              : "WAITING",
      approverName:
        execApproved || (status === "REJECTED" && itApproved) ? execApprover.name : "",
      approverPosition:
        execApproved || (status === "REJECTED" && itApproved) ? execApprover.position : "",
      decisionTimestamp:
        execApproved || (status === "REJECTED" && itApproved) ? execApprover.at : null,
      actedAt:
        execApproved || (status === "REJECTED" && itApproved) ? execApprover.at : null,
      digitalSignatureHash: execApproved
        ? createDemoSignatureHash(`${requestId}:EXECUTIVE:${execApprover.at}`)
        : "",
      comments:
        status === "REJECTED" && itApproved
          ? rejectComment || "ไม่อนุมัติในขั้นตอนผู้บริหาร"
          : execApproved
            ? "อนุมัติปิดงานเรียบร้อย (ITGC Compliant)"
            : "",
    },
  ];
}

function appendDemoAuditTrail({
  requestId = null,
  formCode = null,
  requestTitle = null,
  requestStatus = null,
  actionType,
  actor = null,
  details = null,
}) {
  const list = readStore(KEYS.AUDIT_TRAILS, DEMO_INITIAL_AUDIT_TRAILS);
  const access = actor ? resolveDemoActor(actor) : resolveDemoActor();
  const nextId = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
  const entry = {
    id: nextId,
    requestId,
    formCode,
    requestTitle,
    requestStatus,
    actionType,
    actorEmpId: access?.id || null,
    actorEmpCode: access?.empCode || access?.empId || "ADMIN",
    actorName: access?.fullName || access?.name || "System Admin",
    ipAddress: "127.0.0.1",
    userAgent: "IMH-Demo-Store/1.0",
    details,
    createdAt: new Date().toISOString(),
  };
  list.unshift(entry);
  writeStore(KEYS.AUDIT_TRAILS, list.slice(0, 300));
  return entry;
}

export function demoGetAssets() {
  return readStore(KEYS.ASSETS, DEMO_ASSETS);
}

export function demoGetAuditTrails(filters = {}, actorOverride = null) {
  const access = getDemoActorAccess(actorOverride);
  if (!access.ok) return access;
  if (!access.canRead) {
    return { ok: false, status: 403, error: "Access denied for Audit Trails" };
  }

  let list = readStore(KEYS.AUDIT_TRAILS, DEMO_INITIAL_AUDIT_TRAILS);
  if (filters.requestId) {
    const reqQ = String(filters.requestId).trim().toLowerCase();
    list = list.filter((e) => String(e.requestId || "").toLowerCase().includes(reqQ));
  }
  if (filters.actionType && filters.actionType !== "ALL") {
    const act = String(filters.actionType).trim().toUpperCase();
    list = list.filter((e) => String(e.actionType || "").toUpperCase() === act);
  }
  if (filters.actorEmpId) {
    list = list.filter(
      (e) =>
        String(e.actorEmpId || "") === String(filters.actorEmpId) ||
        String(e.actorEmpCode || "") === String(filters.actorEmpId),
    );
  }
  const parsedOffset = Number.parseInt(filters.offset, 10);
  const offset = Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0;
  const parsedLimit = Number.parseInt(filters.limit, 10);
  const rawLimit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? parsedLimit : 100;
  const limit = Math.min(200, rawLimit);

  return {
    ok: true,
    status: 200,
    data: list.slice(offset, offset + limit),
  };
}

export function demoGetAdminOverview(actorOverride = null) {
  const access = getDemoActorAccess(actorOverride);
  if (!access.ok) return access;
  if (!access.canRead) {
    return { ok: false, status: 403, error: "Access denied for Admin Showcase" };
  }

  const requests = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  const assets = readStore(KEYS.ASSETS, DEMO_ASSETS);
  const messages = readStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES).filter((m) => !m.isArchived);
  const routineLogs = readStore(KEYS.ROUTINE_LOGS, DEMO_INITIAL_ROUTINE_LOGS);
  const employees = readStore(KEYS.EMPLOYEES, DEMO_USERS);
  const auditTrails = readStore(KEYS.AUDIT_TRAILS, DEMO_INITIAL_AUDIT_TRAILS);

  const formCountMap = {};
  const deptCountMap = {};
  let draft = 0;
  let pendingHead = 0;
  let pendingIt = 0;
  let inProgress = 0;
  let completed = 0;
  let rejected = 0;
  let demoCount = 0;
  let approvalRows = 0;

  for (const r of requests) {
    if (String(r.id || "").startsWith("REQ-9999-")) demoCount += 1;
    if (r.status === "DRAFT") draft += 1;
    else if (r.status === "PENDING_HEAD") pendingHead += 1;
    else if (r.status === "PENDING_IT") pendingIt += 1;
    else if (r.status === "IN_PROGRESS") inProgress += 1;
    else if (r.status === "COMPLETED") completed += 1;
    else if (r.status === "REJECTED") rejected += 1;

    if (r.formCode) {
      formCountMap[r.formCode] = (formCountMap[r.formCode] || 0) + 1;
    }
    if (r.department) {
      deptCountMap[r.department] = (deptCountMap[r.department] || 0) + 1;
    }
    if (Array.isArray(r.approvals)) {
      approvalRows += r.approvals.length;
    }
  }

  const byFormCode = Object.entries(formCountMap)
    .map(([formCode, count]) => ({ formCode, count }))
    .sort((a, b) => a.formCode.localeCompare(b.formCode));

  const byDepartment = DEMO_DEPARTMENTS.map((d) => ({
    code: d.code,
    nameTh: d.nameTh,
    count: deptCountMap[d.nameTh] || 0,
  }));

  const auditActionMap = {};
  for (const a of auditTrails) {
    if (a.actionType) {
      auditActionMap[a.actionType] = (auditActionMap[a.actionType] || 0) + 1;
    }
  }
  const recentActions = Object.entries(auditActionMap).map(([actionType, count]) => ({
    actionType,
    count,
  }));

  const formTableRowCounts = {
    form_001_accounts: formCountMap["IMH-IT-001"] || 0,
    form_002_repairs: formCountMap["IMH-IT-002"] || 0,
    form_003_requests: formCountMap["IMH-IT-003"] || 0,
    form_004_assets: formCountMap["IMH-IT-004"] || 0,
    form_004_asset_items: (formCountMap["IMH-IT-004"] || 0) * 2,
    form_005_reset_passwords: formCountMap["IMH-IT-005"] || 0,
    form_006_media_disposals: formCountMap["IMH-IT-006"] || 0,
    form_007_data_transfers: formCountMap["IMH-IT-007"] || 0,
    form_008_maintenance_checklists: formCountMap["IMH-IT-008"] || 0,
    form_008_checklist_items: (formCountMap["IMH-IT-008"] || 0) * 10,
  };

  const tableCounts = DEMO_TABLE_NAMES.map((table) => {
    let rowCount = 0;
    if (table === "departments") rowCount = DEMO_DEPARTMENTS.length;
    else if (table === "roles") rowCount = DEMO_ROLE_METADATA.length;
    else if (table === "employees") rowCount = employees.length;
    else if (table === "assets") rowCount = assets.length;
    else if (table === "service_requests") rowCount = requests.length;
    else if (table === "approval_workflows") rowCount = approvalRows;
    else if (table === "audit_trails") rowCount = auditTrails.length;
    else if (table === "it_helpdesk_messages") rowCount = messages.length;
    else if (table === "it_routine_logs") rowCount = routineLogs.length;
    else rowCount = formTableRowCounts[table] || 0;
    return { table, rowCount };
  });

  return {
    ok: true,
    status: 200,
    data: {
      runtime: {
        dbClient: "demo",
        nodeEnv: "demo-static",
        standardCode: "ITGC-01",
        fiscalYear: "2569",
        generatedAt: new Date().toISOString(),
      },
      requests: {
        total: requests.length,
        draft,
        pendingApproval: pendingHead + pendingIt,
        pendingHead,
        pendingIt,
        inProgress,
        completed,
        rejected,
        demoCount,
        byFormCode,
        byDepartment,
      },
      assets: {
        total: assets.length,
        active: assets.filter((a) => (a.status || "ACTIVE") === "ACTIVE").length,
        repairing: assets.filter((a) => a.status === "REPAIRING").length,
        disposed: assets.filter((a) => a.status === "DISPOSED").length,
      },
      messages: {
        total: messages.length,
        newCount: messages.filter((m) => m.status === "NEW" || m.status === "OPEN").length,
        inProgressCount: messages.filter((m) => m.status === "IN_PROGRESS").length,
        resolvedCount: messages.filter((m) => m.status === "RESOLVED").length,
      },
      routineLogs: {
        total: routineLogs.length,
        abnormalCount: routineLogs.filter((l) => l.status === "ABNORMAL").length,
      },
      employees: {
        total: employees.length,
        active: employees.filter((e) => e.isActive !== false).length,
        mustChangePassword: employees.filter((e) => Boolean(e.mustChangePassword)).length,
      },
      audit: {
        totalEvents: auditTrails.length,
        recentActions,
      },
      tableCounts,
    },
  };
}

export function demoGetRolesMatrix(actorOverride = null) {
  const access = getDemoActorAccess(actorOverride);
  if (!access.ok) return access;
  if (!access.canRead) {
    return { ok: false, status: 403, error: "Access denied for Roles Matrix" };
  }

  const roles = DEMO_ROLE_METADATA.map((meta) => ({
    roleCode: meta.roleCode,
    roleNameTh: meta.roleNameTh,
    description: meta.description,
    permissions: [...(DEMO_DEFAULT_ROLE_PERMISSIONS[meta.roleCode] || [])],
  }));

  const permissionSet = new Set();
  for (const r of roles) {
    for (const p of r.permissions) permissionSet.add(p);
  }

  return {
    ok: true,
    status: 200,
    data: {
      roles,
      permissionKeys: Array.from(permissionSet),
      currentActor: {
        empCode: access.empCode,
        roleCode: access.roleCode,
        canReadAdminShowcase: access.canRead,
        canWriteAdminShowcase: access.canWrite,
      },
    },
  };
}

function purgeShowcaseRecordsInStore() {
  const reqs = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  const assets = readStore(KEYS.ASSETS, DEMO_ASSETS);
  const msgs = readStore(KEYS.MESSAGES, DEMO_INITIAL_MESSAGES);
  const logs = readStore(KEYS.ROUTINE_LOGS, DEMO_INITIAL_ROUTINE_LOGS);
  const audits = readStore(KEYS.AUDIT_TRAILS, DEMO_INITIAL_AUDIT_TRAILS);

  const nextReqs = reqs.filter((r) => !String(r.id || "").startsWith("REQ-9999-"));
  const nextAssets = assets.filter((a) => !String(a.assetCode || "").startsWith("AST-DEMO-"));
  const nextMsgs = msgs.filter((m) => !String(m.id || "").startsWith("MSG-9999-"));
  const nextLogs = logs.filter(
    (l) =>
      !String(l.itemName || "").startsWith("REQ-9999-") &&
      !String(l.remark || "").includes("[DEMO-SHOWCASE]"),
  );
  const nextAudits = audits.filter((a) => !String(a.requestId || "").startsWith("REQ-9999-"));

  writeStore(KEYS.REQUESTS, nextReqs);
  writeStore(KEYS.ASSETS, nextAssets);
  writeStore(KEYS.MESSAGES, nextMsgs);
  writeStore(KEYS.ROUTINE_LOGS, nextLogs);
  writeStore(KEYS.AUDIT_TRAILS, nextAudits);

  return {
    removed: {
      requests: reqs.length - nextReqs.length,
      assets: assets.length - nextAssets.length,
      messages: msgs.length - nextMsgs.length,
      routineLogs: logs.length - nextLogs.length,
    },
    lists: {
      requests: nextReqs,
      assets: nextAssets,
      messages: nextMsgs,
      routineLogs: nextLogs,
      audits: nextAudits,
    },
  };
}

export function demoSeedScenario(scenario = "FULL_ITGC_SUITE", actorOverride = null) {
  const access = getDemoActorAccess(actorOverride);
  if (!access.ok) return access;
  if (!access.canWrite) {
    return { ok: false, status: 403, error: "Read-only or unauthorized role cannot seed showcase data" };
  }

  const normalizedScenario = String(scenario || "FULL_ITGC_SUITE").trim().toUpperCase();
  if (!SHOWCASE_SCENARIOS.has(normalizedScenario)) {
    return { ok: false, status: 400, error: `Invalid scenario: ${scenario}` };
  }

  const { lists } = purgeShowcaseRecordsInStore();
  const now = new Date().toISOString();

  const buildReq = ({
    id,
    formCode,
    title,
    status,
    department,
    departmentId,
    requesterName = "ศิริพร บุญมี",
    requesterEmpCode = "IMH-5012",
    formData = {},
    rejectComment = "",
  }) => ({
    id,
    requestNo: id,
    formCode,
    title,
    formTitle: title,
    requesterId: 101,
    requesterEmpId: requesterEmpCode,
    requesterEmpCode,
    requesterName,
    department,
    departmentId,
    status,
    createdAt: "2026-12-10T08:30:00.000Z",
    updatedAt: now,
    submittedAt: status === "DRAFT" ? null : "2026-12-10T08:30:00.000Z",
    formData,
    approvals: buildFourStageApprovals({
      requestId: id,
      requesterName,
      status,
      rejectComment,
    }),
  });

  let seededRequests = [];
  let seededAssets = [];
  let seededMessages = [];
  let seededLogs = [];

  if (normalizedScenario === "FULL_ITGC_SUITE") {
    seededRequests = [
      buildReq({
        id: "REQ-9999-001",
        formCode: "IMH-IT-001",
        title: "ขอเปิดบัญชี AD / Email / SmartHealth พนักงานการเงินใหม่",
        status: "PENDING_HEAD",
        department: "แผนกฝ่ายการเงิน",
        departmentId: 5,
        formData: {
          requestType: "NEW_USER",
          firstNameTh: "ศิริพร",
          lastNameTh: "บุญมี",
          department: "แผนกฝ่ายการเงิน",
          services: ["AD_USER", "EMAIL", "WINSPEED"],
          hardwareType: "PC",
        },
      }),
      buildReq({
        id: "REQ-9999-002",
        formCode: "IMH-IT-002",
        title: "แจ้งซ่อมเครื่องพิมพ์ใบเสร็จห้องแลบ (AST-DEMO-02)",
        status: "PENDING_IT",
        department: "แผนกห้องปฏิบัติการแลบ",
        departmentId: 3,
        formData: {
          issueCategory: "HARDWARE",
          assetCode: "AST-DEMO-02",
          problemDetail: "เครื่องพิมพ์ฉลากบาร์โค้ดไม่ฟีดกระดาษ",
        },
      }),
      buildReq({
        id: "REQ-9999-003",
        formCode: "IMH-IT-003",
        title: "ขอติดตั้งระบบ BI Dashboard วิเคราะห์ต้นทุนจัดซื้อ",
        status: "IN_PROGRESS",
        department: "แผนกจัดซื้อ",
        departmentId: 2,
        formData: {
          requestCategory: "SOFTWARE_INSTALL",
          purposeDetails: "ติดตั้ง Power BI Desktop และเชื่อมต่อ Data Mart",
          reasons: "ใช้จัดทำรายงานเปรียบเทียบราคาจัดซื้อประจำเดือน",
        },
      }),
      buildReq({
        id: "REQ-9999-004",
        formCode: "IMH-IT-004",
        title: "ส่งมอบ Notebook Dell Latitude สำหรับงานบัญชี",
        status: "COMPLETED",
        department: "แผนกบัญชี",
        departmentId: 8,
        formData: {
          actionType: "HANDOVER",
          items: [{ itemName: "Dell Latitude 5440", serialNo: "SN-DEMO-01", condition: "ปกติ" }],
        },
      }),
      buildReq({
        id: "REQ-9999-005",
        formCode: "IMH-IT-005",
        title: "ขอ Reset Password บัญชี Active Directory (ล็อคชั่วคราว)",
        status: "PENDING_IT",
        department: "แผนกฝ่ายบุคคล",
        departmentId: 4,
        formData: {
          targetSystem: ["AD_DOMAIN"],
          reason: "ป้อนรหัสผ่านผิดเกิน 5 ครั้งหลังเปลี่ยนเครื่อง",
        },
      }),
      buildReq({
        id: "REQ-9999-006",
        formCode: "IMH-IT-006",
        title: "ขออนุมัติทำลาย HDD เสื่อมสภาพตามเกณฑ์ ITGC-01",
        status: "COMPLETED",
        department: "ฝ่ายสารสนเทศ (IT)",
        departmentId: 10,
        formData: {
          docNo: "MD-9999-001",
          serialNo: "SN-DEMO-04",
          mediaType: "HDD 3.5 SATA",
          disposalMethod: "PHYSICAL_DESTRUCTION",
          reason: "HDD เกิด Bad Sector จากเครื่อง Server เก่า",
        },
      }),
      buildReq({
        id: "REQ-9999-007",
        formCode: "IMH-IT-007",
        title: "ขอโอนย้ายข้อมูลผู้ป่วยออก USB ส่วนตัว (ไม่ผ่าน PDPA)",
        status: "REJECTED",
        department: "แผนกการตลาด",
        departmentId: 9,
        formData: {
          docNo: "DT-9999-001",
          sourceSystem: "HIS Reports",
          destination: "Personal USB Flash Drive",
        },
        rejectComment: "ไม่อนุญาตนำข้อมูลออกผ่าน USB ส่วนตัวตามนโยบาย PDPA/ITGC",
      }),
      buildReq({
        id: "REQ-9999-008",
        formCode: "IMH-IT-008",
        title: "ตรวจเช็ค PM ประจำไตรมาสเครื่อง Workstation ห้องแลบ",
        status: "DRAFT",
        department: "แผนกห้องปฏิบัติการแลบ",
        departmentId: 3,
        formData: {
          pcAssetNo: "AST-DEMO-01",
          deviceType: "Desktop PC",
        },
      }),
    ];
    seededAssets = [
      { id: 9901, assetCode: "AST-DEMO-01", name: "Dell OptiPlex 7020", serialNo: "SN-DEMO-01", department: "แผนกห้องปฏิบัติการแลบ", status: "ACTIVE" },
      { id: 9902, assetCode: "AST-DEMO-02", name: "Epson TM-T82X Receipt Printer", serialNo: "SN-DEMO-02", department: "แผนกห้องปฏิบัติการแลบ", status: "REPAIRING" },
      { id: 9903, assetCode: "AST-DEMO-03", name: "Dell Latitude 5440", serialNo: "SN-DEMO-03", department: "แผนกบัญชี", status: "ACTIVE" },
      { id: 9904, assetCode: "AST-DEMO-04", name: "WD Enterprise HDD 2TB", serialNo: "SN-DEMO-04", department: "ฝ่ายสารสนเทศ (IT)", status: "DISPOSED" },
    ];
    seededMessages = [
      {
        id: "MSG-9999-01",
        subject: "สอบถามสิทธิ์เข้าใช้งานระบบบัญชี Winspeed",
        category: "สิทธิ์การใช้งานระบบ (Access Rights)",
        senderName: "ศิริพร บุญมี",
        senderEmpCode: "IMH-5012",
        department: "แผนกฝ่ายการเงิน",
        status: "NEW",
        createdAt: now,
        updatedAt: now,
        replies: [{ id: "R-9901", sender: "ศิริพร บุญมี", role: "REQUESTER", text: "ขอตรวจสอบสิทธิ์การออกใบแจ้งหนี้", createdAt: now }],
      },
      {
        id: "MSG-9999-02",
        subject: "เครื่องพิมพ์ฉลากห้องแลบติดขัด",
        category: "แจ้งซ่อมอุปกรณ์ (Hardware)",
        senderName: "สมชาย วัฒนกุล",
        senderEmpCode: "IMH-4022",
        department: "แผนกห้องปฏิบัติการแลบ",
        status: "IN_PROGRESS",
        createdAt: now,
        updatedAt: now,
        replies: [{ id: "R-9902", sender: "ธนกฤต ไอที", role: "IT_OFFICER", text: "กำลังเข้าตรวจสอบหัวพิมพ์", createdAt: now }],
      },
      {
        id: "MSG-9999-03",
        subject: "ติดตั้ง VPN สำหรับทำงานนอกสถานที่",
        category: "เครือข่าย / VPN",
        senderName: "นภา รักงาน",
        senderEmpCode: "IMH-3011",
        department: "แผนกฝ่ายบุคคล",
        status: "RESOLVED",
        createdAt: now,
        updatedAt: now,
        replies: [{ id: "R-9903", sender: "ธนกฤต ไอที", role: "IT_OFFICER", text: "ติดตั้งและทดสอบเชื่อมต่อเรียบร้อย", createdAt: now }],
      },
    ];
    seededLogs = [
      {
        id: 9901,
        formCode: "F-COM-001",
        logDate: "2026-12-16",
        logTime: "08:30",
        itemName: "ตรวจห้อง Server ประจำวัน [Showcase]",
        department: "ฝ่ายสารสนเทศ (IT)",
        status: "NORMAL",
        operatorName: "ธนกฤต ไอที",
        remark: "[DEMO-SHOWCASE] Server, UPS และ Switch ทำงานปกติ",
        details: { server_status: "ปกติ", switch_status: "ปกติ", cleanliness_status: "สะอาด" },
        createdAt: now,
      },
      {
        id: 9902,
        formCode: "F-COM-002",
        logDate: "2026-12-16",
        logTime: "09:00",
        itemName: "อุณหภูมิห้อง Data Center [Showcase]",
        department: "ฝ่ายสารสนเทศ (IT)",
        status: "NORMAL",
        operatorName: "ธนกฤต ไอที",
        remark: "[DEMO-SHOWCASE] อุณหภูมิ 20.8°C อยู่ในเกณฑ์",
        details: { temperature_c: "20.8", aircon_status: "ปกติ" },
        createdAt: now,
      },
      {
        id: 9903,
        formCode: "F-COM-003",
        logDate: "2026-12-16",
        logTime: "01:00",
        itemName: "HIS Nightly Backup [Showcase]",
        department: "ฝ่ายสารสนเทศ (IT)",
        status: "NORMAL",
        operatorName: "สุรศักดิ์ ดูแลระบบ",
        remark: "[DEMO-SHOWCASE] Backup เสร็จสมบูรณ์",
        details: { job_name: "HIS-PROD-NIGHTLY", backup_status: "SUCCESS", file_size_gb: "62.4", storage_path: "192.168.3.20/Backup" },
        createdAt: now,
      },
      {
        id: 9904,
        formCode: "F-COM-006",
        logDate: "2026-12-16",
        logTime: "10:15",
        itemName: "ตรวจสอบ Firewall & VPN [Showcase]",
        department: "ฝ่ายสารสนเทศ (IT)",
        status: "NORMAL",
        operatorName: "ธนกฤต ไอที",
        remark: "[DEMO-SHOWCASE] CPU 18%, Memory 42%, Link ปกติ",
        details: { cpu_usage_pct: "18", memory_usage_pct: "42", link_status: "ปกติ", vpn_status: "ปกติ" },
        createdAt: now,
      },
      ...seededRequests
        .filter((r) => r.status !== "DRAFT")
        .map((r, i) => ({
          id: 9920 + i,
          formCode: "F-COM-008",
          logDate: "2026-12-16",
          logTime: "10:30",
          itemName: r.id,
          department: r.department,
          status: r.status === "COMPLETED" ? "NORMAL" : "PENDING",
          operatorName: "ธนกฤต ไอที",
          remark: `[DEMO-SHOWCASE] Auto-sync ${r.formCode}: ${r.title}`,
          details: {
            service_status: r.status === "COMPLETED" ? "เรียบร้อย" : "รอดำเนินการ",
            issue_description: r.title,
            solution_description: r.status === "COMPLETED" ? "ดำเนินการเสร็จสิ้น" : "อยู่ระหว่างดำเนินการ",
          },
          createdAt: now,
        })),
    ];
  } else if (normalizedScenario === "APPROVAL_BACKLOG") {
    const deptPairs = [
      { dept: "แผนกฝ่ายการเงิน", deptId: 5, status: "PENDING_HEAD", formCode: "IMH-IT-001" },
      { dept: "แผนกห้องปฏิบัติการแลบ", deptId: 3, status: "PENDING_HEAD", formCode: "IMH-IT-002" },
      { dept: "แผนกบัญชี", deptId: 8, status: "PENDING_IT", formCode: "IMH-IT-003" },
      { dept: "แผนกการตลาด", deptId: 9, status: "PENDING_IT", formCode: "IMH-IT-004" },
      { dept: "แผนกจัดซื้อ", deptId: 2, status: "IN_PROGRESS", formCode: "IMH-IT-003" },
      { dept: "แผนกฝ่ายการเงิน", deptId: 5, status: "IN_PROGRESS", formCode: "IMH-IT-005" },
    ];
    seededRequests = deptPairs.map((item, idx) =>
      buildReq({
        id: `REQ-9999-00${idx + 1}`,
        formCode: item.formCode,
        title: `คำขอค้างพิจารณา #${idx + 1} (${item.dept})`,
        status: item.status,
        department: item.dept,
        departmentId: item.deptId,
      }),
    );
    seededMessages = [
      {
        id: "MSG-9999-01",
        subject: "เร่งรัดการอนุมัติสิทธิ์แผนกการเงิน",
        category: "สิทธิ์การใช้งานระบบ (Access Rights)",
        senderName: "ศิริพร บุญมี",
        senderEmpCode: "IMH-5012",
        department: "แผนกฝ่ายการเงิน",
        status: "NEW",
        createdAt: now,
        updatedAt: now,
        replies: [{ id: "R-9911", sender: "ศิริพร บุญมี", role: "REQUESTER", text: "ขอติดตามสถานะคำขอ", createdAt: now }],
      },
      {
        id: "MSG-9999-02",
        subject: "ติดตามงานติดตั้งโปรแกรมจัดซื้อ",
        category: "บริการด้านซอฟต์แวร์",
        senderName: "สมชาย วัฒนกุล",
        senderEmpCode: "IMH-4022",
        department: "แผนกจัดซื้อ",
        status: "IN_PROGRESS",
        createdAt: now,
        updatedAt: now,
        replies: [{ id: "R-9912", sender: "ธนกฤต ไอที", role: "IT_OFFICER", text: "กำลังดำเนินการในคิว", createdAt: now }],
      },
    ];
  } else if (normalizedScenario === "SECURITY_INCIDENT_AUDIT") {
    seededRequests = [
      buildReq({
        id: "REQ-9999-001",
        formCode: "IMH-IT-005",
        title: "รีเซ็ตรหัสผ่านเร่งด่วนหลังตรวจพบการล็อคบัญชี VPN",
        status: "PENDING_IT",
        department: "แผนกฝ่ายการเงิน",
        departmentId: 5,
        formData: { targetSystem: ["VPN", "AD_DOMAIN"], reason: "Suspected failed login attempts" },
      }),
      buildReq({
        id: "REQ-9999-002",
        formCode: "IMH-IT-006",
        title: "ทำลายสื่อบันทึกข้อมูล SSD ที่เก็บสำเนาเวชระเบียน",
        status: "COMPLETED",
        department: "ฝ่ายสารสนเทศ (IT)",
        departmentId: 10,
        formData: { docNo: "MD-9999-001", serialNo: "SN-DEMO-01", disposalMethod: "DEGAUSS_AND_SHRED" },
      }),
      buildReq({
        id: "REQ-9999-003",
        formCode: "IMH-IT-007",
        title: "โอนย้ายข้อมูล PDPA ไปยังอุปกรณ์พกพาภายนอก",
        status: "REJECTED",
        department: "แผนกการตลาด",
        departmentId: 9,
        formData: { docNo: "DT-9999-001", destination: "External HDD", pdpaCheck: false },
        rejectComment: "ไม่ผ่านการประเมินความปลอดภัย PDPA",
      }),
      buildReq({
        id: "REQ-9999-004",
        formCode: "IMH-IT-001",
        title: "ขอเปิดสิทธิ์ VPN สำหรับผู้ตรวจสอบภายนอก (Time-bound)",
        status: "PENDING_IT",
        department: "แผนกประมวล",
        departmentId: 6,
        formData: { services: ["VPN"], reason: "External Audit Inspection Window" },
      }),
      buildReq({
        id: "REQ-9999-005",
        formCode: "IMH-IT-008",
        title: "ตรวจประเมิน Security Patch & Endpoint Compliance",
        status: "COMPLETED",
        department: "ฝ่ายสารสนเทศ (IT)",
        departmentId: 10,
        formData: { pcAssetNo: "AST-DEMO-02", checkResult: "PASS" },
      }),
    ];
    seededAssets = [
      { id: 9901, assetCode: "AST-DEMO-01", name: "Encrypted SSD Media Vault", serialNo: "SN-DEMO-01", department: "ฝ่ายสารสนเทศ (IT)", status: "DISPOSED" },
      { id: 9902, assetCode: "AST-DEMO-02", name: "Security Audit Terminal", serialNo: "SN-DEMO-02", department: "ฝ่ายสารสนเทศ (IT)", status: "ACTIVE" },
    ];
    seededLogs = [
      {
        id: 9905,
        formCode: "F-COM-005",
        logDate: "2026-12-16",
        logTime: "09:10",
        itemName: "Endpoint Antivirus Security Scan [Showcase]",
        department: "ฝ่ายสารสนเทศ (IT)",
        status: "ABNORMAL",
        operatorName: "ธนกฤต ไอที",
        remark: "[DEMO-SHOWCASE] ตรวจพบไฟล์ต้องสงสัย 1 เครื่อง และกักกันเรียบร้อย",
        details: { itemName: "PC แผนกการเงิน", update_status: "อัปเดตล่าสุด", scan_result: "พบภัยคุกคาม", action_taken: "Quarantined" },
        createdAt: now,
      },
      {
        id: 9906,
        formCode: "F-COM-006",
        logDate: "2026-12-16",
        logTime: "09:30",
        itemName: "Firewall Intrusion Check [Showcase]",
        department: "ฝ่ายสารสนเทศ (IT)",
        status: "NORMAL",
        operatorName: "สุรศักดิ์ ดูแลระบบ",
        remark: "[DEMO-SHOWCASE] ตรวจสอบ VPN & Intrusion Prevention ปกติ",
        details: { cpu_usage_pct: "24", memory_usage_pct: "51", link_status: "ปกติ", vpn_status: "ปกติ" },
        createdAt: now,
      },
      {
        id: 9907,
        formCode: "F-COM-007",
        logDate: "2026-12-16",
        logTime: "10:00",
        itemName: "Firewall 90-Day Log Archive [Showcase]",
        department: "ฝ่ายสารสนเทศ (IT)",
        status: "NORMAL",
        operatorName: "สุรศักดิ์ ดูแลระบบ",
        remark: "[DEMO-SHOWCASE] สำรอง Traffic Log ตาม พ.ร.บ.คอมพิวเตอร์",
        details: { log_range: "2026-12-01 ถึง 2026-12-16", exported_file_name: "fw_audit_9999.tar.gz", storage_path: "/Archive/Log_Firewall_90days" },
        createdAt: now,
      },
    ];
  }

  writeStore(KEYS.REQUESTS, [...seededRequests, ...lists.requests]);
  writeStore(KEYS.ASSETS, [...seededAssets, ...lists.assets]);
  writeStore(KEYS.MESSAGES, [...seededMessages, ...lists.messages]);
  writeStore(KEYS.ROUTINE_LOGS, [...seededLogs, ...lists.routineLogs]);

  appendDemoAuditTrail({
    actionType: "DEMO_SEED",
    actor: access.actor,
    details: {
      scenario: normalizedScenario,
      seeded: {
        requests: seededRequests.length,
        assets: seededAssets.length,
        messages: seededMessages.length,
        routineLogs: seededLogs.length,
      },
    },
  });

  const overviewRes = demoGetAdminOverview(access.actor);
  return {
    ok: true,
    status: 200,
    data: {
      scenario: normalizedScenario,
      seeded: {
        requests: seededRequests.length,
        assets: seededAssets.length,
        messages: seededMessages.length,
        routineLogs: seededLogs.length,
      },
      requestIds: seededRequests.map((r) => r.id),
      overview: overviewRes.data,
    },
  };
}

export function demoResetScenario(actorOverride = null) {
  const access = getDemoActorAccess(actorOverride);
  if (!access.ok) return access;
  if (!access.canWrite) {
    return { ok: false, status: 403, error: "Read-only or unauthorized role cannot reset showcase data" };
  }

  const { removed } = purgeShowcaseRecordsInStore();

  appendDemoAuditTrail({
    actionType: "DEMO_RESET",
    actor: access.actor,
    details: { removed },
  });

  const overviewRes = demoGetAdminOverview(access.actor);
  return {
    ok: true,
    status: 200,
    data: {
      removed,
      overview: overviewRes.data,
    },
  };
}

export function demoAdvanceRequest(id, payload = {}, actorOverride = null) {
  const access = getDemoActorAccess(actorOverride);
  if (!access.ok) return access;
  if (!access.canWrite) {
    return { ok: false, status: 403, error: "Read-only or unauthorized role cannot advance requests" };
  }

  const list = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) {
    return { ok: false, status: 404, error: `Request ${id} not found` };
  }

  const req = { ...list[idx] };
  const status = String(req.status || "").toUpperCase();
  if (["DRAFT", "COMPLETED", "REJECTED"].includes(status)) {
    return { ok: false, status: 400, error: `Request ${id} in status ${status} cannot be advanced` };
  }

  const completeImmediately = Boolean(payload?.completeImmediately);
  let stepName = "IT_ACTION";
  let nextStatus = "COMPLETED";

  if (status === "PENDING_HEAD") {
    if (access.roleCode === "IT_OFFICER") {
      return { ok: false, status: 403, error: "IT_OFFICER cannot approve PENDING_HEAD requests" };
    }
    stepName = "DEPT_HEAD";
    nextStatus = completeImmediately ? "COMPLETED" : "PENDING_IT";
  } else if (status === "PENDING_IT") {
    stepName = "IT_ACTION";
    nextStatus = completeImmediately ? "COMPLETED" : "IN_PROGRESS";
  } else if (status === "IN_PROGRESS") {
    stepName = access.roleCode === "IT_OFFICER" ? "IT_ACTION" : "EXECUTIVE";
    nextStatus = "COMPLETED";
  }

  const now = new Date().toISOString();
  const sigHash = createDemoSignatureHash(`${id}:${stepName}:${access.empCode}:${now}`);
  const comment = String(payload?.comments || payload?.comment || "").trim() || "อนุมัติและดำเนินการตามขั้นตอน";

  const approvals = Array.isArray(req.approvals) ? [...req.approvals] : [];
  const stepIdx = approvals.findIndex((s) => s.stepName === stepName);
  const updatedStep = {
    stepOrder: stepIdx >= 0 ? approvals[stepIdx].stepOrder : approvals.length + 1,
    stepName,
    roleCode: access.roleCode,
    status: "APPROVED",
    approverName: access.empName,
    approverPosition: access.position,
    approverRole: access.roleCode,
    decisionTimestamp: now,
    actedAt: now,
    digitalSignatureHash: sigHash,
    comments: comment,
  };

  if (stepIdx >= 0) {
    approvals[stepIdx] = updatedStep;
  } else {
    approvals.push(updatedStep);
  }

  const nextStepName =
    nextStatus === "PENDING_IT"
      ? "IT_ACTION"
      : nextStatus === "IN_PROGRESS"
        ? "EXECUTIVE"
        : null;
  if (nextStepName) {
    const nextIdx = approvals.findIndex((s) => s.stepName === nextStepName);
    if (nextIdx >= 0 && approvals[nextIdx].status === "WAITING") {
      approvals[nextIdx] = { ...approvals[nextIdx], status: "PENDING" };
    }
  }

  const updatedReq = {
    ...req,
    status: nextStatus,
    approvals,
    updatedAt: now,
  };
  list[idx] = updatedReq;
  writeStore(KEYS.REQUESTS, list);

  appendDemoAuditTrail({
    requestId: updatedReq.id,
    formCode: updatedReq.formCode,
    requestTitle: updatedReq.title,
    requestStatus: updatedReq.status,
    actionType: "APPROVE",
    actor: access.actor,
    details: {
      previousStatus: status,
      newStatus: nextStatus,
      stepName,
      digitalSignatureHash: sigHash,
      comments: comment,
    },
  });

  return { ok: true, status: 200, data: updatedReq };
}

export function demoBulkTriageRequests(payload = {}, actorOverride = null) {
  const access = getDemoActorAccess(actorOverride);
  if (!access.ok) return access;
  if (!access.canWrite) {
    return { ok: false, status: 403, error: "Read-only or unauthorized role cannot perform bulk triage" };
  }

  const requestIds = Array.isArray(payload.requestIds) ? payload.requestIds : [];
  const action = String(payload.action || "").trim().toUpperCase();
  const comment =
    payload.comment !== undefined && payload.comment !== null
      ? String(payload.comment).trim()
      : "";
  const completeImmediately = Boolean(payload.completeImmediately);

  if (requestIds.length === 0 || requestIds.length > 50) {
    return { ok: false, status: 400, error: "requestIds must contain between 1 and 50 IDs" };
  }
  if (!["APPROVE", "REJECT"].includes(action)) {
    return { ok: false, status: 400, error: "action must be APPROVE or REJECT" };
  }
  if (action === "REJECT" && !comment) {
    return { ok: false, status: 400, error: "comment is required when action is REJECT" };
  }

  const results = [];
  for (const id of requestIds) {
    if (action === "APPROVE") {
      const listBefore = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
      const targetBefore = listBefore.find((r) => r.id === id);
      const prevStatus = targetBefore?.status || null;
      const res = demoAdvanceRequest(
        id,
        { completeImmediately, comments: comment || "อนุมัติแบบกลุ่ม (Bulk Triage)" },
        access.actor,
      );
      if (res.ok) {
        results.push({
          id,
          ok: true,
          previousStatus: prevStatus,
          newStatus: res.data.status,
        });
      } else {
        results.push({ id, ok: false, error: res.error });
      }
    } else {
      const list = readStore(KEYS.REQUESTS, DEMO_INITIAL_REQUESTS);
      const idx = list.findIndex((r) => r.id === id);
      if (idx < 0) {
        results.push({ id, ok: false, error: `Request ${id} not found` });
        continue;
      }
      const req = list[idx];
      const currentStatus = String(req.status || "").toUpperCase();
      if (["DRAFT", "COMPLETED", "REJECTED"].includes(currentStatus)) {
        results.push({ id, ok: false, error: `Request ${id} in status ${req.status} cannot be rejected` });
        continue;
      }
      if (access.roleCode === "IT_OFFICER" && currentStatus === "PENDING_HEAD") {
        results.push({ id, ok: false, error: "IT_OFFICER cannot reject PENDING_HEAD requests" });
        continue;
      }
      const prevStatus = req.status;
      const now = new Date().toISOString();
      const stepName =
        prevStatus === "PENDING_HEAD"
          ? "DEPT_HEAD"
          : prevStatus === "PENDING_IT"
            ? "IT_ACTION"
            : "EXECUTIVE";
      const sigHash = createDemoSignatureHash(`${id}:REJECT:${access.empCode}:${now}`);
      const approvals = Array.isArray(req.approvals) ? [...req.approvals] : [];
      const sIdx = approvals.findIndex((s) => s.stepName === stepName);
      const rejectEntry = {
        stepOrder: sIdx >= 0 ? approvals[sIdx].stepOrder : approvals.length + 1,
        stepName,
        roleCode: access.roleCode,
        status: "REJECTED",
        approverName: access.empName,
        approverPosition: access.position,
        approverRole: access.roleCode,
        decisionTimestamp: now,
        actedAt: now,
        digitalSignatureHash: sigHash,
        comments: comment,
      };
      if (sIdx >= 0) approvals[sIdx] = rejectEntry;
      else approvals.push(rejectEntry);

      const updatedReq = {
        ...req,
        status: "REJECTED",
        rejectionReason: comment,
        approvals,
        updatedAt: now,
      };
      list[idx] = updatedReq;
      writeStore(KEYS.REQUESTS, list);

      appendDemoAuditTrail({
        requestId: updatedReq.id,
        formCode: updatedReq.formCode,
        requestTitle: updatedReq.title,
        requestStatus: "REJECTED",
        actionType: "REJECT",
        actor: access.actor,
        details: { previousStatus: prevStatus, newStatus: "REJECTED", comments: comment },
      });

      results.push({
        id,
        ok: true,
        previousStatus: prevStatus,
        newStatus: "REJECTED",
      });
    }
  }

  const succeededCount = results.filter((r) => r.ok).length;
  const failedCount = results.length - succeededCount;

  appendDemoAuditTrail({
    actionType: "ADMIN_BULK_TRIAGE",
    actor: access.actor,
    details: {
      action,
      totalRequested: requestIds.length,
      succeededCount,
      failedCount,
      comment,
    },
  });

  return {
    ok: true,
    status: 200,
    data: {
      action,
      totalRequested: requestIds.length,
      succeededCount,
      failedCount,
      results,
    },
  };
}
