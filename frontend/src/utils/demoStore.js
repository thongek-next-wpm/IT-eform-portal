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
};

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
    permissions: ["create_request", "view_own_requests"],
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
    permissions: ["create_request", "approve_department"],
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
    permissions: ["create_request", "view_hr"],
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
    permissions: ["create_request", "process_it", "view_all_requests"],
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
    permissions: ["create_request", "approve_it", "manage_users", "view_all_requests"],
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
    permissions: ["create_request", "approve_it", "approve_executive", "manage_users", "view_all_requests"],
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
    permissions: ["approve_executive", "view_all_requests"],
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
    permissions: ["view_all_requests", "view_audit"],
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
    permissions: ["create_request", "approve_it", "approve_executive", "manage_users", "view_all_requests"],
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
    title: "ตรวจเช็คสถานะ Server ห้อง Data Center ประจำวัน",
    status: "NORMAL",
    performedBy: "ธนกฤต ไอที",
    notes: "อุณหภูมิห้อง 21.5°C, UPS 100%, RAID Status Healthy",
    createdAt: "2026-12-06T08:30:00.000Z",
  },
  {
    id: 2,
    formCode: "F-COM-002",
    logDate: "2026-12-06",
    title: "ตรวจสอบการสำรองข้อมูล (Daily Backup Verification)",
    status: "NORMAL",
    performedBy: "สุรศักดิ์ ดูแลระบบ",
    notes: "HIS & Accounting DB Backup สำเร็จ 100% (NAS + Offsite)",
    createdAt: "2026-12-06T09:00:00.000Z",
  },
  {
    id: 3,
    formCode: "F-COM-003",
    logDate: "2026-12-05",
    title: "ตรวจสอบ Antivirus & Windows Patch Management",
    status: "NORMAL",
    performedBy: "ธนกฤต ไอที",
    notes: "อัปเดต Signature ครบทุกเครื่องลูกข่าย 142 เครื่อง",
    createdAt: "2026-12-05T16:00:00.000Z",
  },
];

export const DEMO_ASSETS = [
  { id: 1, assetCode: "IMH-PC-012", name: "Dell OptiPlex 7010", department: "แผนกห้องปฏิบัติการแลบ", serialNo: "DL7010-0012" },
  { id: 2, assetCode: "IMH-PC-084", name: "HP ProDesk 400 G9", department: "แผนกบัญชี", serialNo: "HP400-0084" },
  { id: 3, assetCode: "IMH-NB-021", name: "Dell Latitude 5440", department: "แผนกการตลาด", serialNo: "DL5440-99218" },
];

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
