(function () {
  var SVG_NS = "http://www.w3.org/2000/svg";

  var TABLE_LABELS_TH = {
    departments: "แผนกในโรงพยาบาล",
    roles: "สิทธิ์ผู้ใช้งาน",
    employees: "รายชื่อพนักงาน",
    assets: "ทะเบียนอุปกรณ์ไอที",
    service_requests: "ติดตามตรวจ Audit / รายการคำขอ",
    form_001_accounts: "ฟอร์ม 001: ขอใช้คอมและรหัสผ่าน",
    form_002_repairs: "ฟอร์ม 002: แจ้งซ่อมอุปกรณ์",
    form_003_requests: "ฟอร์ม 003: ร้องขอดำเนินการ IT",
    form_004_assets: "ฟอร์ม 004: รับ-คืนทรัพย์สิน",
    form_004_asset_items: "ฟอร์ม 004: รายการอุปกรณ์ที่รับ-คืน",
    form_005_reset_passwords: "ฟอร์ม 005: ขอรีเซ็ตรหัสผ่าน",
    form_006_media_disposals: "ฟอร์ม 006: ขอทำลายสื่อเก็บข้อมูล",
    form_007_data_transfers: "ฟอร์ม 007: ขอโอนย้ายข้อมูล",
    form_008_maintenance_checklists: "ฟอร์ม 008: ตรวจเช็กคอมพิวเตอร์",
    form_008_checklist_items: "ฟอร์ม 008: รายการตรวจ 10 ข้อ",
    approval_workflows: "ประวัติขั้นตอนอนุมัติ",
    audit_trails: "บันทึกการใช้งานระบบ",
    it_helpdesk_messages: "กล่องข้อความติดต่อ IT",
    it_routine_logs: "บันทึกงานประจำ IT (F-COM)",
  };

  var TABLE_META = {
    departments: { icon: "building", tone: "tone-blue" },
    roles: { icon: "shield", tone: "tone-violet" },
    employees: { icon: "users", tone: "tone-teal" },
    assets: { icon: "laptop", tone: "tone-indigo" },
    service_requests: { icon: "inbox", tone: "tone-amber" },
    form_001_accounts: { icon: "userPlus", tone: "tone-blue" },
    form_002_repairs: { icon: "wrench", tone: "tone-rose" },
    form_003_requests: { icon: "fileText", tone: "tone-indigo" },
    form_004_assets: { icon: "package", tone: "tone-amber" },
    form_004_asset_items: { icon: "list", tone: "tone-amber" },
    form_005_reset_passwords: { icon: "key", tone: "tone-violet" },
    form_006_media_disposals: { icon: "disc", tone: "tone-rose" },
    form_007_data_transfers: { icon: "transfer", tone: "tone-teal" },
    form_008_maintenance_checklists: {
      icon: "clipboardCheck",
      tone: "tone-green",
    },
    form_008_checklist_items: { icon: "checkSquare", tone: "tone-green" },
    approval_workflows: { icon: "badgeCheck", tone: "tone-green" },
    audit_trails: { icon: "history", tone: "tone-slate" },
    it_helpdesk_messages: { icon: "inbox", tone: "tone-blue" },
    it_routine_logs: { icon: "clipboardCheck", tone: "tone-teal" },
  };

  var TABLE_GROUPS = [
    {
      id: "master",
      title: "ข้อมูลหลักระบบ",
      titleEn: "Master Data",
      icon: "building",
      tone: "tone-blue",
      tables: ["departments", "roles", "employees", "assets"],
    },
    {
      id: "tracking",
      title: "ติดตามคำขอและอนุมัติ",
      titleEn: "Requests & Approvals",
      icon: "inbox",
      tone: "tone-amber",
      tables: [
        "service_requests",
        "approval_workflows",
        "audit_trails",
        "it_helpdesk_messages",
        "it_routine_logs",
      ],
    },
    {
      id: "forms_service",
      title: "ฟอร์มขอบริการ / ซ่อม",
      titleEn: "Service & Repair Forms",
      icon: "wrench",
      tone: "tone-indigo",
      tables: [
        "form_001_accounts",
        "form_002_repairs",
        "form_003_requests",
        "form_004_assets",
      ],
    },
    {
      id: "forms_security",
      title: "ฟอร์มรหัส / ข้อมูล / ตรวจ",
      titleEn: "Security & Audit Forms",
      icon: "shield",
      tone: "tone-teal",
      tables: [
        "form_005_reset_passwords",
        "form_006_media_disposals",
        "form_007_data_transfers",
        "form_008_maintenance_checklists",
      ],
    },
  ];

  var ICON_SHAPES = {
    building: [
      {
        tag: "rect",
        attrs: { x: "4", y: "2", width: "16", height: "20", rx: "2" },
      },
      { tag: "path", attrs: { d: "M9 22v-4h6v4" } },
      {
        tag: "path",
        attrs: {
          d: "M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01",
        },
      },
    ],
    shield: [
      {
        tag: "path",
        attrs: { d: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
      },
      { tag: "path", attrs: { d: "m9 12 2 2 4-4" } },
    ],
    users: [
      {
        tag: "path",
        attrs: { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" },
      },
      { tag: "circle", attrs: { cx: "9", cy: "7", r: "4" } },
      { tag: "path", attrs: { d: "M22 21v-2a4 4 0 0 0-3-3.87" } },
      { tag: "path", attrs: { d: "M16 3.13a4 4 0 0 1 0 7.75" } },
    ],
    laptop: [
      {
        tag: "path",
        attrs: {
          d: "M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16",
        },
      },
    ],
    inbox: [
      {
        tag: "polyline",
        attrs: { points: "22 12 16 12 14 15 10 15 8 12 2 12" },
      },
      {
        tag: "path",
        attrs: {
          d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
        },
      },
    ],
    userPlus: [
      {
        tag: "path",
        attrs: { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" },
      },
      { tag: "circle", attrs: { cx: "9", cy: "7", r: "4" } },
      { tag: "line", attrs: { x1: "19", y1: "8", x2: "19", y2: "14" } },
      { tag: "line", attrs: { x1: "22", y1: "11", x2: "16", y2: "11" } },
    ],
    wrench: [
      {
        tag: "path",
        attrs: {
          d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",
        },
      },
    ],
    fileText: [
      {
        tag: "path",
        attrs: {
          d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z",
        },
      },
      { tag: "polyline", attrs: { points: "14 2 14 8 20 8" } },
      { tag: "line", attrs: { x1: "16", y1: "13", x2: "8", y2: "13" } },
      { tag: "line", attrs: { x1: "16", y1: "17", x2: "8", y2: "17" } },
    ],
    package: [
      {
        tag: "path",
        attrs: {
          d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",
        },
      },
      { tag: "path", attrs: { d: "m3.3 7 8.7 5 8.7-5" } },
      { tag: "path", attrs: { d: "M12 22V12" } },
    ],
    list: [
      { tag: "line", attrs: { x1: "8", y1: "6", x2: "21", y2: "6" } },
      { tag: "line", attrs: { x1: "8", y1: "12", x2: "21", y2: "12" } },
      { tag: "line", attrs: { x1: "8", y1: "18", x2: "21", y2: "18" } },
      { tag: "line", attrs: { x1: "3", y1: "6", x2: "3.01", y2: "6" } },
      { tag: "line", attrs: { x1: "3", y1: "12", x2: "3.01", y2: "12" } },
      { tag: "line", attrs: { x1: "3", y1: "18", x2: "3.01", y2: "18" } },
    ],
    key: [
      { tag: "circle", attrs: { cx: "7.5", cy: "15.5", r: "5.5" } },
      { tag: "path", attrs: { d: "m21 2-9.6 9.6" } },
      { tag: "path", attrs: { d: "m15.5 7.5 3 3L22 7l-3-3" } },
    ],
    disc: [
      { tag: "circle", attrs: { cx: "12", cy: "12", r: "9" } },
      { tag: "circle", attrs: { cx: "12", cy: "12", r: "2.5" } },
    ],
    transfer: [
      { tag: "path", attrs: { d: "m16 3 4 4-4 4" } },
      { tag: "path", attrs: { d: "M20 7H4" } },
      { tag: "path", attrs: { d: "m8 21-4-4 4-4" } },
      { tag: "path", attrs: { d: "M4 17h16" } },
    ],
    clipboardCheck: [
      {
        tag: "rect",
        attrs: { x: "8", y: "2", width: "8", height: "4", rx: "1" },
      },
      {
        tag: "path",
        attrs: {
          d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
        },
      },
      { tag: "path", attrs: { d: "m9 14 2 2 4-4" } },
    ],
    checkSquare: [
      { tag: "polyline", attrs: { points: "9 11 12 14 22 4" } },
      {
        tag: "path",
        attrs: {
          d: "M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
        },
      },
    ],
    badgeCheck: [
      {
        tag: "path",
        attrs: {
          d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z",
        },
      },
      { tag: "path", attrs: { d: "m9 12 2 2 4-4" } },
    ],
    history: [
      {
        tag: "path",
        attrs: { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" },
      },
      { tag: "path", attrs: { d: "M3 3v5h5" } },
      { tag: "path", attrs: { d: "M12 7v5l4 2" } },
    ],
    pencil: [
      {
        tag: "path",
        attrs: { d: "M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" },
      },
    ],
    trash: [
      { tag: "path", attrs: { d: "M3 6h18" } },
      { tag: "path", attrs: { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" } },
      { tag: "path", attrs: { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" } },
    ],
    plus: [
      { tag: "circle", attrs: { cx: "12", cy: "12", r: "10" } },
      { tag: "line", attrs: { x1: "12", y1: "8", x2: "12", y2: "16" } },
      { tag: "line", attrs: { x1: "8", y1: "12", x2: "16", y2: "12" } },
    ],
    checkCircle: [
      { tag: "circle", attrs: { cx: "12", cy: "12", r: "10" } },
      { tag: "path", attrs: { d: "m9 12 2 2 4-4" } },
    ],
    sliders: [
      { tag: "line", attrs: { x1: "4", y1: "21", x2: "4", y2: "14" } },
      { tag: "line", attrs: { x1: "4", y1: "10", x2: "4", y2: "3" } },
      { tag: "line", attrs: { x1: "12", y1: "21", x2: "12", y2: "12" } },
      { tag: "line", attrs: { x1: "12", y1: "8", x2: "12", y2: "3" } },
      { tag: "line", attrs: { x1: "20", y1: "21", x2: "20", y2: "16" } },
      { tag: "line", attrs: { x1: "20", y1: "12", x2: "20", y2: "3" } },
    ],
    chevronDown: [{ tag: "polyline", attrs: { points: "6 9 12 15 18 9" } }],
    chevronRight: [{ tag: "polyline", attrs: { points: "9 18 15 12 9 6" } }],
    eye: [
      {
        tag: "path",
        attrs: { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" },
      },
      { tag: "circle", attrs: { cx: "12", cy: "12", r: "3" } },
    ],
    eyeOff: [
      {
        tag: "path",
        attrs: {
          d: "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24",
        },
      },
      { tag: "line", attrs: { x1: "1", y1: "1", x2: "23", y2: "23" } },
    ],
  };

  var PASSWORD_COLUMNS = {
    password_hash: true,
    it_password_hash: true,
    temp_password_hash: true,
  };

  var COLUMN_LABELS_TH = {
    id: "ลำดับ",
    code: "รหัสย่อ",
    name_th: "ชื่อภาษาไทย",
    division: "ฝ่าย / สายงาน",
    created_at: "วันที่สร้าง",
    updated_at: "วันที่แก้ไขล่าสุด",
    role_code: "รหัสสิทธิ์",
    role_name_th: "ชื่อสิทธิ์ (ภาษาไทย)",
    description: "คำอธิบาย",
    permissions_json: "สิทธิ์การใช้งานที่เปิดใช้",
    emp_code: "รหัสพนักงาน",
    username: "ชื่อผู้ใช้ (User)",
    password_hash: "รหัสผ่าน (Password)",
    title: "คำนำหน้า / หัวข้อ",
    first_name_th: "ชื่อ (ไทย)",
    last_name_th: "นามสกุล (ไทย)",
    nickname: "ชื่อเล่น",
    first_name_en: "ชื่อ (อังกฤษ)",
    last_name_en: "นามสกุล (อังกฤษ)",
    position: "ตำแหน่ง",
    department_id: "แผนก",
    phone: "เบอร์โทรศัพท์",
    email: "อีเมล",
    role_id: "สิทธิ์ผู้ใช้งาน",
    account_status: "สถานะบัญชี",
    must_change_password: "บังคับตั้งรหัสใหม่เมื่อเข้าระบบ (1=ใช่, 0=ไม่)",
    is_active: "สถานะใช้งาน (1=เปิด, 0=ปิด)",
    asset_code: "รหัสทรัพย์สิน",
    serial_number: "หมายเลขเครื่อง (S/N)",
    serial_no: "หมายเลขเครื่อง (S/N)",
    device_type: "ประเภทอุปกรณ์",
    brand: "ยี่ห้อ",
    model: "รุ่น",
    model_name: "ชื่อรุ่น",
    current_holder_emp_id: "พนักงานผู้ถือครอง",
    status: "สถานะ",
    current_status: "สถานะปัจจุบัน",
    form_code: "รหัสแบบฟอร์ม",
    requester_id: "ผู้ยื่นคำขอ",
    request_id: "เลขที่ใบคำขอ",
    request_date: "วันที่แจ้งขอ",
    start_date: "วันที่เริ่มงาน",
    req_pc: "ขอเครื่อง PC (1/0)",
    req_notebook: "ขอ Notebook (1/0)",
    req_email: "ขออีเมล (1/0)",
    req_internet: "ขออินเทอร์เน็ต (1/0)",
    req_domain_user: "ขอ User เข้าคอม (1/0)",
    req_program: "ขอเข้าโปรแกรมโรงพยาบาล (1/0)",
    req_portal: "ขอเข้าเว็บ IMH-IT Portal (1/0)",
    it_username: "Username ที่กำหนด",
    it_password_hash: "รหัสผ่านเริ่มต้น (เข้ารหัสแล้ว)",
    it_pc_asset_no: "รหัสเครื่องที่จัดให้",
    it_vpn_required: "ต้องการ VPN (1/0)",
    it_smarthealth_user: "ชื่อผู้ใช้ Smart Health",
    it_notes: "หมายเหตุจาก IT",
    issue_computer: "ปัญหาคอมพิวเตอร์ (1/0)",
    issue_program: "ปัญหาโปรแกรม (1/0)",
    issue_internet: "ปัญหาเน็ตเวิร์ก (1/0)",
    issue_phone: "ปัญหาโทรศัพท์ (1/0)",
    issue_other: "ปัญหาอื่น ๆ (1/0)",
    issue_other_desc: "รายละเอียดปัญหาอื่น ๆ",
    problem_description: "อาการผิดปกติที่พบ",
    received_date: "วันที่รับเรื่อง",
    action_date: "วันที่ซ่อม/ดำเนินการ",
    device_code: "รหัสอุปกรณ์",
    repair_status: "ผลการซ่อม",
    claim_shop: "ร้าน/บริษัทที่ส่งเคลม",
    repair_shop: "ร้านซ่อมภายนอก",
    actual_days: "จำนวนวันที่ใช้จริง",
    spare_parts_needed: "ต้องเปลี่ยนอะไหล่ (1/0)",
    spare_parts_details: "รายการอะไหล่",
    cost: "ค่าใช้จ่าย (บาท)",
    it_staff_name: "ชื่อเจ้าหน้าที่ IT ผู้ซ่อม",
    purpose_buy_hw: "ขอซื้ออุปกรณ์ (1/0)",
    purpose_install_sw: "ขอติดตั้งโปรแกรม (1/0)",
    purpose_email: "ขออีเมล (1/0)",
    purpose_internet: "ขออินเทอร์เน็ต (1/0)",
    purpose_phone: "ขอโทรศัพท์ (1/0)",
    purpose_access: "ขอสิทธิ์ระบบ/VPN (1/0)",
    purpose_other: "วัตถุประสงค์อื่น ๆ (1/0)",
    purpose_details: "รายละเอียดสิ่งที่ร้องขอ",
    reasons: "เหตุผลความจำเป็น",
    reason: "สาเหตุ / เหตุผล",
    dept_head_opinion: "ความเห็นหัวหน้าแผนก",
    dept_head_approved: "ผลอนุมัติหัวหน้า (1/0)",
    it_opinion: "ความเห็นฝ่าย IT",
    it_feasible: "ทำได้จริงไหม (1/0)",
    executive_approved: "ผลอนุมัติผู้บริหาร (1/0)",
    transfer_type: "ประเภทรายการ (RECEIVE/RETURN)",
    evidence_photos: "รูปถ่ายหลักฐาน",
    item_no: "ลำดับรายการ",
    item_name: "ชื่ออุปกรณ์",
    brand_model: "ยี่ห้อ / รุ่น",
    peripherals: "อุปกรณ์ต่อพ่วง",
    condition_status: "สภาพอุปกรณ์",
    target_username: "Username ที่ขอรีเซ็ต",
    temp_password_hash: "รหัสผ่านชั่วคราว (เข้ารหัสแล้ว)",
    target_ad: "ระบบ AD (1/0)",
    target_email: "ระบบอีเมล (1/0)",
    target_vpn: "ระบบ VPN (1/0)",
    target_smarthealth: "ระบบ Smart Health (1/0)",
    target_other: "ระบบอื่น ๆ (1/0)",
    doc_no: "เลขที่เอกสาร",
    media_type_hdd: "สื่อ HDD (1/0)",
    media_type_ssd: "สื่อ SSD (1/0)",
    media_type_cd: "แผ่น CD/DVD (1/0)",
    media_type_flash: "Flash Drive (1/0)",
    capacity: "ความจุ",
    original_owner: "ผู้ครอบครองเดิม",
    destruction_method: "วิธีทำลายข้อมูล",
    destruction_other_desc: "ระบุวิธีทำลายอื่น ๆ",
    storage_type_hdd: "เก็บลง HDD (1/0)",
    storage_type_ssd: "เก็บลง SSD (1/0)",
    storage_type_flash: "เก็บลง Flash Drive (1/0)",
    storage_type_other: "เก็บลงสื่ออื่น ๆ (1/0)",
    data_details: "รายละเอียดข้อมูลที่โอนย้าย",
    check_date: "วันที่ตรวจเช็ก",
    overall_result: "ผลตรวจรวม (NORMAL/ABNORMAL)",
    notes: "หมายเหตุเพิ่มเติม",
    is_normal: "ผลตรวจปกติ (1/0)",
    detail: "รายละเอียดที่พบ",
    step_name: "ขั้นตอนอนุมัติ",
    approver_role: "สิทธิ์ผู้อนุมัติ",
    approver_emp_id: "พนักงานผู้อนุมัติ",
    decision_timestamp: "เวลาที่ตัดสินใจ",
    digital_signature_hash: "รหัสลายเซ็นดิจิทัล",
    comments: "ความคิดเห็น / หมายเหตุ",
    action_type: "การกระทำ",
    actor_emp_id: "ผู้ดำเนินการ",
    ip_address: "หมายเลข IP",
    user_agent: "อุปกรณ์ / เบราว์เซอร์",
    details_json: "รายละเอียดเพิ่มเติม",
    category: "หมวดหมู่เรื่อง",
    sender_name: "ชื่อผู้ติดต่อ",
    department: "แผนก / หน่วยงาน",
    message: "ข้อความที่แจ้ง",
    it_note: "บันทึกการแก้ไขจาก IT",
    resolved_by: "ผู้ดำเนินการปิดงาน",
    log_date: "วันที่บันทึก",
    log_time: "เวลา",
    operator_name: "ผู้ตรวจเช็ก / บันทึก",
    verifier_name: "ผู้ทบทวน / รับรอง",
    remark: "หมายเหตุ",
  };

  var EMPLOYEE_STATUS_FILTERS = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "ACTIVE", label: "ใช้งานปกติ" },
    { key: "SUSPENDED", label: "ระงับชั่วคราว" },
    { key: "RESIGNED", label: "ลาออกแล้ว" },
  ];

  var EMPLOYEE_ACCOUNT_STATUS_META = {
    ACTIVE: { label: "ใช้งานปกติ", tone: "log-green" },
    SUSPENDED: { label: "ระงับชั่วคราว", tone: "log-amber" },
    RESIGNED: { label: "ลาออกแล้ว", tone: "log-red" },
  };

  var F_COM_FILTERS = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "F-COM-001", label: "F-COM-001 ห้องเซิร์ฟเวอร์" },
    { key: "F-COM-002", label: "F-COM-002 อุณหภูมิ" },
    { key: "F-COM-003", label: "F-COM-003 Backup" },
    { key: "F-COM-004", label: "F-COM-004 ซ่อมบำรุง 6 ด." },
    { key: "F-COM-005", label: "F-COM-005 Antivirus" },
    { key: "F-COM-006", label: "F-COM-006 Firewall" },
    { key: "F-COM-007", label: "F-COM-007 Log Firewall" },
    { key: "F-COM-008", label: "F-COM-008 โทรศัพท์/Helpdesk" },
  ];

  var REQUEST_STATUS_FILTERS = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "PENDING_HEAD", label: "รอหัวหน้าอนุมัติ" },
    { key: "PENDING_IT", label: "รอฝ่าย IT ตรวจ" },
    { key: "IN_PROGRESS", label: "กำลังดำเนินการ" },
    { key: "COMPLETED", label: "เสร็จสมบูรณ์" },
    { key: "REJECTED", label: "ไม่อนุมัติ" },
    { key: "DRAFT", label: "แบบร่าง" },
  ];

  var REQUEST_STATUS_META = {
    DRAFT: { label: "แบบร่าง", tone: "log-slate" },
    PENDING_HEAD: { label: "รอหัวหน้าอนุมัติ", tone: "log-amber" },
    PENDING_IT: { label: "รอฝ่าย IT ตรวจ", tone: "log-blue" },
    IN_PROGRESS: { label: "กำลังดำเนินการ", tone: "log-blue" },
    COMPLETED: { label: "เสร็จสมบูรณ์", tone: "log-green" },
    REJECTED: { label: "ไม่อนุมัติ", tone: "log-red" },
  };

  var MESSAGE_STATUS_FILTERS = [
    { key: "ALL", label: "ทั้งหมด" },
    { key: "NEW", label: "ข้อความใหม่ (NEW)" },
    { key: "IN_PROGRESS", label: "กำลังดำเนินการ" },
    { key: "RESOLVED", label: "แก้ไขเสร็จสิ้น / ปิดงาน" },
  ];

  var MESSAGE_STATUS_META = {
    NEW: { label: "ข้อความใหม่", tone: "log-red" },
    IN_PROGRESS: { label: "กำลังดำเนินการ", tone: "log-blue" },
    RESOLVED: { label: "แก้ไขเสร็จสิ้น / ปิดงาน", tone: "log-green" },
  };

  var IMH_FORM_OPTIONS = [
    { value: "IMH-IT-001", label: "IMH-IT-001 ขอใช้ User & Password" },
    { value: "IMH-IT-002", label: "IMH-IT-002 แจ้งซ่อม / ปัญหาไอที" },
    { value: "IMH-IT-003", label: "IMH-IT-003 ร้องขอดำเนินการ IT" },
    { value: "IMH-IT-004", label: "IMH-IT-004 รับ-คืนอุปกรณ์ไอที" },
    { value: "IMH-IT-005", label: "IMH-IT-005 Reset Password" },
    { value: "IMH-IT-006", label: "IMH-IT-006 ทำลายสื่อบันทึกข้อมูล" },
    { value: "IMH-IT-007", label: "IMH-IT-007 โอนย้ายข้อมูล" },
    { value: "IMH-IT-008", label: "IMH-IT-008 ตรวจเช็คคอมฯ (PM)" },
  ];

  function getSavedRefreshMs() {
    try {
      var saved = localStorage.getItem("imh_db_autorefresh_ms");
      if (
        saved === "0" ||
        saved === "2000" ||
        saved === "5000" ||
        saved === "10000"
      ) {
        return Number(saved);
      }
    } catch (_err) {
      // ignore storage failure
    }
    return 2000;
  }

  var state = {
    tables: [],
    activeTable: null,
    columns: [],
    rows: [],
    pkColumn: null,
    total: 0,
    limit: 50,
    offset: 0,
    tab: "data",
    search: "",
    employeeStatusFilter: "ALL",
    employeeFilterCounts: null,
    routineFormFilter: "ALL",
    routineFilterCounts: null,
    requestStatusFilter: "ALL",
    requestFilterCounts: null,
    messageStatusFilter: "ALL",
    messageFilterCounts: null,
    reportTarget: null,
    reportSelectedStatus: "",
    isSubmittingReport: false,
    activeDocContext: null,
    modalMode: "create",
    editingPkValue: null,
    deletingPkValue: null,
    lookups: {},
    collapsedGroups: {},
    currentUser: null,
    forcedPwChange: false,
    readOnly: false,
    autoRefreshMs: getSavedRefreshMs(),
    autoRefreshTimer: null,
    isRefreshing: false,
    lastTablesSig: "",
    lastTableDataSig: "",
    viewMode: "home",
    homeSearch: "",
    dashboardData: null,
    lastDashSig: "",
    notifications: [],
    seenNotifKeys: {},
    knownNotifKeys: {},
    notifKnownReady: false,
    lastNotifSig: "",
  };

  var authScreenEl = document.getElementById("auth-screen");
  var appShellEl = document.getElementById("app-shell");
  var loginFormEl = document.getElementById("login-form");
  var loginIdEl = document.getElementById("login-identifier");
  var loginPwEl = document.getElementById("login-password");
  var loginEyeBtn = document.getElementById("login-eye-btn");
  var loginErrorEl = document.getElementById("login-error");
  var userBadgeEl = document.getElementById("user-badge");
  var currentUserNameEl = document.getElementById("current-user-name");
  var currentUserRoleEl = document.getElementById("current-user-role");
  var currentUserDeptEl = document.getElementById("current-user-dept");
  var notifBtnEl = document.getElementById("notif-btn");
  var notifBadgeEl = document.getElementById("notif-badge");
  var notifPanelEl = document.getElementById("notif-panel");
  var notifListEl = document.getElementById("notif-list");
  var notifCountMetaEl = document.getElementById("notif-count-meta");
  var notifMarkAllBtn = document.getElementById("notif-mark-all-btn");
  var dbToastWrapEl = document.getElementById("db-toast-wrap");
  var openSettingsBtn = document.getElementById("open-settings-btn");
  var openPwModalBtn = document.getElementById("open-pw-modal-btn");
  var logoutBtn = document.getElementById("logout-btn");

  var settingsModalEl = document.getElementById("settings-modal");
  var settingsCloseBtn = document.getElementById("settings-close-btn");
  var settingsDoneBtn = document.getElementById("settings-done-btn");
  var settingsRefreshSelectEl = document.getElementById(
    "settings-refresh-interval",
  );
  var settingsSyncNowBtn = document.getElementById("settings-sync-now-btn");

  var pwModalEl = document.getElementById("pw-modal");
  var pwModalTitleEl = document.getElementById("pw-modal-title");
  var pwForceNoticeEl = document.getElementById("pw-force-notice");
  var pwCurrentFieldEl = document.getElementById("pw-current-field");
  var pwFormEl = document.getElementById("pw-form");
  var pwCurrentEl = document.getElementById("pw-current");
  var pwNewEl = document.getElementById("pw-new");
  var pwConfirmEl = document.getElementById("pw-confirm");
  var pwErrorEl = document.getElementById("pw-error");
  var pwCloseBtn = document.getElementById("pw-close-btn");
  var pwCancelBtn = document.getElementById("pw-cancel-btn");
  var pwLogoutBtn = document.getElementById("pw-logout-btn");

  var reportModalEl = document.getElementById("report-modal");
  var reportModalIconEl = document.getElementById("report-modal-icon");
  var reportModalTitleEl = document.getElementById("report-modal-title");
  var reportModalSubtitleEl = document.getElementById("report-modal-subtitle");
  var reportFormEl = document.getElementById("report-form");
  var reportErrorEl = document.getElementById("report-error");
  var reportContextBoxEl = document.getElementById("report-context-box");
  var reportChatWrapEl = document.getElementById("report-chat-wrap");
  var reportChatCountEl = document.getElementById("report-chat-count");
  var reportChatThreadEl = document.getElementById("report-chat-thread");
  var reportStatusLabelEl = document.getElementById("report-status-label");
  var reportChoicesEl = document.getElementById("report-status-choices");
  var reportFormAssignWrapEl = document.getElementById(
    "report-form-assign-wrap",
  );
  var reportFormSuggestBadgeEl = document.getElementById(
    "report-form-suggest-badge",
  );
  var reportFormSelectEl = document.getElementById("report-form-select");
  var reportSendFormBtn = document.getElementById("report-send-form-btn");
  var reportOpenFormBtn = document.getElementById("report-open-form-btn");
  var reportNoteLabelEl = document.getElementById("report-note-label");
  var reportNoteHintEl = document.getElementById("report-note-hint");
  var reportPresetsEl = document.getElementById("report-presets");
  var reportNoteInputEl = document.getElementById("report-note-input");
  var reportActorInputEl = document.getElementById("report-actor-input");
  var reportSubmitBtn = document.getElementById("report-submit-btn");
  var reportSubmitLabelEl = document.getElementById("report-submit-label");
  var reportCloseBtn = document.getElementById("report-close-btn");
  var reportCancelBtn = document.getElementById("report-cancel-btn");

  var tableListEl = document.getElementById("table-list");
  var homeNavBtn = document.getElementById("home-nav-btn");
  var homePanelEl = document.getElementById("home-panel");
  var tableWorkspaceEl = document.getElementById("table-workspace");
  var homeKpiGridEl = document.getElementById("home-kpi-grid");
  var homeQuickGridEl = document.getElementById("home-quick-grid");
  var homeReqBodyEl = document.getElementById("home-requests-body");
  var homeMessagesListEl = document.getElementById("home-messages-list");
  var homeOpenInboxBtn = document.getElementById("home-open-inbox-btn");
  var homeSearchInput = document.getElementById("home-search-input");
  var homeRefreshBtn = document.getElementById("home-refresh-btn");
  var openFrontendLink = document.getElementById("open-frontend-link");
  var toggleAllGroupsBtn = document.getElementById("toggle-all-groups-btn");
  var dbMetaEl = document.getElementById("db-meta");
  var dbMetaTextEl = document.getElementById("db-meta-text");
  var activeIconEl = document.getElementById("active-table-icon");
  var titleEl = document.getElementById("active-table-title");
  var activeCountEl = document.getElementById("active-table-count");
  var readonlyPillEl = document.getElementById("readonly-pill");
  var dataHeadEl = document.querySelector("#data-table thead");
  var dataBodyEl = document.querySelector("#data-table tbody");
  var schemaBodyEl = document.querySelector("#schema-table tbody");
  var dataPanelEl = document.getElementById("data-panel");
  var schemaPanelEl = document.getElementById("schema-panel");
  var tabDataBtn = document.getElementById("tab-data");
  var tabSchemaBtn = document.getElementById("tab-schema");
  var addRowBtn = document.getElementById("add-row-btn");
  var printTableBtn = document.getElementById("print-table-btn");
  var openImportBtn = document.getElementById("open-import-btn");
  var auditExportGroupEl = document.getElementById("audit-export-group");
  var exportCsvBtn = document.getElementById("export-csv-btn");
  var exportExcelBtn = document.getElementById("export-excel-btn");
  var searchInput = document.getElementById("search-input");

  var importModalEl = document.getElementById("import-modal");
  var importModalTitleEl = document.getElementById("import-modal-title");
  var importFormEl = document.getElementById("import-form");
  var importErrorEl = document.getElementById("import-error");
  var importCloseBtn = document.getElementById("import-close-btn");
  var importCancelBtn = document.getElementById("import-cancel-btn");
  var importSubmitBtn = document.getElementById("import-submit-btn");
  var downloadTemplateBtn = document.getElementById("download-template-btn");
  var importFileInputEl = document.getElementById("import-file-input");
  var importSheetRowEl = document.getElementById("import-sheet-row");
  var importSheetSelectEl = document.getElementById("import-sheet-select");
  var importPreviewBoxEl = document.getElementById("import-preview-box");
  var importPreviewSummaryEl = document.getElementById(
    "import-preview-summary",
  );
  var importPreviewHeadEl = document.querySelector(
    "#import-preview-table thead",
  );
  var importPreviewBodyEl = document.querySelector(
    "#import-preview-table tbody",
  );
  var parsedImportRows = [];
  var loadedWorkbookSheets = [];
  var pagerInfoEl = document.getElementById("pager-info");
  var prevBtn = document.getElementById("prev-btn");
  var nextBtn = document.getElementById("next-btn");
  var statusBannerEl = document.getElementById("status-banner");
  var errorBoxEl = document.getElementById("error-box");
  var empFilterBarEl = document.getElementById("employee-filter-bar");
  var empFilterPillsEl = document.getElementById("employee-filter-pills");

  var rowModalEl = document.getElementById("row-modal");
  var modalIconEl = document.getElementById("modal-icon");
  var modalTitleEl = document.getElementById("modal-title");
  var modalFieldsEl = document.getElementById("modal-fields");
  var modalErrorEl = document.getElementById("modal-error");
  var rowFormEl = document.getElementById("row-form");
  var modalCloseBtn = document.getElementById("modal-close-btn");
  var modalCancelBtn = document.getElementById("modal-cancel-btn");
  var modalDocActionsEl = document.getElementById("modal-doc-actions");
  var modalDocFullviewBtn = document.getElementById("modal-doc-fullview-btn");
  var modalDocFullviewLabelEl = document.getElementById(
    "modal-doc-fullview-label",
  );
  var modalDocPrintBtn = document.getElementById("modal-doc-print-btn");

  var deleteModalEl = document.getElementById("delete-modal");
  var deleteMessageEl = document.getElementById("delete-message");
  var deleteErrorEl = document.getElementById("delete-error");
  var deleteEmpActionsEl = document.getElementById("delete-emp-actions");
  var deleteResignBtn = document.getElementById("delete-resign-btn");
  var deleteForceBtn = document.getElementById("delete-force-btn");
  var deleteCloseBtn = document.getElementById("delete-close-btn");
  var deleteCancelBtn = document.getElementById("delete-cancel-btn");
  var deleteConfirmBtn = document.getElementById("delete-confirm-btn");

  function makeSvgIcon(name, extraClass) {
    var shapes = ICON_SHAPES[name] || ICON_SHAPES.fileText;
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", extraClass ? "ico " + extraClass : "ico");

    shapes.forEach(function (item) {
      var node = document.createElementNS(SVG_NS, item.tag);
      Object.keys(item.attrs).forEach(function (k) {
        node.setAttribute(k, item.attrs[k]);
      });
      svg.appendChild(node);
    });
    return svg;
  }

  function getTableMeta(name) {
    return TABLE_META[name] || { icon: "fileText", tone: "tone-slate" };
  }

  function setTableIconElement(el, tableName, overrideIcon, overrideTone) {
    var meta = getTableMeta(tableName);
    el.className = "table-icon " + (overrideTone || meta.tone);
    el.innerHTML = "";
    el.appendChild(makeSvgIcon(overrideIcon || meta.icon, ""));
  }

  var TABLE_LABELS_EN = {
    departments: "Departments",
    roles: "User Roles",
    employees: "Employees",
    assets: "IT Assets",
    service_requests: "Audit / Service Requests",
    approval_workflows: "Approval Workflows",
    audit_trails: "Audit Trails",
    it_helpdesk_messages: "IT Helpdesk Messages",
    it_routine_logs: "IT Routine Logs (F-COM)",
    form_001_accounts: "Form 001: User & Password",
    form_002_repairs: "Form 002: IT Repair",
    form_003_requests: "Form 003: IT Request",
    form_004_assets: "Form 004: Asset Handover",
    form_004_asset_items: "Form 004: Asset Items",
    form_005_reset_passwords: "Form 005: Reset Password",
    form_006_media_disposals: "Form 006: Media Disposal",
    form_007_data_transfers: "Form 007: Data Transfer",
    form_008_maintenance_checklists: "Form 008: PM Checklist",
    form_008_checklist_items: "Form 008: Checklist Items",
  };

  function getTableLabel(name) {
    if (getDbLang() === "en") {
      return TABLE_LABELS_EN[name] || TABLE_LABELS_TH[name] || name;
    }
    return TABLE_LABELS_TH[name] || name;
  }

  function getColumnLabel(tableName, colName) {
    if (tableName === "departments" && colName === "name_th") return "แผนก";
    if (tableName === "service_requests" && colName === "title")
      return "หัวข้อคำขอ";
    if (tableName === "employees" && colName === "title") return "คำนำหน้า";
    if (tableName === "form_008_checklist_items" && colName === "title")
      return "หัวข้อตรวจเช็ก";
    if (tableName === "it_routine_logs" && colName === "details_json")
      return "รายละเอียดเพิ่มเติม (อธิบายปัญหา / ผลการตรวจ)";
    return COLUMN_LABELS_TH[colName] || colName;
  }

  function getFriendlyType(type) {
    var upper = String(type || "").toUpperCase();
    if (upper.indexOf("INT") !== -1) return "ตัวเลข";
    if (upper.indexOf("DECIMAL") !== -1 || upper.indexOf("REAL") !== -1)
      return "ตัวเลขทศนิยม";
    if (upper.indexOf("DATETIME") !== -1 || upper.indexOf("TIMESTAMP") !== -1)
      return "วัน-เวลา";
    if (upper.indexOf("DATE") !== -1) return "วันที่";
    return "ข้อความ";
  }

  function getLookupDisplayLabel(colName, val) {
    if (val === null || val === undefined || val === "") return "";
    if (
      colName !== "department_id" &&
      colName !== "role_id" &&
      colName !== "requester_id" &&
      colName !== "current_holder_emp_id" &&
      colName !== "approver_emp_id" &&
      colName !== "actor_emp_id"
    ) {
      return "";
    }
    var opts = getLookupOptionsForColumn(colName);
    if (!Array.isArray(opts) || opts.length === 0) return "";
    var target = String(val);
    var match = opts.find(function (o) {
      return String(o.value) === target;
    });
    if (!match || !match.label) return "";
    var prefix = target + " - ";
    var cleanLabel =
      match.label.indexOf(prefix) === 0
        ? match.label.slice(prefix.length)
        : match.label.replace(/^\d+\s*-\s*/, "");
    return cleanLabel || match.label;
  }

  function getLookupOptionsForColumn(colName) {
    if (colName === "department_id") return state.lookups.department_id || null;
    if (colName === "role_id") return state.lookups.role_id || null;
    if (state.activeTable === "employees" && colName === "account_status") {
      return (
        state.lookups.account_status || [
          { value: "ACTIVE", label: "ใช้งานปกติ (เปิดใช้งาน)" },
          { value: "SUSPENDED", label: "ระงับใช้งานชั่วคราว (ปิดใช้งาน)" },
          { value: "RESIGNED", label: "ลาออกแล้ว (ปิดใช้งานถาวร)" },
        ]
      );
    }
    if (state.activeTable === "employees" && colName === "is_active") {
      return (
        state.lookups.is_active || [
          { value: "1", label: "1 - เปิดใช้งาน" },
          { value: "0", label: "0 - ปิดใช้งาน" },
        ]
      );
    }
    if (
      state.activeTable === "employees" &&
      colName === "must_change_password"
    ) {
      return [
        { value: "1", label: "1 - ต้องตั้งรหัสผ่านใหม่เมื่อเข้าสู่ระบบ" },
        { value: "0", label: "0 - ผู้ใช้ตั้งรหัสผ่านเองแล้ว" },
      ];
    }
    if (
      colName === "requester_id" ||
      colName === "current_holder_emp_id" ||
      colName === "approver_emp_id" ||
      colName === "actor_emp_id"
    ) {
      return state.lookups.employees || null;
    }
    if (colName === "request_id" && state.activeTable !== "service_requests") {
      return state.lookups.request_id || null;
    }
    if (state.activeTable === "it_routine_logs" && colName === "form_code") {
      return F_COM_FILTERS.filter(function (f) {
        return f.key !== "ALL";
      }).map(function (f) {
        return { value: f.key, label: f.label };
      });
    }
    if (state.activeTable === "it_routine_logs" && colName === "status") {
      return [
        { value: "NORMAL", label: "NORMAL - ปกติ (ไม่พบปัญหา)" },
        { value: "ABNORMAL", label: "ABNORMAL - ผิดปกติ / พบปัญหา" },
      ];
    }
    if (state.activeTable === "service_requests" && colName === "form_code") {
      return IMH_FORM_OPTIONS;
    }
    if (
      state.activeTable === "service_requests" &&
      colName === "current_status"
    ) {
      return REQUEST_STATUS_FILTERS.filter(function (s) {
        return s.key !== "ALL";
      }).map(function (s) {
        return { value: s.key, label: s.label + " (" + s.key + ")" };
      });
    }
    if (state.activeTable === "it_helpdesk_messages" && colName === "status") {
      return [
        { value: "NEW", label: "NEW - ข้อความใหม่ (ยังไม่ดำเนินการ)" },
        { value: "IN_PROGRESS", label: "IN_PROGRESS - กำลังตรวจสอบ/ดำเนินการ" },
        { value: "RESOLVED", label: "RESOLVED - แก้ไข/ปิดงานแล้ว" },
      ];
    }
    if (state.activeTable === "assets" && colName === "status") {
      return [
        { value: "ACTIVE", label: "ACTIVE - ใช้งานอยู่ / ปกติ" },
        { value: "REPAIRING", label: "REPAIRING - กำลังส่งซ่อม" },
        { value: "DISPOSED", label: "DISPOSED - จำหน่าย / ปลดระวาง" },
      ];
    }
    if (state.activeTable === "assets" && colName === "device_type") {
      return [
        { value: "PC", label: "PC (คอมพิวเตอร์ตั้งโต๊ะ)" },
        { value: "Notebook", label: "Notebook" },
        { value: "Printer", label: "Printer" },
        { value: "Monitor", label: "Monitor (จอมอนิเตอร์)" },
        { value: "UPS", label: "UPS (เครื่องสำรองไฟ)" },
        { value: "Network", label: "Network (Switch/AP/Router)" },
        { value: "Other", label: "Other (อื่น ๆ)" },
      ];
    }
    if (
      state.activeTable === "form_002_repairs" &&
      colName === "repair_status"
    ) {
      return [
        { value: "COMPLETED", label: "ดำเนินการซ่อมเสร็จแล้ว (COMPLETED)" },
        {
          value: "PENDING",
          label: "ยังไม่แล้วเสร็จ อยู่ระหว่างดำเนินการ (PENDING)",
        },
        { value: "CLAIM", label: "ส่งเคลมบริษัทในประกัน (CLAIM)" },
        {
          value: "SPECIALIZED_SHOP",
          label: "ส่งร้านซ่อมเฉพาะทาง (SPECIALIZED_SHOP)",
        },
      ];
    }
    if (state.activeTable === "form_002_repairs" && colName === "device_type") {
      return [
        { value: "PC", label: "PC (คอมพิวเตอร์ตั้งโต๊ะ)" },
        { value: "NoteBook", label: "NoteBook" },
        { value: "Printer", label: "Printer" },
        { value: "Network", label: "Network Device (Switch/AP)" },
        { value: "Other", label: "อื่น ๆ" },
      ];
    }
    if (
      state.activeTable === "form_004_assets" &&
      colName === "transfer_type"
    ) {
      return [
        { value: "RECEIVE", label: "RECEIVE - รับมอบทรัพย์สิน" },
        { value: "RETURN", label: "RETURN - ส่งคืนทรัพย์สิน" },
      ];
    }
    if (
      state.activeTable === "form_006_media_disposals" &&
      colName === "destruction_method"
    ) {
      return [
        { value: "physical", label: "physical - ทำลายทางกายภาพ" },
        { value: "wiping", label: "wiping - ลบข้อมูลด้วยซอฟต์แวร์ (DoD/NIST)" },
        { value: "other", label: "other - อื่น ๆ" },
      ];
    }
    if (
      state.activeTable === "form_008_maintenance_checklists" &&
      colName === "overall_result"
    ) {
      return [
        { value: "NORMAL", label: "NORMAL - ผ่านเกณฑ์มาตรฐาน" },
        { value: "ABNORMAL", label: "ABNORMAL - ไม่ผ่านเกณฑ์ / ต้องแก้ไข" },
      ];
    }
    if (
      colName === "it_vpn_required" ||
      colName === "spare_parts_needed" ||
      colName === "it_feasible" ||
      colName === "dept_head_approved" ||
      colName === "executive_approved" ||
      colName === "is_normal"
    ) {
      return [
        { value: "1", label: "1 - ใช่ / ผ่าน / ดำเนินการได้" },
        { value: "0", label: "0 - ไม่ใช่ / ไม่ผ่าน / ดำเนินการไม่ได้" },
      ];
    }
    return null;
  }

  function showBanner(msg) {
    statusBannerEl.innerHTML = "";
    if (!msg) {
      statusBannerEl.classList.add("hidden");
      return;
    }
    statusBannerEl.appendChild(makeSvgIcon("checkCircle", ""));
    var txt = document.createElement("span");
    txt.textContent = msg;
    statusBannerEl.appendChild(txt);
    statusBannerEl.classList.remove("hidden");
    setTimeout(function () {
      statusBannerEl.classList.add("hidden");
    }, 3500);
  }

  function showError(msg) {
    if (!msg) {
      errorBoxEl.classList.add("hidden");
      errorBoxEl.textContent = "";
      return;
    }
    errorBoxEl.textContent = msg;
    errorBoxEl.classList.remove("hidden");
  }

  function showModalError(el, msg) {
    if (!msg) {
      el.classList.add("hidden");
      el.textContent = "";
      return;
    }
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function buildGroupedTables() {
    var byName = {};
    state.tables.forEach(function (t) {
      byName[t.name] = t;
    });

    var used = {};
    var groups = [];

    TABLE_GROUPS.forEach(function (def) {
      var matched = [];
      def.tables.forEach(function (tblName) {
        if (byName[tblName]) {
          matched.push(byName[tblName]);
          used[tblName] = true;
        }
      });
      if (matched.length > 0) {
        groups.push({
          id: def.id,
          title: getDbLang() === "en" ? def.titleEn || def.title : def.title,
          icon: def.icon,
          tone: def.tone,
          items: matched,
        });
      }
    });

    var HIDDEN_CHILD_TABLES = {
      form_004_asset_items: true,
      form_008_checklist_items: true,
    };
    var leftovers = state.tables.filter(function (t) {
      return !used[t.name] && !HIDDEN_CHILD_TABLES[t.name];
    });
    if (leftovers.length > 0) {
      groups.push({
        id: "others",
        title: "หมวดอื่น ๆ",
        icon: "list",
        tone: "tone-slate",
        items: leftovers,
      });
    }

    return groups;
  }

  function updateToggleAllButton(groups) {
    if (!toggleAllGroupsBtn) return;
    var allCollapsed =
      groups.length > 0 &&
      groups.every(function (g) {
        return Boolean(state.collapsedGroups[g.id]);
      });
    var isEn = getDbLang() === "en";
    toggleAllGroupsBtn.textContent = allCollapsed
      ? isEn ? "Expand All" : "กางทั้งหมด"
      : isEn ? "Collapse All" : "ย่อทั้งหมด";
  }

  function renderTableList() {
    tableListEl.innerHTML = "";
    var groups = buildGroupedTables();
    updateToggleAllButton(groups);

    var notifCountByTable = {};
    (state.notifications || []).forEach(function (it) {
      var k = String(it.kind || "").toLowerCase();
      var tbl =
        k === "message"
          ? it.table || "it_helpdesk_messages"
          : k === "employee"
            ? it.table || "employees"
            : it.secondaryTable || it.table || "service_requests";
      notifCountByTable[tbl] = (notifCountByTable[tbl] || 0) + 1;
    });

    groups.forEach(function (group) {
      var isCollapsed = Boolean(state.collapsedGroups[group.id]);
      var hasActive = group.items.some(function (t) {
        return t.name === state.activeTable;
      });
      var groupNotifCount = group.items.reduce(function (sum, t) {
        return sum + Number(notifCountByTable[t.name] || 0);
      }, 0);

      var card = document.createElement("section");
      card.className = "group-card" + (hasActive ? " has-active" : "");

      var headerBtn = document.createElement("button");
      headerBtn.type = "button";
      headerBtn.className = "group-header" + (isCollapsed ? " collapsed" : "");

      var hLeft = document.createElement("div");
      hLeft.className = "group-header-left";

      var gIco = document.createElement("span");
      gIco.className = "group-dot-ico " + group.tone;
      gIco.appendChild(makeSvgIcon(group.icon, "ico-sm"));

      var gTitle = document.createElement("span");
      gTitle.className = "group-title";
      gTitle.textContent = group.title;

      hLeft.appendChild(gIco);
      hLeft.appendChild(gTitle);

      var hRight = document.createElement("div");
      hRight.className = "group-header-right";

      if (groupNotifCount > 0) {
        var gAlert = document.createElement("span");
        gAlert.className = "group-count has-alert";
        gAlert.textContent = String(groupNotifCount);
        gAlert.title = "มีงานแจ้งเตือนค้าง " + groupNotifCount + " รายการ";
        hRight.appendChild(gAlert);
      }

      var chevron = makeSvgIcon(
        isCollapsed ? "chevronRight" : "chevronDown",
        "ico-sm group-chevron",
      );
      hRight.appendChild(chevron);

      headerBtn.appendChild(hLeft);
      headerBtn.appendChild(hRight);
      headerBtn.addEventListener("click", function () {
        state.collapsedGroups[group.id] = !state.collapsedGroups[group.id];
        renderTableList();
      });

      var itemsWrap = document.createElement("div");
      itemsWrap.className = "group-items" + (isCollapsed ? " collapsed" : "");

      group.items.forEach(function (t) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "table-item" + (state.activeTable === t.name ? " active" : "");

        var leftWrap = document.createElement("div");
        leftWrap.className = "table-item-left";

        var iconBox = document.createElement("span");
        setTableIconElement(iconBox, t.name);

        var thSpan = document.createElement("span");
        thSpan.className = "table-item-label";
        thSpan.textContent = getTableLabel(t.name);

        leftWrap.appendChild(iconBox);
        leftWrap.appendChild(thSpan);
        btn.appendChild(leftWrap);

        var tblAlerts = Number(notifCountByTable[t.name] || 0);
        if (tblAlerts > 0) {
          var alertBadge = document.createElement("span");
          alertBadge.className = "badge alert-badge";
          alertBadge.textContent = String(tblAlerts);
          alertBadge.title = "มีการแจ้งเตือน " + tblAlerts + " รายการ";
          btn.appendChild(alertBadge);
        }

        btn.addEventListener("click", function () {
          state.offset = 0;
          loadTable(t.name);
        });
        itemsWrap.appendChild(btn);
      });

      card.appendChild(headerBtn);
      card.appendChild(itemsWrap);
      tableListEl.appendChild(card);
    });
  }

  var LOG_ACTION_META = {
    AUTH_LOGIN: { label: "เข้าสู่ระบบ", tone: "log-green" },
    AUTH_LOGOUT: { label: "ออกจากระบบ", tone: "log-slate" },
    AUTH_REGISTER: { label: "สร้างบัญชีผู้ใช้ใหม่", tone: "log-blue" },
    AUTH_PASSWORD_CHANGE: { label: "เปลี่ยนรหัสผ่าน", tone: "log-violet" },
    EMPLOYEE_CREATE: { label: "เพิ่มพนักงานใหม่", tone: "log-green" },
    EMPLOYEE_UPDATE: { label: "แก้ไขข้อมูลพนักงาน", tone: "log-amber" },
    CREATE: { label: "สร้างแบบฟอร์มคำขอ", tone: "log-blue" },
    UPDATE: { label: "แก้ไขแบบฟอร์มคำขอ", tone: "log-amber" },
    SUBMIT: { label: "ส่งคำขอรออนุมัติ", tone: "log-blue" },
    APPROVE: { label: "อนุมัติคำขอ", tone: "log-green" },
    REJECT: { label: "ไม่อนุมัติคำขอ", tone: "log-red" },
    PRINT_EXPORT: { label: "พิมพ์ / ส่งออกเอกสาร", tone: "log-slate" },
    DELETE_DRAFT: { label: "ลบแบบร่างคำขอ", tone: "log-red" },
    ASSET_CREATE: { label: "เพิ่มอุปกรณ์ไอที", tone: "log-green" },
    ASSET_UPDATE: { label: "แก้ไขอุปกรณ์ไอที", tone: "log-amber" },
    ASSET_DELETE: { label: "ลบอุปกรณ์ไอที", tone: "log-red" },
    DB_INSERT: { label: "เพิ่มข้อมูลหลังบ้าน", tone: "log-green" },
    DB_UPDATE: { label: "แก้ไขข้อมูลหลังบ้าน", tone: "log-amber" },
    DB_DELETE: { label: "ลบข้อมูลหลังบ้าน", tone: "log-red" },
  };

  function parseJsonSafe(raw) {
    if (!raw) return {};
    if (typeof raw === "object") return raw;
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_e) {
      return {};
    }
  }

  function formatThaiTimestamp(raw) {
    if (!raw) return "(ว่าง)";
    var str = String(raw).trim();
    var isoStr = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)
      ? str.replace(" ", "T") + "Z"
      : str;
    var dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return str;
    return dt.toLocaleString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  function formatLogActor(row, details) {
    var fullName = [
      row.actor_title,
      row.actor_first_name_th,
      row.actor_last_name_th,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();
    var uname = row.actor_username || details.username || "";
    var ecode = row.actor_emp_code || details.empCode || "";

    if (fullName) {
      return uname
        ? fullName + " (" + uname + ")"
        : fullName + (ecode ? " (" + ecode + ")" : "");
    }
    if (uname && ecode) return uname + " (รหัส " + ecode + ")";
    if (uname) return uname;
    if (ecode) return "รหัส " + ecode;
    if (row.actor_emp_id) return "พนักงานรหัส #" + row.actor_emp_id;
    return "ระบบอัตโนมัติ";
  }

  function formatLogSummary(row, details) {
    var action = row.action_type || "";
    var reqText = row.request_id ? "ใบคำขอ " + row.request_id + " " : "";

    if (action === "AUTH_LOGIN") {
      var area =
        details.scope === "DB_VIEWER" ? "หน้าจัดการฐานข้อมูล" : "ระบบบริการ IT";
      return (
        "เข้าสู่" +
        area +
        (details.username ? " (ผู้ใช้: " + details.username + ")" : "")
      );
    }
    if (action === "AUTH_LOGOUT") {
      return (
        "ออกจากระบบ" +
        (details.empCode ? " (รหัสพนักงาน: " + details.empCode + ")" : "")
      );
    }
    var AUDIT_ROLE_TH = {
      REQUESTER: "พนักงานทั่วไป",
      DEPT_HEAD: "หัวหน้าหน่วยงาน",
      HR: "ฝ่ายทรัพยากรบุคคล (HR)",
      IT_OFFICER: "เจ้าหน้าที่ฝ่ายไอที",
      IT_MANAGER: "ผู้จัดการ IT / ผู้บริหาร",
      IT_HEAD: "หัวหน้าฝ่ายไอที",
      ADMIN: "ผู้ดูแลระบบ",
    };
    var AUDIT_STATUS_TH = {
      DRAFT: "ฉบับร่าง",
      PENDING_HEAD: "รอหัวหน้าแผนก",
      PENDING_IT: "รอฝ่าย IT",
      IN_PROGRESS: "กำลังดำเนินการ",
      COMPLETED: "เสร็จสิ้น",
      REJECTED: "ไม่อนุมัติ",
    };
    var AUDIT_STEP_TH = {
      DEPT_HEAD: "หัวหน้าแผนก",
      IT_ACTION: "เจ้าหน้าที่ IT",
      EXECUTIVE: "ผู้บริหาร",
    };

    if (action === "AUTH_REGISTER") {
      var rCode = String(details.roleCode || "REQUESTER").toUpperCase();
      return (
        'สร้างบัญชีผู้ใช้ "' +
        (details.username || "-") +
        '" (' +
        (AUDIT_ROLE_TH[rCode] || rCode) +
        ")"
      );
    }
    if (action === "AUTH_PASSWORD_CHANGE") {
      return (
        "เปลี่ยนรหัสผ่านบัญชี " +
        (details.targetEmpCode || details.username || "-")
      );
    }
    if (action === "EMPLOYEE_CREATE") {
      return (
        "เพิ่มพนักงานใหม่ รหัส " +
        (details.empCode || "-") +
        (details.username ? " (ผู้ใช้: " + details.username + ")" : "")
      );
    }
    if (action === "EMPLOYEE_UPDATE") {
      var empList = Array.isArray(details.updatedFields)
        ? details.updatedFields
        : [];
      var empSummary =
        empList.length > 4
          ? "อัปเดตข้อมูล " + empList.length + " ช่อง"
          : empList
              .map(function (f) {
                return String(COLUMN_LABELS_TH[f] || f)
                  .replace(/\s*\([^)]*\)/g, "")
                  .trim();
              })
              .join(", ");
      return (
        "แก้ไขข้อมูลพนักงาน " +
        (details.empCode || "-") +
        (empSummary ? " (" + empSummary + ")" : "")
      );
    }
    if (
      action === "DB_INSERT" ||
      action === "DB_UPDATE" ||
      action === "DB_DELETE"
    ) {
      var tblTh = details.table ? getTableLabel(details.table) : "ฐานข้อมูล";
      var verb =
        action === "DB_INSERT"
          ? "เพิ่มข้อมูล"
          : action === "DB_UPDATE"
            ? "แก้ไขข้อมูล"
            : "ลบข้อมูล";
      var recText = details.recordId ? " (#" + details.recordId + ")" : "";
      var updText = "";
      if (
        action === "DB_UPDATE" &&
        Array.isArray(details.updatedFields) &&
        details.updatedFields.length > 0
      ) {
        if (details.updatedFields.length > 4) {
          updText = " — บันทึกข้อมูล " + details.updatedFields.length + " ช่อง";
        } else {
          updText =
            " — แก้: " +
            details.updatedFields
              .map(function (f) {
                return String(COLUMN_LABELS_TH[f] || f)
                  .replace(/\s*\([^)]*\)/g, "")
                  .trim();
              })
              .join(", ");
        }
      }
      return verb + ' "' + tblTh + '"' + recText + updText;
    }
    if (action === "DB_IMPORT") {
      var impTblTh = details.table ? getTableLabel(details.table) : "ฐานข้อมูล";
      var impCnt =
        details.importedCount ?? details.insertedCount ?? details.count ?? "";
      return (
        'นำเข้าข้อมูล "' +
        impTblTh +
        '"' +
        (impCnt !== "" ? " (" + impCnt + " รายการ)" : "")
      );
    }
    if (action === "CREATE" || action === "UPDATE" || action === "SUBMIT") {
      var fCode = details.formCode ? "แบบฟอร์ม " + details.formCode + " " : "";
      var actVerb =
        action === "CREATE" ? "สร้าง" : action === "SUBMIT" ? "ส่ง" : "แก้ไข";
      var stTh = details.status
        ? AUDIT_STATUS_TH[details.status] || details.status
        : "";
      return actVerb + fCode + reqText + (stTh ? " (" + stTh + ")" : "");
    }
    if (action === "APPROVE" || action === "REJECT") {
      var decVerb = action === "APPROVE" ? "อนุมัติ" : "ไม่อนุมัติ";
      var stepTh = details.stepName
        ? AUDIT_STEP_TH[details.stepName] || details.stepName
        : "";
      return (
        decVerb +
        reqText +
        (stepTh ? " โดย" + stepTh : "") +
        (details.comments ? " — " + details.comments : "")
      );
    }
    if (action === "PRINT_EXPORT") {
      return "พิมพ์ / ส่งออกเอกสาร" + (reqText ? " " + reqText : "");
    }
    if (action === "DELETE_DRAFT") {
      return "ลบแบบร่าง" + (reqText ? " " + reqText : "");
    }
    if (
      action === "ASSET_CREATE" ||
      action === "ASSET_UPDATE" ||
      action === "ASSET_DELETE"
    ) {
      var aVerb =
        action === "ASSET_CREATE"
          ? "เพิ่มอุปกรณ์ "
          : action === "ASSET_UPDATE"
            ? "แก้ไขอุปกรณ์ "
            : "ลบอุปกรณ์ ";
      return aVerb + (details.assetCode || details.serialNumber || "");
    }

    var pairs = Object.keys(details).map(function (k) {
      return (
        k +
        ": " +
        (typeof details[k] === "object"
          ? JSON.stringify(details[k])
          : details[k])
      );
    });
    return reqText + (pairs.length > 0 ? pairs.join(" · ") : "-");
  }

  var ROUTINE_DETAIL_LABELS_TH = {
    source_form_code: "แบบฟอร์มต้นทาง",
    source_request_id: "เลขที่ใบคำขอ",
    issue_description: "ปัญหาที่พบ",
    problem_description: "ปัญหาที่พบ",
    issue: "ปัญหาที่พบ",
    problem: "ปัญหาที่พบ",
    solution_description: "วิธีแก้ไข",
    action_taken: "การดำเนินการแก้ไข",
    service_status: "สถานะการให้บริการ",
    service_recipient: "ผู้รับบริการ",
    server_status: "เซิร์ฟเวอร์",
    switch_status: "สวิตช์เครือข่าย (Switch)",
    ups_status: "เครื่องสำรองไฟ (UPS)",
    aircon_status: "เครื่องปรับอากาศ",
    cleanliness_status: "ความสะอาดห้อง",
    rack_lock: "ตู้ Rack",
    temperature_c: "อุณหภูมิห้อง",
    humidity_pct: "ความชื้นสัมพัทธ์",
    job_name: "ชื่องาน Backup",
    backup_type: "ประเภทการสำรองข้อมูล",
    backup_status: "สถานะ Backup",
    file_size_gb: "ขนาดไฟล์",
    storage_path: "พื้นที่จัดเก็บ",
    storage_target: "แหล่งจัดเก็บข้อมูลสำรอง",
    verify_restore: "ผลทดสอบกู้คืนข้อมูล",
    device_info: "อุปกรณ์ที่ตรวจ",
    inspection_details: "รายละเอียดการตรวจเช็ก",
    replaced_parts: "อะไหล่ที่เปลี่ยน",
    next_due_date: "กำหนดตรวจรอบถัดไป",
    update_status: "สถานะอัปเดตไวรัส",
    scan_result: "ผลการสแกนไวรัส",
    cpu_usage_pct: "การใช้ CPU",
    memory_usage_pct: "การใช้ Memory",
    link_status: "วงจรอินเทอร์เน็ต",
    vpn_status: "การเชื่อมต่อ VPN",
    log_range: "ช่วงเวลา Log",
    exported_file_name: "ชื่อไฟล์ Log",
  };

  function formatRoutineDetailValue(key, rawVal) {
    if (rawVal === null || rawVal === undefined || String(rawVal).trim() === "")
      return "";
    var text = String(rawVal).trim();
    if (key === "temperature_c" && text.indexOf("°") === -1)
      return text + " °C";
    if (
      (key === "humidity_pct" ||
        key === "cpu_usage_pct" ||
        key === "memory_usage_pct") &&
      text.indexOf("%") === -1
    ) {
      return text + "%";
    }
    if (key === "file_size_gb" && text.toUpperCase().indexOf("GB") === -1)
      return text + " GB";
    if (text === "SUCCESS") return "สำเร็จ";
    if (text === "FAILED") return "ล้มเหลว (พบปัญหา)";
    if (text === "NORMAL") return "ปกติ";
    if (text === "ABNORMAL") return "ผิดปกติ (พบปัญหา)";
    return text;
  }

  function isAbnormalValue(val) {
    var s = String(val || "")
      .trim()
      .toUpperCase();
    return (
      s === "ผิดปกติ" ||
      s === "ขัดข้อง" ||
      s === "FAILED" ||
      s === "ABNORMAL" ||
      s === "WARNING" ||
      s === "พบภัยคุกคาม" ||
      s === "ต้องอัปเดต" ||
      s === "ยังไม่ทำความสะอาด"
    );
  }

  function formatRoutineDetails(rawVal, row) {
    if (rawVal === null || rawVal === undefined) return "(ว่าง)";
    var str = typeof rawVal === "string" ? rawVal.trim() : "";
    if (str && str.charAt(0) !== "{" && str.charAt(0) !== "[") {
      return str;
    }

    var details = parseJsonSafe(rawVal);
    var keys = Object.keys(details).filter(function (k) {
      return (
        details[k] !== null &&
        details[k] !== undefined &&
        String(details[k]).trim() !== ""
      );
    });

    if (keys.length === 0) {
      if (row && row.remark) return "หมายเหตุ/อาการ: " + row.remark;
      return "ไม่พบปัญหาผิดปกติ";
    }

    var problems = [];
    var parts = [];

    keys.forEach(function (k) {
      var rawItem = details[k];
      var formattedVal = formatRoutineDetailValue(k, rawItem);
      var label = ROUTINE_DETAIL_LABELS_TH[k] || COLUMN_LABELS_TH[k] || k;
      var itemText = label + ": " + formattedVal;
      parts.push(itemText);

      if (
        k === "issue_description" ||
        k === "problem_description" ||
        k === "issue" ||
        k === "problem" ||
        isAbnormalValue(rawItem)
      ) {
        problems.push(itemText);
      }
    });

    var rowStatus =
      row && row.status ? String(row.status).trim().toUpperCase() : "NORMAL";
    var hasProblem =
      problems.length > 0 ||
      (rowStatus !== "NORMAL" &&
        rowStatus !== "SUCCESS" &&
        rowStatus !== "ปกติ" &&
        rowStatus !== "เรียบร้อย");

    var directProblem =
      details.issue_description ||
      details.problem_description ||
      details.issue ||
      details.problem;
    if (directProblem && String(directProblem).trim() !== "") {
      return String(directProblem).trim();
    }

    var prefix = "";
    if (hasProblem) {
      prefix =
        "พบปัญหา (" +
        (problems.length > 0 ? problems.join(", ") : "ต้องตรวจสอบ") +
        ") — ";
    } else {
      prefix = "ไม่พบปัญหา (ระบบทำงานปกติ) — ";
    }

    return prefix + parts.join(" · ");
  }

  function formatLogChannel(row) {
    var ua = String(row.user_agent || "");
    var browser = "";
    if (ua) {
      if (ua.indexOf("Edg/") !== -1) browser = "Edge";
      else if (ua.indexOf("Chrome/") !== -1) browser = "Chrome";
      else if (ua.indexOf("Firefox/") !== -1) browser = "Firefox";
      else if (ua.indexOf("Safari/") !== -1) browser = "Safari";
      else browser = "API / อื่น ๆ";

      if (ua.indexOf("Windows") !== -1) browser += " (Windows)";
      else if (ua.indexOf("Macintosh") !== -1) browser += " (Mac)";
      else if (ua.indexOf("Android") !== -1) browser += " (Android)";
      else if (ua.indexOf("iPhone") !== -1 || ua.indexOf("iPad") !== -1)
        browser += " (iOS)";
    }

    var ip = String(row.ip_address || "").trim();
    var ipLabel =
      ip === "::1" || ip === "127.0.0.1" || ip === "::ffff:127.0.0.1"
        ? "เครื่องนี้ (localhost)"
        : ip;

    if (browser && ipLabel) return browser + " · " + ipLabel;
    return browser || ipLabel || "-";
  }

  function updatePager() {
    var start = state.total === 0 ? 0 : state.offset + 1;
    var end = Math.min(state.offset + state.rows.length, state.total);
    pagerInfoEl.textContent =
      "แสดงรายการที่ " +
      start +
      " - " +
      end +
      " จากทั้งหมด " +
      state.total +
      " รายการ";
    prevBtn.disabled = state.offset <= 0;
    nextBtn.disabled = state.offset + state.limit >= state.total;
  }

  function prepareAuditItems(rows) {
    return (rows || []).map(function (row) {
      var details = parseJsonSafe(row.details_json);
      var meta = LOG_ACTION_META[row.action_type] || {
        label: row.action_type || "-",
        tone: "log-slate",
      };
      return {
        id: row.id,
        timeText: formatThaiTimestamp(row.created_at),
        actorText: formatLogActor(row, details),
        actionLabel: meta.label,
        actionTone: meta.tone,
        summaryText: formatLogSummary(row, details),
        channelText: formatLogChannel(row),
      };
    });
  }

  function filterAuditItems(prepared, term) {
    var clean = String(term || "")
      .trim()
      .toLowerCase();
    if (!clean) return prepared;
    return prepared.filter(function (item) {
      return (
        String(item.id).indexOf(clean) !== -1 ||
        item.timeText.toLowerCase().indexOf(clean) !== -1 ||
        item.actorText.toLowerCase().indexOf(clean) !== -1 ||
        item.actionLabel.toLowerCase().indexOf(clean) !== -1 ||
        item.summaryText.toLowerCase().indexOf(clean) !== -1 ||
        item.channelText.toLowerCase().indexOf(clean) !== -1
      );
    });
  }

  function escapeCsvCell(val) {
    var text = val === null || val === undefined ? "" : String(val);
    var safe = text.replace(/\r?\n/g, " ").replace(/"/g, '""');
    return '"' + safe + '"';
  }

  function escapeHtmlCell(val) {
    var text = val === null || val === undefined ? "" : String(val);
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function triggerFileDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  async function exportAuditTrails(format) {
    showError(null);
    var sourceRows = state.rows;
    try {
      var res = await fetch("/db/api/tables/audit_trails?limit=500&offset=0", {
        cache: "no-store",
      });
      if (!handleUnauthorized(res) && res.ok) {
        var json = await res.json();
        if (
          json &&
          json.success &&
          json.data &&
          Array.isArray(json.data.rows)
        ) {
          sourceRows = json.data.rows;
        }
      }
    } catch (_err) {
      // fallback to currently loaded rows
    }

    var items = filterAuditItems(prepareAuditItems(sourceRows), state.search);
    if (items.length === 0) {
      showError("ไม่มีข้อมูลบันทึกการใช้งานสำหรับดาวน์โหลด");
      return;
    }

    var headers = [
      "ลำดับ",
      "วัน-เวลาที่ทำรายการ",
      "ผู้ทำรายการ",
      "กิจกรรม",
      "รายละเอียด (ทำอะไรบ้าง)",
      "อุปกรณ์ / IP",
    ];
    var dateStamp = new Date().toISOString().slice(0, 10);

    if (format === "excel") {
      var htmlRows = items
        .map(function (item) {
          return (
            "<tr>" +
            '<td style="text-align:center;">' +
            escapeHtmlCell(item.id) +
            "</td>" +
            "<td>" +
            escapeHtmlCell(item.timeText) +
            "</td>" +
            "<td>" +
            escapeHtmlCell(item.actorText) +
            "</td>" +
            "<td>" +
            escapeHtmlCell(item.actionLabel) +
            "</td>" +
            "<td>" +
            escapeHtmlCell(item.summaryText) +
            "</td>" +
            "<td>" +
            escapeHtmlCell(item.channelText) +
            "</td>" +
            "</tr>"
          );
        })
        .join("");

      var htmlDoc =
        '\uFEFF<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />' +
        "<style>" +
        'table { border-collapse: collapse; font-family: Tahoma, "Sarabun", sans-serif; font-size: 11pt; }' +
        "th { background-color: #0284c7; color: #ffffff; font-weight: bold; border: 1px solid #94a3b8; padding: 8px 10px; }" +
        "td { border: 1px solid #cbd5e1; padding: 6px 10px; vertical-align: top; }" +
        "</style></head><body>" +
        "<h3>บันทึกการใช้งานระบบ (IMH-IT Audit Trails)</h3>" +
        "<table><thead><tr>" +
        headers
          .map(function (h) {
            return "<th>" + escapeHtmlCell(h) + "</th>";
          })
          .join("") +
        "</tr></thead><tbody>" +
        htmlRows +
        "</tbody></table></body></html>";

      var excelBlob = new Blob([htmlDoc], {
        type: "application/vnd.ms-excel;charset=utf-8;",
      });
      triggerFileDownload(
        excelBlob,
        "IMH-IT_บันทึกการใช้งานระบบ_" + dateStamp + ".xls",
      );
      showBanner(
        "ดาวน์โหลดไฟล์ Excel เรียบร้อยแล้ว (" + items.length + " รายการ)",
      );
      return;
    }

    var csvLines = [headers.map(escapeCsvCell).join(",")];
    items.forEach(function (item) {
      csvLines.push(
        [
          item.id,
          item.timeText,
          item.actorText,
          item.actionLabel,
          item.summaryText,
          item.channelText,
        ]
          .map(escapeCsvCell)
          .join(","),
      );
    });
    var csvContent = "\uFEFF" + csvLines.join("\r\n");
    var csvBlob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    triggerFileDownload(
      csvBlob,
      "IMH-IT_บันทึกการใช้งานระบบ_" + dateStamp + ".csv",
    );
    showBanner("ดาวน์โหลดไฟล์ CSV เรียบร้อยแล้ว (" + items.length + " รายการ)");
  }

  function renderAuditTrailTable() {
    var logCols = [
      { label: "ลำดับ", pk: true },
      { label: "วัน-เวลาที่ทำรายการ" },
      { label: "ผู้ทำรายการ" },
      { label: "กิจกรรม" },
      { label: "รายละเอียด (ทำอะไรบ้าง)" },
      { label: "อุปกรณ์ / IP" },
    ];

    var trHead = document.createElement("tr");
    logCols.forEach(function (col) {
      var th = document.createElement("th");
      var thWrap = document.createElement("span");
      thWrap.className = "th-inner";
      if (col.pk) thWrap.appendChild(makeSvgIcon("key", "ico-sm pk-ico"));
      var txt = document.createElement("span");
      txt.textContent = col.label;
      thWrap.appendChild(txt);
      th.appendChild(thWrap);
      trHead.appendChild(th);
    });
    dataHeadEl.appendChild(trHead);

    var filtered = filterAuditItems(
      prepareAuditItems(state.rows),
      state.search,
    );

    if (filtered.length === 0) {
      var emptyTr = document.createElement("tr");
      var emptyTd = document.createElement("td");
      emptyTd.colSpan = logCols.length;
      emptyTd.className = "empty-row";
      emptyTd.textContent = term
        ? "ไม่พบบันทึกที่ตรงกับคำค้นหา"
        : "ยังไม่มีบันทึกการใช้งานระบบ";
      emptyTr.appendChild(emptyTd);
      dataBodyEl.appendChild(emptyTr);
    } else {
      filtered.forEach(function (item) {
        var tr = document.createElement("tr");

        var tdId = document.createElement("td");
        tdId.textContent = String(item.id);
        tr.appendChild(tdId);

        var tdTime = document.createElement("td");
        tdTime.textContent = item.timeText;
        tr.appendChild(tdTime);

        var tdActor = document.createElement("td");
        tdActor.className = "log-actor";
        tdActor.textContent = item.actorText;
        tr.appendChild(tdActor);

        var tdAction = document.createElement("td");
        var badge = document.createElement("span");
        badge.className = "log-badge " + item.actionTone;
        badge.textContent = item.actionLabel;
        tdAction.appendChild(badge);
        tr.appendChild(tdAction);

        var tdSum = document.createElement("td");
        tdSum.className = "wrap-cell";
        tdSum.textContent = item.summaryText;
        tr.appendChild(tdSum);

        var tdChan = document.createElement("td");
        tdChan.className = "log-device";
        tdChan.textContent = item.channelText;
        tr.appendChild(tdChan);

        dataBodyEl.appendChild(tr);
      });
    }

    updatePager();
  }

  function renderEmployeeFilterBar() {
    if (!empFilterBarEl || !empFilterPillsEl) return;
    var activeMode = state.tab === "data" ? state.activeTable : "";
    if (
      activeMode !== "employees" &&
      activeMode !== "it_routine_logs" &&
      activeMode !== "service_requests" &&
      activeMode !== "it_helpdesk_messages"
    ) {
      empFilterBarEl.classList.add("hidden");
      return;
    }

    empFilterBarEl.classList.remove("hidden");
    empFilterPillsEl.innerHTML = "";

    var labelEl = empFilterBarEl.querySelector(".filter-label");
    var filterItems;
    var activeKey;
    var counts;

    if (activeMode === "employees") {
      if (labelEl) labelEl.textContent = "แสดงสถานะพนักงาน:";
      filterItems = EMPLOYEE_STATUS_FILTERS;
      activeKey = state.employeeStatusFilter;
      counts = state.employeeFilterCounts || {};
    } else if (activeMode === "it_routine_logs") {
      if (labelEl) labelEl.textContent = "เลือกแบบฟอร์มงานประจำ (F-COM):";
      filterItems = F_COM_FILTERS;
      activeKey = state.routineFormFilter;
      counts = state.routineFilterCounts || {};
    } else if (activeMode === "it_helpdesk_messages") {
      if (labelEl) labelEl.textContent = "สถานะข้อความติดต่อ IT:";
      filterItems = MESSAGE_STATUS_FILTERS;
      activeKey = state.messageStatusFilter;
      counts = state.messageFilterCounts || {};
    } else {
      if (labelEl) labelEl.textContent = "ติดตามสถานะ (Audit):";
      filterItems = REQUEST_STATUS_FILTERS;
      activeKey = state.requestStatusFilter;
      counts = state.requestFilterCounts || {};
    }

    filterItems.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (activeKey === item.key ? " active" : "");

      var labelSpan = document.createElement("span");
      labelSpan.textContent = item.label;
      btn.appendChild(labelSpan);

      if (counts[item.key] !== undefined && counts[item.key] !== null) {
        var countSpan = document.createElement("span");
        countSpan.className = "filter-pill-count";
        countSpan.textContent = String(counts[item.key]);
        btn.appendChild(countSpan);
      }

      btn.addEventListener("click", function () {
        if (activeMode === "employees") {
          if (state.employeeStatusFilter === item.key) return;
          state.employeeStatusFilter = item.key;
          state.offset = 0;
          loadTable("employees");
        } else if (activeMode === "it_routine_logs") {
          if (state.routineFormFilter === item.key) return;
          state.routineFormFilter = item.key;
          state.offset = 0;
          loadTable("it_routine_logs");
        } else if (activeMode === "it_helpdesk_messages") {
          if (state.messageStatusFilter === item.key) return;
          state.messageStatusFilter = item.key;
          state.offset = 0;
          loadTable("it_helpdesk_messages");
        } else {
          if (state.requestStatusFilter === item.key) return;
          state.requestStatusFilter = item.key;
          state.offset = 0;
          loadTable("service_requests");
        }
      });
      empFilterPillsEl.appendChild(btn);
    });
  }

  function renderData() {
    dataHeadEl.innerHTML = "";
    dataBodyEl.innerHTML = "";

    if (state.activeTable === "audit_trails") {
      renderAuditTrailTable();
      return;
    }

    var trHead = document.createElement("tr");
    var showRowActions = !state.readOnly && Boolean(state.pkColumn);
    document.body.classList.toggle("has-row-actions", showRowActions);
    if (showRowActions) {
      var thAct = document.createElement("th");
      var actHeadWrap = document.createElement("span");
      actHeadWrap.className = "th-inner";
      actHeadWrap.appendChild(makeSvgIcon("sliders", "ico-sm"));
      var actHeadTxt = document.createElement("span");
      actHeadTxt.textContent = "จัดการ";
      actHeadWrap.appendChild(actHeadTxt);
      thAct.appendChild(actHeadWrap);
      trHead.appendChild(thAct);
    }
    state.columns.forEach(function (col) {
      var th = document.createElement("th");
      var thWrap = document.createElement("span");
      thWrap.className = "th-inner";
      if (col.pk) {
        thWrap.appendChild(makeSvgIcon("key", "ico-sm pk-ico"));
      }
      var colTxt = document.createElement("span");
      colTxt.textContent = getColumnLabel(state.activeTable, col.name);
      thWrap.appendChild(colTxt);
      th.appendChild(thWrap);
      trHead.appendChild(th);
    });
    dataHeadEl.appendChild(trHead);

    var term = state.search.trim().toLowerCase();
    var filtered = !term
      ? state.rows
      : state.rows.filter(function (row) {
          return Object.keys(row).some(function (k) {
            var v = row[k];
            if (
              v !== null &&
              v !== undefined &&
              String(v).toLowerCase().indexOf(term) !== -1
            ) {
              return true;
            }
            var lookupText = getLookupDisplayLabel(k, v);
            return Boolean(
              lookupText && lookupText.toLowerCase().indexOf(term) !== -1,
            );
          });
        });

    var totalCols = state.columns.length + (showRowActions ? 1 : 0);
    if (filtered.length === 0) {
      var emptyTr = document.createElement("tr");
      var emptyTd = document.createElement("td");
      emptyTd.colSpan = Math.max(totalCols, 1);
      emptyTd.className = "empty-row";
      emptyTd.textContent = term
        ? "ไม่พบข้อมูลที่ตรงกับคำค้นหา"
        : state.activeTable === "employees" &&
            state.employeeStatusFilter !== "ALL"
          ? "ไม่มีพนักงานในสถานะที่เลือก"
          : "ยังไม่มีข้อมูลในตารางนี้";
      emptyTr.appendChild(emptyTd);
      dataBodyEl.appendChild(emptyTr);
    } else {
      filtered.forEach(function (row) {
        var tr = document.createElement("tr");
        if (state.activeTable === "employees") {
          var empStatus = String(
            row.account_status ||
              (Number(row.is_active) === 1 ? "ACTIVE" : "SUSPENDED"),
          ).toUpperCase();
          if (empStatus !== "ACTIVE" || Number(row.is_active) === 0) {
            tr.className = "row-inactive";
          }
        }

        if (showRowActions) {
          var tdAct = document.createElement("td");
          var actWrap = document.createElement("div");
          actWrap.className = "row-actions";

          var editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "btn btn-primary btn-sm";
          editBtn.appendChild(makeSvgIcon("pencil", "ico-sm"));
          var editLbl = document.createElement("span");
          editLbl.textContent = "แก้ไข";
          editBtn.appendChild(editLbl);
          editBtn.addEventListener("click", function () {
            openRowModal("edit", row);
          });

          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "btn btn-danger btn-sm";
          delBtn.appendChild(makeSvgIcon("trash", "ico-sm"));
          var delLbl = document.createElement("span");
          delLbl.textContent = "ลบ";
          delBtn.appendChild(delLbl);
          delBtn.addEventListener("click", function () {
            openDeleteModal(row);
          });

          if (
            state.activeTable === "it_helpdesk_messages" ||
            state.activeTable === "service_requests"
          ) {
            var reportBtn = document.createElement("button");
            reportBtn.type = "button";
            reportBtn.className = "btn btn-success btn-sm";
            reportBtn.appendChild(makeSvgIcon("checkCircle", "ico-sm"));
            var repLbl = document.createElement("span");
            repLbl.textContent =
              state.activeTable === "it_helpdesk_messages"
                ? "ตอบแชท / สถานะ"
                : "รายงานสถานะ";
            reportBtn.appendChild(repLbl);
            reportBtn.addEventListener("click", function () {
              openReportModal(
                state.activeTable === "it_helpdesk_messages"
                  ? "message"
                  : "request",
                row,
              );
            });
            actWrap.appendChild(reportBtn);
          }

          if (
            FORM_DOC_SCHEMAS[state.activeTable] ||
            state.activeTable === "service_requests"
          ) {
            var printRowBtn = document.createElement("button");
            printRowBtn.type = "button";
            printRowBtn.className = "btn btn-light btn-sm";
            printRowBtn.appendChild(makeSvgIcon("fileText", "ico-sm"));
            var prLbl = document.createElement("span");
            prLbl.textContent = "PDF / พิมพ์";
            printRowBtn.appendChild(prLbl);
            printRowBtn.addEventListener("click", function () {
              printFormRowByRequest(state.activeTable, row);
            });
            actWrap.appendChild(printRowBtn);
          }

          actWrap.appendChild(editBtn);
          if (state.activeTable !== "it_helpdesk_messages") {
            actWrap.appendChild(delBtn);
          }
          tdAct.appendChild(actWrap);
          tr.appendChild(tdAct);
        }

        state.columns.forEach(function (col) {
          var td = document.createElement("td");
          var val = row[col.name];
          if (val === null || val === undefined) {
            var span = document.createElement("span");
            span.className = "null-val";
            span.textContent = "(ว่าง)";
            td.appendChild(span);
          } else if (
            state.activeTable === "employees" &&
            col.name === "account_status"
          ) {
            var stCode = String(val || "ACTIVE")
              .trim()
              .toUpperCase();
            var stMeta = EMPLOYEE_ACCOUNT_STATUS_META[stCode] || {
              label: stCode,
              tone: "log-slate",
            };
            var stBadge = document.createElement("span");
            stBadge.className = "log-badge " + stMeta.tone;
            stBadge.textContent = stMeta.label;
            td.appendChild(stBadge);
          } else if (
            state.activeTable === "employees" &&
            col.name === "is_active"
          ) {
            var activeFlag =
              Number(val) === 1 || val === true || val === "true";
            var actBadge = document.createElement("span");
            actBadge.className =
              "log-badge " + (activeFlag ? "log-green" : "log-slate");
            actBadge.textContent = activeFlag ? "เปิด (1)" : "ปิด (0)";
            td.appendChild(actBadge);
          } else if (
            state.activeTable === "employees" &&
            col.name === "must_change_password"
          ) {
            var mustFlag = Number(val) === 1 || val === true || val === "true";
            var mustBadge = document.createElement("span");
            mustBadge.className =
              "log-badge " + (mustFlag ? "log-amber" : "log-green");
            mustBadge.textContent = mustFlag
              ? "รอผู้ใช้ตั้งรหัสใหม่ (1)"
              : "ตั้งรหัสเองแล้ว (0)";
            td.appendChild(mustBadge);
          } else if (
            state.activeTable === "employees" &&
            col.name === "password_hash" &&
            val === "[HASHED ••••••]" &&
            Number(row.must_change_password) === 1
          ) {
            var pendingPwSpan = document.createElement("span");
            pendingPwSpan.className = "log-badge log-amber";
            pendingPwSpan.textContent =
              "•••••• (รหัสชั่วคราว - รอผู้ใช้ตั้งใหม่)";
            td.appendChild(pendingPwSpan);
          } else if (
            state.activeTable === "it_routine_logs" &&
            col.name === "form_code"
          ) {
            var fMatch = F_COM_FILTERS.find(function (f) {
              return (
                f.key ===
                String(val || "")
                  .trim()
                  .toUpperCase()
              );
            });
            var fcBadge = document.createElement("span");
            fcBadge.className = "log-badge log-blue";
            fcBadge.textContent = fMatch ? fMatch.label : String(val);
            td.appendChild(fcBadge);
          } else if (
            state.activeTable === "service_requests" &&
            col.name === "current_status"
          ) {
            var reqStCode = String(val || "DRAFT")
              .trim()
              .toUpperCase();
            var reqStMeta = REQUEST_STATUS_META[reqStCode] || {
              label: reqStCode,
              tone: "log-slate",
            };
            var reqStBadge = document.createElement("span");
            reqStBadge.className = "log-badge " + reqStMeta.tone;
            reqStBadge.textContent = reqStMeta.label;
            td.appendChild(reqStBadge);
          } else if (
            state.activeTable === "it_helpdesk_messages" &&
            col.name === "status"
          ) {
            var msgStCode = String(val || "NEW")
              .trim()
              .toUpperCase();
            var msgStMeta = MESSAGE_STATUS_META[msgStCode] || {
              label: msgStCode,
              tone: "log-slate",
            };
            var msgStBadge = document.createElement("span");
            msgStBadge.className = "log-badge " + msgStMeta.tone;
            msgStBadge.textContent = msgStMeta.label;
            td.appendChild(msgStBadge);
          } else if (
            state.activeTable === "it_helpdesk_messages" &&
            col.name === "it_note"
          ) {
            td.className = "wrap-cell";
            var parsedReplies = parseChatReplies(
              val,
              row.resolved_by,
              row.updated_at,
            );
            if (parsedReplies.length === 0) {
              var emptyChatSpan = document.createElement("span");
              emptyChatSpan.className = "null-val";
              emptyChatSpan.textContent = "(ยังไม่มีข้อความตอบกลับ)";
              td.appendChild(emptyChatSpan);
            } else {
              var latestReply = parsedReplies[parsedReplies.length - 1];
              var summaryTxt =
                "[" +
                parsedReplies.length +
                " ข้อความ] " +
                (latestReply.senderRole === "USER" ? "ผู้แจ้ง: " : "IT: ") +
                (latestReply.text || "");
              td.textContent =
                summaryTxt.length > 110
                  ? summaryTxt.slice(0, 110) + "..."
                  : summaryTxt;
              td.title = summaryTxt;
            }
          } else if (
            state.activeTable === "it_routine_logs" &&
            col.name === "details_json"
          ) {
            td.className = "wrap-cell";
            var routineSummary = formatRoutineDetails(val, row);
            td.textContent = routineSummary;
          } else if (
            state.activeTable === "it_routine_logs" &&
            col.name === "status"
          ) {
            var rStat = String(val || "NORMAL")
              .trim()
              .toUpperCase();
            var isOk =
              rStat === "NORMAL" ||
              rStat === "SUCCESS" ||
              rStat === "ปกติ" ||
              rStat === "เรียบร้อย";
            var rBadge = document.createElement("span");
            rBadge.className = "log-badge " + (isOk ? "log-green" : "log-red");
            rBadge.textContent = isOk
              ? "ปกติ (ไม่พบปัญหา)"
              : "พบปัญหา (" + val + ")";
            td.appendChild(rBadge);
          } else if (
            (state.activeTable === "roles" ||
              state.activeTable === "employees") &&
            col.name === "permissions_json"
          ) {
            var isEmpTable = state.activeTable === "employees";
            var permArr = [];
            var hasExplicitCustom = false;
            try {
              var parsedCell =
                typeof val === "string"
                  ? JSON.parse(val)
                  : Array.isArray(val)
                    ? val
                    : null;
              if (Array.isArray(parsedCell)) {
                permArr = parsedCell;
                hasExplicitCustom = true;
              }
            } catch (_e) {
              permArr = [];
            }
            if (
              !isEmpTable &&
              (!Array.isArray(permArr) || permArr.length === 0)
            ) {
              permArr =
                DEFAULT_ROLE_PERMISSIONS[
                  String(row.role_code || "").toUpperCase()
                ] || [];
            }
            var thaiNames = permArr
              .map(function (k) {
                var found = ROLE_PERMISSIONS_CATALOG.find(function (item) {
                  return item.key === k;
                });
                return found ? found.label : k;
              })
              .filter(Boolean);
            var permBtn = document.createElement("button");
            permBtn.type = "button";
            permBtn.style.cursor = "pointer";
            permBtn.style.border = "none";
            if (isEmpTable) {
              if (!hasExplicitCustom) {
                permBtn.className = "log-badge log-slate";
                permBtn.textContent = "ตามสิทธิ์ Role • คลิกปรับ";
                permBtn.title =
                  "ใช้สิทธิ์มาตรฐานตาม Role ที่กำหนด (คลิกเพื่อกำหนดสิทธิ์เฉพาะบุคคล)";
              } else {
                permBtn.className =
                  "log-badge " +
                  (permArr.length > 0 ? "log-green" : "log-amber");
                permBtn.textContent =
                  "กำหนดเอง (" +
                  permArr.length +
                  "/" +
                  ROLE_PERMISSIONS_CATALOG.length +
                  ") • แก้ไข";
                permBtn.title =
                  thaiNames.length > 0
                    ? "สิทธิ์เฉพาะบุคคล:\n• " + thaiNames.join("\n• ")
                    : "กำหนดสิทธิ์เฉพาะบุคคล (0 สิทธิ์)";
              }
            } else {
              permBtn.className =
                "log-badge " + (permArr.length > 0 ? "log-green" : "log-amber");
              permBtn.textContent =
                permArr.length === ROLE_PERMISSIONS_CATALOG.length
                  ? "เปิดครบทุกสิทธิ์ (" +
                    permArr.length +
                    "/" +
                    ROLE_PERMISSIONS_CATALOG.length +
                    ") • แก้ไข"
                  : thaiNames.length > 0 && thaiNames.length <= 3
                    ? thaiNames.join(", ") + " • แก้ไข"
                    : "เปิด " +
                      permArr.length +
                      "/" +
                      ROLE_PERMISSIONS_CATALOG.length +
                      " สิทธิ์ • คลิกเลือก";
              permBtn.title =
                thaiNames.length > 0
                  ? "สิทธิ์ที่เปิดใช้:\n• " + thaiNames.join("\n• ")
                  : "คลิกเพื่อเลือกสิทธิ์การใช้งาน";
            }
            permBtn.addEventListener("click", function () {
              openRowModal("edit", row);
            });
            td.appendChild(permBtn);
          } else if (
            state.activeTable === "form_004_assets" &&
            col.name === "evidence_photos"
          ) {
            var photoArr = [];
            try {
              photoArr =
                typeof val === "string"
                  ? JSON.parse(val)
                  : Array.isArray(val)
                    ? val
                    : [];
            } catch (_e) {
              photoArr = [];
            }
            if (!Array.isArray(photoArr) || photoArr.length === 0) {
              var emptyPhotoSpan = document.createElement("span");
              emptyPhotoSpan.className = "null-val";
              emptyPhotoSpan.textContent = "(ไม่มีรูป)";
              td.appendChild(emptyPhotoSpan);
            } else {
              var photoBadge = document.createElement("span");
              photoBadge.className = "log-badge log-green";
              photoBadge.textContent = "รูปหลักฐาน " + photoArr.length + " รูป";
              td.appendChild(photoBadge);
            }
          } else if (val === "[HASHED ••••••]") {
            var maskedSpan = document.createElement("span");
            maskedSpan.className = "null-val";
            maskedSpan.textContent = "•••••• (ตั้งรหัสแล้ว)";
            td.appendChild(maskedSpan);
          } else {
            var friendlyName = getLookupDisplayLabel(col.name, val);
            if (friendlyName) {
              td.textContent = friendlyName;
              td.title = "รหัส #" + String(val) + " • " + friendlyName;
            } else {
              var text =
                typeof val === "object" ? JSON.stringify(val) : String(val);
              td.textContent =
                text.length > 120 ? text.slice(0, 120) + "..." : text;
              if (text.length > 120) td.title = text;
            }
          }
          tr.appendChild(td);
        });
        dataBodyEl.appendChild(tr);
      });
    }

    updatePager();
  }

  function renderSchema() {
    schemaBodyEl.innerHTML = "";
    state.columns.forEach(function (col) {
      var tr = document.createElement("tr");
      var cells = [
        getColumnLabel(state.activeTable, col.name),
        getFriendlyType(col.type),
        null,
        col.autoIncrement ? "อัตโนมัติ" : "-",
        col.notNull ? "บังคับกรอก" : "เว้นว่างได้",
      ];
      cells.forEach(function (val, idx) {
        var td = document.createElement("td");
        if (idx === 2) {
          if (col.pk) {
            var pill = document.createElement("span");
            pill.className = "pk-pill";
            pill.textContent = "รหัสหลัก";
            td.appendChild(pill);
          } else {
            td.textContent = "-";
          }
        } else {
          td.textContent = val;
        }
        tr.appendChild(td);
      });
      schemaBodyEl.appendChild(tr);
    });
  }

  function setTab(tab) {
    state.tab = tab;
    if (tab === "data") {
      tabDataBtn.classList.add("active");
      tabSchemaBtn.classList.remove("active");
      dataPanelEl.classList.remove("hidden");
      schemaPanelEl.classList.add("hidden");
    } else {
      tabSchemaBtn.classList.add("active");
      tabDataBtn.classList.remove("active");
      schemaPanelEl.classList.remove("hidden");
      dataPanelEl.classList.add("hidden");
    }
    renderEmployeeFilterBar();
  }

  function makeTag(text, cls) {
    var span = document.createElement("span");
    span.className = "tag" + (cls ? " " + cls : "");
    span.textContent = text;
    return span;
  }

  function bindPasswordToggle(inputEl, btnEl) {
    if (!inputEl || !btnEl) return;
    function syncIcon() {
      btnEl.innerHTML = "";
      btnEl.appendChild(
        makeSvgIcon(inputEl.type === "password" ? "eye" : "eyeOff", "ico-sm"),
      );
    }
    syncIcon();
    btnEl.addEventListener("click", function () {
      inputEl.type = inputEl.type === "password" ? "text" : "password";
      syncIcon();
    });
  }

  var FORM_DOC_SCHEMAS = {
    form_001_accounts: {
      code: "IMH-IT-001",
      titleTh: "แบบฟอร์มขอใช้งาน Computer และ User Password",
      titleEn: "Computer & User Password Request Form",
      steps: [
        {
          title: "1. ข้อมูลผู้ขอ",
          desc: "ข้อมูลพนักงาน & วันที่",
          sectionTitle: "ส่วนของพนักงานที่ขอใช้งาน",
          sectionHint: "(สำหรับพนักงานใหม่ / ย้ายแผนก)",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "request_date", label: "วันที่ขอใช้งาน", type: "date" },
            { col: "start_date", label: "วันที่เริ่มงาน", type: "date" },
          ],
        },
        {
          title: "2. สิทธิ์ & ระบบ IT",
          desc: "อุปกรณ์ & สิทธิ์ที่ขอ",
          sectionTitle: "รายการอุปกรณ์และสิทธิ์การใช้งานที่ร้องขอ",
          sectionHint: "เลือกสิทธิ์ที่ต้องการใช้งาน",
          checkboxes: [
            { col: "req_pc", label: "ขอเครื่องคอมพิวเตอร์ตั้งโต๊ะ (PC)" },
            { col: "req_notebook", label: "ขอเครื่อง Notebook" },
            { col: "req_email", label: "ขอเปิดใช้งาน Email โรงพยาบาล" },
            { col: "req_internet", label: "ขอสิทธิ์ใช้งาน Internet" },
            {
              col: "req_domain_user",
              label: "ขอ User / Password เข้าใช้งานคอมพิวเตอร์",
            },
            {
              col: "req_program",
              label: "ขอสิทธิ์เข้าใช้โปรแกรม (Smart Health / HIS)",
            },
            {
              col: "req_portal",
              label: "ขอสิทธิ์เข้าใช้งานเว็บนี้ (IMH-IT Portal)",
            },
          ],
        },
        {
          title: "3. ส่วนของฝ่าย IT",
          desc: "ตั้งค่าบัญชี & บันทึก IT",
          sectionTitle: "ส่วนของฝ่ายสารสนเทศ (IT Setup)",
          sectionHint:
            "สำหรับเจ้าหน้าที่ IT กรอกข้อมูลบัญชีและเครื่องที่จัดสรร",
          fields: [
            { col: "it_username", label: "Username ที่กำหนดให้" },
            {
              col: "it_password_hash",
              label: "รหัสผ่านเริ่มต้น (IT Password)",
              type: "password",
            },
            { col: "it_pc_asset_no", label: "รหัสทรัพย์สินเครื่องที่จัดให้" },
            {
              col: "it_smarthealth_user",
              label: "ชื่อผู้ใช้ระบบ Smart Health",
            },
            {
              col: "it_notes",
              label: "หมายเหตุจากฝ่าย IT",
              type: "textarea",
              span: 2,
            },
          ],
          checkboxes: [
            {
              col: "it_vpn_required",
              label: "เปิดสิทธิ์เชื่อมต่อ VPN นอกสถานที่",
            },
          ],
        },
      ],
    },
    form_002_repairs: {
      code: "IMH-IT-002",
      titleTh: "แบบฟอร์มแจ้งซ่อมและแก้ไขปัญหา",
      titleEn: "IT Repair & Incident Report Form",
      steps: [
        {
          title: "1. ข้อมูลแจ้งซ่อม",
          desc: "ผู้แจ้ง & อาการที่พบ",
          sectionTitle: "ส่วนของพนักงานผู้แจ้งปัญหา",
          sectionHint: "ระบุหมวดหมู่และอาการผิดปกติ",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "request_date", label: "วันที่แจ้งซ่อม", type: "date" },
            {
              col: "issue_other_desc",
              label: "ระบุอาการอื่น ๆ (ถ้ามี)",
              span: 2,
            },
            {
              col: "problem_description",
              label: "รายละเอียดอาการผิดปกติที่พบ",
              type: "textarea",
              span: 2,
            },
          ],
          checkboxes: [
            { col: "issue_computer", label: "ปัญหาคอมพิวเตอร์ / ฮาร์ดแวร์" },
            { col: "issue_program", label: "ปัญหาโปรแกรม / ระบบงาน" },
            { col: "issue_internet", label: "ปัญหาอินเทอร์เน็ต / เน็ตเวิร์ก" },
            { col: "issue_phone", label: "ปัญหาโทรศัพท์ภายใน" },
            { col: "issue_other", label: "ปัญหาอื่น ๆ" },
          ],
        },
        {
          title: "2. ข้อมูลอุปกรณ์",
          desc: "รหัสเครื่อง & ยี่ห้อ/รุ่น",
          sectionTitle: "รายละเอียดอุปกรณ์ที่นำส่งซ่อม",
          sectionHint: "ข้อมูลทรัพย์สินและวันที่รับเรื่อง",
          fields: [
            {
              col: "received_date",
              label: "วันที่ฝ่าย IT รับเรื่อง",
              type: "date",
            },
            {
              col: "action_date",
              label: "วันที่ซ่อม / ดำเนินการ",
              type: "date",
            },
            { col: "device_type", label: "ประเภทอุปกรณ์" },
            { col: "device_code", label: "รหัสอุปกรณ์ / ทรัพย์สิน" },
            { col: "brand", label: "ยี่ห้อ (Brand)" },
            { col: "model", label: "รุ่น (Model)" },
            { col: "serial_no", label: "หมายเลขเครื่อง (Serial No.)", span: 2 },
          ],
        },
        {
          title: "3. ผลการซ่อม (IT)",
          desc: "สถานะ & อะไหล่",
          sectionTitle: "บันทึกการซ่อมและส่งมอบคืน (ฝ่าย IT)",
          sectionHint: "สรุปผลการซ่อม ค่าใช้จ่าย และผู้ดำเนินการ",
          fields: [
            { col: "repair_status", label: "ผลการซ่อม" },
            { col: "it_staff_name", label: "ชื่อเจ้าหน้าที่ IT ผู้ซ่อม" },
            { col: "claim_shop", label: "บริษัทที่ส่งเคลม (ถ้ามี)" },
            { col: "repair_shop", label: "ร้านซ่อมภายนอก (ถ้ามี)" },
            { col: "actual_days", label: "จำนวนวันที่ใช้จริง (วัน)" },
            { col: "cost", label: "ค่าใช้จ่าย (บาท)" },
            {
              col: "spare_parts_details",
              label: "รายการอะไหล่ที่เปลี่ยน",
              type: "textarea",
              span: 2,
            },
          ],
          checkboxes: [
            { col: "spare_parts_needed", label: "มีการเบิก/เปลี่ยนอะไหล่" },
          ],
        },
      ],
    },
    form_003_requests: {
      code: "IMH-IT-003",
      titleTh: "แบบฟอร์มร้องขอดำเนินการด้าน IT",
      titleEn: "IT Service Request Form",
      steps: [
        {
          title: "1. ประเภทคำขอ",
          desc: "ผู้ขอ & วัตถุประสงค์",
          sectionTitle: "ส่วนของผู้ร้องขอดำเนินการด้าน IT",
          sectionHint: "เลือกหัวข้อที่ต้องการร้องขอ",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "request_date", label: "วันที่ยื่นคำขอ", type: "date" },
          ],
          checkboxes: [
            { col: "purpose_buy_hw", label: "ขอจัดซื้ออุปกรณ์ไอที" },
            { col: "purpose_install_sw", label: "ขอติดตั้งโปรแกรมเพิ่มเติม" },
            { col: "purpose_email", label: "ขออีเมลเพิ่มเติม" },
            { col: "purpose_internet", label: "ขอสิทธิ์อินเทอร์เน็ต" },
            { col: "purpose_phone", label: "ขอโทรศัพท์โต๊ะทำงาน" },
            { col: "purpose_access", label: "ขอสิทธิ์ระบบงาน / VPN" },
            { col: "purpose_other", label: "วัตถุประสงค์อื่น ๆ" },
          ],
        },
        {
          title: "2. รายละเอียดคำขอ",
          desc: "สิ่งที่ขอ & เหตุผล",
          sectionTitle: "รายละเอียดความต้องการและเหตุผลความจำเป็น",
          sectionHint: "ระบุข้อมูลประกอบการพิจารณา",
          fields: [
            {
              col: "purpose_details",
              label: "รายละเอียดสิ่งที่ร้องขอ",
              type: "textarea",
              span: 2,
            },
            {
              col: "reasons",
              label: "เหตุผลความจำเป็น",
              type: "textarea",
              span: 2,
            },
          ],
        },
        {
          title: "3. ความเห็น & อนุมัติ",
          desc: "หัวหน้า / IT / ผู้บริหาร",
          sectionTitle: "ความเห็นและการพิจารณาอนุมัติ 3 ระดับ",
          sectionHint: "บันทึกความเห็นหัวหน้าแผนก ฝ่าย IT และผู้บริหาร",
          fields: [
            {
              col: "dept_head_approved",
              label: "ผลอนุมัติหัวหน้าหน่วยงาน",
              type: "tristate",
            },
            {
              col: "it_feasible",
              label: "ฝ่าย IT พิจารณาความเป็นไปได้",
              type: "tristate",
            },
            {
              col: "dept_head_opinion",
              label: "ความเห็นหัวหน้าหน่วยงาน",
              type: "textarea",
              span: 2,
            },
            {
              col: "it_opinion",
              label: "ความเห็นฝ่ายสารสนเทศ (IT)",
              type: "textarea",
              span: 2,
            },
            {
              col: "executive_approved",
              label: "ผลอนุมัติผู้บริหาร",
              type: "tristate",
            },
          ],
        },
      ],
    },
    form_004_assets: {
      code: "IMH-IT-004",
      titleTh: "แบบฟอร์มรับ-คืนทรัพย์สินอุปกรณ์ไอที",
      titleEn: "IT Asset Handover & Return Form",
      steps: [
        {
          title: "1. ข้อมูลรับ-คืน",
          desc: "ผู้ขอ & ประเภทรายการ",
          sectionTitle: "ข้อมูลเอกสารรับ-คืนทรัพย์สินอุปกรณ์ไอที",
          sectionHint: "ระบุประเภทการรับมอบหรือส่งคืน",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "transfer_type", label: "ประเภทรายการ (รับ / คืน)" },
            { col: "division", label: "ฝ่าย / ส่วนงาน", span: 2 },
          ],
        },
        {
          title: "2. รายการอุปกรณ์",
          desc: "อุปกรณ์ที่แนบในเอกสาร",
          sectionTitle: "รายการอุปกรณ์ไอทีในใบรับ-คืนนี้",
          sectionHint: "ดึงจากตาราง form_004_asset_items",
          showChildItems: "assets",
        },
      ],
    },
    form_005_reset_passwords: {
      code: "IMH-IT-005",
      titleTh: "แบบฟอร์มขอ Reset Password",
      titleEn: "Password Reset Request Form",
      steps: [
        {
          title: "1. ข้อมูลผู้ขอรีเซ็ต",
          desc: "บัญชีที่ขอรีเซ็ต",
          sectionTitle: "ส่วนของผู้ใช้งานที่ขอรีเซ็ตรหัสผ่าน",
          sectionHint: "ระบุชื่อบัญชีและสาเหตุ",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "request_date", label: "วันที่ยื่นคำขอ", type: "date" },
            {
              col: "target_username",
              label: "Username ที่ต้องการรีเซ็ต",
              span: 2,
            },
            {
              col: "reason",
              label: "สาเหตุ / เหตุผลในการขอรีเซ็ต",
              type: "textarea",
              span: 2,
            },
          ],
        },
        {
          title: "2. ระบบที่ขอรีเซ็ต",
          desc: "AD / Email / VPN / Smart Health",
          sectionTitle: "ระบบงานที่ต้องการให้รีเซ็ตรหัสผ่าน",
          sectionHint: "เลือกได้มากกว่า 1 ระบบ",
          checkboxes: [
            { col: "target_ad", label: "Windows / Active Directory (AD)" },
            { col: "target_email", label: "Email โรงพยาบาล" },
            { col: "target_vpn", label: "ระบบ VPN" },
            { col: "target_smarthealth", label: "ระบบ Smart Health" },
            { col: "target_other", label: "ระบบงานอื่น ๆ" },
          ],
        },
        {
          title: "3. รหัสชั่วคราว (IT)",
          desc: "ตั้งรหัสผ่านใหม่",
          sectionTitle: "ส่วนของเจ้าหน้าที่ IT (กำหนดรหัสผ่านชั่วคราว)",
          sectionHint: "ปล่อยว่างหากไม่ต้องการเปลี่ยนรหัสที่บันทึกไว้",
          fields: [
            {
              col: "temp_password_hash",
              label: "รหัสผ่านชั่วคราว (Temporary Password)",
              type: "password",
              span: 2,
            },
          ],
        },
      ],
    },
    form_006_media_disposals: {
      code: "IMH-IT-006",
      titleTh: "แบบฟอร์มขอทำลายสื่อบันทึกข้อมูล",
      titleEn: "IT Media Disposal Form",
      steps: [
        {
          title: "1. ข้อมูลเอกสาร",
          desc: "เลขที่เอกสาร & ผู้ครอบครอง",
          sectionTitle: "ข้อมูลเอกสารขออนุมัติทำลายสื่อบันทึกข้อมูล",
          sectionHint: "ตามมาตรฐานความปลอดภัย ITGC",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "doc_no", label: "เลขที่เอกสารทำลาย" },
            { col: "request_date", label: "วันที่ยื่นคำขอ", type: "date" },
            { col: "original_owner", label: "ผู้ครอบครองสื่อเดิม" },
          ],
        },
        {
          title: "2. ข้อมูลสื่อบันทึก",
          desc: "ประเภทสื่อ & Serial No.",
          sectionTitle: "รายละเอียดสื่อบันทึกข้อมูลที่ต้องการทำลาย",
          sectionHint: "ระบุประเภท รุ่น ความจุ และ S/N",
          fields: [
            { col: "model_name", label: "ยี่ห้อ / รุ่น" },
            { col: "serial_no", label: "หมายเลขเครื่อง (Serial No.)" },
            { col: "capacity", label: "ความจุข้อมูล (Capacity)", span: 2 },
          ],
          checkboxes: [
            { col: "media_type_hdd", label: "Hard Disk (HDD)" },
            { col: "media_type_ssd", label: "Solid State Drive (SSD)" },
            { col: "media_type_cd", label: "แผ่น CD / DVD" },
            { col: "media_type_flash", label: "Flash Drive / USB" },
          ],
        },
        {
          title: "3. วิธีทำลาย & เหตุผล",
          desc: "วิธีการทำลายข้อมูล",
          sectionTitle: "วิธีการทำลายและเหตุผลประกอบ",
          sectionHint: "ระบุวิธีทำลายที่ดำเนินการ",
          fields: [
            { col: "destruction_method", label: "วิธีทำลายข้อมูล" },
            {
              col: "destruction_other_desc",
              label: "ระบุวิธีทำลายอื่น ๆ (ถ้ามี)",
            },
            {
              col: "reason",
              label: "เหตุผลในการขอทำลายสื่อ",
              type: "textarea",
              span: 2,
            },
          ],
        },
      ],
    },
    form_007_data_transfers: {
      code: "IMH-IT-007",
      titleTh: "แบบฟอร์มขอโอนย้ายข้อมูล",
      titleEn: "Data Transfer Form",
      steps: [
        {
          title: "1. ข้อมูลเอกสาร",
          desc: "ผู้ขอ & วันที่โอนย้าย",
          sectionTitle: "ข้อมูลเอกสารขอโอนย้ายข้อมูล (PDPA & ITGC)",
          sectionHint: "ตรวจสอบสิทธิ์ก่อนดำเนินการโอนย้าย",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "doc_no", label: "เลขที่เอกสารโอนย้าย" },
            { col: "request_date", label: "วันที่แจ้งขอ", type: "date" },
          ],
        },
        {
          title: "2. สื่อที่จัดเก็บ",
          desc: "ประเภทสื่อ & S/N",
          sectionTitle: "อุปกรณ์ / สื่อที่ใช้ในการจัดเก็บหรือโอนย้าย",
          sectionHint: "ระบุสื่อและหมายเลขเครื่อง",
          fields: [
            { col: "model_name", label: "ยี่ห้อ / รุ่นอุปกรณ์" },
            { col: "serial_no", label: "หมายเลขเครื่อง (Serial No.)" },
          ],
          checkboxes: [
            { col: "storage_type_hdd", label: "จัดเก็บลง HDD" },
            { col: "storage_type_ssd", label: "จัดเก็บลง SSD" },
            { col: "storage_type_flash", label: "จัดเก็บลง Flash Drive" },
            { col: "storage_type_other", label: "จัดเก็บลงสื่ออื่น ๆ" },
          ],
        },
        {
          title: "3. รายละเอียดข้อมูล",
          desc: "ขอบเขตข้อมูลที่โอนย้าย",
          sectionTitle: "รายละเอียดข้อมูลที่ขอโอนย้าย",
          sectionHint: "ระบุขอบเขต ไฟล์ และปลายทาง",
          fields: [
            {
              col: "data_details",
              label: "รายละเอียดข้อมูลที่โอนย้าย",
              type: "textarea",
              span: 2,
            },
          ],
          showChildItems: "transferItems",
        },
      ],
    },
    form_008_maintenance_checklists: {
      code: "IMH-IT-008",
      titleTh: "แบบฟอร์มการตรวจสอบและดูแลรักษาคอมพิวเตอร์",
      titleEn: "Preventive Maintenance (PM) Checklist",
      steps: [
        {
          title: "1. ข้อมูลเครื่อง",
          desc: "ประเภทเครื่อง & วันที่ตรวจ",
          sectionTitle: "ข้อมูลเครื่องและวันที่ตรวจสอบบำรุงรักษา (PM)",
          sectionHint: "รอบการดูแลรักษาประจำปี",
          showRequesterCard: true,
          fields: [
            { col: "request_id", label: "เลขที่ใบคำขอ" },
            { col: "device_type", label: "ประเภทอุปกรณ์" },
            { col: "check_date", label: "วันที่ตรวจเช็ก", type: "date" },
          ],
        },
        {
          title: "2. สรุปผลตรวจ",
          desc: "ผลตรวจรวม & หมายเหตุ",
          sectionTitle: "สรุปผลการตรวจเช็กโดยรวม",
          sectionHint: "บันทึกสถานะปกติ/ผิดปกติ และหมายเหตุ",
          fields: [
            {
              col: "overall_result",
              label: "ผลการตรวจรวม",
              type: "select",
              options: [
                { value: "NORMAL", label: "ผ่านเกณฑ์มาตรฐาน (ปกติ)" },
                {
                  value: "ABNORMAL",
                  label: "ไม่ผ่านเกณฑ์ / ต้องดำเนินการแก้ไข",
                },
              ],
            },
            {
              col: "notes",
              label: "หมายเหตุเพิ่มเติม",
              type: "textarea",
              span: 2,
            },
          ],
        },
        {
          title: "3. รายการตรวจ 10 ข้อ",
          desc: "ผลตรวจเช็กรายข้อ",
          sectionTitle: "รายละเอียดรายการตรวจเช็ก (Checklist)",
          sectionHint: "ดึงจากตาราง form_008_checklist_items",
          showChildItems: "checklist",
        },
      ],
    },
  };

  function createDocControlForColumn(col, mode, existingVal) {
    var isLockedPk =
      (mode === "create" && col.autoIncrement) || (mode === "edit" && col.pk);
    var lookupOpts = !isLockedPk ? getLookupOptionsForColumn(col.name) : null;
    var isPasswordCol = Boolean(PASSWORD_COLUMNS[col.name]);

    if (lookupOpts && lookupOpts.length > 0) {
      var sel = document.createElement("select");
      sel.className = "doc-input";
      sel.dataset.colName = col.name;
      var emptyOpt = document.createElement("option");
      emptyOpt.value = "";
      emptyOpt.textContent = "-- กรุณาเลือก --";
      sel.appendChild(emptyOpt);
      lookupOpts.forEach(function (optItem) {
        var opt = document.createElement("option");
        opt.value = String(optItem.value);
        opt.textContent = optItem.label;
        sel.appendChild(opt);
      });
      if (
        mode === "edit" &&
        existingVal !== null &&
        existingVal !== undefined
      ) {
        sel.value = String(existingVal);
      }
      return { control: sel, wrapper: sel };
    }

    if (isPasswordCol) {
      var pwWrap = document.createElement("div");
      pwWrap.className = "doc-pw-wrap";
      var pwInput = document.createElement("input");
      pwInput.type = "password";
      pwInput.className = "doc-input";
      pwInput.dataset.colName = col.name;
      pwInput.autocomplete = "new-password";
      if (mode === "edit" && existingVal === "[HASHED ••••••]") {
        pwInput.dataset.hasExistingHash = "1";
        pwInput.placeholder = "ตั้งรหัสแล้ว (พิมพ์ใหม่เฉพาะตอนต้องการเปลี่ยน)";
      } else {
        pwInput.placeholder = "พิมพ์รหัสผ่านที่ต้องการตั้ง";
      }
      var eyeBtn = document.createElement("button");
      eyeBtn.type = "button";
      eyeBtn.className = "pw-eye-btn";
      eyeBtn.title = "แสดง/ซ่อนรหัสผ่าน";
      bindPasswordToggle(pwInput, eyeBtn);
      pwWrap.appendChild(pwInput);
      pwWrap.appendChild(eyeBtn);
      return { control: pwInput, wrapper: pwWrap };
    }

    return null;
  }

  function formatDocDateInputVal(val) {
    if (!val) return "";
    var s = String(val).trim();
    var m = s.match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : "";
  }

  var FORM_CODE_TO_DOC_TABLE = {
    "IMH-IT-001": "form_001_accounts",
    "IMH-IT-002": "form_002_repairs",
    "IMH-IT-003": "form_003_requests",
    "IMH-IT-004": "form_004_assets",
    "IMH-IT-005": "form_005_reset_passwords",
    "IMH-IT-006": "form_006_media_disposals",
    "IMH-IT-007": "form_007_data_transfers",
    "IMH-IT-008": "form_008_maintenance_checklists",
  };

  function collectCurrentDocModalValues() {
    var vals = {};
    state.columns.forEach(function (col) {
      var control = modalFieldsEl.querySelector(
        '[data-col-name="' + col.name + '"]',
      );
      if (!control) return;
      vals[col.name] =
        control.type === "checkbox" ? (control.checked ? 1 : 0) : control.value;
    });
    return vals;
  }

  function formatDocDisplayValue(fDef, rawVal) {
    if (rawVal === null || rawVal === undefined || String(rawVal).trim() === "")
      return "-";
    var s = String(rawVal).trim();
    if (fDef && fDef.type === "password") {
      return s === "[HASHED ••••••]" || s ? "•••••••• (ตั้งรหัสแล้ว)" : "-";
    }
    if (fDef && fDef.type === "tristate") {
      if (s === "1" || s === "true") return "อนุมัติ / เห็นชอบ";
      if (s === "0" || s === "false") return "ไม่อนุมัติ / ไม่เห็นชอบ";
      return "รอดำเนินการ";
    }
    return s;
  }

  function buildDocPrintSignatureBox(title, name, position, date, hash) {
    var hasSig = Boolean(hash && name);
    var bodyHtml = hasSig
      ? '<div class="dps-sig-stamp">' +
        '<div class="dps-sig-stamp-ok">✓ อนุมัติดิจิทัลเรียบร้อย</div>' +
        '<div class="dps-sig-name">' +
        escapeHtmlCell(name) +
        "</div>" +
        '<div class="dps-sig-hash">HASH: ' +
        escapeHtmlCell(hash) +
        "</div>" +
        "</div>"
      : "<div>" +
        '<div class="dps-sig-line">ลงชื่อ ...........................................</div>' +
        '<div class="dps-sig-name">(' +
        escapeHtmlCell(name || "...........................................") +
        ")</div>" +
        "</div>";

    return (
      '<div class="dps-sig-box">' +
      '<div class="dps-sig-title">' +
      escapeHtmlCell(title) +
      "</div>" +
      "<div>" +
      bodyHtml +
      "</div>" +
      '<div class="dps-sig-date">' +
      (position ? "<div>" + escapeHtmlCell(position) + "</div>" : "") +
      "<div>วันที่: " +
      escapeHtmlCell(date || "....../....../..........") +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function printFullImhDocument(opts) {
    if (!opts || !opts.schema) return;
    var schema = opts.schema;
    var values = opts.values || {};
    var req = opts.requestData || null;
    var fd = (req && req.formData) || {};
    var ap = fd.approvals || {};
    var workflows = Array.isArray(req && req.approvals) ? req.approvals : [];

    var byStep = {};
    workflows.forEach(function (wf) {
      if (wf && wf.stepName) byStep[wf.stepName] = wf;
    });

    var reqWf = byStep.REQUESTER || {};
    var headWf = byStep.DEPT_HEAD || {};
    var itWf = byStep.IT_ACTION || {};
    var execWf = byStep.EXECUTIVE || {};

    var fmtWfDate = function (wf, fallback) {
      var ts =
        wf && wf.decisionTimestamp
          ? String(wf.decisionTimestamp).slice(0, 10)
          : "";
      return ts || fallback || "";
    };

    var sectionsHtml = "";

    // Requester Info Table (Full Form Header Section)
    if (req) {
      var stMeta = formatReportStatusPill(
        req.status || req.currentStatus || "",
      );
      sectionsHtml +=
        '<div class="dps-section">' +
        '<div class="dps-section-head">ข้อมูลพนักงานผู้ยื่นคำขอและสถานะเอกสาร</div>' +
        '<table class="dps-grid"><tbody>' +
        "<tr>" +
        '<td><span class="dps-k">เลขที่คำขอ</span><span class="dps-v">' +
        escapeHtmlCell(req.id || values.request_id || "-") +
        "</span></td>" +
        '<td><span class="dps-k">รหัสพนักงาน</span><span class="dps-v">' +
        escapeHtmlCell(req.requesterEmpId || "-") +
        "</span></td>" +
        '<td><span class="dps-k">สถานะปัจจุบัน</span><span class="dps-v">' +
        escapeHtmlCell(stMeta.label) +
        "</span></td>" +
        "</tr>" +
        "<tr>" +
        '<td><span class="dps-k">ชื่อ-นามสกุล ผู้ยื่นคำขอ</span><span class="dps-v">' +
        escapeHtmlCell(req.requesterName || "-") +
        "</span></td>" +
        '<td><span class="dps-k">ตำแหน่ง</span><span class="dps-v">' +
        escapeHtmlCell(req.requesterPosition || "-") +
        "</span></td>" +
        '<td><span class="dps-k">หน่วยงาน / แผนก</span><span class="dps-v">' +
        escapeHtmlCell(req.department || "-") +
        "</span></td>" +
        "</tr>" +
        "</tbody></table>" +
        "</div>";
    }

    // All Steps Combined into Full A4 Sections
    schema.steps.forEach(function (st) {
      var inner = "";
      if (Array.isArray(st.fields) && st.fields.length > 0) {
        var rowsHtml = "";
        var idx = 0;
        while (idx < st.fields.length) {
          var f1 = st.fields[idx];
          var val1 = formatDocDisplayValue(f1, values[f1.col]);
          if (
            f1.span === 2 ||
            idx + 1 >= st.fields.length ||
            st.fields[idx + 1].span === 2
          ) {
            rowsHtml +=
              '<tr><td colspan="2"><span class="dps-k">' +
              escapeHtmlCell(f1.label) +
              '</span><span class="dps-v">' +
              escapeHtmlCell(val1) +
              "</span></td></tr>";
            idx += 1;
          } else {
            var f2 = st.fields[idx + 1];
            var val2 = formatDocDisplayValue(f2, values[f2.col]);
            rowsHtml +=
              "<tr>" +
              '<td style="width:50%"><span class="dps-k">' +
              escapeHtmlCell(f1.label) +
              '</span><span class="dps-v">' +
              escapeHtmlCell(val1) +
              "</span></td>" +
              '<td style="width:50%"><span class="dps-k">' +
              escapeHtmlCell(f2.label) +
              '</span><span class="dps-v">' +
              escapeHtmlCell(val2) +
              "</span></td>" +
              "</tr>";
            idx += 2;
          }
        }
        inner +=
          '<table class="dps-grid"><tbody>' + rowsHtml + "</tbody></table>";
      }

      if (Array.isArray(st.checkboxes) && st.checkboxes.length > 0) {
        inner +=
          '<div class="dps-checks">' +
          st.checkboxes
            .map(function (cDef) {
              var rawC = values[cDef.col];
              var on =
                Number(rawC) === 1 || rawC === true || String(rawC) === "1";
              var svgBox = on
                ? '<svg width="13" height="13" viewBox="0 0 16 16" style="flex-shrink:0"><rect x="1" y="1" width="14" height="14" rx="2.5" fill="#059669" stroke="#059669" stroke-width="1.5"/><path d="M4 8.2L6.8 11L12 5.2" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                : '<svg width="13" height="13" viewBox="0 0 16 16" style="flex-shrink:0"><rect x="1" y="1" width="14" height="14" rx="2.5" fill="#ffffff" stroke="#334155" stroke-width="1.5"/></svg>';
              return (
                '<div class="dps-check-item">' +
                svgBox +
                "<span>" +
                escapeHtmlCell(cDef.label) +
                "</span></div>"
              );
            })
            .join("") +
          "</div>";
      }

      if (st.showChildItems === "assets") {
        var items = Array.isArray(fd.items) ? fd.items : [];
        if (items.length > 0) {
          inner +=
            '<table class="dps-grid"><thead><tr>' +
            '<td><span class="dps-k">ลำดับ</span></td>' +
            '<td><span class="dps-k">รายการอุปกรณ์</span></td>' +
            '<td><span class="dps-k">ยี่ห้อ / รุ่น</span></td>' +
            '<td><span class="dps-k">Serial No.</span></td>' +
            '<td><span class="dps-k">สภาพ</span></td>' +
            "</tr></thead><tbody>" +
            items
              .map(function (it, i) {
                return (
                  "<tr><td>" +
                  (i + 1) +
                  "</td><td>" +
                  escapeHtmlCell(it.itemName || it.name || "-") +
                  "</td><td>" +
                  escapeHtmlCell(it.brandModel || "-") +
                  "</td><td>" +
                  escapeHtmlCell(it.serialNo || "-") +
                  "</td><td>" +
                  escapeHtmlCell(it.condition || "-") +
                  "</td></tr>"
                );
              })
              .join("") +
            "</tbody></table>";
        }
        var printPhotos = [];
        if (values && values.evidence_photos) {
          try {
            printPhotos =
              typeof values.evidence_photos === "string"
                ? JSON.parse(values.evidence_photos)
                : values.evidence_photos;
          } catch (_e) {
            printPhotos = [];
          }
        } else if (Array.isArray(fd.evidencePhotos)) {
          printPhotos = fd.evidencePhotos;
        }
        if (Array.isArray(printPhotos) && printPhotos.length > 0) {
          inner +=
            '<div class="dps-photos">' +
            printPhotos
              .map(function (p, i) {
                if (!p || !p.dataUrl) return "";
                return (
                  '<div class="dps-photo-card">' +
                  '<img src="' +
                  escapeHtmlCell(p.dataUrl) +
                  '" alt="Evidence ' +
                  (i + 1) +
                  '" />' +
                  '<div class="dps-photo-cap">ภาพที่ ' +
                  (i + 1) +
                  ": " +
                  escapeHtmlCell(p.caption || p.name || "-") +
                  "</div>" +
                  "</div>"
                );
              })
              .join("") +
            "</div>";
        }
      } else if (st.showChildItems === "checklist") {
        var checks = Array.isArray(fd.checklist) ? fd.checklist : [];
        if (checks.length > 0) {
          inner +=
            '<table class="dps-grid"><tbody>' +
            checks
              .map(function (ck, i) {
                var ok = ck.isNormal !== false;
                return (
                  "<tr><td>" +
                  (i + 1) +
                  ". " +
                  escapeHtmlCell(ck.title || ck.desc || "-") +
                  '</td><td style="width:90px;text-align:center;font-weight:700">' +
                  (ok ? "ปกติ" : "ผิดปกติ") +
                  "</td></tr>"
                );
              })
              .join("") +
            "</tbody></table>";
        }
      } else if (st.showChildItems === "transferItems") {
        var tItems = Array.isArray(fd.transferItems) ? fd.transferItems : [];
        if (tItems.length > 1) {
          inner +=
            '<table class="dps-grid"><thead><tr>' +
            '<td style="width:55px"><span class="dps-k">ลำดับ</span></td>' +
            '<td><span class="dps-k">ชื่อรุ่น (Model)</span></td>' +
            '<td><span class="dps-k">Serial No.</span></td>' +
            '<td><span class="dps-k">รายละเอียดข้อมูลที่ทำการโอนย้าย</span></td>' +
            "</tr></thead><tbody>" +
            tItems
              .map(function (it, i) {
                return (
                  "<tr><td>" +
                  (i + 1) +
                  "</td><td>" +
                  escapeHtmlCell(it.modelName || "-") +
                  "</td><td>" +
                  escapeHtmlCell(it.serialNo || "-") +
                  '</td><td style="white-space:pre-wrap">' +
                  escapeHtmlCell(it.dataDetails || "-") +
                  "</td></tr>"
                );
              })
              .join("") +
            "</tbody></table>";
        }
      }

      sectionsHtml +=
        '<div class="dps-section">' +
        '<div class="dps-section-head">' +
        escapeHtmlCell(st.sectionTitle) +
        "</div>" +
        inner +
        "</div>";
    });

    // 3-Party Signature Section
    var sigsHtml =
      '<div class="dps-sigs">' +
      buildDocPrintSignatureBox(
        "ผู้ขอใช้งาน / Requester",
        reqWf.approverName ||
          ap.requesterSign ||
          (req && req.requesterName) ||
          "",
        reqWf.approverPosition ||
          (req && req.requesterPosition) ||
          "ผู้ยื่นคำขอ",
        fmtWfDate(reqWf, ap.requesterDate || values.request_date),
        reqWf.digitalSignatureHash || ap.requesterHash,
      ) +
      buildDocPrintSignatureBox(
        "หัวหน้าหน่วยงาน / Dept Head",
        (headWf.status && headWf.status !== "PENDING"
          ? headWf.approverName
          : "") ||
          ap.deptHeadSign ||
          "",
        headWf.approverPosition || "หัวหน้าหน่วยงาน",
        fmtWfDate(headWf, ap.deptHeadDate),
        headWf.digitalSignatureHash || ap.deptHeadHash,
      ) +
      buildDocPrintSignatureBox(
        "ฝ่ายสารสนเทศ / ผู้อนุมัติ (IT / Exec)",
        (execWf.status && execWf.status !== "PENDING"
          ? execWf.approverName
          : itWf.status && itWf.status !== "PENDING"
            ? itWf.approverName
            : "") ||
          ap.executiveSign ||
          ap.itStaffSign ||
          "",
        execWf.approverPosition ||
          itWf.approverPosition ||
          "ฝ่ายสารสนเทศ",
        fmtWfDate(execWf, fmtWfDate(itWf, ap.executiveDate || ap.itStaffDate)),
        execWf.digitalSignatureHash ||
          itWf.digitalSignatureHash ||
          ap.executiveHash ||
          ap.itStaffHash,
      ) +
      "</div>";

    var printCss =
      "@page { size: A4 portrait; margin: 10mm 12mm; }" +
      "* { box-sizing: border-box; }" +
      'body { margin: 0; font-family: "Segoe UI", Tahoma, sans-serif; color: #0f172a; background: #fff; font-size: 11px; line-height: 1.4; }' +
      ".dps-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding-bottom: 7px; border-bottom: 2px solid #0f172a; margin-bottom: 8px; }" +
      ".dps-brand { display: flex; align-items: center; gap: 10px; }" +
      ".dps-org-title { font-size: 14px; font-weight: 800; }" +
      ".dps-org-sub { font-size: 10.5px; color: #047857; font-weight: 600; }" +
      ".dps-org-std { font-size: 9.5px; color: #475569; }" +
      ".dps-code-box { border: 1.5px solid #0f172a; border-radius: 6px; padding: 4px 12px; text-align: center; min-width: 108px; }" +
      ".dps-code-lbl { font-size: 9px; color: #475569; }" +
      ".dps-code-val { font-size: 12.5px; font-weight: 800; font-family: ui-monospace, monospace; }" +
      ".dps-doc-title { text-align: center; margin-bottom: 8px; }" +
      ".dps-doc-title h2 { margin: 0; font-size: 13.5px; font-weight: 800; }" +
      ".dps-doc-title p { margin: 1px 0 0; font-size: 10px; font-style: italic; color: #475569; }" +
      ".dps-section { margin-bottom: 8px; page-break-inside: avoid; }" +
      ".dps-section-head { font-size: 11px; font-weight: 800; background: #f1f5f9; border-left: 3.5px solid #059669; padding: 3.5px 8px; margin-bottom: 5px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }" +
      ".dps-grid { width: 100%; border-collapse: collapse; margin-bottom: 5px; }" +
      ".dps-grid td { border: 1px solid #cbd5e1; padding: 4px 7px; vertical-align: top; font-size: 10.5px; }" +
      ".dps-k { font-size: 9px; color: #64748b; font-weight: 700; display: block; margin-bottom: 1px; }" +
      ".dps-v { font-weight: 600; color: #0f172a; word-break: break-word; white-space: pre-wrap; }" +
      ".dps-checks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; padding: 5px 8px; border: 1px solid #cbd5e1; border-radius: 5px; margin-bottom: 5px; }" +
      ".dps-check-item { display: flex; align-items: center; gap: 6px; font-size: 10.5px; }" +
      ".dps-sigs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 8px; page-break-inside: avoid; }" +
      ".dps-sig-box { border: 1px solid #475569; border-radius: 5px; padding: 6px 8px; text-align: center; min-height: 82px; display: flex; flex-direction: column; justify-content: space-between; }" +
      ".dps-sig-title { font-size: 10px; font-weight: 800; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 4px; }" +
      ".dps-sig-stamp { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 4px; padding: 3px 5px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }" +
      ".dps-sig-stamp-ok { font-size: 9px; font-weight: 800; color: #047857; }" +
      ".dps-sig-name { font-size: 10px; font-weight: 700; color: #0f172a; margin-top: 1px; }" +
      ".dps-sig-hash { font-size: 8px; font-family: ui-monospace, monospace; color: #475569; word-break: break-all; margin-top: 1px; }" +
      ".dps-sig-line { font-size: 9.5px; color: #64748b; margin: 8px 0 3px; }" +
      ".dps-sig-date { font-size: 9px; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 3px; margin-top: 4px; }" +
      ".dps-photos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 6px; }" +
      ".dps-photo-card { border: 1px solid #94a3b8; border-radius: 5px; padding: 4px; text-align: center; page-break-inside: avoid; }" +
      ".dps-photo-card img { width: 100%; max-height: 145px; object-fit: contain; display: block; margin: 0 auto 4px; }" +
      ".dps-photo-cap { font-size: 9.5px; color: #334155; font-weight: 600; }";

    var bodyHtml =
      '<div class="dps-header">' +
      '<div class="dps-brand">' +
      '<div class="doc-imh-logo" aria-hidden="true">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' +
      '<path d="m9 12 2 2 4-4"/>' +
      "</svg>" +
      "</div>" +
      "<div>" +
      '<div class="dps-org-title">ฝ่ายสารสนเทศ (IT Department)</div>' +
      '<div class="dps-org-sub">ระบบแบบฟอร์มอิเล็กทรอนิกส์ด้านไอที (IT E-Service Portal)</div>' +
      '<div class="dps-org-std">มาตรฐานการควบคุมทั่วไปด้านเทคโนโลยีสารสนเทศ (ITGC-01) ประจำปี 2569</div>' +
      "</div>" +
      "</div>" +
      '<div class="dps-code-box">' +
      '<div class="dps-code-lbl">รหัสเอกสาร</div>' +
      '<div class="dps-code-val">' +
      escapeHtmlCell(schema.code) +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="dps-doc-title">' +
      "<h2>" +
      escapeHtmlCell(schema.titleTh) +
      "</h2>" +
      "<p>(" +
      escapeHtmlCell(schema.titleEn) +
      ")</p>" +
      "</div>" +
      sectionsHtml +
      sigsHtml;

    var frame = document.getElementById("doc-print-frame");
    if (!frame) {
      frame = document.createElement("iframe");
      frame.id = "doc-print-frame";
      frame.style.position = "fixed";
      frame.style.right = "0";
      frame.style.bottom = "0";
      frame.style.width = "0";
      frame.style.height = "0";
      frame.style.border = "0";
      frame.style.visibility = "hidden";
      document.body.appendChild(frame);
    }

    var doc = frame.contentWindow && frame.contentWindow.document;
    if (!doc) return;
    doc.open();
    doc.write(
      '<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8" />' +
        "<title>" +
        escapeHtmlCell(schema.code + (req && req.id ? " - " + req.id : "")) +
        "</title>" +
        "<style>" +
        printCss +
        "</style></head><body>" +
        bodyHtml +
        "</body></html>",
    );
    doc.close();

    setTimeout(function () {
      if (frame.contentWindow) {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      }
    }, 60);
  }

  function mapHydratedFormToDbValues(tableName, reqData) {
    if (!reqData) return {};
    var fd = reqData.formData || {};
    var u = fd.usage || {};
    var it = fd.itSetup || {};
    var iss = fd.issues || {};
    var pur = fd.purposes || {};
    var ts = fd.targetSystems || {};
    var mt = fd.mediaTypes || {};
    var st = fd.storageTypes || {};
    var ap = fd.approvals || {};
    var base = {
      request_id: reqData.id,
      request_date: fd.requestDate || "",
    };
    if (tableName === "form_001_accounts") {
      return Object.assign(base, {
        start_date: fd.startDate || "",
        req_pc: u.pc ? 1 : 0,
        req_notebook: u.notebook ? 1 : 0,
        req_email: u.email ? 1 : 0,
        req_internet: u.internet ? 1 : 0,
        req_domain_user: u.domainUser ? 1 : 0,
        req_program: u.program ? 1 : 0,
        req_portal: u.portal === false ? 0 : 1,
        it_username: it.username || "",
        it_password_hash: it.passwordMasked || "",
        it_pc_asset_no: it.pcAssetNo || "",
        it_vpn_required: it.vpnRequired ? 1 : 0,
        it_smarthealth_user: it.smartHealthUser || "",
        it_notes: it.otherNotes || "",
      });
    }
    if (tableName === "form_002_repairs") {
      return Object.assign(base, {
        issue_computer: iss.computer ? 1 : 0,
        issue_program: iss.program ? 1 : 0,
        issue_internet: iss.internet ? 1 : 0,
        issue_phone: iss.phone ? 1 : 0,
        issue_other: iss.other ? 1 : 0,
        issue_other_desc: fd.issueOtherDesc || "",
        problem_description: fd.problemDescription || "",
        received_date: fd.receivedDate || "",
        action_date: fd.actionDate || "",
        device_type: fd.deviceType || "",
        device_code: fd.deviceCode || "",
        brand: fd.brand || "",
        model: fd.model || "",
        serial_no: fd.serialNo || "",
        repair_status: fd.repairStatus || "",
        claim_shop: fd.claimShop || "",
        repair_shop: fd.repairShop || "",
        actual_days: fd.actualDays || "",
        spare_parts_needed: fd.sparePartsNeeded ? 1 : 0,
        spare_parts_details: fd.sparePartsDetails || "",
        cost: fd.cost || "",
        it_staff_name: fd.itStaffName || "",
      });
    }
    if (tableName === "form_003_requests") {
      return Object.assign(base, {
        purpose_buy_hw: pur.buyHw ? 1 : 0,
        purpose_install_sw: pur.installSw ? 1 : 0,
        purpose_email: pur.email ? 1 : 0,
        purpose_internet: pur.internet ? 1 : 0,
        purpose_phone: pur.phone ? 1 : 0,
        purpose_access: pur.access ? 1 : 0,
        purpose_other: pur.other ? 1 : 0,
        purpose_details: fd.purposeDetails || "",
        reasons: fd.reasons || "",
        dept_head_approved:
          ap.deptHeadApproved === true
            ? 1
            : ap.deptHeadApproved === false
              ? 0
              : null,
        dept_head_opinion: ap.deptHeadOpinion || "",
        it_feasible:
          ap.itFeasible === true ? 1 : ap.itFeasible === false ? 0 : null,
        it_opinion: ap.itOpinion || "",
        executive_approved:
          ap.executiveApproved === true
            ? 1
            : ap.executiveApproved === false
              ? 0
              : null,
      });
    }
    if (tableName === "form_004_assets") {
      return Object.assign(base, {
        transfer_type: fd.transferType || "",
        division: fd.division || "",
      });
    }
    if (tableName === "form_005_reset_passwords") {
      return Object.assign(base, {
        target_username: fd.username || "",
        temp_password_hash: fd.hasTempPassword ? "[HASHED ••••••]" : "",
        target_ad: ts.ad ? 1 : 0,
        target_email: ts.email ? 1 : 0,
        target_vpn: ts.vpn ? 1 : 0,
        target_smarthealth: ts.smartHealth ? 1 : 0,
        target_other: ts.other ? 1 : 0,
        reason: fd.reason || "",
      });
    }
    if (tableName === "form_006_media_disposals") {
      return Object.assign(base, {
        doc_no: fd.docNo || "",
        original_owner: fd.originalOwner || "",
        model_name: fd.modelName || "",
        serial_no: fd.serialNo || "",
        capacity: fd.capacity || "",
        media_type_hdd: mt.hdd ? 1 : 0,
        media_type_ssd: mt.ssd ? 1 : 0,
        media_type_cd: mt.cd ? 1 : 0,
        media_type_flash: mt.flash ? 1 : 0,
        destruction_method: fd.destructionMethod || "",
        destruction_other_desc: fd.destructionOtherDesc || "",
        reason: fd.reason || "",
      });
    }
    if (tableName === "form_007_data_transfers") {
      return Object.assign(base, {
        doc_no: fd.docNo || "",
        model_name: fd.modelName || "",
        serial_no: fd.serialNo || "",
        storage_type_hdd: st.hdd ? 1 : 0,
        storage_type_ssd: st.ssd ? 1 : 0,
        storage_type_flash: st.flash ? 1 : 0,
        storage_type_other: st.other ? 1 : 0,
        data_details: fd.dataDetails || "",
      });
    }
    if (tableName === "form_008_maintenance_checklists") {
      return Object.assign(base, {
        device_type: fd.deviceType || "",
        check_date: fd.checkDate || "",
        overall_result: fd.overallResult || "",
        notes: fd.notes || "",
      });
    }
    return base;
  }

  async function printFormRowByRequest(tableName, row) {
    var targetTable =
      tableName === "service_requests"
        ? FORM_CODE_TO_DOC_TABLE[String(row.form_code || "").toUpperCase()]
        : tableName;
    var schema = FORM_DOC_SCHEMAS[targetTable];
    if (!schema) return;

    var requestId = tableName === "service_requests" ? row.id : row.request_id;
    var reqData = null;
    if (requestId) {
      try {
        var res = await fetch(
          "/api/requests/" + encodeURIComponent(String(requestId)),
        );
        if (res.ok) {
          var json = await res.json();
          if (json && json.success) reqData = json.data;
        }
      } catch (_e) {
        // fallback to row data
      }
    }

    var values =
      tableName === "service_requests"
        ? mapHydratedFormToDbValues(targetTable, reqData)
        : row;

    printFullImhDocument({
      schema: schema,
      values: values,
      requestData: reqData,
    });
  }

  function renderDocumentRowModal(schema, mode, rowData) {
    rowModalEl.classList.add("mode-doc-form");
    rowModalEl.classList.remove("doc-show-all");
    if (modalDocActionsEl) modalDocActionsEl.classList.remove("hidden");
    if (modalDocFullviewLabelEl)
      modalDocFullviewLabelEl.textContent = "ดูฟอร์มตัวเต็ม";
    state.activeDocContext = {
      schema: schema,
      table: state.activeTable,
      mode: mode,
      rowData: rowData || {},
      requestData: null,
      showAllSteps: false,
    };
    modalFieldsEl.className = "doc-form-root";
    modalFieldsEl.innerHTML = "";

    var colMap = {};
    state.columns.forEach(function (c) {
      colMap[c.name] = c;
    });

    var usedCols = {};
    var paper = document.createElement("div");
    paper.className = "doc-paper";

    // 1. Hospital Document Header
    var header = document.createElement("div");
    header.className = "doc-header";
    header.innerHTML =
      '<div class="doc-brand">' +
      '<div class="doc-imh-logo" aria-hidden="true">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' +
      '<path d="m9 12 2 2 4-4"/>' +
      "</svg>" +
      "</div>" +
      "<div>" +
      '<div class="doc-org-name">ฝ่ายสารสนเทศ (IT Department)</div>' +
      '<div class="doc-org-sub">ระบบแบบฟอร์มอิเล็กทรอนิกส์ด้านไอที (IT E-Service Portal)</div>' +
      '<div class="doc-org-std">มาตรฐานการควบคุมทั่วไปด้านเทคโนโลยีสารสนเทศ (ITGC-01) ประจำปี 2569</div>' +
      "</div>" +
      "</div>" +
      '<div class="doc-code-box">' +
      '<div class="doc-code-label">รหัสเอกสาร</div>' +
      '<div class="doc-code-value">' +
      escapeHtmlCell(schema.code) +
      "</div>" +
      "</div>";
    paper.appendChild(header);

    // 2. Document Title Block
    var titleBlock = document.createElement("div");
    titleBlock.className = "doc-title-block";
    titleBlock.innerHTML =
      '<div class="doc-title-th">' +
      escapeHtmlCell(schema.titleTh) +
      "</div>" +
      '<div class="doc-title-en">(' +
      escapeHtmlCell(schema.titleEn) +
      ")</div>";
    paper.appendChild(titleBlock);

    // 3. Stepper Bar
    var activeStep = 0;
    var stepper = document.createElement("div");
    stepper.className = "doc-stepper";
    var stepButtons = [];
    var stepPanels = [];
    var stepCounterEl = document.createElement("span");
    stepCounterEl.className = "doc-step-counter";
    var prevStepBtn = document.createElement("button");
    prevStepBtn.type = "button";
    prevStepBtn.className = "btn btn-light btn-sm";
    var nextStepBtn = document.createElement("button");
    nextStepBtn.type = "button";
    nextStepBtn.className = "btn btn-success btn-sm";

    function setDocStep(idx) {
      activeStep = Math.max(0, Math.min(schema.steps.length - 1, idx));
      stepButtons.forEach(function (sb, i) {
        sb.classList.remove("active", "done");
        if (i === activeStep) sb.classList.add("active");
        else if (i < activeStep) sb.classList.add("done");
      });
      stepPanels.forEach(function (sp, i) {
        sp.classList.toggle("hidden", i !== activeStep);
      });
      stepCounterEl.textContent =
        "ขั้นตอนที่ " + (activeStep + 1) + " จาก " + schema.steps.length;
      prevStepBtn.disabled = activeStep === 0;
      prevStepBtn.textContent = "‹ ย้อนกลับ";
      if (activeStep < schema.steps.length - 1) {
        nextStepBtn.classList.remove("hidden");
        nextStepBtn.textContent =
          "ถัดไป: " + schema.steps[activeStep + 1].title + " ›";
      } else {
        nextStepBtn.classList.add("hidden");
      }
    }

    schema.steps.forEach(function (st, idx) {
      if (idx > 0) {
        var line = document.createElement("div");
        line.className = "doc-step-line";
        stepper.appendChild(line);
      }
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "doc-step-btn";
      btn.innerHTML =
        '<span class="doc-step-circle">' +
        (idx + 1) +
        "</span>" +
        "<span>" +
        '<div class="doc-step-title">' +
        escapeHtmlCell(st.title) +
        "</div>" +
        '<div class="doc-step-sub">' +
        escapeHtmlCell(st.desc) +
        "</div>" +
        "</span>";
      btn.addEventListener("click", function () {
        setDocStep(idx);
      });
      stepButtons.push(btn);
      stepper.appendChild(btn);
    });
    paper.appendChild(stepper);

    var requesterCardEl = null;
    var childContainers = [];

    // 4. Build Step Panels (all remain in DOM so submitRowForm collects every column)
    schema.steps.forEach(function (st) {
      var panel = document.createElement("div");
      panel.className = "doc-step-panel";

      var secBar = document.createElement("div");
      secBar.className = "doc-section-bar";
      secBar.innerHTML =
        '<span class="doc-section-title">' +
        escapeHtmlCell(st.sectionTitle) +
        "</span>" +
        '<span class="doc-section-hint">' +
        escapeHtmlCell(st.sectionHint || "") +
        "</span>";
      panel.appendChild(secBar);

      if (
        st.showRequesterCard &&
        mode === "edit" &&
        rowData &&
        rowData.request_id
      ) {
        requesterCardEl = document.createElement("div");
        requesterCardEl.className = "doc-requester-box";
        requesterCardEl.innerHTML =
          '<div><div class="doc-req-kv-label">ผู้ยื่นคำขอ</div><div class="doc-req-kv-val">กำลังโหลดข้อมูล...</div></div>';
        panel.appendChild(requesterCardEl);
      }

      if (Array.isArray(st.fields) && st.fields.length > 0) {
        var grid = document.createElement("div");
        grid.className = "doc-grid-2";

        st.fields.forEach(function (fDef) {
          var col = colMap[fDef.col];
          if (!col) return;
          usedCols[col.name] = true;

          var fieldWrap = document.createElement("div");
          fieldWrap.className =
            "doc-field" + (fDef.span === 2 ? " span-2" : "");

          var lbl = document.createElement("label");
          lbl.className = "doc-field-label";
          var lblLeft = document.createElement("span");
          lblLeft.textContent =
            fDef.label || getColumnLabel(state.activeTable, col.name);
          if (col.notNull && !col.autoIncrement && col.defaultValue === null) {
            var star = document.createElement("span");
            star.className = "doc-req-star";
            star.textContent = "*";
            lblLeft.appendChild(star);
          }
          lbl.appendChild(lblLeft);
          fieldWrap.appendChild(lbl);

          var existingVal =
            mode === "edit" && rowData ? rowData[col.name] : null;
          var special = createDocControlForColumn(col, mode, existingVal);

          if (special) {
            fieldWrap.appendChild(special.wrapper);
          } else if (fDef.type === "select" && Array.isArray(fDef.options)) {
            var optSel = document.createElement("select");
            optSel.className = "doc-input";
            optSel.dataset.colName = col.name;
            optSel.innerHTML = fDef.options
              .map(function (opt) {
                return (
                  '<option value="' +
                  escapeHtmlCell(opt.value) +
                  '">' +
                  escapeHtmlCell(opt.label) +
                  "</option>"
                );
              })
              .join("");
            if (
              mode === "edit" &&
              existingVal !== null &&
              existingVal !== undefined
            ) {
              optSel.value = String(existingVal);
            }
            fieldWrap.appendChild(optSel);
          } else if (fDef.type === "tristate") {
            var triSel = document.createElement("select");
            triSel.className = "doc-input";
            triSel.dataset.colName = col.name;
            triSel.innerHTML =
              '<option value="">-- รอดำเนินการ --</option>' +
              '<option value="1">อนุมัติ / เห็นชอบ (1)</option>' +
              '<option value="0">ไม่อนุมัติ / ไม่เห็นชอบ (0)</option>';
            if (
              mode === "edit" &&
              existingVal !== null &&
              existingVal !== undefined
            ) {
              triSel.value =
                Number(existingVal) === 1 || existingVal === true ? "1" : "0";
            }
            fieldWrap.appendChild(triSel);
          } else if (fDef.type === "textarea") {
            var ta = document.createElement("textarea");
            ta.rows = 2;
            ta.className = "doc-input";
            ta.dataset.colName = col.name;
            ta.placeholder = "ระบุ" + (fDef.label || "") + "...";
            if (
              mode === "edit" &&
              existingVal !== null &&
              existingVal !== undefined
            ) {
              ta.value = String(existingVal);
            }
            fieldWrap.appendChild(ta);
          } else if (fDef.type === "date") {
            var dt = document.createElement("input");
            dt.type = "date";
            dt.className = "doc-input";
            dt.dataset.colName = col.name;
            if (mode === "edit" && existingVal) {
              dt.value = formatDocDateInputVal(existingVal);
            } else if (mode === "create" && col.name === "request_date") {
              dt.value = new Date().toISOString().slice(0, 10);
            }
            fieldWrap.appendChild(dt);
          } else {
            var inp = document.createElement("input");
            inp.type = "text";
            inp.className = "doc-input";
            inp.dataset.colName = col.name;
            if (
              mode === "edit" &&
              existingVal !== null &&
              existingVal !== undefined
            ) {
              inp.value = String(existingVal);
            } else if (
              mode === "create" &&
              col.defaultValue !== null &&
              col.defaultValue !== undefined
            ) {
              var cleanDef = String(col.defaultValue).replace(/^'(.*)'$/, "$1");
              inp.value = cleanDef === "NULL" ? "" : cleanDef;
            }
            if (mode === "edit" && col.pk) {
              inp.disabled = true;
            }
            fieldWrap.appendChild(inp);
          }

          grid.appendChild(fieldWrap);
        });

        panel.appendChild(grid);
      }

      if (Array.isArray(st.checkboxes) && st.checkboxes.length > 0) {
        var checkGrid = document.createElement("div");
        checkGrid.className = "doc-check-grid";

        st.checkboxes.forEach(function (cDef) {
          var col = colMap[cDef.col];
          if (!col) return;
          usedCols[col.name] = true;

          var existingVal =
            mode === "edit" && rowData ? rowData[col.name] : col.defaultValue;
          var isChecked =
            Number(existingVal) === 1 ||
            existingVal === true ||
            String(existingVal) === "1";

          var cardLabel = document.createElement("label");
          cardLabel.className =
            "doc-check-card" + (isChecked ? " checked" : "");
          var cb = document.createElement("input");
          cb.type = "checkbox";
          cb.dataset.colName = col.name;
          cb.checked = isChecked;
          cb.addEventListener("change", function () {
            cardLabel.classList.toggle("checked", cb.checked);
          });
          var txt = document.createElement("span");
          txt.textContent = cDef.label;

          cardLabel.appendChild(cb);
          cardLabel.appendChild(txt);
          checkGrid.appendChild(cardLabel);
        });

        panel.appendChild(checkGrid);
      }

      if (st.showChildItems) {
        var childWrap = document.createElement("div");
        childWrap.className = "doc-child-list";
        childWrap.innerHTML =
          '<div class="doc-child-row">กำลังโหลดรายการย่อย...</div>';
        childContainers.push({ kind: st.showChildItems, el: childWrap });
        panel.appendChild(childWrap);

        if (st.showChildItems === "assets" && colMap.evidence_photos) {
          usedCols.evidence_photos = true;
          var photoHidden = document.createElement("input");
          photoHidden.type = "hidden";
          photoHidden.dataset.colName = "evidence_photos";
          var rawEvVal =
            mode === "edit" && rowData ? rowData.evidence_photos : "";
          photoHidden.value =
            rawEvVal !== null && rawEvVal !== undefined ? String(rawEvVal) : "";
          panel.appendChild(photoHidden);

          var photoGalleryWrap = document.createElement("div");
          photoGalleryWrap.className = "doc-evidence-wrap";
          panel.appendChild(photoGalleryWrap);

          var renderDbEvidenceGallery = function () {
            var list = [];
            try {
              list = photoHidden.value ? JSON.parse(photoHidden.value) : [];
            } catch (_e) {
              list = [];
            }
            if (!Array.isArray(list)) list = [];

            photoGalleryWrap.innerHTML = "";
            var gHead = document.createElement("div");
            gHead.className = "doc-evidence-head";
            gHead.innerHTML =
              "<span>รูปถ่ายหลักฐานอุปกรณ์ (" + list.length + " รูป)</span>";

            var addLbl = document.createElement("label");
            addLbl.className = "btn btn-light btn-sm";
            addLbl.textContent = "+ เพิ่มรูปหลักฐาน";
            var fileInp = document.createElement("input");
            fileInp.type = "file";
            fileInp.accept = "image/*";
            fileInp.multiple = true;
            fileInp.style.display = "none";
            fileInp.addEventListener("change", function () {
              if (!fileInp.files || fileInp.files.length === 0) return;
              Array.from(fileInp.files)
                .slice(0, 6 - list.length)
                .forEach(function (file) {
                  if (!file.type || file.type.indexOf("image/") !== 0) return;
                  var reader = new FileReader();
                  reader.onload = function () {
                    var img = new Image();
                    img.onload = function () {
                      var maxDim = 1200;
                      var w = img.width;
                      var h = img.height;
                      if (w > maxDim || h > maxDim) {
                        if (w >= h) {
                          h = Math.round((h * maxDim) / w);
                          w = maxDim;
                        } else {
                          w = Math.round((w * maxDim) / h);
                          h = maxDim;
                        }
                      }
                      var cv = document.createElement("canvas");
                      cv.width = Math.max(1, w);
                      cv.height = Math.max(1, h);
                      cv.getContext("2d").drawImage(
                        img,
                        0,
                        0,
                        cv.width,
                        cv.height,
                      );
                      var next = list.slice();
                      next.push({
                        id: "photo-" + Date.now(),
                        name: file.name,
                        dataUrl: cv.toDataURL("image/jpeg", 0.78),
                        caption: "",
                      });
                      photoHidden.value = JSON.stringify(next);
                      renderDbEvidenceGallery();
                    };
                    img.src = String(reader.result || "");
                  };
                  reader.readAsDataURL(file);
                });
            });
            addLbl.appendChild(fileInp);
            if (list.length < 6) gHead.appendChild(addLbl);
            photoGalleryWrap.appendChild(gHead);

            if (list.length === 0) {
              var emptyP = document.createElement("div");
              emptyP.className = "doc-child-row";
              emptyP.textContent = "ยังไม่มีรูปถ่ายหลักฐานแนบในเอกสาร";
              photoGalleryWrap.appendChild(emptyP);
              return;
            }

            var grid = document.createElement("div");
            grid.className = "doc-evidence-grid";
            list.forEach(function (p, idx) {
              var card = document.createElement("div");
              card.className = "doc-evidence-card";
              var imgEl = document.createElement("img");
              imgEl.src = p.dataUrl || "";
              imgEl.alt = p.caption || p.name || "รูปที่ " + (idx + 1);
              var capEl = document.createElement("div");
              capEl.className = "doc-evidence-cap";
              capEl.textContent = p.caption || p.name || "รูปที่ " + (idx + 1);
              var rmBtn = document.createElement("button");
              rmBtn.type = "button";
              rmBtn.className = "doc-evidence-rm";
              rmBtn.textContent = "×";
              rmBtn.title = "ลบรูปนี้";
              rmBtn.addEventListener("click", function () {
                var next = list.filter(function (_x, i) {
                  return i !== idx;
                });
                photoHidden.value = next.length > 0 ? JSON.stringify(next) : "";
                renderDbEvidenceGallery();
              });
              card.appendChild(imgEl);
              card.appendChild(capEl);
              card.appendChild(rmBtn);
              grid.appendChild(card);
            });
            photoGalleryWrap.appendChild(grid);
          };

          renderDbEvidenceGallery();
        }
      }

      stepPanels.push(panel);
      paper.appendChild(panel);
    });

    // Any unmapped columns fallback cleanly at the end of Step 1
    var extraCols = state.columns.filter(function (c) {
      return !usedCols[c.name];
    });
    if (extraCols.length > 0 && stepPanels[0]) {
      var extraGrid = document.createElement("div");
      extraGrid.className = "doc-grid-2";
      extraCols.forEach(function (col) {
        var fWrap = document.createElement("div");
        fWrap.className = "doc-field";
        var lEl = document.createElement("label");
        lEl.className = "doc-field-label";
        lEl.textContent = getColumnLabel(state.activeTable, col.name);
        var inp = document.createElement("input");
        inp.type = "text";
        inp.className = "doc-input";
        inp.dataset.colName = col.name;
        var val = mode === "edit" && rowData ? rowData[col.name] : null;
        if (val !== null && val !== undefined) inp.value = String(val);
        if (
          (mode === "edit" && col.pk) ||
          (mode === "create" && col.autoIncrement)
        )
          inp.disabled = true;
        fWrap.appendChild(lEl);
        fWrap.appendChild(inp);
        extraGrid.appendChild(fWrap);
      });
      stepPanels[0].appendChild(extraGrid);
    }

    // 5. Step Navigation Footer inside Paper
    var stepNav = document.createElement("div");
    stepNav.className = "doc-step-nav";
    prevStepBtn.addEventListener("click", function () {
      setDocStep(activeStep - 1);
    });
    nextStepBtn.addEventListener("click", function () {
      setDocStep(activeStep + 1);
    });
    stepNav.appendChild(prevStepBtn);
    stepNav.appendChild(stepCounterEl);
    stepNav.appendChild(nextStepBtn);
    paper.appendChild(stepNav);

    modalFieldsEl.appendChild(paper);
    setDocStep(0);

    // Hydrate requester card & child items from /api/requests/:requestId
    if (
      mode === "edit" &&
      rowData &&
      rowData.request_id &&
      (requesterCardEl || childContainers.length > 0)
    ) {
      fetch("/api/requests/" + encodeURIComponent(String(rowData.request_id)))
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (json) {
          var req = json && json.success ? json.data : null;
          if (state.activeDocContext) {
            state.activeDocContext.requestData = req;
          }
          if (!req) {
            if (requesterCardEl) {
              requesterCardEl.innerHTML =
                '<div><div class="doc-req-kv-label">เลขที่คำขอ</div><div class="doc-req-kv-val">' +
                escapeHtmlCell(rowData.request_id) +
                "</div></div>";
            }
            childContainers.forEach(function (cc) {
              cc.el.innerHTML =
                '<div class="doc-child-row">ไม่พบรายการย่อยเพิ่มเติม</div>';
            });
            return;
          }

          if (requesterCardEl) {
            var reqSt = formatReportStatusPill(
              req.status || req.currentStatus || "",
            );
            requesterCardEl.innerHTML =
              '<div><div class="doc-req-kv-label">รหัสพนักงาน</div><div class="doc-req-kv-val">' +
              escapeHtmlCell(req.requesterEmpId || "-") +
              "</div></div>" +
              '<div><div class="doc-req-kv-label">ชื่อ-นามสกุล ผู้ยื่นคำขอ</div><div class="doc-req-kv-val">' +
              escapeHtmlCell(req.requesterName || "-") +
              "</div></div>" +
              '<div><div class="doc-req-kv-label">สถานะคำขอ</div><div class="doc-req-kv-val"><span class="log-badge ' +
              reqSt.cls +
              '">' +
              escapeHtmlCell(reqSt.label) +
              "</span></div></div>" +
              '<div><div class="doc-req-kv-label">ตำแหน่ง</div><div class="doc-req-kv-val">' +
              escapeHtmlCell(req.requesterPosition || "-") +
              "</div></div>" +
              '<div><div class="doc-req-kv-label">หน่วยงาน / แผนก</div><div class="doc-req-kv-val">' +
              escapeHtmlCell(req.department || "-") +
              "</div></div>" +
              '<div><div class="doc-req-kv-label">เบอร์โทรศัพท์</div><div class="doc-req-kv-val">' +
              escapeHtmlCell(req.requesterPhone || "-") +
              "</div></div>";
          }

          childContainers.forEach(function (cc) {
            var fd = req.formData || {};
            if (cc.kind === "assets") {
              var items = Array.isArray(fd.items) ? fd.items : [];
              if (items.length === 0) {
                cc.el.innerHTML =
                  '<div class="doc-child-row">ยังไม่มีรายการอุปกรณ์แนบ</div>';
              } else {
                cc.el.innerHTML = items
                  .map(function (it, i) {
                    return (
                      '<div class="doc-child-row">' +
                      "<span><strong>" +
                      (i + 1) +
                      ". " +
                      escapeHtmlCell(it.itemName || it.name || "-") +
                      "</strong> (" +
                      escapeHtmlCell(it.brandModel || "-") +
                      ")</span>" +
                      "<span>S/N: " +
                      escapeHtmlCell(it.serialNo || "-") +
                      " • สภาพ: " +
                      escapeHtmlCell(it.condition || "ปกติ") +
                      "</span>" +
                      "</div>"
                    );
                  })
                  .join("");
              }
            } else if (cc.kind === "checklist") {
              var checks = Array.isArray(fd.checklist)
                ? fd.checklist.map(function (ck, i) {
                    return {
                      id: ck.id || i + 1,
                      title: ck.title || ck.desc || "รายการที่ " + (i + 1),
                      desc: ck.desc || "",
                      isNormal: ck.isNormal !== false,
                      detail: ck.detail || "",
                    };
                  })
                : [];
              if (state.activeDocContext) {
                state.activeDocContext.checklistItems = checks;
              }
              if (checks.length === 0) {
                cc.el.innerHTML =
                  '<div class="doc-child-row">ยังไม่มีรายการตรวจเช็ก</div>';
              } else {
                cc.el.innerHTML = "";
                var topBar = document.createElement("div");
                topBar.style.display = "flex";
                topBar.style.justifyContent = "space-between";
                topBar.style.alignItems = "center";
                topBar.style.marginBottom = "8px";
                var hintEl = document.createElement("span");
                hintEl.style.fontSize = "12px";
                hintEl.style.color = "#475569";
                hintEl.textContent =
                  "เจ้าหน้าที่ IT สามารถคลิกสลับ ปกติ / ผิดปกติ และพิมพ์ผลตรวจรายข้อด้านล่าง";
                var allOkBtn = document.createElement("button");
                allOkBtn.type = "button";
                allOkBtn.className = "btn btn-success btn-sm";
                allOkBtn.textContent = "ติ๊กปกติทั้งหมด";
                topBar.appendChild(hintEl);
                topBar.appendChild(allOkBtn);
                cc.el.appendChild(topBar);

                var syncOverallDropdown = function () {
                  var hasAbn = checks.some(function (it) {
                    return it.isNormal === false;
                  });
                  var overallInp = modalFieldsEl.querySelector(
                    '[data-col-name="overall_result"]',
                  );
                  if (overallInp) {
                    overallInp.value = hasAbn ? "ABNORMAL" : "NORMAL";
                  }
                };

                var renderChecklistRows = function () {
                  while (cc.el.children.length > 1) {
                    cc.el.removeChild(cc.el.lastChild);
                  }
                  checks.forEach(function (ck, idx) {
                    var rowBox = document.createElement("div");
                    rowBox.className = "doc-child-row";
                    rowBox.style.flexDirection = "column";
                    rowBox.style.alignItems = "stretch";
                    rowBox.style.gap = "6px";

                    var headRow = document.createElement("div");
                    headRow.style.display = "flex";
                    headRow.style.justifyContent = "space-between";
                    headRow.style.alignItems = "center";
                    headRow.style.gap = "8px";

                    var titleSpan = document.createElement("span");
                    titleSpan.style.fontWeight = "600";
                    titleSpan.textContent = idx + 1 + ". " + ck.title;

                    var toggleWrap = document.createElement("div");
                    toggleWrap.style.display = "inline-flex";
                    toggleWrap.style.gap = "4px";
                    toggleWrap.style.flexShrink = "0";

                    var okBtn = document.createElement("button");
                    okBtn.type = "button";
                    okBtn.className =
                      "btn btn-sm " +
                      (ck.isNormal !== false ? "btn-success" : "btn-light");
                    okBtn.textContent = "ปกติ";
                    okBtn.addEventListener("click", function () {
                      ck.isNormal = true;
                      syncOverallDropdown();
                      renderChecklistRows();
                    });

                    var errBtn = document.createElement("button");
                    errBtn.type = "button";
                    errBtn.className =
                      "btn btn-sm " +
                      (ck.isNormal === false ? "btn-danger" : "btn-light");
                    errBtn.textContent = "ผิดปกติ";
                    errBtn.addEventListener("click", function () {
                      ck.isNormal = false;
                      syncOverallDropdown();
                      renderChecklistRows();
                    });

                    toggleWrap.appendChild(okBtn);
                    toggleWrap.appendChild(errBtn);
                    headRow.appendChild(titleSpan);
                    headRow.appendChild(toggleWrap);

                    var detailInp = document.createElement("input");
                    detailInp.type = "text";
                    detailInp.className = "doc-input";
                    detailInp.placeholder =
                      "รายละเอียดที่พบ / บันทึกผลตรวจข้อ " + (idx + 1) + "...";
                    detailInp.value = ck.detail || "";
                    detailInp.addEventListener("input", function () {
                      ck.detail = detailInp.value;
                    });

                    rowBox.appendChild(headRow);
                    rowBox.appendChild(detailInp);
                    cc.el.appendChild(rowBox);
                  });
                };

                allOkBtn.addEventListener("click", function () {
                  checks.forEach(function (ck) {
                    ck.isNormal = true;
                  });
                  syncOverallDropdown();
                  renderChecklistRows();
                });

                renderChecklistRows();
              }
            } else if (cc.kind === "transferItems") {
              var tItems = Array.isArray(fd.transferItems)
                ? fd.transferItems
                : [];
              if (tItems.length === 0) {
                cc.el.innerHTML =
                  '<div class="doc-child-row">ใช้ข้อมูลอุปกรณ์หลักในฟอร์ม</div>';
              } else {
                cc.el.innerHTML = tItems
                  .map(function (it, i) {
                    return (
                      '<div class="doc-child-row">' +
                      "<span><strong>" +
                      (i + 1) +
                      ". " +
                      escapeHtmlCell(it.modelName || "ไม่ระบุรุ่น") +
                      "</strong> (S/N: " +
                      escapeHtmlCell(it.serialNo || "-") +
                      ")</span>" +
                      "<span>" +
                      escapeHtmlCell(it.dataDetails || "-") +
                      "</span>" +
                      "</div>"
                    );
                  })
                  .join("");
              }
            }
          });
        })
        .catch(function () {});
    }

    rowModalEl.classList.remove("hidden");
  }

  function buildCleanFieldInput(col, mode, existingVal, opts) {
    var options = opts || {};
    var isLockedPk =
      (mode === "create" && col.autoIncrement) || (mode === "edit" && col.pk);
    var lookupOpts = !isLockedPk ? getLookupOptionsForColumn(col.name) : null;
    var isPasswordCol = Boolean(PASSWORD_COLUMNS[col.name]);

    if (lookupOpts && lookupOpts.length > 0) {
      var sel = document.createElement("select");
      sel.className = "doc-input";
      sel.dataset.colName = col.name;
      var emptyOpt = document.createElement("option");
      emptyOpt.value = "";
      emptyOpt.textContent = "-- กรุณาเลือก --";
      sel.appendChild(emptyOpt);
      lookupOpts.forEach(function (optItem) {
        var o = document.createElement("option");
        o.value = String(optItem.value);
        o.textContent = optItem.label;
        sel.appendChild(o);
      });
      if (
        mode === "edit" &&
        existingVal !== null &&
        existingVal !== undefined
      ) {
        var existingStr = String(existingVal);
        if (existingStr !== "") {
          var hasExistingOpt = Array.prototype.some.call(
            sel.options,
            function (o) {
              return o.value === existingStr;
            },
          );
          if (!hasExistingOpt) {
            var extraOpt = document.createElement("option");
            extraOpt.value = existingStr;
            extraOpt.textContent = existingStr + " (ค่าเดิม)";
            sel.appendChild(extraOpt);
          }
        }
        sel.value = existingStr;
      } else if (mode === "create" && state.activeTable === "employees") {
        if (col.name === "account_status") sel.value = "ACTIVE";
        else if (col.name === "is_active") sel.value = "1";
        else if (col.name === "must_change_password") sel.value = "1";
      } else if (mode === "create" && state.activeTable === "it_routine_logs") {
        if (
          col.name === "form_code" &&
          state.routineFormFilter &&
          state.routineFormFilter !== "ALL"
        ) {
          sel.value = state.routineFormFilter;
        } else if (col.name === "status") {
          sel.value = "NORMAL";
        }
      }
      return sel;
    }

    if (isPasswordCol) {
      var pwWrap = document.createElement("div");
      pwWrap.className = "doc-pw-wrap";
      var pwInput = document.createElement("input");
      pwInput.type = "password";
      pwInput.className = "doc-input";
      pwInput.dataset.colName = col.name;
      pwInput.autocomplete = "new-password";
      if (mode === "edit" && existingVal === "[HASHED ••••••]") {
        pwInput.dataset.hasExistingHash = "1";
        pwInput.placeholder =
          state.activeTable === "employees"
            ? "ตั้งรหัสแล้ว (พิมพ์ใหม่เฉพาะตอนต้องการรีเซ็ต)"
            : "ตั้งรหัสแล้ว (พิมพ์ใหม่เฉพาะตอนเปลี่ยน)";
      } else {
        pwInput.placeholder = "อย่างน้อย 6 ตัวอักษร (เช่น Imh@2569)";
      }
      var eyeBtn = document.createElement("button");
      eyeBtn.type = "button";
      eyeBtn.className = "pw-eye-btn";
      eyeBtn.title = "แสดง/ซ่อนรหัสผ่าน";
      bindPasswordToggle(pwInput, eyeBtn);
      pwWrap.appendChild(pwInput);
      pwWrap.appendChild(eyeBtn);
      return pwWrap;
    }

    var isTextarea =
      options.textarea ||
      /^(notes|remark|comments|message|details_json|description)$/i.test(
        col.name,
      );
    if (isTextarea) {
      var ta = document.createElement("textarea");
      ta.rows = 2;
      ta.className = "doc-input";
      ta.dataset.colName = col.name;
      if (
        mode === "edit" &&
        existingVal !== null &&
        existingVal !== undefined
      ) {
        if (
          state.activeTable === "it_routine_logs" &&
          col.name === "details_json"
        ) {
          var summaryVal = formatRoutineDetails(existingVal, options.rowData);
          ta.value = summaryVal;
          ta.dataset.origJson = String(existingVal);
          ta.dataset.origSummary = summaryVal;
        } else {
          ta.value = String(existingVal);
        }
      } else if (
        mode === "create" &&
        state.activeTable === "it_routine_logs" &&
        col.name === "details_json"
      ) {
        ta.placeholder = "อธิบายอาการผิดปกติ หรือผลการตรวจเช็ก...";
      }
      return ta;
    }

    var inp = document.createElement("input");
    var isDate = options.date || /(_date)$/i.test(col.name);
    inp.type = isDate ? "date" : "text";
    inp.className = "doc-input";
    inp.dataset.colName = col.name;
    if (options.placeholder) inp.placeholder = options.placeholder;

    if (mode === "create") {
      if (col.autoIncrement) {
        inp.placeholder = "สร้างอัตโนมัติ";
        inp.disabled = true;
      } else if (col.name === "username") {
        inp.placeholder = "เช่น somchai (อย่างน้อย 3 ตัว)";
      } else if (
        state.activeTable === "it_routine_logs" &&
        col.name === "log_date"
      ) {
        inp.value = new Date().toISOString().slice(0, 10);
      } else if (
        state.activeTable === "it_routine_logs" &&
        col.name === "log_time"
      ) {
        var nowTime = new Date();
        inp.value =
          String(nowTime.getHours()).padStart(2, "0") +
          ":" +
          String(nowTime.getMinutes()).padStart(2, "0");
      } else if (
        state.activeTable === "it_routine_logs" &&
        col.name === "operator_name" &&
        state.currentUser
      ) {
        inp.value =
          state.currentUser.fullNameTh ||
          [
            state.currentUser.title,
            state.currentUser.firstNameTh,
            state.currentUser.lastNameTh,
          ]
            .filter(Boolean)
            .join(" ")
            .trim();
      } else if (col.defaultValue !== null && col.defaultValue !== undefined) {
        var cleanDef = String(col.defaultValue).replace(/^'(.*)'$/, "$1");
        inp.value = cleanDef === "NULL" ? "" : cleanDef;
      }
    } else {
      if (existingVal !== null && existingVal !== undefined) {
        inp.value = isDate
          ? formatDocDateInputVal(existingVal)
          : String(existingVal);
      }
      if (col.pk) inp.disabled = true;
    }
    return inp;
  }

  function renderEmployeeRowModal(mode, rowData) {
    rowModalEl.classList.remove("mode-doc-form", "doc-show-all");
    rowModalEl.classList.add("mode-clean-form");
    if (modalDocActionsEl) modalDocActionsEl.classList.add("hidden");
    state.activeDocContext = null;

    modalFieldsEl.className = "clean-form-root";
    modalFieldsEl.innerHTML = "";

    var colMap = {};
    state.columns.forEach(function (c) {
      colMap[c.name] = c;
    });

    var valOf = function (name) {
      return mode === "edit" && rowData ? rowData[name] : null;
    };

    // 1. Profile Header Card
    var fullName =
      mode === "edit" && rowData
        ? [rowData.title, rowData.first_name_th, rowData.last_name_th]
            .filter(Boolean)
            .join(" ")
            .trim() ||
          rowData.emp_code ||
          "พนักงาน"
        : "เพิ่มพนักงานใหม่เข้าสู่ระบบ";
    var initial = getSenderInitial(
      mode === "edit" && rowData ? rowData.first_name_th || fullName : "พ",
    );
    var stCode = String(valOf("account_status") || "ACTIVE").toUpperCase();
    var stMeta = EMPLOYEE_ACCOUNT_STATUS_META[stCode] || {
      label: stCode,
      tone: "log-green",
    };

    var banner = document.createElement("div");
    banner.className = "clean-emp-banner";
    banner.innerHTML =
      '<div class="clean-emp-banner-left">' +
      '<span class="clean-emp-avatar">' +
      escapeHtmlCell(initial) +
      "</span>" +
      "<div>" +
      '<div class="clean-emp-name">' +
      escapeHtmlCell(fullName) +
      "</div>" +
      '<div class="clean-emp-sub">' +
      (mode === "edit" && rowData
        ? "รหัสพนักงาน: " +
          escapeHtmlCell(rowData.emp_code || "-") +
          (rowData.position ? " • " + escapeHtmlCell(rowData.position) : "")
        : "กรอกข้อมูลส่วนตัว สังกัด และกำหนดสิทธิ์เข้าใช้งาน") +
      "</div>" +
      "</div>" +
      "</div>" +
      '<span class="log-badge ' +
      stMeta.tone +
      '">' +
      escapeHtmlCell(stMeta.label) +
      "</span>";
    modalFieldsEl.appendChild(banner);

    // Helper to build a clean section card
    function makeSection(title, hint, gridClass, fields) {
      var card = document.createElement("div");
      card.className = "clean-section-card";
      var head = document.createElement("div");
      head.className = "clean-section-head";
      head.innerHTML =
        '<span class="clean-section-title">' +
        escapeHtmlCell(title) +
        "</span>" +
        '<span class="clean-section-hint">' +
        escapeHtmlCell(hint) +
        "</span>";
      card.appendChild(head);

      var grid = document.createElement("div");
      grid.className = gridClass;

      fields.forEach(function (f) {
        var col = colMap[f.col];
        if (!col) return;
        var wrap = document.createElement("div");
        wrap.className =
          "clean-field" +
          (f.span === 2 ? " span-2" : f.span === "full" ? " span-full" : "");

        var lbl = document.createElement("label");
        lbl.className = "clean-label";
        lbl.textContent = f.label;
        if (col.notNull && !col.autoIncrement && col.defaultValue === null) {
          var star = document.createElement("span");
          star.className = "doc-req-star";
          star.textContent = "*";
          lbl.appendChild(star);
        }
        wrap.appendChild(lbl);
        wrap.appendChild(
          buildCleanFieldInput(col, mode, valOf(col.name), {
            placeholder: f.placeholder,
          }),
        );
        grid.appendChild(wrap);
      });

      card.appendChild(grid);
      return card;
    }

    // Section 1: Personal Info
    modalFieldsEl.appendChild(
      makeSection(
        "1. ข้อมูลส่วนตัวพนักงาน",
        "ช่องที่มี * จำเป็นต้องกรอก (ช่องอื่นเว้นว่างได้)",
        "clean-grid-3",
        [
          { col: "emp_code", label: "รหัสพนักงาน", placeholder: "เช่น 168032" },
          { col: "title", label: "คำนำหน้า", placeholder: "นาย / นาง / น.ส." },
          { col: "nickname", label: "ชื่อเล่น", placeholder: "ไม่บังคับ" },
          {
            col: "first_name_th",
            label: "ชื่อ (ภาษาไทย)",
            placeholder: "ชื่อจริง",
          },
          {
            col: "last_name_th",
            label: "นามสกุล (ภาษาไทย)",
            placeholder: "นามสกุล",
          },
          {
            col: "first_name_en",
            label: "ชื่อ (อังกฤษ)",
            placeholder: "First Name (ไม่บังคับ)",
          },
          {
            col: "last_name_en",
            label: "นามสกุล (อังกฤษ)",
            placeholder: "Last Name (ไม่บังคับ)",
          },
        ],
      ),
    );

    // Section 2: Position, Dept & Contact
    modalFieldsEl.appendChild(
      makeSection(
        "2. ตำแหน่ง แผนก & ช่องทางติดต่อ",
        "ระบุสังกัดและเบอร์/อีเมลสำหรับติดต่อ",
        "clean-grid-2",
        [
          {
            col: "position",
            label: "ตำแหน่ง",
            placeholder: "เช่น เจ้าหน้าที่ / ผู้จัดการ",
          },
          { col: "department_id", label: "แผนก / หน่วยงาน" },
          {
            col: "phone",
            label: "เบอร์โทรศัพท์ / โทรภายใน",
            placeholder: "เช่น 081-xxx-xxxx หรือ ต่อ 101",
          },
          {
            col: "email",
            label: "อีเมล",
            placeholder: "example@intermed.co.th",
          },
        ],
      ),
    );

    // Section 3: Account, Role & Password
    var sec3 = makeSection(
      "3. บัญชีเข้าสู่ระบบ & สิทธิ์การใช้งาน",
      "กำหนดระดับสิทธิ์อนุมัติและรหัสผ่าน",
      "clean-grid-3",
      [
        { col: "role_id", label: "สิทธิ์ผู้ใช้งาน (Role)", span: 2 },
        { col: "account_status", label: "สถานะบัญชี" },
        { col: "username", label: "ชื่อผู้ใช้ (Username)" },
        {
          col: "password_hash",
          label: mode === "edit" ? "รีเซ็ตรหัสผ่านใหม่" : "รหัสผ่านชั่วคราว",
        },
        {
          col: "must_change_password",
          label: "บังคับเปลี่ยนรหัสเมื่อเข้าระบบ",
        },
      ],
    );

    // Hidden synced is_active select so submitRowForm stays 100% consistent
    if (colMap.is_active) {
      var hiddenActive = buildCleanFieldInput(
        colMap.is_active,
        mode,
        valOf("is_active"),
      );
      hiddenActive.classList.add("hidden");
      sec3.appendChild(hiddenActive);
    }

    var pwNote = document.createElement("div");
    pwNote.className = "clean-hint-note";
    pwNote.textContent =
      mode === "edit"
        ? '💡 หากไม่ต้องการเปลี่ยนรหัสผ่าน ให้ปล่อยช่อง "รีเซ็ตรหัสผ่านใหม่" ว่างไว้ ระบบจะคงรหัสเดิมของผู้ใช้ไว้ตามปกติ'
        : "💡 พนักงานที่ตั้งรหัสผ่านเริ่มต้นจากหลังบ้าน จะถูกบังคับให้เปลี่ยนเป็นรหัสผ่านส่วนตัวเมื่อเข้าสู่ระบบครั้งแรก";
    sec3.appendChild(pwNote);
    modalFieldsEl.appendChild(sec3);

    // Sync account_status <-> is_active
    var statusCtrl = modalFieldsEl.querySelector(
      '[data-col-name="account_status"]',
    );
    var activeCtrl = modalFieldsEl.querySelector('[data-col-name="is_active"]');
    if (statusCtrl && activeCtrl) {
      statusCtrl.addEventListener("change", function () {
        activeCtrl.value = statusCtrl.value === "ACTIVE" ? "1" : "0";
      });
    }

    var currentRoleUpper = String(
      (state.currentUser &&
        (state.currentUser.roleCode || state.currentUser.role)) ||
        "",
    ).toUpperCase();
    var canFullDbAdmin =
      (state.currentUser &&
        Array.isArray(state.currentUser.permissions) &&
        state.currentUser.permissions.indexOf("db_viewer") !== -1) ||
      currentRoleUpper === "IT_OFFICER";
    if (!canFullDbAdmin) {
      var empRoleCtrl = modalFieldsEl.querySelector(
        '[data-col-name="role_id"]',
      );
      var empPwCtrl = modalFieldsEl.querySelector(
        '[data-col-name="password_hash"]',
      );
      var empMustChgCtrl = modalFieldsEl.querySelector(
        '[data-col-name="must_change_password"]',
      );
      if (empRoleCtrl) {
        if (mode === "create") {
          var reqOpt = ((state.lookups && state.lookups.role_id) || []).find(
            function (r) {
              return String(r.roleCode || "").toUpperCase() === "REQUESTER";
            },
          );
          if (reqOpt) empRoleCtrl.value = String(reqOpt.value);
        }
        empRoleCtrl.disabled = true;
      }
      if (empPwCtrl) empPwCtrl.disabled = true;
      if (empMustChgCtrl) empMustChgCtrl.disabled = true;
    }

    // Subtle metadata footer (ID & timestamps instead of noisy inputs)
    if (mode === "edit" && rowData) {
      var metaFoot = document.createElement("div");
      metaFoot.className = "clean-meta-foot";
      metaFoot.textContent =
        "ลำดับอ้างอิงในระบบ (ID): " +
        (rowData.id || "-") +
        (rowData.created_at
          ? "  •  สร้างเมื่อ: " + String(rowData.created_at)
          : "") +
        (rowData.updated_at
          ? "  •  อัปเดตล่าสุด: " + String(rowData.updated_at)
          : "");
      modalFieldsEl.appendChild(metaFoot);
    }

    rowModalEl.classList.remove("hidden");
  }

  var F_COM_SCHEMAS = {
    "F-COM-001": {
      title: "แบบฟอร์มบันทึกการตรวจเช็คห้องเซิร์ฟเวอร์",
      frequency: "ทุกวัน (Daily)",
      showTime: true,
      defaultItemName: "ห้องเซิร์ฟเวอร์หลัก",
      defaultDepartment: "ฝ่ายสารสนเทศ (IT)",
      operatorLabel: "ผู้ตรวจเช็ค",
      detailFields: [
        {
          key: "server_status",
          label: "สถานะเซิร์ฟเวอร์",
          type: "select",
          options: ["ปกติ", "ผิดปกติ"],
          defaultVal: "ปกติ",
        },
        {
          key: "switch_status",
          label: "สถานะ Network Switch",
          type: "select",
          options: ["ปกติ", "ผิดปกติ"],
          defaultVal: "ปกติ",
        },
        {
          key: "ups_status",
          label: "ระบบไฟสำรอง (UPS)",
          type: "select",
          options: ["ปกติ", "ผิดปกติ"],
          defaultVal: "ปกติ",
        },
        {
          key: "aircon_status",
          label: "ระบบปรับอากาศ",
          type: "select",
          options: ["ปกติ", "ผิดปกติ"],
          defaultVal: "ปกติ",
        },
        {
          key: "cleanliness_status",
          label: "ความสะอาดห้อง",
          type: "select",
          options: ["สะอาด", "ยังไม่ทำความสะอาด"],
          defaultVal: "สะอาด",
        },
        {
          key: "rack_lock",
          label: "การล็อกตู้ Rack",
          type: "select",
          options: ["ล็อกเรียบร้อย", "ไม่เรียบร้อย"],
          defaultVal: "ล็อกเรียบร้อย",
        },
      ],
    },
    "F-COM-002": {
      title: "แบบฟอร์มบันทึกอุณหภูมิห้องเซิร์ฟเวอร์",
      frequency: "ทุกวัน (Daily)",
      showTime: true,
      defaultItemName: "เครื่องวัดอุณหภูมิห้องเซิร์ฟเวอร์",
      defaultDepartment: "ฝ่ายสารสนเทศ (IT)",
      operatorLabel: "ผู้ตรวจเช็ค",
      detailFields: [
        {
          key: "temperature_c",
          label: "อุณหภูมิ (°C)",
          type: "number",
          step: "0.1",
          placeholder: "เช่น 20.5",
          required: true,
        },
        {
          key: "humidity_pct",
          label: "ความชื้นสัมพัทธ์ (%)",
          type: "number",
          step: "1",
          placeholder: "เช่น 48",
        },
        {
          key: "aircon_status",
          label: "สถานะเครื่องปรับอากาศ",
          type: "select",
          options: ["ปกติ", "ผิดปกติ"],
          defaultVal: "ปกติ",
          span: 2,
        },
      ],
    },
    "F-COM-003": {
      title: "แบบฟอร์มบันทึกการ Back UP ข้อมูลเซิร์ฟเวอร์",
      frequency: "ทุกวัน (Daily)",
      showTime: false,
      itemField: {
        label: "ชื่องาน Backup (Job Name)",
        placeholder: "เช่น SmartHealth Database",
        required: true,
        detailKey: "job_name",
      },
      defaultDepartment: "ฝ่ายสารสนเทศ (IT)",
      operatorLabel: "ผู้ดำเนินการ",
      detailFields: [
        {
          key: "backup_status",
          label: "สถานะ Backup",
          type: "select",
          options: ["SUCCESS", "FAILED"],
          defaultVal: "SUCCESS",
        },
        {
          key: "backup_type",
          label: "ประเภทการสำรอง",
          type: "select",
          options: ["Full Backup", "Incremental", "Differential"],
          defaultVal: "Full Backup",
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
          key: "verify_restore",
          label: "ผลทดสอบกู้คืนข้อมูล",
          type: "select",
          options: ["สำเร็จ", "รอทดสอบ", "ไม่สำเร็จ"],
          defaultVal: "สำเร็จ",
          span: 2,
        },
      ],
    },
    "F-COM-004": {
      title: "แบบฟอร์มตรวจเช็คและซ่อมบำรุง MD (ทุก 6 เดือน)",
      frequency: "ทุก 6 เดือน (Semi-Annual)",
      showTime: false,
      itemField: {
        label: "รหัสอุปกรณ์ / ยี่ห้อ / รุ่น",
        placeholder: "เช่น Dell OptiPlex 7000 (ห้อง MD-01)",
        required: true,
        detailKey: "device_info",
      },
      defaultDepartment: "ฝ่ายสารสนเทศ (IT)",
      operatorLabel: "ช่างผู้ดำเนินการ",
      detailFields: [
        {
          key: "inspection_details",
          label: "รายละเอียดการตรวจเช็ค",
          type: "textarea",
          span: 2,
          placeholder: "เช่น เป่าฝุ่น ตรวจพัดลม CPU ทดสอบ RAM",
        },
        {
          key: "replaced_parts",
          label: "อะไหล่ที่เปลี่ยน (ถ้ามี)",
          type: "text",
          placeholder: "เช่น ซิลิโคนระบายความร้อน",
        },
        { key: "next_due_date", label: "กำหนดตรวจรอบถัดไป", type: "date" },
      ],
    },
    "F-COM-005": {
      title: "แบบฟอร์มตรวจสอบโปรแกรม Antivirus",
      frequency: "ทุกเดือน (Monthly)",
      showTime: false,
      itemField: {
        label: "ชื่อเครื่อง PC / แผนก",
        placeholder: "เช่น PC แผนกฝ่ายการเงิน (12 เครื่อง)",
        required: true,
      },
      defaultDepartment: "ฝ่ายสารสนเทศ (IT)",
      operatorLabel: "ผู้ตรวจสอบ",
      detailFields: [
        {
          key: "update_status",
          label: "สถานะอัปเดตฐานข้อมูลไวรัส",
          type: "select",
          options: ["อัปเดตล่าสุด", "ต้องอัปเดต"],
          defaultVal: "อัปเดตล่าสุด",
        },
        {
          key: "scan_result",
          label: "ผลการสแกน",
          type: "select",
          options: ["ไม่พบภัยคุกคาม", "พบภัยคุกคาม"],
          defaultVal: "ไม่พบภัยคุกคาม",
        },
        {
          key: "action_taken",
          label: "การจัดการ / แก้ไข",
          type: "text",
          span: 2,
          placeholder: "เช่น ปลอดภัย / กักกันไฟล์แล้ว",
        },
      ],
    },
    "F-COM-006": {
      title: "แบบฟอร์มตรวจสอบตัวระบบ Firewall",
      frequency: "ทุกเดือน (Monthly)",
      showTime: false,
      defaultItemName: "Firewall Gateway หลัก",
      defaultDepartment: "ฝ่ายสารสนเทศ (IT)",
      operatorLabel: "ผู้ตรวจสอบ",
      detailFields: [
        {
          key: "cpu_usage_pct",
          label: "CPU Usage (%)",
          type: "number",
          step: "0.1",
          placeholder: "เช่น 15",
        },
        {
          key: "memory_usage_pct",
          label: "Memory Usage (%)",
          type: "number",
          step: "0.1",
          placeholder: "เช่น 40",
        },
        {
          key: "link_status",
          label: "Internet Link",
          type: "select",
          options: ["ปกติ", "ขัดข้อง"],
          defaultVal: "ปกติ",
        },
        {
          key: "vpn_status",
          label: "VPN Connection",
          type: "select",
          options: ["ปกติ", "ขัดข้อง"],
          defaultVal: "ปกติ",
        },
      ],
    },
    "F-COM-007": {
      title: "แบบฟอร์มบันทึกการเก็บ Log ข้อมูลระบบ Firewall",
      frequency: "ทุกเดือน (Monthly / 90 วัน)",
      showTime: false,
      defaultItemName: "Firewall Traffic Log (90 วัน)",
      defaultDepartment: "ฝ่ายสารสนเทศ (IT)",
      operatorLabel: "ผู้ดำเนินการ",
      detailFields: [
        {
          key: "log_range",
          label: "ช่วงวันที่ของ Log",
          type: "text",
          span: 2,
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
      ],
    },
    "F-COM-008": {
      title: "แบบฟอร์มบันทึกงานบริการ Support",
      frequency: "ประจำวัน (Helpdesk Service Log)",
      showTime: true,
      itemField: {
        label: "เลขที่ใบคำขอ / งานอ้างอิง",
        placeholder: "เช่น REQ-2569-001 (ไม่บังคับ)",
      },
      deptField: {
        label: "ผู้แจ้ง / แผนก",
        placeholder: "เช่น แผนกห้องแลบ (คุณสมชาย)",
        required: true,
      },
      operatorLabel: "ผู้ดำเนินการ (ไอที)",
      detailFields: [
        {
          key: "service_status",
          label: "สถานะการให้บริการ",
          type: "select",
          options: ["เรียบร้อย", "รอดำเนินการ", "ไม่อนุมัติ"],
          defaultVal: "เรียบร้อย",
        },
        {
          key: "service_recipient",
          label: "ผู้รับบริการ / ตรวจรับ",
          type: "text",
          placeholder: "ชื่อผู้รับบริการ",
        },
        {
          key: "issue_description",
          label: "รายละเอียดปัญหา / คำขอ",
          type: "textarea",
          span: 2,
          placeholder: "อธิบายอาการหรือปัญหาที่ได้รับแจ้ง...",
          required: true,
        },
        {
          key: "solution_description",
          label: "วิธีแก้ไขเบื้องต้น / การดำเนินการ",
          type: "textarea",
          span: 2,
          placeholder: "สรุปวิธีการแก้ไขหรือดำเนินการของฝ่าย IT...",
        },
      ],
    },
  };

  function renderRoutineRowModal(mode, rowData) {
    rowModalEl.classList.remove("mode-doc-form", "doc-show-all");
    rowModalEl.classList.add("mode-clean-form");
    if (modalDocActionsEl) modalDocActionsEl.classList.add("hidden");
    state.activeDocContext = null;

    modalFieldsEl.className = "clean-form-root";
    modalFieldsEl.innerHTML = "";

    var initialCode =
      mode === "edit" && rowData && rowData.form_code
        ? String(rowData.form_code).trim().toUpperCase()
        : state.routineFormFilter && state.routineFormFilter !== "ALL"
          ? state.routineFormFilter
          : "F-COM-001";
    if (!F_COM_SCHEMAS[initialCode]) initialCode = "F-COM-001";

    var parsedExistingDetails =
      mode === "edit" && rowData && rowData.details_json
        ? parseJsonSafe(rowData.details_json)
        : {};
    var draftState = {
      formCode: initialCode,
      log_date:
        mode === "edit" && rowData && rowData.log_date
          ? formatDocDateInputVal(rowData.log_date)
          : new Date().toISOString().slice(0, 10),
      log_time:
        mode === "edit" && rowData && rowData.log_time
          ? String(rowData.log_time)
          : String(new Date().getHours()).padStart(2, "0") +
            ":" +
            String(new Date().getMinutes()).padStart(2, "0"),
      item_name:
        mode === "edit" && rowData && rowData.item_name
          ? String(rowData.item_name)
          : "",
      department:
        mode === "edit" && rowData && rowData.department
          ? String(rowData.department)
          : "",
      status:
        mode === "edit" && rowData && rowData.status
          ? String(rowData.status)
          : "NORMAL",
      operator_name:
        mode === "edit" && rowData && rowData.operator_name
          ? String(rowData.operator_name)
          : state.currentUser
            ? state.currentUser.fullNameTh ||
              [
                state.currentUser.title,
                state.currentUser.firstNameTh,
                state.currentUser.lastNameTh,
              ]
                .filter(Boolean)
                .join(" ")
                .trim()
            : "",
      remark:
        mode === "edit" && rowData && rowData.remark
          ? String(rowData.remark)
          : "",
      details: Object.assign({}, parsedExistingDetails),
    };

    // Hidden canonical inputs read cleanly by submitRowForm
    var hiddenFormCode = document.createElement("input");
    hiddenFormCode.type = "hidden";
    hiddenFormCode.dataset.colName = "form_code";
    var hiddenStatus = document.createElement("input");
    hiddenStatus.type = "hidden";
    hiddenStatus.dataset.colName = "status";
    var hiddenDetails = document.createElement("input");
    hiddenDetails.type = "hidden";
    hiddenDetails.dataset.colName = "details_json";
    var hiddenItemName = document.createElement("input");
    hiddenItemName.type = "hidden";
    hiddenItemName.dataset.colName = "item_name";
    var hiddenDept = document.createElement("input");
    hiddenDept.type = "hidden";
    hiddenDept.dataset.colName = "department";
    var hiddenTime = document.createElement("input");
    hiddenTime.type = "hidden";
    hiddenTime.dataset.colName = "log_time";

    modalFieldsEl.appendChild(hiddenFormCode);
    modalFieldsEl.appendChild(hiddenStatus);
    modalFieldsEl.appendChild(hiddenDetails);
    modalFieldsEl.appendChild(hiddenItemName);
    modalFieldsEl.appendChild(hiddenDept);
    modalFieldsEl.appendChild(hiddenTime);

    var headerBox = document.createElement("div");
    headerBox.className = "clean-section-card";
    var bodyHost = document.createElement("div");
    bodyHost.className = "clean-form-root";

    modalFieldsEl.appendChild(headerBox);
    modalFieldsEl.appendChild(bodyHost);

    function syncHiddenControls() {
      var schema =
        F_COM_SCHEMAS[draftState.formCode] || F_COM_SCHEMAS["F-COM-001"];
      hiddenFormCode.value = draftState.formCode;

      var cleanDetails = {};
      var hasAbnormal = false;
      (schema.detailFields || []).forEach(function (df) {
        var val = draftState.details[df.key];
        if (
          (val === undefined || val === "") &&
          df.defaultVal !== undefined &&
          mode === "create"
        ) {
          val = df.defaultVal;
          draftState.details[df.key] = val;
        }
        if (val !== undefined && val !== null && String(val).trim() !== "") {
          cleanDetails[df.key] = String(val).trim();
          if (isAbnormalValue(val)) hasAbnormal = true;
        }
      });

      if (
        schema.itemField &&
        schema.itemField.detailKey &&
        draftState.item_name
      ) {
        cleanDetails[schema.itemField.detailKey] = draftState.item_name;
      }
      if (draftState.formCode === "F-COM-008") {
        if (draftState.department)
          cleanDetails.department = draftState.department;
        if (draftState.operator_name)
          cleanDetails.operatorName = draftState.operator_name;
        if (parsedExistingDetails.source_form_code)
          cleanDetails.source_form_code =
            parsedExistingDetails.source_form_code;
        if (parsedExistingDetails.source_request_id)
          cleanDetails.source_request_id =
            parsedExistingDetails.source_request_id;
      }

      draftState.status = hasAbnormal ? "ABNORMAL" : "NORMAL";
      hiddenStatus.value = draftState.status;
      hiddenDetails.value = JSON.stringify(cleanDetails);
      hiddenItemName.value =
        draftState.item_name || schema.defaultItemName || "";
      hiddenDept.value =
        draftState.department || schema.defaultDepartment || "";
      hiddenTime.value = schema.showTime ? draftState.log_time || "" : "";
    }

    function renderFormBody() {
      var schema =
        F_COM_SCHEMAS[draftState.formCode] || F_COM_SCHEMAS["F-COM-001"];

      // 1. Selector Bar (8 distinct F-COM forms)
      headerBox.innerHTML = "";
      var hTop = document.createElement("div");
      hTop.className = "clean-section-head";
      hTop.innerHTML =
        '<span class="clean-section-title">เลือกประเภทแบบฟอร์มงานประจำ IT (F-COM-001 ถึง F-COM-008)</span>' +
        '<span class="clean-section-hint">' +
        escapeHtmlCell(schema.frequency) +
        "</span>";
      headerBox.appendChild(hTop);

      var pills = document.createElement("div");
      pills.className = "routine-form-pills";
      Object.keys(F_COM_SCHEMAS).forEach(function (code) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "routine-form-pill" + (draftState.formCode === code ? " active" : "");
        btn.textContent = code;
        btn.title = F_COM_SCHEMAS[code].title;
        if (mode === "edit" && draftState.formCode !== code) {
          btn.disabled = true;
          btn.style.opacity = "0.45";
          btn.style.cursor = "not-allowed";
        } else {
          btn.addEventListener("click", function () {
            if (draftState.formCode === code) return;
            draftState.formCode = code;
            renderFormBody();
          });
        }
        pills.appendChild(btn);
      });
      headerBox.appendChild(pills);

      var subBanner = document.createElement("div");
      subBanner.className = "clean-hint-note";
      subBanner.style.marginTop = "8px";
      subBanner.textContent = draftState.formCode + " • " + schema.title;
      headerBox.appendChild(subBanner);

      // 2. Dynamic Fields Card
      bodyHost.innerHTML = "";
      var card = document.createElement("div");
      card.className = "clean-section-card";

      var cHead = document.createElement("div");
      cHead.className = "clean-section-head";
      cHead.innerHTML =
        '<span class="clean-section-title">' +
        escapeHtmlCell(schema.title) +
        "</span>" +
        '<span class="clean-section-hint">ช่องที่มี * จำเป็นต้องกรอก</span>';
      card.appendChild(cHead);

      var grid = document.createElement("div");
      grid.className = "clean-grid-2";

      function appendField(label, required, span2, inputEl) {
        var wrap = document.createElement("div");
        wrap.className = "clean-field" + (span2 ? " span-2" : "");
        var lbl = document.createElement("label");
        lbl.className = "clean-label";
        lbl.textContent = label;
        if (required) {
          var star = document.createElement("span");
          star.className = "doc-req-star";
          star.textContent = "*";
          lbl.appendChild(star);
        }
        wrap.appendChild(lbl);
        wrap.appendChild(inputEl);
        grid.appendChild(wrap);
      }

      // Common date
      var dateInp = document.createElement("input");
      dateInp.type = "date";
      dateInp.required = true;
      dateInp.className = "doc-input";
      dateInp.dataset.colName = "log_date";
      dateInp.value = draftState.log_date;
      dateInp.addEventListener("input", function () {
        draftState.log_date = dateInp.value;
      });
      appendField(
        draftState.formCode === "F-COM-008"
          ? "วันที่แจ้ง / บันทึก"
          : "วันที่บันทึก",
        true,
        !schema.showTime,
        dateInp,
      );

      // Optional time
      if (schema.showTime) {
        var timeInp = document.createElement("input");
        timeInp.type = "time";
        timeInp.className = "doc-input";
        timeInp.value = draftState.log_time;
        timeInp.addEventListener("input", function () {
          draftState.log_time = timeInp.value;
          syncHiddenControls();
        });
        appendField("เวลา", false, false, timeInp);
      }

      // Optional item_name tailored per form
      if (schema.itemField) {
        var itemInp = document.createElement("input");
        itemInp.type = "text";
        itemInp.className = "doc-input";
        itemInp.placeholder = schema.itemField.placeholder || "";
        itemInp.required = Boolean(schema.itemField.required);
        itemInp.value = draftState.item_name;
        itemInp.addEventListener("input", function () {
          draftState.item_name = itemInp.value;
          syncHiddenControls();
        });
        appendField(
          schema.itemField.label,
          Boolean(schema.itemField.required),
          true,
          itemInp,
        );
      }

      // Optional department tailored per form (e.g. F-COM-008 requester/department)
      if (schema.deptField) {
        var deptInp = document.createElement("input");
        deptInp.type = "text";
        deptInp.className = "doc-input";
        deptInp.placeholder = schema.deptField.placeholder || "";
        deptInp.required = Boolean(schema.deptField.required);
        deptInp.value = draftState.department;
        deptInp.addEventListener("input", function () {
          draftState.department = deptInp.value;
          syncHiddenControls();
        });
        appendField(
          schema.deptField.label,
          Boolean(schema.deptField.required),
          true,
          deptInp,
        );
      }

      // Dynamic form-specific detailFields
      (schema.detailFields || []).forEach(function (df) {
        var curVal = draftState.details[df.key];
        if (
          (curVal === undefined || curVal === null || curVal === "") &&
          mode === "create" &&
          df.defaultVal !== undefined
        ) {
          curVal = df.defaultVal;
          draftState.details[df.key] = curVal;
        }
        var ctrl;
        if (df.type === "select") {
          ctrl = document.createElement("select");
          ctrl.className = "doc-input";
          (df.options || []).forEach(function (optText) {
            var opt = document.createElement("option");
            opt.value = optText;
            opt.textContent = optText;
            ctrl.appendChild(opt);
          });
          if (curVal !== undefined && curVal !== null && curVal !== "") {
            if (
              !Array.from(ctrl.options).some(function (o) {
                return o.value === String(curVal);
              })
            ) {
              var customOpt = document.createElement("option");
              customOpt.value = String(curVal);
              customOpt.textContent = String(curVal);
              ctrl.appendChild(customOpt);
            }
            ctrl.value = String(curVal);
          }
          ctrl.addEventListener("change", function () {
            draftState.details[df.key] = ctrl.value;
            syncHiddenControls();
          });
        } else if (df.type === "textarea") {
          ctrl = document.createElement("textarea");
          ctrl.rows = 2;
          ctrl.className = "doc-input";
          ctrl.placeholder = df.placeholder || "";
          ctrl.required = Boolean(df.required);
          ctrl.value =
            curVal !== undefined && curVal !== null ? String(curVal) : "";
          ctrl.addEventListener("input", function () {
            draftState.details[df.key] = ctrl.value;
            syncHiddenControls();
          });
        } else {
          ctrl = document.createElement("input");
          ctrl.type =
            df.type === "number"
              ? "number"
              : df.type === "date"
                ? "date"
                : "text";
          if (df.step) ctrl.step = df.step;
          ctrl.className = "doc-input";
          ctrl.placeholder = df.placeholder || "";
          ctrl.required = Boolean(df.required);
          ctrl.value =
            curVal !== undefined && curVal !== null
              ? df.type === "date"
                ? formatDocDateInputVal(curVal)
                : String(curVal)
              : "";
          ctrl.addEventListener("input", function () {
            draftState.details[df.key] = ctrl.value;
            syncHiddenControls();
          });
        }
        appendField(df.label, Boolean(df.required), df.span === 2, ctrl);
      });

      // Operator
      var opInp = document.createElement("input");
      opInp.type = "text";
      opInp.required = true;
      opInp.className = "doc-input";
      opInp.dataset.colName = "operator_name";
      opInp.value = draftState.operator_name;
      opInp.addEventListener("input", function () {
        draftState.operator_name = opInp.value;
        syncHiddenControls();
      });
      appendField(
        schema.operatorLabel || "ผู้ตรวจเช็ก / บันทึก",
        true,
        true,
        opInp,
      );

      // Remark
      var remTa = document.createElement("textarea");
      remTa.rows = 2;
      remTa.className = "doc-input";
      remTa.dataset.colName = "remark";
      remTa.placeholder = "หมายเหตุเพิ่มเติม (ถ้ามี)...";
      remTa.value = draftState.remark;
      remTa.addEventListener("input", function () {
        draftState.remark = remTa.value;
      });
      appendField("หมายเหตุ", false, true, remTa);

      card.appendChild(grid);
      bodyHost.appendChild(card);

      syncHiddenControls();
    }

    renderFormBody();
    rowModalEl.classList.remove("hidden");
  }

  var ROLE_PERMISSIONS_CATALOG = [
    {
      key: "create_request",
      label: "ยื่นใบคำขอใหม่",
      desc: "สร้างและส่งแบบฟอร์มขอใช้บริการ IT",
    },
    {
      key: "view_own_requests",
      label: "ดูคำขอของตนเอง",
      desc: "ติดตามสถานะใบคำขอที่ตนเองยื่น",
    },
    {
      key: "view_dept_requests",
      label: "ดูคำขอทั้งแผนก",
      desc: "ดูรายการคำขอของพนักงานในแผนกตนเอง",
    },
    {
      key: "view_all_requests",
      label: "ดูคำขอทุกแผนก",
      desc: "ดูและค้นหาคำขอทั้งหมดในโรงพยาบาล",
    },
    {
      key: "approve_dept_head",
      label: "อนุมัติขั้นต้น (หัวหน้าแผนก)",
      desc: "ลงนามอนุมัติคำขอในสายงานตนเอง",
    },
    {
      key: "it_action",
      label: "รับเรื่องและบันทึกผล IT",
      desc: "ดำเนินการทางเทคนิคและปิดงานคำขอ",
    },
    {
      key: "approve_executive",
      label: "อนุมัติขั้นสุดท้าย (ผู้บริหาร)",
      desc: "ลงนามอนุมัติงบประมาณหรือทำลายสื่อ",
    },
    {
      key: "helpdesk_chat",
      label: "แชทตอบปัญหา Helpdesk",
      desc: "สนทนาช่วยเหลือและปิดเคสแจ้งปัญหา",
    },
    {
      key: "print_a4",
      label: "พิมพ์เอกสาร A4",
      desc: "พิมพ์ใบคำขอพร้อมลายเซ็นดิจิทัล",
    },
    {
      key: "routine_logs",
      label: "บันทึกงานประจำวัน IT",
      desc: "ลงบันทึกตรวจเช็กเซิร์ฟเวอร์และอุปกรณ์",
    },
    {
      key: "audit_tracker",
      label: "ดูรายงานสรุปประจำเดือน",
      desc: "เข้าถึงหน้ารายงานตรวจสอบและสถิติงาน IT",
    },
    {
      key: "audit_trails",
      label: "ดูประวัติการใช้งานระบบ",
      desc: "ตรวจสอบประวัติการเข้าใช้งานและแก้ไขข้อมูล",
    },
    {
      key: "manage_users",
      label: "จัดการรายชื่อและสิทธิ์ผู้ใช้",
      desc: "เพิ่ม/แก้ไขบัญชีพนักงานและเปลี่ยนสิทธิ์",
    },
    {
      key: "db_viewer",
      label: "จัดการฐานข้อมูลหลังบ้าน",
      desc: "เปิดดู แก้ไข และนำเข้าข้อมูลในระบบหลังบ้าน",
    },
  ];

  var ROLE_TEMPLATES = [
    {
      code: "REQUESTER",
      nameTh: "พนักงานทั่วไป (Requester)",
      desc: "ผู้ยื่นแบบฟอร์มคำขอด้านไอทีและติดตามสถานะของตนเอง",
      perms: ["create_request", "view_own_requests", "print_a4"],
    },
    {
      code: "DEPT_HEAD",
      nameTh: "หัวหน้าหน่วยงาน (Dept Head)",
      desc: "ผู้อนุมัติขั้นต้นระดับแผนกสำหรับคำขอของทีมงาน",
      perms: [
        "create_request",
        "view_own_requests",
        "view_dept_requests",
        "approve_dept_head",
        "print_a4",
      ],
    },
    {
      code: "IT_OFFICER",
      nameTh: "เจ้าหน้าที่ฝ่ายไอที (IT Staff)",
      desc: "ผู้รับเรื่อง ดำเนินการทางเทคนิค ตอบแชท และบันทึกงานประจำวัน",
      perms: [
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
    },
    {
      code: "IT_MANAGER",
      nameTh: "ผู้จัดการฝ่ายไอที (IT Manager)",
      desc: "ผู้จัดการฝ่ายไอที กำกับดูแลและอนุมัติงานสารสนเทศ",
      perms: ROLE_PERMISSIONS_CATALOG.map(function (p) {
        return p.key;
      }),
    },
    {
      code: "EXECUTIVE",
      nameTh: "ผู้บริหาร (Executive)",
      desc: "ผู้อนุมัติสิทธิ์พิเศษและลงนามจัดซื้อหรือทำลายสื่อข้อมูล",
      perms: [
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
    },
    {
      code: "IT_HEAD",
      nameTh: "หัวหน้าฝ่ายไอที (IT Head)",
      desc: "หัวหน้าฝ่ายไอที ดูแล อนุมัติ และบริหารงานสารสนเทศทั้งหมด",
      perms: ROLE_PERMISSIONS_CATALOG.map(function (p) {
        return p.key;
      }),
    },
    {
      code: "ADMIN",
      nameTh: "ผู้ดูแลระบบ (Admin)",
      desc: "ผู้ดูแลระบบหลังบ้าน จัดการข้อมูลและสิทธิ์ผู้ใช้งานทั้งหมด",
      perms: ROLE_PERMISSIONS_CATALOG.map(function (p) {
        return p.key;
      }),
    },
    {
      code: "HR",
      nameTh: "ฝ่ายทรัพยากรบุคคล (HR)",
      desc: "จัดการข้อมูลพนักงาน แผนก และนำเข้ารายชื่อบุคลากร",
      perms: [
        "create_request",
        "view_own_requests",
        "view_dept_requests",
        "print_a4",
        "manage_users",
      ],
    },
    {
      code: "AUDIT",
      nameTh: "ผู้ตรวจสอบ (Audit)",
      desc: "ผู้ตรวจสอบภายใน ตรวจสอบคำขอ ประวัติการใช้งาน และรายงานสรุป (ดูข้อมูลอย่างเดียว)",
      perms: [
        "create_request",
        "view_own_requests",
        "view_all_requests",
        "print_a4",
        "audit_tracker",
        "audit_trails",
      ],
    },
  ];

  var DEFAULT_ROLE_PERMISSIONS = {};
  ROLE_TEMPLATES.forEach(function (t) {
    DEFAULT_ROLE_PERMISSIONS[t.code] = t.perms;
  });

  function renderRoleRowModal(mode, rowData) {
    rowModalEl.classList.remove("mode-doc-form", "doc-show-all");
    rowModalEl.classList.add("mode-clean-form");
    if (modalDocActionsEl) modalDocActionsEl.classList.add("hidden");
    state.activeDocContext = null;
    modalFieldsEl.className = "clean-form-root";
    modalFieldsEl.innerHTML = "";

    var colMap = {};
    state.columns.forEach(function (c) {
      colMap[c.name] = c;
    });
    var valOf = function (name) {
      return mode === "edit" && rowData ? rowData[name] : null;
    };

    var infoCard = document.createElement("div");
    infoCard.className = "clean-section-card";
    var infoHead = document.createElement("div");
    infoHead.className = "clean-sec-head";
    infoHead.innerHTML =
      '<div class="clean-sec-title">1. เลือกระดับสิทธิ์และข้อมูลบทบาท</div>' +
      '<div class="clean-sec-hint">เลือกจากเมนูตัวเลือกมาตรฐาน หรือกรอกชื่อและคำอธิบายเองได้</div>';
    infoCard.appendChild(infoHead);

    var presetFieldWrap = document.createElement("div");
    presetFieldWrap.className = "clean-field";
    presetFieldWrap.style.marginBottom = "10px";
    var presetLbl = document.createElement("label");
    presetLbl.className = "clean-label";
    presetLbl.textContent = "เลือกรูปแบบบทบาทมาตรฐาน (ตัวเลือกด่วน)";
    var rolePresetSelect = document.createElement("select");
    rolePresetSelect.className = "doc-input";
    rolePresetSelect.innerHTML =
      '<option value="">-- เลือกรูปแบบบทบาทมาตรฐาน (หรือกำหนดเองด้านล่าง) --</option>' +
      ROLE_TEMPLATES.map(function (t) {
        return (
          '<option value="' +
          escapeHtmlCell(t.code) +
          '">' +
          escapeHtmlCell(t.nameTh + " — " + t.desc) +
          "</option>"
        );
      }).join("");
    var currentRoleCode = String(valOf("role_code") || "")
      .trim()
      .toUpperCase();
    if (DEFAULT_ROLE_PERMISSIONS[currentRoleCode]) {
      rolePresetSelect.value = currentRoleCode;
    }
    presetFieldWrap.appendChild(presetLbl);
    presetFieldWrap.appendChild(rolePresetSelect);
    infoCard.appendChild(presetFieldWrap);

    var infoGrid = document.createElement("div");
    infoGrid.className = "clean-grid-2";
    [
      { col: "role_code", label: "รหัสสิทธิ์", span: 1 },
      { col: "role_name_th", label: "ชื่อสิทธิ์ (ภาษาไทย)", span: 1 },
      { col: "description", label: "คำอธิบายบทบาท", span: 2 },
    ].forEach(function (f) {
      var col = colMap[f.col];
      if (!col) return;
      var wrap = document.createElement("div");
      wrap.className = "clean-field" + (f.span === 2 ? " span-full" : "");
      var lbl = document.createElement("label");
      lbl.className = "clean-label";
      lbl.textContent = f.label;
      if (col.notNull && !col.autoIncrement && col.defaultValue === null) {
        var star = document.createElement("span");
        star.className = "doc-req-star";
        star.textContent = "*";
        lbl.appendChild(star);
      }
      wrap.appendChild(lbl);
      var ctrl = buildCleanFieldInput(col, mode, valOf(col.name), {
        rowData: rowData,
      });
      wrap.appendChild(ctrl);
      infoGrid.appendChild(wrap);
    });
    infoCard.appendChild(infoGrid);
    modalFieldsEl.appendChild(infoCard);

    var permCard = document.createElement("div");
    permCard.className = "clean-section-card";
    var permHead = document.createElement("div");
    permHead.className = "clean-sec-head";
    permHead.innerHTML =
      '<div class="clean-sec-title">2. เลือกสิทธิ์การใช้งานที่อนุญาต</div>' +
      '<div class="clean-sec-hint">เลือกชุดสิทธิ์จากเมนู หรือติ๊กเลือกทีละข้อด้วยภาษาไทย</div>';
    permCard.appendChild(permHead);

    var roleCodeRaw = String(valOf("role_code") || "")
      .trim()
      .toUpperCase();
    var initialSelected = [];
    var rawPermJson = valOf("permissions_json");
    if (rawPermJson) {
      try {
        var parsedPerms =
          typeof rawPermJson === "string"
            ? JSON.parse(rawPermJson)
            : rawPermJson;
        if (Array.isArray(parsedPerms)) initialSelected = parsedPerms;
      } catch (_e) {
        initialSelected = [];
      }
    } else if (roleCodeRaw && DEFAULT_ROLE_PERMISSIONS[roleCodeRaw]) {
      initialSelected = DEFAULT_ROLE_PERMISSIONS[roleCodeRaw].slice();
    }
    var selectedSet = {};
    initialSelected.forEach(function (k) {
      selectedSet[String(k)] = true;
    });

    var hiddenPermInput = document.createElement("input");
    hiddenPermInput.type = "hidden";
    hiddenPermInput.dataset.colName = "permissions_json";
    permCard.appendChild(hiddenPermInput);

    var toolbar = document.createElement("div");
    toolbar.className = "role-perm-toolbar";
    var countBadge = document.createElement("span");
    countBadge.className = "log-badge log-green";

    var btnWrap = document.createElement("div");
    btnWrap.className = "role-perm-actions";
    var quickPermSelect = document.createElement("select");
    quickPermSelect.className = "doc-input";
    quickPermSelect.style.width = "auto";
    quickPermSelect.style.minWidth = "210px";
    quickPermSelect.innerHTML =
      '<option value="">-- เลือกชุดสิทธิ์สำเร็จรูป --</option>' +
      '<option value="ALL">เปิดครบทุกสิทธิ์ทั้งหมด (14 สิทธิ์)</option>' +
      '<option value="REQUESTER">สิทธิ์พนักงานทั่วไป (3 สิทธิ์)</option>' +
      '<option value="DEPT_HEAD">สิทธิ์หัวหน้าแผนก (5 สิทธิ์)</option>' +
      '<option value="HR">สิทธิ์ฝ่ายบุคคล HR (5 สิทธิ์)</option>' +
      '<option value="IT_OFFICER">สิทธิ์เจ้าหน้าที่ฝ่ายไอที (10 สิทธิ์)</option>' +
      '<option value="NONE">ล้างการเลือกทั้งหมด (0 สิทธิ์)</option>';

    btnWrap.appendChild(quickPermSelect);
    toolbar.appendChild(countBadge);
    toolbar.appendChild(btnWrap);
    permCard.appendChild(toolbar);

    var grid = document.createElement("div");
    grid.className = "role-perm-grid";
    var cardRefs = [];

    function syncHiddenPermissions() {
      var list = ROLE_PERMISSIONS_CATALOG.filter(function (p) {
        return Boolean(selectedSet[p.key]);
      }).map(function (p) {
        return p.key;
      });
      hiddenPermInput.value = JSON.stringify(list);
      countBadge.textContent =
        "เปิดใช้งานแล้ว " +
        list.length +
        " จาก " +
        ROLE_PERMISSIONS_CATALOG.length +
        " สิทธิ์";
      cardRefs.forEach(function (ref) {
        var on = Boolean(selectedSet[ref.key]);
        ref.cb.checked = on;
        ref.el.classList.toggle("checked", on);
      });
    }

    function applyPermKeys(keys) {
      selectedSet = {};
      (keys || []).forEach(function (k) {
        selectedSet[k] = true;
      });
      syncHiddenPermissions();
    }

    ROLE_PERMISSIONS_CATALOG.forEach(function (perm) {
      var labelEl = document.createElement("label");
      labelEl.className = "doc-check-card role-perm-card";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(selectedSet[perm.key]);
      cb.addEventListener("change", function () {
        if (cb.checked) selectedSet[perm.key] = true;
        else delete selectedSet[perm.key];
        quickPermSelect.value = "";
        syncHiddenPermissions();
      });

      var txtWrap = document.createElement("div");
      txtWrap.className = "role-perm-text";
      var titleEl = document.createElement("div");
      titleEl.className = "role-perm-label";
      titleEl.textContent = perm.label;
      var descEl = document.createElement("div");
      descEl.className = "role-perm-desc";
      descEl.textContent = perm.desc;
      txtWrap.appendChild(titleEl);
      txtWrap.appendChild(descEl);

      labelEl.appendChild(cb);
      labelEl.appendChild(txtWrap);
      grid.appendChild(labelEl);
      cardRefs.push({ key: perm.key, cb: cb, el: labelEl });
    });

    rolePresetSelect.addEventListener("change", function () {
      var chosen = ROLE_TEMPLATES.find(function (t) {
        return t.code === rolePresetSelect.value;
      });
      if (!chosen) return;
      var codeInp = infoGrid.querySelector('[data-col-name="role_code"]');
      var nameInp = infoGrid.querySelector('[data-col-name="role_name_th"]');
      var descInp = infoGrid.querySelector('[data-col-name="description"]');
      if (codeInp && !codeInp.disabled) codeInp.value = chosen.code;
      if (nameInp) nameInp.value = chosen.nameTh;
      if (descInp) descInp.value = chosen.desc;
      applyPermKeys(chosen.perms);
    });

    quickPermSelect.addEventListener("change", function () {
      var val = quickPermSelect.value;
      if (!val) return;
      if (val === "ALL") {
        applyPermKeys(
          ROLE_PERMISSIONS_CATALOG.map(function (p) {
            return p.key;
          }),
        );
      } else if (val === "NONE") {
        applyPermKeys([]);
      } else if (DEFAULT_ROLE_PERMISSIONS[val]) {
        applyPermKeys(DEFAULT_ROLE_PERMISSIONS[val]);
      }
    });

    syncHiddenPermissions();
    permCard.appendChild(grid);
    modalFieldsEl.appendChild(permCard);
    rowModalEl.classList.remove("hidden");
  }

  function openRowModal(mode, rowData) {
    if (state.readOnly) return;
    state.modalMode = mode;
    state.editingPkValue =
      mode === "edit" && state.pkColumn ? rowData[state.pkColumn] : null;
    setTableIconElement(
      modalIconEl,
      state.activeTable,
      mode === "create" ? "plus" : "pencil",
      mode === "create" ? "tone-green" : "tone-blue",
    );
    modalTitleEl.textContent =
      (mode === "create" ? "เพิ่มข้อมูลใหม่: " : "แก้ไขข้อมูล: ") +
      getTableLabel(state.activeTable);
    showModalError(modalErrorEl, null);

    var docSchema = FORM_DOC_SCHEMAS[state.activeTable];
    if (docSchema) {
      renderDocumentRowModal(docSchema, mode, rowData);
      return;
    }

    if (state.activeTable === "employees") {
      renderEmployeeRowModal(mode, rowData);
      return;
    }

    if (state.activeTable === "it_routine_logs") {
      renderRoutineRowModal(mode, rowData);
      return;
    }

    if (state.activeTable === "roles") {
      renderRoleRowModal(mode, rowData);
      return;
    }

    rowModalEl.classList.remove("mode-doc-form", "doc-show-all");
    rowModalEl.classList.add("mode-clean-form");
    if (modalDocActionsEl) modalDocActionsEl.classList.add("hidden");
    state.activeDocContext = null;
    modalFieldsEl.className = "clean-section-card";
    modalFieldsEl.innerHTML = "";

    var genericGrid = document.createElement("div");
    genericGrid.className = "clean-grid-2";

    state.columns.forEach(function (col) {
      var isTimestampCol =
        col.name === "created_at" || col.name === "updated_at";
      if (
        mode === "create" &&
        (col.autoIncrement || (isTimestampCol && col.defaultValue !== null))
      ) {
        return;
      }

      var existingVal = mode === "edit" && rowData ? rowData[col.name] : null;
      var isTextarea =
        /^(notes|remark|comments|message|details_json|description)$/i.test(
          col.name,
        );

      var wrap = document.createElement("div");
      wrap.className = "clean-field" + (isTextarea ? " span-full" : "");

      var lbl = document.createElement("label");
      lbl.className = "clean-label";
      lbl.textContent = getColumnLabel(state.activeTable, col.name);
      if (col.notNull && !col.autoIncrement && col.defaultValue === null) {
        var star = document.createElement("span");
        star.className = "doc-req-star";
        star.textContent = "*";
        lbl.appendChild(star);
      } else if (col.autoIncrement) {
        lbl.appendChild(makeTag("อัตโนมัติ", "tag-auto"));
      }
      wrap.appendChild(lbl);

      var ctrl = buildCleanFieldInput(col, mode, existingVal, {
        rowData: rowData,
      });
      if (isTimestampCol && mode === "edit") {
        ctrl.disabled = true;
      }
      wrap.appendChild(ctrl);
      genericGrid.appendChild(wrap);
    });

    modalFieldsEl.appendChild(genericGrid);
    rowModalEl.classList.remove("hidden");
  }

  function closeRowModal() {
    rowModalEl.classList.add("hidden");
    rowModalEl.classList.remove(
      "mode-doc-form",
      "mode-clean-form",
      "doc-show-all",
    );
    if (modalDocActionsEl) modalDocActionsEl.classList.add("hidden");
    state.activeDocContext = null;
  }

  function openDeleteModal(rowData) {
    if (state.readOnly) return;
    state.deletingPkValue = rowData[state.pkColumn];
    showModalError(deleteErrorEl, null);
    if (deleteEmpActionsEl) deleteEmpActionsEl.classList.add("hidden");
    if (deleteResignBtn) deleteResignBtn.classList.remove("hidden");
    if (deleteForceBtn) {
      deleteForceBtn.textContent =
        state.activeTable === "departments"
          ? "ย้ายข้อมูลอ้างอิงไปแผนกอื่น แล้วลบแผนกนี้ถาวร"
          : "ลบถาวรพร้อมคำขอของพนักงานนี้";
    }
    var displayTarget =
      state.activeTable === "employees"
        ? [rowData.title, rowData.first_name_th, rowData.last_name_th]
            .filter(Boolean)
            .join(" ")
            .trim() +
          " (" +
          (rowData.emp_code || state.deletingPkValue) +
          ")"
        : state.activeTable === "departments"
          ? (rowData.name_th || state.deletingPkValue) +
            " (" +
            (rowData.code || state.deletingPkValue) +
            ")"
          : String(state.deletingPkValue);
    deleteMessageEl.textContent =
      'ต้องการลบข้อมูลรายการ "' +
      displayTarget +
      '" ออกจาก "' +
      getTableLabel(state.activeTable) +
      '" ใช่หรือไม่?';
    deleteModalEl.classList.remove("hidden");
  }

  function closeDeleteModal() {
    deleteModalEl.classList.add("hidden");
  }

  function isAnyModalOpen() {
    return (
      (rowModalEl && !rowModalEl.classList.contains("hidden")) ||
      (deleteModalEl && !deleteModalEl.classList.contains("hidden")) ||
      (importModalEl && !importModalEl.classList.contains("hidden")) ||
      (settingsModalEl && !settingsModalEl.classList.contains("hidden")) ||
      (pwModalEl && !pwModalEl.classList.contains("hidden")) ||
      (reportModalEl && !reportModalEl.classList.contains("hidden"))
    );
  }

  function renderReportChoices(choices) {
    if (!reportChoicesEl) return;
    reportChoicesEl.innerHTML = "";
    choices.forEach(function (ch) {
      var isSelected = state.reportSelectedStatus === ch.value;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "report-choice" +
        (ch.tone ? " tone-" + ch.tone : "") +
        (isSelected ? " selected" : "");
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");

      var left = document.createElement("span");
      left.className = "report-choice-left";

      var dot = document.createElement("span");
      dot.className = "report-choice-dot";
      dot.setAttribute("aria-hidden", "true");

      var textWrap = document.createElement("span");
      textWrap.className = "report-choice-text";

      var titleEl = document.createElement("span");
      titleEl.className = "report-choice-title";
      titleEl.textContent = ch.label;
      textWrap.appendChild(titleEl);

      if (ch.sub) {
        var subEl = document.createElement("span");
        subEl.className = "report-choice-sub";
        subEl.textContent = ch.sub;
        textWrap.appendChild(subEl);
      }

      left.appendChild(dot);
      left.appendChild(textWrap);

      var check = document.createElement("span");
      check.className = "report-choice-check";
      check.textContent = isSelected ? "✓" : "";
      check.setAttribute("aria-hidden", "true");

      btn.appendChild(left);
      btn.appendChild(check);
      btn.addEventListener("click", function () {
        state.reportSelectedStatus = ch.value;
        renderReportChoices(choices);
      });
      reportChoicesEl.appendChild(btn);
    });
  }

  function formatReportStatusPill(statusCode) {
    var code = String(statusCode || "").toUpperCase();
    var map = {
      NEW: { label: "รับเรื่องใหม่", cls: "log-amber" },
      IN_PROGRESS: { label: "กำลังดำเนินการ", cls: "log-blue" },
      RESOLVED: { label: "แก้ไขเรียบร้อย / ปิดงานแล้ว", cls: "log-green" },
      PENDING_IT: { label: "รอฝ่าย IT ตรวจสอบ", cls: "log-amber" },
      PENDING_HEAD: { label: "รอหัวหน้าอนุมัติ", cls: "log-amber" },
      COMPLETED: { label: "เสร็จสมบูรณ์", cls: "log-green" },
      REJECTED: { label: "ไม่อนุมัติ / ยกเลิก", cls: "log-red" },
      DRAFT: { label: "แบบร่าง", cls: "log-slate" },
    };
    return map[code] || { label: code || "-", cls: "log-slate" };
  }

  function getSenderInitial(name) {
    var clean = String(name || "")
      .trim()
      .replace(/^(นาย|นางสาว|นาง|น\.ส\.|ดร\.|พญ\.|นพ\.)\s*/u, "");
    return clean ? clean.charAt(0).toUpperCase() : "U";
  }

  function renderReportContextBox(kind, rowData) {
    if (!reportContextBoxEl || !rowData) return;
    if (kind === "message") {
      var st = formatReportStatusPill(rowData.status || "NEW");
      var senderName = rowData.sender_name || "ผู้ติดต่อ";
      var initial = getSenderInitial(senderName);
      var phoneHtml = rowData.phone
        ? '<span class="report-phone-pill">☎ ' +
          escapeHtmlCell(rowData.phone) +
          "</span>"
        : '<span class="report-sender-sub">• ไม่มีเบอร์ติดต่อ</span>';

      reportContextBoxEl.innerHTML =
        '<div class="report-ctx-top">' +
        '<div class="report-ctx-badges">' +
        '<span class="report-ticket-id">' +
        escapeHtmlCell(rowData.id || "-") +
        "</span>" +
        '<span class="report-cat-pill">' +
        escapeHtmlCell(rowData.category || "IT Helpdesk") +
        "</span>" +
        "</div>" +
        '<span class="log-badge ' +
        st.cls +
        '">' +
        escapeHtmlCell(st.label) +
        "</span>" +
        "</div>" +
        '<div class="report-ctx-sender">' +
        '<div class="report-sender-main">' +
        '<span class="report-avatar" aria-hidden="true">' +
        escapeHtmlCell(initial) +
        "</span>" +
        '<div class="report-sender-meta">' +
        '<span class="report-sender-name">' +
        escapeHtmlCell(senderName) +
        "</span>" +
        (rowData.emp_code
          ? '<span class="report-sender-sub">(' +
            escapeHtmlCell(rowData.emp_code) +
            ")</span>"
          : "") +
        (rowData.department
          ? '<span class="report-sender-sub">• ' +
            escapeHtmlCell(rowData.department) +
            "</span>"
          : "") +
        "</div>" +
        "</div>" +
        phoneHtml +
        "</div>";
    } else {
      var reqSt = formatReportStatusPill(
        rowData.current_status || rowData.status || "PENDING_IT",
      );
      reportContextBoxEl.innerHTML =
        '<div class="report-ctx-top">' +
        '<div class="report-ctx-badges">' +
        '<span class="report-ticket-id">' +
        escapeHtmlCell(rowData.id || "-") +
        "</span>" +
        '<span class="report-cat-pill">' +
        escapeHtmlCell(rowData.form_code || rowData.formCode || "-") +
        "</span>" +
        "</div>" +
        '<span class="log-badge ' +
        reqSt.cls +
        '">' +
        escapeHtmlCell(reqSt.label) +
        "</span>" +
        "</div>" +
        '<div class="report-ctx-sender">' +
        '<div class="report-sender-meta">' +
        '<span class="report-sender-name">' +
        escapeHtmlCell(rowData.title || "-") +
        "</span>" +
        "</div>" +
        "</div>";
    }
  }

  function updateReportSubmitState() {
    if (!reportSubmitBtn || !reportSubmitLabelEl) return;
    if (state.isSubmittingReport) {
      reportSubmitBtn.disabled = true;
      reportSubmitLabelEl.textContent = "กำลังบันทึก...";
      return;
    }
    reportSubmitBtn.disabled = false;
    var hasText = Boolean(reportNoteInputEl && reportNoteInputEl.value.trim());
    if (state.reportTarget && state.reportTarget.kind === "message") {
      reportSubmitLabelEl.textContent = hasText
        ? "ส่งข้อความตอบกลับ"
        : "บันทึกสถานะ";
    } else {
      reportSubmitLabelEl.textContent = "บันทึกรายงานสถานะ";
    }
  }

  var CATEGORY_FORM_SUGGESTIONS = {
    "แจ้งปัญหาการเข้าสู่ระบบ (Login Issue)": "IMH-IT-005",
    "ขอรีเซ็ตรหัสผ่านใหม่ (Password Reset)": "IMH-IT-005",
    "ขอสิทธิ์ใช้งานคอมพิวเตอร์ / อีเมล (Account Request)": "IMH-IT-001",
    "แจ้งเครื่องคอมพิวเตอร์มีปัญหา / เน็ตเวิร์ก (Hardware / Network)":
      "IMH-IT-002",
  };

  function getImhFormMeta(formCode) {
    var code = String(formCode || "")
      .trim()
      .toUpperCase();
    for (var i = 0; i < IMH_FORM_OPTIONS.length; i++) {
      if (IMH_FORM_OPTIONS[i].value === code) return IMH_FORM_OPTIONS[i];
    }
    return null;
  }

  function getSuggestedFormCode(category) {
    var cat = String(category || "").trim();
    if (CATEGORY_FORM_SUGGESTIONS[cat]) return CATEGORY_FORM_SUGGESTIONS[cat];
    if (/รหัสผ่าน|login|password/i.test(cat)) return "IMH-IT-005";
    if (/สิทธิ์|account|email|user/i.test(cat)) return "IMH-IT-001";
    if (/ซ่อม|คอมพิวเตอร์|network|hardware/i.test(cat)) return "IMH-IT-002";
    return "";
  }

  function getFrontendFormUrl(formCode) {
    var base =
      (openFrontendLink && openFrontendLink.href) ||
      (window.location
        ? window.location.protocol + "//" + window.location.hostname + ":5173"
        : "");
    if (!base) return "#";
    var cleanBase = base.replace(/\/+$/, "");
    return formCode
      ? cleanBase + "/?form=" + encodeURIComponent(formCode)
      : cleanBase;
  }

  function updateReportFormActionState() {
    var selected = reportFormSelectEl ? reportFormSelectEl.value : "";
    var hasForm = Boolean(selected);
    if (reportSendFormBtn)
      reportSendFormBtn.disabled = !hasForm || state.isSubmittingReport;
    if (reportOpenFormBtn) reportOpenFormBtn.disabled = !hasForm;
  }

  function populateReportFormSelect(category) {
    if (!reportFormSelectEl) return;
    reportFormSelectEl.innerHTML = "";
    var emptyOpt = document.createElement("option");
    emptyOpt.value = "";
    emptyOpt.textContent = "— เลือกแบบฟอร์ม IMH-IT-001..008 —";
    reportFormSelectEl.appendChild(emptyOpt);

    var suggested = getSuggestedFormCode(category);
    IMH_FORM_OPTIONS.forEach(function (opt) {
      var o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.label + (opt.value === suggested ? " ★ แนะนำ" : "");
      reportFormSelectEl.appendChild(o);
    });

    reportFormSelectEl.value = suggested || "";
    if (reportFormSuggestBadgeEl) {
      reportFormSuggestBadgeEl.classList.toggle("hidden", !suggested);
    }
    updateReportFormActionState();
  }

  function parseChatReplies(itNote, defaultSender, defaultTime) {
    if (!itNote || !String(itNote).trim()) return [];
    var raw = String(itNote).trim();
    if (raw.charAt(0) === "[" && raw.charAt(raw.length - 1) === "]") {
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map(function (item, idx) {
            return {
              id: (item && item.id) || "reply-" + (idx + 1),
              text: String((item && item.text) || "").trim(),
              sender: String(
                (item && item.sender) || defaultSender || "เจ้าหน้าที่ IT",
              ).trim(),
              senderRole:
                String((item && item.senderRole) || "IT").toUpperCase() ===
                "USER"
                  ? "USER"
                  : "IT",
              createdAt: (item && item.createdAt) || defaultTime || "",
              formCode:
                item && item.formCode
                  ? String(item.formCode).trim().toUpperCase()
                  : "",
              formTitle:
                item && item.formTitle ? String(item.formTitle).trim() : "",
            };
          });
        }
      } catch (_e) {
        // fall through to plain text wrapper
      }
    }
    return [
      {
        id: "legacy-1",
        text: raw,
        sender: defaultSender || "เจ้าหน้าที่ IT",
        senderRole: "IT",
        createdAt: defaultTime || "",
        formCode: "",
        formTitle: "",
      },
    ];
  }

  function formatChatTimeLabel(isoStr) {
    if (!isoStr) return "";
    try {
      var d = new Date(isoStr);
      if (isNaN(d.getTime())) return String(isoStr);
      return d.toLocaleString("th-TH", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (_e) {
      return "";
    }
  }

  function createChatMetaEl(roleLabel, senderText, timeText) {
    var meta = document.createElement("div");
    meta.className = "chat-meta";
    var tag = document.createElement("span");
    tag.className = "chat-role-tag";
    tag.textContent = roleLabel;
    var info = document.createElement("span");
    info.textContent = senderText + (timeText ? " • " + timeText : "");
    meta.appendChild(tag);
    meta.appendChild(info);
    return meta;
  }

  function renderReportChatThread(rowData) {
    if (!reportChatWrapEl || !reportChatThreadEl) return;
    var replies = parseChatReplies(
      rowData.it_note,
      rowData.resolved_by,
      rowData.updated_at,
    );
    if (reportChatCountEl) {
      reportChatCountEl.textContent = 1 + replies.length + " ข้อความ";
    }
    reportChatThreadEl.innerHTML = "";

    // 1. Initial user message bubble (left)
    var initDiv = document.createElement("div");
    initDiv.className = "chat-msg from-user";
    var initMeta = createChatMetaEl(
      "ผู้แจ้ง",
      (rowData.sender_name || "ผู้ติดต่อ") +
        (rowData.department ? " (" + rowData.department + ")" : ""),
      rowData.created_at ? formatChatTimeLabel(rowData.created_at) : "",
    );
    var initBubble = document.createElement("div");
    initBubble.className = "chat-bubble";
    initBubble.textContent = rowData.message || "-";
    initDiv.appendChild(initMeta);
    initDiv.appendChild(initBubble);
    reportChatThreadEl.appendChild(initDiv);

    // 2. Subsequent replies (User left / IT right)
    if (replies.length === 0) {
      var hint = document.createElement("div");
      hint.className = "chat-empty";
      hint.textContent =
        "ยังไม่มีข้อความตอบกลับจากเจ้าหน้าที่ IT — เลือกข้อความด่วนหรือพิมพ์ด้านล่างเพื่อเริ่มตอบแชท";
      reportChatThreadEl.appendChild(hint);
    } else {
      replies.forEach(function (rep) {
        var isUser = rep.senderRole === "USER";
        var msgDiv = document.createElement("div");
        msgDiv.className = "chat-msg " + (isUser ? "from-user" : "from-it");
        var meta = createChatMetaEl(
          isUser ? "ผู้แจ้ง" : "IT",
          rep.sender || (isUser ? "ผู้แจ้ง" : "เจ้าหน้าที่ IT"),
          rep.createdAt ? formatChatTimeLabel(rep.createdAt) : "",
        );
        var bubble = document.createElement("div");
        bubble.className = "chat-bubble";
        bubble.textContent = rep.text || "";

        var detectedCode = rep.formCode;
        if (!detectedCode && rep.text) {
          var matchCode = rep.text.match(/\b(IMH-IT-00[1-8])\b/i);
          if (matchCode) detectedCode = matchCode[1].toUpperCase();
        }
        if (detectedCode) {
          var metaForm = getImhFormMeta(detectedCode);
          var formCard = document.createElement("div");
          formCard.className = "chat-form-card";
          var formCardLbl = document.createElement("span");
          formCardLbl.textContent =
            "📄 " +
            ((metaForm && metaForm.label) || rep.formTitle || detectedCode);
          var formCardBtn = document.createElement("button");
          formCardBtn.type = "button";
          formCardBtn.className = "chat-form-card-btn";
          formCardBtn.textContent = "เปิดฟอร์ม ↗";
          formCardBtn.addEventListener("click", function () {
            window.open(getFrontendFormUrl(detectedCode), "_blank", "noopener");
          });
          formCard.appendChild(formCardLbl);
          formCard.appendChild(formCardBtn);
          bubble.appendChild(formCard);
        }

        msgDiv.appendChild(meta);
        msgDiv.appendChild(bubble);
        reportChatThreadEl.appendChild(msgDiv);
      });
    }

    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(function () {
        reportChatThreadEl.scrollTop = reportChatThreadEl.scrollHeight;
      });
    } else {
      reportChatThreadEl.scrollTop = reportChatThreadEl.scrollHeight;
    }
  }

  function openReportModal(kind, rowData) {
    if (!reportModalEl || !rowData) return;
    state.reportTarget = { kind: kind, row: rowData };
    state.isSubmittingReport = false;
    showModalError(reportErrorEl, null);

    reportModalEl.classList.remove("mode-chat", "mode-request");
    reportModalEl.classList.add(
      kind === "message" ? "mode-chat" : "mode-request",
    );

    var actorDefault =
      (state.currentUser &&
        (state.currentUser.fullNameTh ||
          [
            state.currentUser.title,
            state.currentUser.firstNameTh,
            state.currentUser.lastNameTh,
          ]
            .filter(Boolean)
            .join(" ")
            .trim() ||
          state.currentUser.username)) ||
      "เจ้าหน้าที่ IT";

    var choices;
    var presets;

    if (kind === "message") {
      var curMsgStat = String(rowData.status || "NEW").toUpperCase();
      state.reportSelectedStatus =
        curMsgStat === "NEW" ? "IN_PROGRESS" : curMsgStat;
      if (reportModalTitleEl)
        reportModalTitleEl.textContent = "ตอบแชทและอัปเดตสถานะ IT Helpdesk";
      if (reportModalSubtitleEl)
        reportModalSubtitleEl.textContent =
          "โต้ตอบกับผู้แจ้งและอัปเดตสถานะงานในหน้าเดียว";
      if (reportModalIconEl)
        reportModalIconEl.className = "table-icon tone-green";
      renderReportContextBox("message", rowData);
      if (reportChatWrapEl) reportChatWrapEl.classList.remove("hidden");
      renderReportChatThread(rowData);
      if (reportFormAssignWrapEl)
        reportFormAssignWrapEl.classList.remove("hidden");
      populateReportFormSelect(rowData.category);

      choices = [
        {
          value: "NEW",
          label: "1. รับเรื่องใหม่",
          sub: "รอดำเนินการ",
          tone: "amber",
        },
        {
          value: "IN_PROGRESS",
          label: "2. กำลังตรวจสอบ",
          sub: "กำลังแก้ไขให้ผู้แจ้ง",
          tone: "",
        },
        {
          value: "RESOLVED",
          label: "3. แก้ไขเรียบร้อย",
          sub: "ปิดงานแล้ว",
          tone: "green",
        },
      ];
      presets = [
        "รับเรื่องแล้ว กำลังเข้าตรวจสอบให้ครับ",
        "กำลังรีเซ็ตรหัสผ่าน / ปลดล็อกบัญชีให้ครับ",
        "รบกวนขอรายละเอียดเพิ่มเติมหรือรูปหน้าจอครับ",
        "ตรวจสอบและแก้ไขปัญหาเรียบร้อยแล้วครับ",
      ];
      if (reportStatusLabelEl)
        reportStatusLabelEl.textContent = "สถานะงานปัจจุบัน";
      if (reportNoteLabelEl)
        reportNoteLabelEl.textContent = "พิมพ์ข้อความตอบกลับผู้แจ้ง";
      if (reportNoteHintEl) reportNoteHintEl.classList.remove("hidden");
      if (reportNoteInputEl) {
        reportNoteInputEl.rows = 2;
        reportNoteInputEl.value = "";
        reportNoteInputEl.placeholder =
          "พิมพ์ข้อความตอบกลับในแชท (หรือคลิกเลือกข้อความด่วนด้านบน)...";
      }
      if (reportActorInputEl)
        reportActorInputEl.value = rowData.resolved_by || actorDefault;
    } else {
      var curReqStat = String(
        rowData.current_status || rowData.status || "PENDING_IT",
      ).toUpperCase();
      state.reportSelectedStatus =
        curReqStat === "PENDING_IT" ||
        curReqStat === "PENDING_HEAD" ||
        curReqStat === "DRAFT"
          ? "IN_PROGRESS"
          : curReqStat;
      if (reportModalTitleEl)
        reportModalTitleEl.textContent = "รายงานความคืบหน้าใบคำขอ IT";
      if (reportModalSubtitleEl)
        reportModalSubtitleEl.textContent =
          "อัปเดตสถานะและบันทึกผลการดำเนินงานของฝ่าย IT";
      if (reportModalIconEl)
        reportModalIconEl.className = "table-icon tone-blue";
      if (reportChatWrapEl) reportChatWrapEl.classList.add("hidden");
      if (reportFormAssignWrapEl)
        reportFormAssignWrapEl.classList.add("hidden");
      renderReportContextBox("request", rowData);
      choices = [
        {
          value: "PENDING_IT",
          label: "1. รอฝ่าย IT ตรวจสอบ",
          sub: "รอดำเนินการ",
          tone: "amber",
        },
        {
          value: "IN_PROGRESS",
          label: "2. อยู่ระหว่างดำเนินการ",
          sub: "เจ้าหน้าที่กำลังจัดการ",
          tone: "",
        },
        {
          value: "COMPLETED",
          label: "3. ดำเนินการเสร็จสมบูรณ์",
          sub: "ปิดใบคำขอ",
          tone: "green",
        },
        {
          value: "REJECTED",
          label: "ไม่อนุมัติ / ยกเลิกคำขอ",
          sub: "ส่งคืนหรือปิดคำขอ",
          tone: "red",
        },
      ];
      presets = [
        "ฝ่าย IT รับเรื่องแล้ว อยู่ระหว่างดำเนินการ",
        "ตั้งค่าและดำเนินการตามคำขอเรียบร้อยแล้ว",
        "ซ่อมบำรุงและส่งมอบเครื่องคืนเรียบร้อยแล้ว",
      ];
      if (reportStatusLabelEl)
        reportStatusLabelEl.textContent =
          "เลือกสถานะปัจจุบัน (ถึงขั้นตอนไหนแล้ว)";
      if (reportNoteLabelEl)
        reportNoteLabelEl.textContent =
          "บันทึกการแก้ไข / รายงานความคืบหน้า (IT)";
      if (reportNoteHintEl) reportNoteHintEl.classList.add("hidden");
      if (reportNoteInputEl) {
        reportNoteInputEl.rows = 3;
        reportNoteInputEl.value = "";
        reportNoteInputEl.placeholder =
          "ระบุสิ่งที่ได้ตรวจสอบ แก้ไข หรือรายละเอียดความคืบหน้า...";
      }
      if (reportActorInputEl) reportActorInputEl.value = actorDefault;
    }

    renderReportChoices(choices);
    if (reportPresetsEl) {
      reportPresetsEl.innerHTML = "";
      presets.forEach(function (txt) {
        var chip = document.createElement("button");
        chip.type = "button";
        chip.className = "report-preset-btn";
        chip.textContent = txt;
        chip.addEventListener("click", function () {
          if (reportNoteInputEl) {
            reportNoteInputEl.value = txt;
            reportNoteInputEl.focus();
            updateReportSubmitState();
          }
        });
        reportPresetsEl.appendChild(chip);
      });
    }

    updateReportSubmitState();
    reportModalEl.classList.remove("hidden");
    if (reportNoteInputEl && kind === "message") {
      reportNoteInputEl.focus();
    }
  }

  function closeReportModal() {
    if (!reportModalEl) return;
    reportModalEl.classList.add("hidden");
    reportModalEl.classList.remove("mode-chat", "mode-request");
    state.reportTarget = null;
    state.isSubmittingReport = false;
  }

  async function submitReportStatus(e, formAttachment) {
    if (e) e.preventDefault();
    if (!state.reportTarget || state.isSubmittingReport) return;
    showModalError(reportErrorEl, null);

    var target = state.reportTarget;
    var note = reportNoteInputEl ? reportNoteInputEl.value.trim() : "";
    var actor = reportActorInputEl ? reportActorInputEl.value.trim() : "";
    var nextStatus = state.reportSelectedStatus;
    var attachedCode =
      formAttachment && formAttachment.formCode
        ? String(formAttachment.formCode).trim().toUpperCase()
        : "";
    var attachedTitle =
      formAttachment && formAttachment.formTitle
        ? String(formAttachment.formTitle).trim()
        : "";

    state.isSubmittingReport = true;
    updateReportSubmitState();
    updateReportFormActionState();

    try {
      var url;
      var payload;
      if (target.kind === "message") {
        url =
          "/db/api/messages/" +
          encodeURIComponent(String(target.row.id)) +
          "/report-status";
        payload = {
          status: nextStatus,
          replyText: note,
          resolvedBy: actor,
          ...(attachedCode
            ? { formCode: attachedCode, formTitle: attachedTitle }
            : {}),
        };
      } else {
        url =
          "/db/api/requests/" +
          encodeURIComponent(String(target.row.id)) +
          "/report-status";
        payload = { status: nextStatus, comment: note };
      }

      var res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (handleUnauthorized(res)) {
        closeReportModal();
        return;
      }
      var json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "บันทึกรายการไม่สำเร็จ",
        );
      }

      if (target.kind === "message" && json.data) {
        state.reportTarget.row = json.data;
        renderReportContextBox("message", json.data);
        renderReportChatThread(json.data);
        if (reportNoteInputEl) {
          reportNoteInputEl.value = "";
          reportNoteInputEl.focus();
        }
        showBanner(
          attachedCode
            ? "ส่งแบบฟอร์ม " +
                attachedCode +
                " ให้ผู้แจ้งในห้องแชท " +
                target.row.id +
                " แล้ว"
            : note
              ? "ส่งข้อความตอบกลับในห้องแชท " + target.row.id + " แล้ว"
              : "อัปเดตสถานะข้อความ " + target.row.id + " แล้ว",
        );
        await loadTables(true);
        await loadNotifications({ silent: true });
      } else {
        closeReportModal();
        showBanner(
          "บันทึกรายงานสถานะรายการ " + target.row.id + " เรียบร้อยแล้ว",
        );
        await loadTables(true);
        await loadNotifications({ silent: false });
      }
    } catch (err) {
      showModalError(reportErrorEl, err.message);
    } finally {
      state.isSubmittingReport = false;
      updateReportSubmitState();
      updateReportFormActionState();
    }
  }

  function stopAutoRefreshTimer() {
    if (state.autoRefreshTimer) {
      clearInterval(state.autoRefreshTimer);
      state.autoRefreshTimer = null;
    }
  }

  function runAutoRefreshTick() {
    if (!state.currentUser || !state.autoRefreshMs) return;
    if (document.hidden || isAnyModalOpen() || state.isRefreshing) return;
    loadTables(true, { silent: true });
    loadNotifications({ silent: true });
  }

  function startAutoRefreshTimer() {
    stopAutoRefreshTimer();
    if (state.autoRefreshMs > 0) {
      state.autoRefreshTimer = setInterval(
        runAutoRefreshTick,
        state.autoRefreshMs,
      );
    }
  }

  function loadSeenNotifMap() {
    try {
      var raw = localStorage.getItem("imh_db_seen_notif_keys_v1");
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (_err) {
      // ignore storage failure
    }
    return {};
  }

  function saveSeenNotifMap(map) {
    try {
      localStorage.setItem(
        "imh_db_seen_notif_keys_v1",
        JSON.stringify(map || {}),
      );
    } catch (_err) {
      // ignore storage failure
    }
  }

  function formatNotifTime(val) {
    if (!val) return "";
    try {
      var dt = new Date(val);
      if (Number.isNaN(dt.getTime())) return String(val);
      return dt.toLocaleString("th-TH", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (_err) {
      return String(val);
    }
  }

  function jumpToNotificationTarget(targetTable, searchHint, notifKey) {
    if (notifKey) {
      state.seenNotifKeys[notifKey] = 1;
      saveSeenNotifMap(state.seenNotifKeys);
    }
    if (notifPanelEl) notifPanelEl.classList.add("hidden");
    state.offset = 0;
    state.search = searchHint || "";
    if (searchInput) searchInput.value = state.search;
    renderNotifications();
    loadTable(targetTable || "service_requests");
  }

  function showDbToast(item) {
    if (!dbToastWrapEl || !item) return;
    var toast = document.createElement("div");
    toast.className = "db-toast";

    var body = document.createElement("div");
    var tTitle = document.createElement("div");
    tTitle.className = "db-toast-title";
    tTitle.textContent =
      (item.badgeLabel || "แจ้งเตือน") + " • " + (item.title || "");
    var tSub = document.createElement("div");
    tSub.className = "db-toast-body";
    tSub.textContent = item.subtitle || "";
    body.appendChild(tTitle);
    body.appendChild(tSub);

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "db-toast-close";
    closeBtn.textContent = "×";
    closeBtn.title = "ปิด";
    closeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    });

    toast.addEventListener("click", function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
      jumpToNotificationTarget(item.table, item.searchHint, item.notifKey);
    });

    toast.appendChild(body);
    toast.appendChild(closeBtn);
    dbToastWrapEl.appendChild(toast);

    while (dbToastWrapEl.children.length > 3) {
      dbToastWrapEl.removeChild(dbToastWrapEl.firstChild);
    }
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 6000);
  }

  function renderNotifications() {
    var items = state.notifications || [];
    var unreadCount = 0;
    items.forEach(function (it) {
      if (!state.seenNotifKeys[it.notifKey]) unreadCount++;
    });

    if (notifBadgeEl) {
      if (unreadCount > 0) {
        notifBadgeEl.textContent =
          unreadCount > 99 ? "99+" : String(unreadCount);
        notifBadgeEl.classList.remove("hidden");
      } else {
        notifBadgeEl.classList.add("hidden");
      }
    }
    if (notifCountMetaEl) {
      notifCountMetaEl.textContent = items.length + " รายการ";
    }
    if (!notifListEl) return;

    notifListEl.innerHTML = "";
    if (items.length === 0) {
      var empty = document.createElement("div");
      empty.className = "notif-empty";
      empty.textContent = "ยังไม่มีงานค้างหรือข้อความใหม่ในระบบ";
      notifListEl.appendChild(empty);
      return;
    }

    items.forEach(function (item) {
      var isUnread = !state.seenNotifKeys[item.notifKey];
      var card = document.createElement("div");
      card.className = "notif-item" + (isUnread ? " unread" : "");

      var top = document.createElement("div");
      top.className = "notif-item-top";

      var pill = document.createElement("span");
      pill.className = "notif-pill tone-" + (item.tone || "blue");
      pill.textContent = item.badgeLabel || "";

      var timeEl = document.createElement("span");
      timeEl.className = "notif-time";
      timeEl.textContent = formatNotifTime(item.time);

      top.appendChild(pill);
      top.appendChild(timeEl);

      var titleEl = document.createElement("div");
      titleEl.className = "notif-title";
      titleEl.textContent = item.title || "";

      var subEl = document.createElement("div");
      subEl.className = "notif-sub";
      subEl.textContent = item.subtitle || "";

      card.appendChild(top);
      card.appendChild(titleEl);
      card.appendChild(subEl);

      if (item.secondaryTable) {
        var actionsRow = document.createElement("div");
        actionsRow.className = "notif-subactions";

        var openFormBtn = document.createElement("button");
        openFormBtn.type = "button";
        openFormBtn.className = "notif-link-btn";
        openFormBtn.textContent =
          "กรอกรายละเอียดฟอร์ม (" + getTableLabel(item.table) + ")";
        openFormBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          jumpToNotificationTarget(item.table, item.searchHint, item.notifKey);
        });

        var openReqBtn = document.createElement("button");
        openReqBtn.type = "button";
        openReqBtn.className = "notif-link-btn";
        openReqBtn.textContent = "สถานะคำขอ";
        openReqBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          jumpToNotificationTarget(
            item.secondaryTable,
            item.searchHint,
            item.notifKey,
          );
        });

        actionsRow.appendChild(openFormBtn);
        actionsRow.appendChild(openReqBtn);
        card.appendChild(actionsRow);
      }

      card.addEventListener("click", function () {
        jumpToNotificationTarget(item.table, item.searchHint, item.notifKey);
      });

      notifListEl.appendChild(card);
    });
  }

  async function loadNotifications(opts) {
    var silent = Boolean(opts && opts.silent);
    if (!state.currentUser) return;
    try {
      var res = await fetch("/db/api/notifications", { cache: "no-store" });
      if (handleUnauthorized(res)) return;
      var json = await res.json();
      if (handlePasswordRequired(res, json)) return;
      if (!res.ok || !json.success || !json.data) return;

      var items = Array.isArray(json.data.items) ? json.data.items : [];
      var nextSig = JSON.stringify(items);
      var newArrivals = [];
      var nextKnown = {};
      items.forEach(function (it) {
        nextKnown[it.notifKey] = 1;
        if (
          state.notifKnownReady &&
          !state.knownNotifKeys[it.notifKey] &&
          !state.seenNotifKeys[it.notifKey]
        ) {
          newArrivals.push(it);
        }
      });

      state.knownNotifKeys = nextKnown;
      if (!state.notifKnownReady) {
        state.notifKnownReady = true;
      } else if (silent && newArrivals.length > 0) {
        newArrivals.slice(0, 2).forEach(showDbToast);
      }

      if (nextSig !== state.lastNotifSig || !silent) {
        state.notifications = items;
        state.lastNotifSig = nextSig;
        renderNotifications();
        if (Array.isArray(state.tables) && state.tables.length > 0) {
          renderTableList();
        }
      }
    } catch (_err) {
      // ignore transient network errors on notification poll
    }
  }

  function showLoginScreen(errMsg) {
    stopAutoRefreshTimer();
    state.currentUser = null;
    state.lastTablesSig = "";
    state.lastTableDataSig = "";
    state.notifications = [];
    state.notifKnownReady = false;
    state.knownNotifKeys = {};
    state.lastNotifSig = "";
    if (notifPanelEl) notifPanelEl.classList.add("hidden");
    if (notifBadgeEl) notifBadgeEl.classList.add("hidden");
    if (dbToastWrapEl) dbToastWrapEl.innerHTML = "";
    appShellEl.classList.add("hidden");
    authScreenEl.classList.remove("hidden");
    if (userBadgeEl) userBadgeEl.classList.add("hidden");
    if (loginPwEl) loginPwEl.value = "";
    showModalError(loginErrorEl, errMsg || null);
    if (loginIdEl) loginIdEl.focus();
  }

  var ROLE_LABELS_TH = {
    REQUESTER: "พนักงานทั่วไป (Requester)",
    DEPT_HEAD: "หัวหน้าหน่วยงาน (Dept Head)",
    IT_OFFICER: "เจ้าหน้าที่ฝ่ายไอที (IT Staff)",
    IT_HEAD: "หัวหน้าฝ่ายไอที (IT Head)",
    IT_MANAGER: "ผู้จัดการ IT / ผู้บริหาร (Executive)",
    ADMIN: "ผู้ดูแลระบบ (Admin)",
  };

  function showWorkspace(user) {
    if (user && user.mustChangePassword) {
      stopAutoRefreshTimer();
      state.currentUser = user;
      authScreenEl.classList.add("hidden");
      appShellEl.classList.add("hidden");
      showModalError(loginErrorEl, null);
      openPwModal({ forced: true });
      return;
    }
    state.forcedPwChange = false;
    state.currentUser = user;
    authScreenEl.classList.add("hidden");
    appShellEl.classList.remove("hidden");
    showModalError(loginErrorEl, null);
    if (userBadgeEl && currentUserNameEl) {
      var fullName =
        user.fullNameTh ||
        [user.title, user.firstNameTh, user.lastNameTh]
          .filter(Boolean)
          .join(" ")
          .trim() ||
        user.username ||
        user.empCode ||
        "ผู้ใช้งาน";
      var roleCode = String(user.roleCode || user.role || "ADMIN")
        .trim()
        .toUpperCase();
      var roleLabel = user.roleNameTh || ROLE_LABELS_TH[roleCode] || roleCode;
      var deptLabel = user.department || user.position || "พนักงาน";

      currentUserNameEl.textContent = fullName;
      var currentUserAvatarEl = document.getElementById("current-user-avatar");
      if (currentUserAvatarEl) {
        var initialChar =
          (user.firstNameTh && user.firstNameTh[0]) ||
          (user.empCode && user.empCode[0]) ||
          (user.username && user.username[0]) ||
          "U";
        currentUserAvatarEl.textContent = String(initialChar).toUpperCase();
      }
      if (currentUserRoleEl) {
        currentUserRoleEl.textContent = roleLabel;
        currentUserRoleEl.className =
          "user-role-badge role-" + roleCode.toLowerCase();
      }
      if (currentUserDeptEl) {
        currentUserDeptEl.textContent = deptLabel;
      }
      userBadgeEl.classList.remove("hidden");
    }
    state.seenNotifKeys = loadSeenNotifMap();
    state.notifKnownReady = false;
    state.lastDashSig = "";
    if (openFrontendLink && window.location && window.location.hostname) {
      openFrontendLink.href =
        window.location.protocol + "//" + window.location.hostname + ":5173";
    }
    showHomeView();
    loadTables(false);
    loadNotifications({ silent: false });
    startAutoRefreshTimer();
  }

  function showHomeView() {
    state.viewMode = "home";
    state.activeTable = null;
    if (homeNavBtn) homeNavBtn.classList.add("active");
    if (homePanelEl) homePanelEl.classList.remove("hidden");
    if (tableWorkspaceEl) tableWorkspaceEl.classList.add("hidden");
    renderTableList();
    loadDashboard({ silent: false });
  }

  function showTableWorkspace() {
    state.viewMode = "table";
    if (homeNavBtn) homeNavBtn.classList.remove("active");
    if (homePanelEl) homePanelEl.classList.add("hidden");
    if (tableWorkspaceEl) tableWorkspaceEl.classList.remove("hidden");
  }

  function renderDashboard() {
    if (!state.dashboardData) return;
    var isEn = getDbLang() === "en";
    var stats = state.dashboardData.stats || {};
    var recentRequests = state.dashboardData.recentRequests || [];
    var recentMessages = state.dashboardData.recentMessages || [];

    if (homeKpiGridEl) {
      homeKpiGridEl.innerHTML = "";
      var kpis = [
        {
          label: isEn ? "Total Requests" : "คำขอทั้งหมดในระบบ",
          value: stats.totalRequests || 0,
          sub: isEn ? "Click to view Audit tracking" : "คลิกเพื่อดูรายการติดตาม Audit",
          icon: "fileText",
          tone: "tone-slate",
          statusFilter: "ALL",
        },
        {
          label: isEn ? "Pending IT / Approval" : "รอฝ่าย IT ตรวจ / อนุมัติ",
          value: stats.pendingCount || 0,
          sub: isEn
            ? "Head " + (stats.pendingHeadCount || 0) + " • IT " + (stats.pendingItCount || 0)
            : "รอหัวหน้า " +
              (stats.pendingHeadCount || 0) +
              " • รอ IT " +
              (stats.pendingItCount || 0),
          icon: "history",
          tone: "tone-amber",
          statusFilter: "PENDING_IT",
        },
        {
          label: isEn ? "In Progress (IT)" : "กำลังดำเนินการ (IT)",
          value: stats.inProgressCount || 0,
          sub: isEn ? "Click to view active tasks" : "คลิกเพื่อดูงานที่กำลังทำ",
          icon: "wrench",
          tone: "tone-blue",
          statusFilter: "IN_PROGRESS",
        },
        {
          label: isEn ? "Completed" : "เสร็จสมบูรณ์แล้ว",
          value: stats.completedCount || 0,
          sub: isEn ? "Click to print Audit report" : "คลิกเพื่อพิมพ์รายงาน Audit",
          icon: "badgeCheck",
          tone: "tone-green",
          statusFilter: "COMPLETED",
        },
      ];

      kpis.forEach(function (kpi) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "kpi-card";

        var icoBox = document.createElement("div");
        icoBox.className = "kpi-ico " + kpi.tone;
        icoBox.appendChild(makeSvgIcon(kpi.icon, "ico-lg"));

        var textWrap = document.createElement("div");
        var lbl = document.createElement("div");
        lbl.className = "kpi-label";
        lbl.textContent = kpi.label;
        var val = document.createElement("div");
        val.className = "kpi-value";
        val.textContent = String(kpi.value);
        var sub = document.createElement("div");
        sub.className = "kpi-sub";
        sub.textContent = kpi.sub;

        textWrap.appendChild(lbl);
        textWrap.appendChild(val);
        textWrap.appendChild(sub);
        btn.appendChild(icoBox);
        btn.appendChild(textWrap);

        btn.addEventListener("click", function () {
          state.requestStatusFilter = kpi.statusFilter;
          state.offset = 0;
          state.search = "";
          if (searchInput) searchInput.value = "";
          loadTable("service_requests");
        });
        homeKpiGridEl.appendChild(btn);
      });
    }

    if (homeQuickGridEl) {
      homeQuickGridEl.innerHTML = "";
      var shortcuts = [
        {
          table: "service_requests",
          title: isEn ? "Audit Tracker" : "ติดตามตรวจ Audit",
          desc: isEn
            ? "Inspect IT-001..008 request statuses and print A4 reports"
            : "ตรวจสอบสถานะคำขอ IT-001..008 และพิมพ์รายงาน A4",
          badge:
            (stats.pendingItCount || 0) > 0
              ? (isEn ? "IT " : "รอ IT ") + stats.pendingItCount
              : (stats.totalRequests || 0) + (isEn ? " items" : " รายการ"),
          alert: (stats.pendingItCount || 0) > 0,
          icon: "badgeCheck",
          tone: "tone-amber",
        },
        {
          table: "it_routine_logs",
          title: isEn ? "IT Routine Logs (F-COM)" : "บันทึกงานประจำ IT (F-COM)",
          desc: isEn
            ? "Daily IT operational logbooks F-COM-001 to F-COM-008"
            : "สมุดบันทึก F-COM-001 ถึง F-COM-008 ประจำวันของฝ่าย IT",
          badge: (stats.routineTotal || 0) + (isEn ? " items" : " รายการ"),
          alert: (stats.routineAbnormalCount || 0) > 0,
          icon: "clipboardCheck",
          tone: "tone-teal",
        },
        {
          table: "it_helpdesk_messages",
          title: isEn ? "IT Helpdesk Inbox" : "กล่องข้อความ IT Helpdesk",
          desc: isEn
            ? "View and reply to employee support & incident messages"
            : "ดูและตอบกลับข้อความสอบถาม/แจ้งปัญหาจากพนักงาน",
          badge:
            (stats.newMessageCount || 0) > 0
              ? (isEn ? "New " : "ใหม่ ") + stats.newMessageCount
              : isEn ? "Normal" : "ปกติ",
          alert: (stats.newMessageCount || 0) > 0,
          icon: "inbox",
          tone: "tone-blue",
        },
        {
          table: "audit_trails",
          title: isEn ? "System Audit Trails" : "บันทึกการใช้งานระบบ",
          desc: isEn
            ? "Inspect Login, CRUD logs and export CSV / Excel"
            : "ตรวจสอบประวัติ Login, CRUD และดาวน์โหลด CSV / Excel",
          badge: isEn ? "System Log" : "Log ระบบ",
          alert: false,
          icon: "history",
          tone: "tone-slate",
        },
        {
          table: "employees",
          title: isEn ? "Employees & Roles" : "รายชื่อพนักงาน & สิทธิ์",
          desc: isEn
            ? "Manage user accounts, status, and CSV/Excel import"
            : "จัดการบัญชีผู้ใช้ สถานะพนักงาน และนำเข้าไฟล์ CSV/Excel",
          badge: (stats.employeeActiveCount || 0) + (isEn ? " active" : " ใช้งาน"),
          alert: false,
          icon: "users",
          tone: "tone-teal",
        },
        {
          table: "assets",
          title: isEn ? "IT Asset Registry" : "ทะเบียนอุปกรณ์ไอที",
          desc: isEn
            ? "Track PCs, Notebooks, Serial Numbers, and Excel import"
            : "คุมทะเบียนเครื่อง PC, Notebook, S/N และนำเข้าไฟล์ Excel",
          badge: (stats.assetTotalCount || 0) + (isEn ? " units" : " เครื่อง"),
          alert: (stats.assetRepairingCount || 0) > 0,
          icon: "laptop",
          tone: "tone-indigo",
        },
        {
          table: "form_001_accounts",
          title: isEn ? "Form 001: IT User Setup" : "ฟอร์ม 001: ตั้งค่า User IT",
          desc: isEn
            ? "Assign username, initial password, and workstation ID"
            : "กำหนด Username, รหัสผ่านเริ่มต้น และรหัสเครื่องพนักงาน",
          badge: "IT Setup",
          alert: false,
          icon: "userPlus",
          tone: "tone-blue",
        },
        {
          table: "form_002_repairs",
          title: isEn ? "Form 002: IT Repair Logs" : "ฟอร์ม 002: บันทึกงานซ่อม IT",
          desc: isEn
            ? "Record repair results, parts, and warranty claims"
            : "บันทึกผลการซ่อม อุปกรณ์ อะไหล่ และส่งเคลม",
          badge: "IT Repair",
          alert: false,
          icon: "wrench",
          tone: "tone-rose",
        },
      ];

      shortcuts.forEach(function (sc) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "quick-card";

        var top = document.createElement("div");
        top.className = "quick-card-top";
        var ico = document.createElement("span");
        setTableIconElement(ico, sc.table, sc.icon, sc.tone);
        var badge = document.createElement("span");
        badge.className = "quick-card-badge" + (sc.alert ? " alert" : "");
        badge.textContent = sc.badge;
        top.appendChild(ico);
        top.appendChild(badge);

        var body = document.createElement("div");
        var tEl = document.createElement("div");
        tEl.className = "quick-card-title";
        tEl.textContent = sc.title;
        var dEl = document.createElement("div");
        dEl.className = "quick-card-desc";
        dEl.textContent = sc.desc;
        body.appendChild(tEl);
        body.appendChild(dEl);

        var foot = document.createElement("div");
        foot.className = "quick-card-foot";
        foot.textContent = isEn ? "Open →" : "เปิดจัดการข้อมูล →";

        card.appendChild(top);
        card.appendChild(body);
        card.appendChild(foot);
        card.addEventListener("click", function () {
          state.offset = 0;
          state.search = "";
          if (searchInput) searchInput.value = "";
          loadTable(sc.table);
        });
        homeQuickGridEl.appendChild(card);
      });
    }

    if (homeReqBodyEl) {
      homeReqBodyEl.innerHTML = "";
      var q = String(state.homeSearch || "")
        .trim()
        .toLowerCase();
      var rows = !q
        ? recentRequests
        : recentRequests.filter(function (r) {
            return (
              String(r.id || "")
                .toLowerCase()
                .indexOf(q) !== -1 ||
              String(r.formCode || "")
                .toLowerCase()
                .indexOf(q) !== -1 ||
              String(r.title || "")
                .toLowerCase()
                .indexOf(q) !== -1 ||
              String(r.requesterName || "")
                .toLowerCase()
                .indexOf(q) !== -1 ||
              String(r.department || "")
                .toLowerCase()
                .indexOf(q) !== -1
            );
          });

      if (rows.length === 0) {
        var emptyTr = document.createElement("tr");
        var emptyTd = document.createElement("td");
        emptyTd.colSpan = 7;
        emptyTd.className = "empty-row";
        emptyTd.textContent = q
          ? "ไม่พบคำขอที่ตรงกับคำค้นหา"
          : "ยังไม่มีคำขอในระบบ";
        emptyTr.appendChild(emptyTd);
        homeReqBodyEl.appendChild(emptyTr);
      } else {
        rows.forEach(function (r) {
          var tr = document.createElement("tr");
          var stMeta = REQUEST_STATUS_META[r.status] || {
            label: r.status,
            tone: "log-slate",
          };

          var tdId = document.createElement("td");
          tdId.textContent = r.id;
          tr.appendChild(tdId);

          var tdForm = document.createElement("td");
          var fBadge = document.createElement("span");
          fBadge.className = "log-badge log-blue";
          fBadge.textContent = r.formCode;
          tdForm.appendChild(fBadge);
          tr.appendChild(tdForm);

          var tdTitle = document.createElement("td");
          tdTitle.textContent = r.title || "-";
          tr.appendChild(tdTitle);

          var tdReq = document.createElement("td");
          tdReq.textContent = r.requesterName || "-";
          tr.appendChild(tdReq);

          var tdDept = document.createElement("td");
          tdDept.textContent = r.department || "-";
          tr.appendChild(tdDept);

          var tdStat = document.createElement("td");
          var sBadge = document.createElement("span");
          sBadge.className = "log-badge " + stMeta.tone;
          sBadge.textContent = stMeta.label;
          tdStat.appendChild(sBadge);
          tr.appendChild(tdStat);

          var tdAct = document.createElement("td");
          var actWrap = document.createElement("div");
          actWrap.className = "home-req-actions";

          var reportReqBtn = document.createElement("button");
          reportReqBtn.type = "button";
          reportReqBtn.className = "btn btn-success btn-sm";
          reportReqBtn.textContent = "รายงานสถานะ";
          reportReqBtn.addEventListener("click", function () {
            openReportModal("request", r);
          });

          var fillBtn = document.createElement("button");
          fillBtn.type = "button";
          fillBtn.className = "btn btn-primary btn-sm";
          fillBtn.textContent = "กรอกฟอร์ม IT";
          fillBtn.addEventListener("click", function () {
            jumpToNotificationTarget(r.targetFormTable, r.id, null);
          });

          var statusBtn = document.createElement("button");
          statusBtn.type = "button";
          statusBtn.className = "btn btn-light btn-sm";
          statusBtn.textContent = "สถานะคำขอ";
          statusBtn.addEventListener("click", function () {
            jumpToNotificationTarget("service_requests", r.id, null);
          });

          actWrap.appendChild(reportReqBtn);
          actWrap.appendChild(fillBtn);
          actWrap.appendChild(statusBtn);
          tdAct.appendChild(actWrap);
          tr.appendChild(tdAct);

          homeReqBodyEl.appendChild(tr);
        });
      }
    }

    if (homeMessagesListEl) {
      homeMessagesListEl.innerHTML = "";
      if (recentMessages.length === 0) {
        var emptyMsgCard = document.createElement("div");
        emptyMsgCard.className = "empty-row";
        emptyMsgCard.textContent = isEn
          ? "No IT helpdesk chat messages yet"
          : "ยังไม่มีข้อความแชทติดต่อ IT ในขณะนี้";
        homeMessagesListEl.appendChild(emptyMsgCard);
      } else {
        recentMessages.forEach(function (msg) {
          var card = document.createElement("div");
          card.className = "home-msg-card";

          var top = document.createElement("div");
          top.className = "home-msg-head";
          var senderWrap = document.createElement("div");
          var senderEl = document.createElement("div");
          senderEl.className = "home-msg-sender";
          senderEl.textContent =
            (msg.sender_name || "-") +
            (msg.department ? " (" + msg.department + ")" : "");
          var catEl = document.createElement("div");
          catEl.className = "home-msg-cat";
          catEl.textContent = msg.category || "IT Helpdesk";
          senderWrap.appendChild(senderEl);
          senderWrap.appendChild(catEl);

          var msgStCode = String(msg.status || "NEW").toUpperCase();
          var msgStMeta = MESSAGE_STATUS_META[msgStCode] || {
            label: msgStCode,
            tone: "log-slate",
          };
          var mBadge = document.createElement("span");
          mBadge.className = "log-badge " + msgStMeta.tone;
          mBadge.textContent = msgStMeta.label;
          top.appendChild(senderWrap);
          top.appendChild(mBadge);

          var parsedChat = parseChatReplies(
            msg.it_note,
            msg.resolved_by,
            msg.updated_at,
          );
          var txtBox = document.createElement("div");
          txtBox.className = "home-msg-text";
          txtBox.textContent = msg.message || "-";

          var foot = document.createElement("div");
          foot.className = "home-msg-foot";
          var info = document.createElement("span");
          info.textContent =
            parsedChat.length > 0
              ? "ตอบแล้ว " + parsedChat.length + " ข้อความ"
              : "ยังไม่มีการตอบกลับ";
          var chatBtn = document.createElement("button");
          chatBtn.type = "button";
          chatBtn.className = "btn btn-success btn-sm";
          chatBtn.textContent = "ตอบแชท";
          chatBtn.addEventListener("click", function () {
            openReportModal("message", msg);
          });
          foot.appendChild(info);
          foot.appendChild(chatBtn);

          card.appendChild(top);
          card.appendChild(txtBox);
          card.appendChild(foot);
          homeMessagesListEl.appendChild(card);
        });
      }
    }
  }

  async function loadDashboard(opts) {
    var silent = Boolean(opts && opts.silent);
    if (!state.currentUser) return;
    try {
      var res = await fetch("/db/api/dashboard", { cache: "no-store" });
      if (handleUnauthorized(res)) return;
      var json = await res.json();
      if (handlePasswordRequired(res, json)) return;
      if (!res.ok || !json.success || !json.data) return;

      var nextSig = JSON.stringify(json.data);
      if (silent && nextSig === state.lastDashSig) return;
      state.lastDashSig = nextSig;
      state.dashboardData = json.data;
      if (state.viewMode === "home") {
        renderDashboard();
      }
    } catch (_err) {
      // ignore transient dashboard load failures
    }
  }

  function handleUnauthorized(res) {
    if (res && res.status === 401) {
      showLoginScreen("เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง");
      return true;
    }
    return false;
  }

  function handlePasswordRequired(res, json) {
    if (
      res &&
      res.status === 403 &&
      json &&
      json.error &&
      json.error.code === "PASSWORD_CHANGE_REQUIRED"
    ) {
      showWorkspace(
        Object.assign({}, state.currentUser || {}, {
          mustChangePassword: true,
        }),
      );
      return true;
    }
    return false;
  }

  async function submitRowForm(e) {
    e.preventDefault();
    showModalError(modalErrorEl, null);

    var values = {};
    state.columns.forEach(function (col) {
      if (state.modalMode === "create" && col.autoIncrement) return;
      if (state.modalMode === "edit" && col.pk) return;

      var control = modalFieldsEl.querySelector(
        '[data-col-name="' + col.name + '"]',
      );
      if (!control) return;

      var raw =
        control.type === "checkbox"
          ? control.checked
            ? "1"
            : "0"
          : control.value;

      if (
        state.modalMode === "edit" &&
        control.dataset.hasExistingHash === "1" &&
        raw.trim() === ""
      ) {
        values[col.name] = "[HASHED ••••••]";
        return;
      }

      if (
        (rowModalEl.classList.contains("mode-doc-form") ||
          rowModalEl.classList.contains("mode-clean-form")) &&
        !col.notNull &&
        raw.trim() === ""
      ) {
        values[col.name] = null;
        return;
      }

      if (
        state.modalMode === "create" &&
        (col.name === "created_at" || col.name === "updated_at") &&
        raw.trim() === ""
      ) {
        return;
      }

      if (
        state.activeTable === "it_routine_logs" &&
        col.name === "details_json"
      ) {
        var trimmedRoutine = raw.trim();
        if (
          state.modalMode === "edit" &&
          control &&
          control.dataset.origJson &&
          raw === control.dataset.origSummary
        ) {
          values[col.name] = control.dataset.origJson;
          return;
        }
        if (!trimmedRoutine) {
          values[col.name] = "{}";
          return;
        }
        if (
          trimmedRoutine.charAt(0) !== "{" &&
          trimmedRoutine.charAt(0) !== "["
        ) {
          values[col.name] = JSON.stringify({
            issue_description: trimmedRoutine,
          });
          return;
        }
      }
      values[col.name] = raw;
    });

    try {
      var url =
        "/db/api/tables/" + encodeURIComponent(state.activeTable) + "/rows";
      var method = "POST";
      if (state.modalMode === "edit") {
        url += "/" + encodeURIComponent(String(state.editingPkValue));
        method = "PUT";
      }

      var payloadBody = { values: values };
      if (
        state.activeTable === "form_008_maintenance_checklists" &&
        state.activeDocContext &&
        Array.isArray(state.activeDocContext.checklistItems)
      ) {
        payloadBody.checklistItems = state.activeDocContext.checklistItems;
      }

      var res = await fetch(url, {
        method: method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payloadBody),
      });
      if (handleUnauthorized(res)) {
        closeRowModal();
        return;
      }
      var json = await res.json();
      if (handlePasswordRequired(res, json)) {
        closeRowModal();
        return;
      }
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "บันทึกข้อมูลไม่สำเร็จ",
        );
      }

      closeRowModal();
      showBanner(
        state.modalMode === "create"
          ? "เพิ่มข้อมูลเรียบร้อยแล้ว"
          : "บันทึกการแก้ไขเรียบร้อยแล้ว",
      );
      await loadTables(true);
    } catch (err) {
      showModalError(modalErrorEl, err.message);
    }
  }

  async function confirmDeleteRow(opts) {
    var force = Boolean(opts && opts.force);
    showModalError(deleteErrorEl, null);
    try {
      var url =
        "/db/api/tables/" +
        encodeURIComponent(state.activeTable) +
        "/rows/" +
        encodeURIComponent(String(state.deletingPkValue)) +
        (force ? "?force=true" : "");

      var res = await fetch(url, { method: "DELETE" });
      if (handleUnauthorized(res)) {
        closeDeleteModal();
        return;
      }
      var json = await res.json();
      if (!res.ok || !json.success) {
        if (
          ((res.status === 409 && state.activeTable === "employees") ||
            ((res.status === 400 || res.status === 409) &&
              state.activeTable === "departments")) &&
          deleteEmpActionsEl
        ) {
          if (deleteResignBtn) {
            deleteResignBtn.classList.toggle(
              "hidden",
              state.activeTable !== "employees",
            );
          }
          deleteEmpActionsEl.classList.remove("hidden");
        }
        throw new Error(
          (json.error && json.error.message) || "ลบข้อมูลไม่สำเร็จ",
        );
      }

      closeDeleteModal();
      showBanner(
        force
          ? "ลบข้อมูลพนักงานและประวัติอ้างอิงเรียบร้อยแล้ว"
          : "ลบข้อมูลเรียบร้อยแล้ว",
      );
      await loadLookups();
      await loadTables(true);
    } catch (err) {
      showModalError(deleteErrorEl, err.message);
    }
  }

  async function markDeletingEmployeeResigned() {
    showModalError(deleteErrorEl, null);
    try {
      var url =
        "/db/api/tables/employees/rows/" +
        encodeURIComponent(String(state.deletingPkValue));
      var res = await fetch(url, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          values: { account_status: "RESIGNED", is_active: 0 },
        }),
      });
      if (handleUnauthorized(res)) {
        closeDeleteModal();
        return;
      }
      var json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "อัปเดตสถานะไม่สำเร็จ",
        );
      }
      closeDeleteModal();
      showBanner(
        'ตั้งสถานะพนักงานเป็น "ลาออกแล้ว" และปิดสิทธิ์เข้าใช้งานเรียบร้อยแล้ว',
      );
      await loadLookups();
      await loadTables(true);
    } catch (err) {
      showModalError(deleteErrorEl, err.message);
    }
  }

  async function loadLookups() {
    try {
      var res = await fetch("/db/api/lookups", { cache: "no-store" });
      if (handleUnauthorized(res)) return;
      var json = await res.json();
      if (res.ok && json.success) {
        state.lookups = json.data || {};
      }
    } catch (_err) {
      // Fallback gracefully to text input if lookups fail
    }
  }

  async function loadTable(tableName, opts) {
    var silent = Boolean(opts && opts.silent);
    var requestedTable = tableName;
    var switchingTable = state.activeTable !== tableName;
    if (!silent) {
      showTableWorkspace();
    }
    if (switchingTable) {
      state.lastTableDataSig = "";
    }

    if (!silent) {
      showError(null);
      state.activeTable = tableName;
      renderTableList();
      setTableIconElement(activeIconEl, tableName);
      titleEl.textContent = getTableLabel(tableName);
      activeCountEl.classList.add("hidden");
      if (readonlyPillEl) readonlyPillEl.classList.add("hidden");
    }

    try {
      var queryStr = "?limit=" + state.limit + "&offset=" + state.offset;
      if (
        tableName === "employees" &&
        state.employeeStatusFilter &&
        state.employeeStatusFilter !== "ALL"
      ) {
        queryStr +=
          "&accountStatus=" + encodeURIComponent(state.employeeStatusFilter);
      } else if (
        tableName === "it_routine_logs" &&
        state.routineFormFilter &&
        state.routineFormFilter !== "ALL"
      ) {
        queryStr += "&formCode=" + encodeURIComponent(state.routineFormFilter);
      } else if (
        tableName === "service_requests" &&
        state.requestStatusFilter &&
        state.requestStatusFilter !== "ALL"
      ) {
        queryStr +=
          "&statusFilter=" + encodeURIComponent(state.requestStatusFilter);
      } else if (
        tableName === "it_helpdesk_messages" &&
        state.messageStatusFilter &&
        state.messageStatusFilter !== "ALL"
      ) {
        queryStr +=
          "&messageStatus=" + encodeURIComponent(state.messageStatusFilter);
      }
      var res = await fetch(
        "/db/api/tables/" + encodeURIComponent(tableName) + queryStr,
        {
          cache: "no-store",
        },
      );
      if (handleUnauthorized(res)) return false;
      var json = await res.json();
      if (handlePasswordRequired(res, json)) return false;
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "โหลดข้อมูลตารางไม่สำเร็จ",
        );
      }
      if (state.activeTable && state.activeTable !== requestedTable) {
        return false;
      }

      var nextSig = JSON.stringify({
        table: tableName,
        total: json.data.total,
        readOnly: json.data.readOnly,
        columns: json.data.columns,
        rows: json.data.rows,
        filterCounts: json.data.filterCounts || null,
      });
      if (silent && nextSig === state.lastTableDataSig) {
        return false;
      }

      var prevTop = !switchingTable && dataPanelEl ? dataPanelEl.scrollTop : 0;
      var prevLeft =
        !switchingTable && dataPanelEl ? dataPanelEl.scrollLeft : 0;

      state.activeTable = tableName;
      state.readOnly = Boolean(
        json.data.readOnly || tableName === "audit_trails",
      );
      state.columns =
        tableName === "departments"
          ? (json.data.columns || []).filter(function (c) {
              return c.name !== "division" && c.name !== "created_at";
            })
          : tableName === "employees"
            ? (json.data.columns || []).filter(function (c) {
                return c.name !== "permissions_json";
              })
            : json.data.columns;
      state.rows = json.data.rows;
      state.total = json.data.total;
      state.employeeFilterCounts =
        tableName === "employees" ? json.data.filterCounts || null : null;
      state.routineFilterCounts =
        tableName === "it_routine_logs" ? json.data.filterCounts || null : null;
      state.requestFilterCounts =
        tableName === "service_requests"
          ? json.data.filterCounts || null
          : null;
      state.messageFilterCounts =
        tableName === "it_helpdesk_messages"
          ? json.data.filterCounts || null
          : null;
      state.lastTableDataSig = nextSig;
      var pkCol = state.columns.find(function (c) {
        return c.pk;
      });
      state.pkColumn = pkCol ? pkCol.name : null;

      if (addRowBtn) {
        if (state.readOnly || tableName === "it_helpdesk_messages") {
          addRowBtn.classList.add("hidden");
        } else {
          addRowBtn.classList.remove("hidden");
        }
      }
      if (printTableBtn) {
        if (
          tableName === "service_requests" ||
          tableName === "audit_trails" ||
          tableName === "it_routine_logs"
        ) {
          printTableBtn.classList.remove("hidden");
        } else {
          printTableBtn.classList.add("hidden");
        }
      }
      if (openImportBtn) {
        if (
          tableName === "employees" ||
          tableName === "departments" ||
          tableName === "assets"
        ) {
          openImportBtn.classList.remove("hidden");
        } else {
          openImportBtn.classList.add("hidden");
        }
      }
      if (auditExportGroupEl) {
        if (tableName === "audit_trails")
          auditExportGroupEl.classList.remove("hidden");
        else auditExportGroupEl.classList.add("hidden");
      }
      if (readonlyPillEl) {
        if (state.readOnly) readonlyPillEl.classList.remove("hidden");
        else readonlyPillEl.classList.add("hidden");
      }

      activeCountEl.textContent = state.total + " รายการ";
      activeCountEl.classList.remove("hidden");
      renderEmployeeFilterBar();
      renderData();
      renderSchema();

      if (dataPanelEl && !switchingTable) {
        dataPanelEl.scrollTop = prevTop;
        dataPanelEl.scrollLeft = prevLeft;
      }
      return true;
    } catch (err) {
      if (!silent) showError(err.message);
      return false;
    }
  }

  async function loadTables(preserveActive, opts) {
    var silent = Boolean(opts && opts.silent);
    if (silent && state.isRefreshing) return;

    state.isRefreshing = true;
    if (!silent) {
      showError(null);
    }

    try {
      if (!silent) {
        await loadLookups();
      }
      var res = await fetch("/db/api/tables", { cache: "no-store" });
      if (handleUnauthorized(res)) return;
      var json = await res.json();
      if (handlePasswordRequired(res, json)) return;
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "โหลดรายชื่อตารางไม่สำเร็จ",
        );
      }

      var nextTablesSig = JSON.stringify(json.data.tables);
      var tablesChanged = nextTablesSig !== state.lastTablesSig;
      if (tablesChanged || !silent) {
        state.tables = json.data.tables;
        state.lastTablesSig = nextTablesSig;
        var engineName =
          json.data.dbClient === "sqlite"
            ? "ฐานข้อมูลในเครื่อง"
            : "ฐานข้อมูล MySQL";
        dbMetaEl.classList.add("ready");
        dbMetaTextEl.textContent = "พร้อมใช้งาน (" + engineName + ")";
        renderTableList();
      }

      if (state.viewMode === "home") {
        await loadDashboard({ silent: silent });
      } else {
        var defaultTable =
          preserveActive && state.activeTable
            ? state.activeTable
            : state.tables.find(function (t) {
                return t.name === "employees" && t.rowCount > 0;
              }) ||
              state.tables.find(function (t) {
                return t.name === "departments";
              }) ||
              state.tables[0];

        if (defaultTable) {
          var rowChanged = await loadTable(defaultTable.name || defaultTable, {
            silent: silent,
          });
          if (silent && (tablesChanged || rowChanged)) {
            loadLookups();
          }
        }
      }
    } catch (err) {
      if (!silent) showError(err.message);
    } finally {
      state.isRefreshing = false;
    }
  }

  function openSettingsModal() {
    if (!settingsModalEl) return;
    if (settingsRefreshSelectEl) {
      settingsRefreshSelectEl.value = String(state.autoRefreshMs);
    }
    var healthBox = document.getElementById("settings-health-result");
    if (healthBox) healthBox.classList.add("hidden");
    var backupBox = document.getElementById("settings-backup-result");
    if (backupBox) backupBox.classList.add("hidden");
    var backupCard = document.getElementById("settings-backup-card");
    if (backupCard) {
      var canBackup =
        state.currentUser &&
        Array.isArray(state.currentUser.permissions) &&
        state.currentUser.permissions.indexOf("db_viewer") !== -1;
      backupCard.classList.toggle("hidden", !canBackup);
    }
    settingsModalEl.classList.remove("hidden");
  }

  function closeSettingsModal() {
    if (!settingsModalEl) return;
    settingsModalEl.classList.add("hidden");
  }

  function openImportModal() {
    if (!importModalEl) return;
    if (
      state.activeTable !== "employees" &&
      state.activeTable !== "departments" &&
      state.activeTable !== "assets"
    ) {
      return;
    }
    parsedImportRows = [];
    loadedWorkbookSheets = [];
    showModalError(importErrorEl, null);
    if (importModalTitleEl) {
      importModalTitleEl.textContent =
        "นำเข้าไฟล์: " + getTableLabel(state.activeTable);
    }
    if (importFileInputEl) {
      importFileInputEl.value = "";
    }
    if (importSheetRowEl) {
      importSheetRowEl.classList.add("hidden");
    }
    if (importSheetSelectEl) {
      importSheetSelectEl.innerHTML = "";
    }
    if (importPreviewBoxEl) {
      importPreviewBoxEl.classList.add("hidden");
    }
    if (importSubmitBtn) {
      importSubmitBtn.disabled = true;
    }
    importModalEl.classList.remove("hidden");
  }

  function closeImportModal() {
    if (!importModalEl) return;
    importModalEl.classList.add("hidden");
  }

  function downloadImportTemplate() {
    var tbl = state.activeTable;
    var headers;
    var sampleRows;
    var fileName;

    if (tbl === "departments") {
      headers = ["รหัสย่อ", "แผนก", "ฝ่าย / สายงาน"];
      sampleRows = [
        ["OPD", "แผนกผู้ป่วยนอก", "สายงานการพยาบาล"],
        ["PHARM", "แผนกเภสัชกรรม", "สายงานสนับสนุนการแพทย์"],
      ];
      fileName = "ตัวอย่างนำเข้า_แผนกในโรงพยาบาล.csv";
    } else if (tbl === "assets") {
      headers = [
        "รหัสทรัพย์สิน",
        "หมายเลขเครื่อง (S/N)",
        "ประเภทอุปกรณ์",
        "ยี่ห้อ",
        "รุ่น",
        "แผนก",
        "พนักงานผู้ถือครอง",
        "สถานะ",
      ];
      sampleRows = [
        [
          "PC-IT-001",
          "SN-DELL-88991",
          "PC",
          "Dell",
          "OptiPlex 7010",
          "ฝ่ายสารสนเทศ (IT)",
          "IMH-5012",
          "ใช้งานอยู่",
        ],
        [
          "NB-FIN-002",
          "SN-LENOVO-55210",
          "Notebook",
          "Lenovo",
          "ThinkPad L14",
          "แผนกฝ่ายการเงิน",
          "",
          "ใช้งานอยู่",
        ],
      ];
      fileName = "ตัวอย่างนำเข้า_ทะเบียนอุปกรณ์ไอที.csv";
    } else {
      headers = [
        "รหัสพนักงาน",
        "ชื่อผู้ใช้ (User)",
        "รหัสผ่าน (Password)",
        "คำนำหน้า",
        "ชื่อ (ไทย)",
        "นามสกุล (ไทย)",
        "ชื่อ (อังกฤษ)",
        "นามสกุล (อังกฤษ)",
        "ชื่อเล่น",
        "ตำแหน่ง",
        "แผนก",
        "เบอร์โทรศัพท์",
        "อีเมล",
        "สิทธิ์ผู้ใช้งาน",
        "สถานะบัญชี",
      ];
      sampleRows = [
        [
          "168099",
          "",
          "Intermed01",
          "นาย",
          "สมศักดิ์",
          "เกียรติขจร",
          "Somsak",
          "Kiatkachorn",
          "ศักดิ์",
          "เจ้าหน้าที่การตลาด",
          "แผนกการตลาด",
          "081-234-5678",
          "somsak.k@intermed.co.th",
          "พนักงานทั่วไป",
          "ใช้งานปกติ",
        ],
      ];
      fileName = "ตัวอย่างนำเข้า_รายชื่อพนักงาน.csv";
    }

    var lines = [headers.map(escapeCsvCell).join(",")];
    sampleRows.forEach(function (r) {
      lines.push(r.map(escapeCsvCell).join(","));
    });
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8;",
    });
    triggerFileDownload(blob, fileName);
  }

  function detectCsvDelimiter(firstLine) {
    var tabCount = (firstLine.match(/\t/g) || []).length;
    var commaCount = (firstLine.match(/,/g) || []).length;
    var semiCount = (firstLine.match(/;/g) || []).length;
    if (tabCount > commaCount && tabCount >= semiCount) return "\t";
    if (semiCount > commaCount) return ";";
    return ",";
  }

  function parseCsvMatrix(text) {
    var clean = String(text || "")
      .replace(/^\uFEFF/, "")
      .trim();
    if (!clean) return [];

    if (
      clean.charAt(0) === "<" &&
      clean.toLowerCase().indexOf("<table") !== -1
    ) {
      var doc = new DOMParser().parseFromString(clean, "text/html");
      var trs = doc.querySelectorAll("table tr");
      var htmlMatrix = [];
      trs.forEach(function (tr) {
        var cells = [];
        tr.querySelectorAll("th, td").forEach(function (cell) {
          cells.push((cell.textContent || "").trim());
        });
        if (cells.some(Boolean)) htmlMatrix.push(cells);
      });
      return htmlMatrix;
    }

    var firstLine = clean.split(/\r?\n/)[0] || "";
    var delim = detectCsvDelimiter(firstLine);
    var rows = [];
    var curRow = [];
    var curCell = "";
    var inQuotes = false;

    for (var i = 0; i < clean.length; i++) {
      var ch = clean.charAt(i);
      if (inQuotes) {
        if (ch === '"') {
          if (i + 1 < clean.length && clean.charAt(i + 1) === '"') {
            curCell += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          curCell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        curRow.push(curCell.trim());
        curCell = "";
      } else if (ch === "\r" || ch === "\n") {
        if (
          ch === "\r" &&
          i + 1 < clean.length &&
          clean.charAt(i + 1) === "\n"
        ) {
          i++;
        }
        curRow.push(curCell.trim());
        if (curRow.some(Boolean)) rows.push(curRow);
        curRow = [];
        curCell = "";
      } else {
        curCell += ch;
      }
    }
    curRow.push(curCell.trim());
    if (curRow.some(Boolean)) rows.push(curRow);
    return rows;
  }

  function decodeFileBufferToThaiText(buffer) {
    try {
      var utf8Decoder = new TextDecoder("utf-8", { fatal: true });
      return utf8Decoder.decode(buffer);
    } catch (_e) {
      try {
        var tisDecoder = new TextDecoder("windows-874");
        return tisDecoder.decode(buffer);
      } catch (_e2) {
        return new TextDecoder("utf-8").decode(buffer);
      }
    }
  }

  function renderImportPreview(headers, objects) {
    if (!importPreviewBoxEl || !importPreviewHeadEl || !importPreviewBodyEl)
      return;
    importPreviewHeadEl.innerHTML = "";
    importPreviewBodyEl.innerHTML = "";

    var trH = document.createElement("tr");
    headers.forEach(function (h) {
      var th = document.createElement("th");
      th.textContent = h;
      trH.appendChild(th);
    });
    importPreviewHeadEl.appendChild(trH);

    objects.slice(0, 5).forEach(function (obj) {
      var tr = document.createElement("tr");
      headers.forEach(function (h) {
        var td = document.createElement("td");
        td.textContent = obj[h] || "-";
        tr.appendChild(td);
      });
      importPreviewBodyEl.appendChild(tr);
    });

    if (importPreviewSummaryEl) {
      importPreviewSummaryEl.textContent =
        "พบข้อมูลพร้อมนำเข้าทั้งหมด " +
        objects.length +
        " รายการ (แสดงตัวอย่าง " +
        Math.min(objects.length, 5) +
        " รายการแรก)";
    }
    importPreviewBoxEl.classList.remove("hidden");
  }

  function applyImportedMatrix(matrix) {
    parsedImportRows = [];
    if (importSubmitBtn) importSubmitBtn.disabled = true;
    if (importPreviewBoxEl) importPreviewBoxEl.classList.add("hidden");

    if (!Array.isArray(matrix) || matrix.length < 2) {
      throw new Error(
        "ไฟล์ต้องมีแถวหัวคอลัมน์ (บรรทัดแรก) และข้อมูลอย่างน้อย 1 แถว",
      );
    }

    // Detect header row cleanly (handle sheet title banner in row 0 if row 1 has more columns)
    var headerRowIdx = 0;
    var bestFilled = matrix[0].filter(function (c) {
      return String(c || "").trim() !== "";
    }).length;
    for (var hScan = 1; hScan < Math.min(3, matrix.length - 1); hScan++) {
      var filledCnt = matrix[hScan].filter(function (c) {
        return String(c || "").trim() !== "";
      }).length;
      if (filledCnt > bestFilled && bestFilled <= 2) {
        bestFilled = filledCnt;
        headerRowIdx = hScan;
      }
    }

    var rawHeaderRow = matrix[headerRowIdx];
    var maxCols = rawHeaderRow.length;
    for (var rScan = headerRowIdx + 1; rScan < matrix.length; rScan++) {
      if (matrix[rScan].length > maxCols) maxCols = matrix[rScan].length;
    }

    // Preserve exact column indices — never filter(Boolean) headers or columns will shift left!
    var seenHeaderKeys = {};
    var colDefs = [];
    for (var cIdx = 0; cIdx < maxCols; cIdx++) {
      var rawH = String(
        rawHeaderRow[cIdx] !== undefined ? rawHeaderRow[cIdx] : "",
      ).trim();
      var colHasData = false;
      for (var dIdx = headerRowIdx + 1; dIdx < matrix.length; dIdx++) {
        if (
          String(
            matrix[dIdx][cIdx] !== undefined ? matrix[dIdx][cIdx] : "",
          ).trim() !== ""
        ) {
          colHasData = true;
          break;
        }
      }
      if (!rawH && !colHasData) continue;

      var baseKey = rawH || "คอลัมน์ " + (cIdx + 1);
      var finalKey = baseKey;
      if (seenHeaderKeys[finalKey]) {
        finalKey = baseKey + " (" + (cIdx + 1) + ")";
      }
      seenHeaderKeys[finalKey] = true;
      colDefs.push({ idx: cIdx, key: finalKey });
    }

    var headers = colDefs.map(function (c) {
      return c.key;
    });
    var rows = [];
    for (var i = headerRowIdx + 1; i < matrix.length; i++) {
      var cells = matrix[i];
      var obj = {};
      var hasVal = false;
      colDefs.forEach(function (colDef) {
        var v =
          cells[colDef.idx] !== undefined
            ? String(cells[colDef.idx]).trim()
            : "";
        if (v !== "") hasVal = true;
        obj[colDef.key] = v;
      });
      if (hasVal) rows.push(obj);
    }
    if (rows.length === 0) {
      throw new Error("ไม่พบแถวข้อมูลในไฟล์ที่เลือก");
    }
    parsedImportRows = rows;
    renderImportPreview(headers, rows);
    if (importSubmitBtn) importSubmitBtn.disabled = false;
  }

  function arrayBufferToBase64(buffer) {
    var bytes = new Uint8Array(buffer);
    var chunks = [];
    for (var i = 0; i < bytes.length; i += 0x8000) {
      chunks.push(
        String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)),
      );
    }
    return btoa(chunks.join(""));
  }

  function handleImportFileChange(e) {
    showModalError(importErrorEl, null);
    parsedImportRows = [];
    loadedWorkbookSheets = [];
    if (importSheetRowEl) importSheetRowEl.classList.add("hidden");
    if (importSheetSelectEl) importSheetSelectEl.innerHTML = "";
    if (importSubmitBtn) importSubmitBtn.disabled = true;
    if (importPreviewBoxEl) importPreviewBoxEl.classList.add("hidden");

    var file = e.target.files && e.target.files[0];
    if (!file) return;

    var fileNameLower = String(file.name || "").toLowerCase();
    var reader = new FileReader();
    reader.onload = async function (evt) {
      try {
        var buf = evt.target.result;
        var bytes = new Uint8Array(buf);
        var isZipSignature =
          bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b;
        var isXlsxFile =
          /\.xlsx?$/i.test(fileNameLower) &&
          (fileNameLower.endsWith(".xlsx") ||
            fileNameLower.endsWith(".xlsm") ||
            isZipSignature);

        if (isXlsxFile || isZipSignature) {
          var base64 = arrayBufferToBase64(buf);
          var res = await fetch("/db/api/parse-xlsx", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ fileName: file.name, base64: base64 }),
          });
          if (handleUnauthorized(res)) {
            closeImportModal();
            return;
          }
          var json = await res.json();
          if (
            !res.ok ||
            !json.success ||
            !json.data ||
            !Array.isArray(json.data.sheets)
          ) {
            throw new Error(
              (json.error && json.error.message) ||
                "ไม่สามารถอ่านไฟล์ .xlsx ได้",
            );
          }

          loadedWorkbookSheets = json.data.sheets;
          if (
            loadedWorkbookSheets.length > 1 &&
            importSheetRowEl &&
            importSheetSelectEl
          ) {
            importSheetSelectEl.innerHTML = "";
            loadedWorkbookSheets.forEach(function (sh, idx) {
              var opt = document.createElement("option");
              opt.value = String(idx);
              opt.textContent =
                sh.name + " (" + Math.max(0, sh.matrix.length - 1) + " แถว)";
              importSheetSelectEl.appendChild(opt);
            });
            importSheetRowEl.classList.remove("hidden");
          }
          applyImportedMatrix(loadedWorkbookSheets[0].matrix);
          return;
        }

        var text = decodeFileBufferToThaiText(buf);
        var matrix = parseCsvMatrix(text);
        applyImportedMatrix(matrix);
      } catch (err) {
        showModalError(importErrorEl, err.message || "อ่านไฟล์ไม่สำเร็จ");
      }
    };
    reader.onerror = function () {
      showModalError(importErrorEl, "ไม่สามารถอ่านไฟล์ที่เลือกได้");
    };
    reader.readAsArrayBuffer(file);
  }

  async function submitImportForm(e) {
    e.preventDefault();
    showModalError(importErrorEl, null);
    if (!parsedImportRows || parsedImportRows.length === 0) {
      showModalError(importErrorEl, "กรุณาเลือกไฟล์ที่มีข้อมูลก่อนกดนำเข้า");
      return;
    }

    if (importSubmitBtn) importSubmitBtn.disabled = true;
    try {
      var res = await fetch(
        "/db/api/tables/" + encodeURIComponent(state.activeTable) + "/import",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ rows: parsedImportRows }),
        },
      );
      if (handleUnauthorized(res)) {
        closeImportModal();
        return;
      }
      var json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "นำเข้าไฟล์ไม่สำเร็จ",
        );
      }
      var resData = json.data || {};
      closeImportModal();
      showBanner(
        "นำเข้าข้อมูลสำเร็จ " +
          (resData.totalProcessed || parsedImportRows.length) +
          " รายการ (เพิ่มใหม่ " +
          (resData.insertedCount || 0) +
          ", อัปเดต " +
          (resData.updatedCount || 0) +
          ")",
      );
      await loadLookups();
      await loadTables(true);
    } catch (err) {
      if (importSubmitBtn) importSubmitBtn.disabled = false;
      showModalError(importErrorEl, err.message);
    }
  }

  function openPwModal(opts) {
    var forced = Boolean(opts && opts.forced);
    state.forcedPwChange = forced;
    showModalError(pwErrorEl, null);
    if (pwModalTitleEl) {
      pwModalTitleEl.textContent = forced
        ? "ตั้งรหัสผ่านใหม่ก่อนเข้าใช้งาน"
        : "เปลี่ยนรหัสผ่าน";
    }
    if (pwForceNoticeEl) pwForceNoticeEl.classList.toggle("hidden", !forced);
    if (pwCurrentFieldEl) pwCurrentFieldEl.classList.toggle("hidden", forced);
    if (pwCloseBtn) pwCloseBtn.classList.toggle("hidden", forced);
    if (pwCancelBtn) pwCancelBtn.classList.toggle("hidden", forced);
    if (pwLogoutBtn) pwLogoutBtn.classList.toggle("hidden", !forced);
    if (pwCurrentEl) {
      pwCurrentEl.value = "";
      pwCurrentEl.required = !forced;
    }
    if (pwNewEl) pwNewEl.value = "";
    if (pwConfirmEl) pwConfirmEl.value = "";
    pwModalEl.classList.remove("hidden");
    if (forced && pwNewEl) pwNewEl.focus();
    else if (pwCurrentEl) pwCurrentEl.focus();
  }

  function closePwModal() {
    pwModalEl.classList.add("hidden");
  }

  async function handlePwSubmit(e) {
    e.preventDefault();
    showModalError(pwErrorEl, null);
    var isForced = Boolean(state.forcedPwChange);
    var cur = pwCurrentEl ? pwCurrentEl.value : "";
    var next = pwNewEl.value;
    var conf = pwConfirmEl.value;

    if (!isForced && !cur) {
      showModalError(pwErrorEl, "กรุณากรอกรหัสผ่านเดิม");
      return;
    }
    if (next.length < 6) {
      showModalError(pwErrorEl, "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (next === "Imh@2569") {
      showModalError(
        pwErrorEl,
        "ไม่อนุญาตให้ใช้รหัสผ่านเริ่มต้นของระบบ (Imh@2569) กรุณาตั้งรหัสผ่านใหม่ของคุณเอง",
      );
      return;
    }
    if (next !== conf) {
      showModalError(pwErrorEl, "รหัสผ่านใหม่และการยืนยันไม่ตรงกัน");
      return;
    }

    try {
      var res = await fetch("/db/api/auth/change-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          currentPassword: isForced ? "" : cur,
          newPassword: next,
        }),
      });
      if (handleUnauthorized(res)) {
        closePwModal();
        return;
      }
      var json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "เปลี่ยนรหัสผ่านไม่สำเร็จ",
        );
      }
      closePwModal();
      if (isForced) {
        var nextUser =
          (json.data && json.data.user) ||
          Object.assign({}, state.currentUser, { mustChangePassword: false });
        nextUser.mustChangePassword = false;
        showWorkspace(nextUser);
        showBanner("ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว ยินดีต้อนรับเข้าสู่ระบบ");
      } else {
        showBanner("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
      }
    } catch (err) {
      showModalError(pwErrorEl, err.message);
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    showModalError(loginErrorEl, null);

    var identifier = loginIdEl.value.trim();
    var password = loginPwEl.value;

    try {
      var res = await fetch("/db/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ identifier: identifier, password: password }),
      });
      var json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          (json.error && json.error.message) || "เข้าสู่ระบบไม่สำเร็จ",
        );
      }
      showWorkspace(json.data.user);
    } catch (err) {
      showModalError(loginErrorEl, err.message);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/db/api/auth/logout", { method: "POST" });
    } catch (_err) {
      // ignore network error on logout
    }
    showLoginScreen(null);
  }

  async function checkSession() {
    try {
      var res = await fetch("/db/api/auth/me");
      var json = await res.json();
      if (res.ok && json.success && json.data && json.data.user) {
        showWorkspace(json.data.user);
        return;
      }
      showLoginScreen(
        res.status === 403 && json.error ? json.error.message : null,
      );
    } catch (_err) {
      showLoginScreen(null);
    }
  }

  bindPasswordToggle(loginPwEl, loginEyeBtn);
  if (loginFormEl) loginFormEl.addEventListener("submit", handleLoginSubmit);
  if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);
  if (openSettingsBtn)
    openSettingsBtn.addEventListener("click", openSettingsModal);
  if (settingsCloseBtn)
    settingsCloseBtn.addEventListener("click", closeSettingsModal);
  if (settingsDoneBtn)
    settingsDoneBtn.addEventListener("click", closeSettingsModal);
  if (settingsRefreshSelectEl) {
    settingsRefreshSelectEl.addEventListener("change", function () {
      var nextMs = Number(settingsRefreshSelectEl.value);
      state.autoRefreshMs =
        Number.isFinite(nextMs) && nextMs >= 0 ? nextMs : 2000;
      try {
        localStorage.setItem(
          "imh_db_autorefresh_ms",
          String(state.autoRefreshMs),
        );
      } catch (_err) {
        // ignore storage failure
      }
      startAutoRefreshTimer();
      showBanner(
        state.autoRefreshMs > 0
          ? "ตั้งค่าอัปเดตอัตโนมัติทุก " +
              state.autoRefreshMs / 1000 +
              " วินาทีแล้ว"
          : "พักการอัปเดตอัตโนมัติไว้ชั่วคราวแล้ว",
      );
    });
  }
  if (settingsSyncNowBtn) {
    settingsSyncNowBtn.addEventListener("click", function () {
      closeSettingsModal();
      loadTables(true);
      loadNotifications({ silent: false });
      showBanner("โหลดข้อมูลล่าสุดเรียบร้อยแล้ว");
    });
  }
  var settingsCheckHealthBtn = document.getElementById(
    "settings-check-health-btn",
  );
  var settingsHealthResultEl = document.getElementById(
    "settings-health-result",
  );
  if (settingsCheckHealthBtn && settingsHealthResultEl) {
    settingsCheckHealthBtn.addEventListener("click", async function () {
      settingsCheckHealthBtn.disabled = true;
      settingsHealthResultEl.classList.remove("hidden");
      settingsHealthResultEl.style.borderColor = "#cbd5e1";
      settingsHealthResultEl.style.background = "#f8fafc";
      settingsHealthResultEl.innerHTML =
        "⏳ กำลังตรวจสอบสถานะเซิร์ฟเวอร์และฐานข้อมูล...";
      var t0 = Date.now();
      try {
        var res = await fetch("/api/health", { credentials: "same-origin" });
        var json = await res.json();
        var ms = Date.now() - t0;
        var d = (json && json.data) || {};
        var ok = Boolean(json && json.success && d.database === "connected");
        var dbLabel =
          String(d.dbClient || "").toLowerCase() === "sqlite"
            ? "SQLite (ฐานข้อมูลในเครื่อง)"
            : String(d.dbClient || "MySQL").toUpperCase();
        var checkedAt = d.timestamp
          ? new Date(d.timestamp).toLocaleString("th-TH")
          : "-";

        settingsHealthResultEl.style.borderColor = ok ? "#86efac" : "#fca5a5";
        settingsHealthResultEl.style.background = ok ? "#f0fdf4" : "#fef2f2";
        settingsHealthResultEl.innerHTML =
          '<div style="font-weight:700;color:' +
          (ok ? "#166534" : "#991b1b") +
          ';margin-bottom:4px;">' +
          (ok
            ? "✅ ระบบทำงานปกติ พร้อมใช้งาน"
            : "❌ พบปัญหาการเชื่อมต่อฐานข้อมูล") +
          "</div>" +
          "<div>• <strong>เซิร์ฟเวอร์:</strong> " +
          escapeHtmlCell(d.service || "imh-it-eform-backend") +
          " (" +
          ms +
          " ms)</div>" +
          "<div>• <strong>ฐานข้อมูล:</strong> " +
          escapeHtmlCell(dbLabel) +
          " — " +
          (d.database === "connected" ? "เชื่อมต่อสำเร็จ" : "ขาดการเชื่อมต่อ") +
          "</div>" +
          "<div>• <strong>มาตรฐาน:</strong> " +
          escapeHtmlCell(d.standard || "ITGC-01 (2569)") +
          "</div>" +
          "<div>• <strong>ตรวจสอบเมื่อ:</strong> " +
          escapeHtmlCell(checkedAt) +
          "</div>";
      } catch (err) {
        settingsHealthResultEl.style.borderColor = "#fca5a5";
        settingsHealthResultEl.style.background = "#fef2f2";
        settingsHealthResultEl.innerHTML =
          '<div style="font-weight:700;color:#991b1b;">❌ ไม่สามารถติดต่อเซิร์ฟเวอร์ได้</div>' +
          "<div>" +
          escapeHtmlCell(err && err.message ? err.message : "Network error") +
          "</div>";
      } finally {
        settingsCheckHealthBtn.disabled = false;
      }
    });
  }
  var settingsBackupBtn = document.getElementById("settings-backup-btn");
  var settingsBackupResultEl = document.getElementById(
    "settings-backup-result",
  );
  if (settingsBackupBtn && settingsBackupResultEl) {
    settingsBackupBtn.addEventListener("click", async function () {
      settingsBackupBtn.disabled = true;
      settingsBackupResultEl.classList.remove("hidden");
      settingsBackupResultEl.style.borderColor = "#cbd5e1";
      settingsBackupResultEl.style.background = "#f8fafc";
      settingsBackupResultEl.innerHTML = "⏳ กำลังสร้างไฟล์สำรองฐานข้อมูล...";
      try {
        var res = await fetch("/db/api/backup", { credentials: "same-origin" });
        if (!res.ok) {
          var errMsg = "สำรองข้อมูลไม่สำเร็จ";
          try {
            var errJson = await res.json();
            if (errJson && errJson.message) errMsg = errJson.message;
          } catch (_e) {}
          throw new Error(errMsg);
        }
        var disp = res.headers.get("Content-Disposition") || "";
        var match = /filename="?([^"]+)"?/i.exec(disp);
        var filename = match ? match[1] : "imh-it-portal-backup.sqlite";
        var blob = await res.blob();
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () {
          URL.revokeObjectURL(url);
        }, 1500);
        var kb = (blob.size / 1024).toFixed(1);
        settingsBackupResultEl.style.borderColor = "#86efac";
        settingsBackupResultEl.style.background = "#f0fdf4";
        settingsBackupResultEl.innerHTML =
          '<div style="font-weight:700;color:#166534;">✅ ดาวน์โหลดไฟล์ Backup เรียบร้อยแล้ว</div>' +
          "<div>• <strong>ไฟล์:</strong> " +
          escapeHtmlCell(filename) +
          " (" +
          escapeHtmlCell(kb) +
          " KB)</div>";
      } catch (err) {
        settingsBackupResultEl.style.borderColor = "#fca5a5";
        settingsBackupResultEl.style.background = "#fef2f2";
        settingsBackupResultEl.innerHTML =
          '<div style="font-weight:700;color:#991b1b;">❌ สำรองข้อมูลไม่สำเร็จ</div>' +
          "<div>" +
          escapeHtmlCell(err && err.message ? err.message : "เกิดข้อผิดพลาด") +
          "</div>";
      } finally {
        settingsBackupBtn.disabled = false;
      }
    });
  }
  if (notifBtnEl) {
    notifBtnEl.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!notifPanelEl) return;
      notifPanelEl.classList.toggle("hidden");
      if (!notifPanelEl.classList.contains("hidden")) {
        loadNotifications({ silent: false });
      }
    });
  }
  if (notifMarkAllBtn) {
    notifMarkAllBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      (state.notifications || []).forEach(function (it) {
        state.seenNotifKeys[it.notifKey] = 1;
      });
      saveSeenNotifMap(state.seenNotifKeys);
      renderNotifications();
    });
  }
  document.addEventListener("click", function (e) {
    if (notifPanelEl && !notifPanelEl.classList.contains("hidden")) {
      var wrap = notifBtnEl ? notifBtnEl.parentNode : null;
      if (wrap && !wrap.contains(e.target)) {
        notifPanelEl.classList.add("hidden");
      }
    }
  });
  if (openPwModalBtn) {
    openPwModalBtn.addEventListener("click", function () {
      closeSettingsModal();
      openPwModal();
    });
  }
  if (pwFormEl) pwFormEl.addEventListener("submit", handlePwSubmit);
  if (pwCloseBtn)
    pwCloseBtn.addEventListener("click", function () {
      if (!state.forcedPwChange) closePwModal();
    });
  if (pwCancelBtn)
    pwCancelBtn.addEventListener("click", function () {
      if (!state.forcedPwChange) closePwModal();
    });
  if (pwLogoutBtn)
    pwLogoutBtn.addEventListener("click", function () {
      state.forcedPwChange = false;
      closePwModal();
      handleLogout();
    });
  if (reportFormEl) reportFormEl.addEventListener("submit", submitReportStatus);
  if (reportNoteInputEl) {
    reportNoteInputEl.addEventListener("input", updateReportSubmitState);
    reportNoteInputEl.addEventListener("keydown", function (e) {
      if (
        e.key === "Enter" &&
        !e.shiftKey &&
        !e.isComposing &&
        state.reportTarget &&
        state.reportTarget.kind === "message"
      ) {
        e.preventDefault();
        submitReportStatus();
      }
    });
  }
  if (reportFormSelectEl) {
    reportFormSelectEl.addEventListener("change", updateReportFormActionState);
  }
  if (reportSendFormBtn) {
    reportSendFormBtn.addEventListener("click", function () {
      var code = reportFormSelectEl ? reportFormSelectEl.value : "";
      if (!code) return;
      var meta = getImhFormMeta(code);
      submitReportStatus(null, {
        formCode: code,
        formTitle: meta ? meta.label : code,
      });
    });
  }
  if (reportOpenFormBtn) {
    reportOpenFormBtn.addEventListener("click", function () {
      var code = reportFormSelectEl ? reportFormSelectEl.value : "";
      if (!code) return;
      window.open(getFrontendFormUrl(code), "_blank", "noopener");
    });
  }
  if (reportCloseBtn)
    reportCloseBtn.addEventListener("click", closeReportModal);
  if (reportCancelBtn)
    reportCancelBtn.addEventListener("click", closeReportModal);
  document.addEventListener("keydown", function (e) {
    if (
      e.key === "Escape" &&
      reportModalEl &&
      !reportModalEl.classList.contains("hidden")
    ) {
      closeReportModal();
    }
  });
  if (homeOpenInboxBtn) {
    homeOpenInboxBtn.addEventListener("click", function () {
      state.offset = 0;
      state.search = "";
      if (searchInput) searchInput.value = "";
      loadTable("it_helpdesk_messages");
    });
  }

  tabDataBtn.addEventListener("click", function () {
    setTab("data");
  });
  tabSchemaBtn.addEventListener("click", function () {
    setTab("schema");
  });
  addRowBtn.addEventListener("click", function () {
    if (
      !state.readOnly &&
      state.activeTable &&
      state.activeTable !== "it_helpdesk_messages" &&
      state.columns.length > 0
    ) {
      openRowModal("create", null);
    }
  });
  if (homeNavBtn) {
    homeNavBtn.addEventListener("click", function () {
      showHomeView();
    });
  }
  if (homeRefreshBtn) {
    homeRefreshBtn.addEventListener("click", function () {
      loadTables(true);
      loadDashboard({ silent: false });
      loadNotifications({ silent: false });
      showBanner("อัปเดตภาพรวมระบบหลังบ้านเรียบร้อยแล้ว");
    });
  }
  if (homeSearchInput) {
    homeSearchInput.addEventListener("input", function (e) {
      state.homeSearch = e.target.value;
      renderDashboard();
    });
  }
  if (printTableBtn) {
    printTableBtn.addEventListener("click", function () {
      window.print();
    });
  }
  if (openImportBtn) openImportBtn.addEventListener("click", openImportModal);
  if (importCloseBtn)
    importCloseBtn.addEventListener("click", closeImportModal);
  if (importCancelBtn)
    importCancelBtn.addEventListener("click", closeImportModal);
  if (downloadTemplateBtn)
    downloadTemplateBtn.addEventListener("click", downloadImportTemplate);
  if (importFileInputEl)
    importFileInputEl.addEventListener("change", handleImportFileChange);
  if (importSheetSelectEl) {
    importSheetSelectEl.addEventListener("change", function () {
      showModalError(importErrorEl, null);
      var idx = Number(importSheetSelectEl.value || 0);
      var chosen = loadedWorkbookSheets[idx];
      if (!chosen) return;
      try {
        applyImportedMatrix(chosen.matrix);
      } catch (err) {
        showModalError(importErrorEl, err.message || "อ่านแผ่นงานไม่สำเร็จ");
      }
    });
  }
  if (importFormEl) importFormEl.addEventListener("submit", submitImportForm);
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", function () {
      exportAuditTrails("csv");
    });
  }
  if (exportExcelBtn) {
    exportExcelBtn.addEventListener("click", function () {
      exportAuditTrails("excel");
    });
  }
  searchInput.addEventListener("input", function (e) {
    state.search = e.target.value;
    renderData();
  });
  prevBtn.addEventListener("click", function () {
    state.offset = Math.max(0, state.offset - state.limit);
    loadTable(state.activeTable);
  });
  nextBtn.addEventListener("click", function () {
    if (state.offset + state.limit < state.total) {
      state.offset += state.limit;
      loadTable(state.activeTable);
    }
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) runAutoRefreshTick();
  });
  window.addEventListener("focus", function () {
    runAutoRefreshTick();
  });
  if (toggleAllGroupsBtn) {
    toggleAllGroupsBtn.addEventListener("click", function () {
      var groups = buildGroupedTables();
      var allCollapsed =
        groups.length > 0 &&
        groups.every(function (g) {
          return Boolean(state.collapsedGroups[g.id]);
        });
      if (allCollapsed) {
        state.collapsedGroups = {};
      } else {
        groups.forEach(function (g) {
          state.collapsedGroups[g.id] = true;
        });
      }
      renderTableList();
    });
  }

  rowFormEl.addEventListener("submit", submitRowForm);
  modalCloseBtn.addEventListener("click", closeRowModal);
  modalCancelBtn.addEventListener("click", closeRowModal);
  if (modalDocFullviewBtn) {
    modalDocFullviewBtn.addEventListener("click", function () {
      if (!state.activeDocContext) return;
      state.activeDocContext.showAllSteps =
        !state.activeDocContext.showAllSteps;
      var showAll = state.activeDocContext.showAllSteps;
      rowModalEl.classList.toggle("doc-show-all", showAll);
      if (modalDocFullviewLabelEl) {
        modalDocFullviewLabelEl.textContent = showAll
          ? "แบบทีละขั้นตอน"
          : "ดูฟอร์มตัวเต็ม";
      }
    });
  }
  if (modalDocPrintBtn) {
    modalDocPrintBtn.addEventListener("click", function () {
      if (!state.activeDocContext) return;
      printFullImhDocument({
        schema: state.activeDocContext.schema,
        values: collectCurrentDocModalValues(),
        requestData: state.activeDocContext.requestData,
      });
    });
  }

  deleteCloseBtn.addEventListener("click", closeDeleteModal);
  deleteCancelBtn.addEventListener("click", closeDeleteModal);
  deleteConfirmBtn.addEventListener("click", function () {
    confirmDeleteRow({ force: false });
  });
  if (deleteResignBtn)
    deleteResignBtn.addEventListener("click", markDeletingEmployeeResigned);
  if (deleteForceBtn)
    deleteForceBtn.addEventListener("click", function () {
      confirmDeleteRow({ force: true });
    });

  // Bilingual TH/EN Support for DB Viewer
  var DB_LANG_KEY = "imh_db_lang";
  var DB_I18N = {
    th: {
      pageTitle: "จัดการฐานข้อมูล IT",
      authTitle: "เข้าสู่ระบบหลังบ้าน IT",
      identifierLabel: "ชื่อผู้ใช้ หรือ รหัสพนักงาน",
      identifierPlaceholder: "กรอกชื่อผู้ใช้ หรือ รหัสพนักงาน",
      passwordLabel: "รหัสผ่าน",
      passwordPlaceholder: "กรอกรหัสผ่าน",
      loginBtn: "เข้าสู่ระบบ",
      authNote: "เฉพาะเจ้าหน้าที่ IT และผู้ดูแลระบบที่มีสิทธิ์ใช้งานเท่านั้น",
      appTitle: "จัดการฐานข้อมูล IT",
      notifBtn: "แจ้งเตือน",
      notifPanelTitle: "การแจ้งเตือนระบบหลังบ้าน",
      markAllRead: "อ่านแล้วทั้งหมด",
      settingsBtn: "ตั้งค่า",
      logoutBtn: "ออกจากระบบ",
      homeNav: "หน้าแรก & แดชบอร์ด",
      sidebarCategories: "หมวดหมู่ข้อมูล",
      collapseAll: "ย่อทั้งหมด",
      homeBannerTitle: "หน้าหลักระบบหลังบ้านฝ่ายสารสนเทศ (IT Backoffice)",
      homeBannerDesc: "ศูนย์รวมดำเนินการคำขอ IT-001..008, บันทึกงานประจำ IT (F-COM), ติดตามตรวจ Audit และจัดการฐานข้อมูล",
      openFrontendBtn: "เปิดหน้ายื่นคำขอ (หน้าบ้าน)",
      refreshOverviewBtn: "อัปเดตภาพรวม",
      quickShortcutsTitle: "ทางลัดงานฝ่าย IT และจัดการระบบ",
      quickShortcutsHint: "คลิกเพื่อเข้าสู่หน้าจัดการข้อมูลทันที",
      recentChatsTitle: "แชทสอบถาม / แจ้งปัญหา IT ล่าสุด (ตอบแชทจากหลังบ้านได้ทันที)",
      recentChatsHint: "คลิก \"ตอบแชท\" เพื่อเปิดห้องแชทคุยโต้ตอบกับผู้แจ้งและอัปเดตสถานะ",
      viewAllInboxBtn: "ดูกล่องข้อความทั้งหมด →",
      recentRequestsTitle: "รายการคำขอล่าสุดในระบบ (ติดตามและกรอกส่วน IT)",
      recentRequestsHint: "คลิก \"กรอกฟอร์ม IT\" เพื่อบันทึกรายละเอียด หรือ \"จัดการสถานะ\" เพื่ออัปเดตใบคำขอ",
      homeSearchPlaceholder: "ค้นหารหัสคำขอ, ผู้แจ้ง, แผนก...",
      colReqId: "รหัสคำขอ",
      colForm: "แบบฟอร์ม",
      colSubject: "หัวข้อคำขอ",
      colRequester: "ผู้ขอใช้งาน",
      colDept: "แผนก",
      colStatus: "สถานะ",
      colAction: "ดำเนินการ",
    },
    en: {
      pageTitle: "IT Database Admin",
      authTitle: "IT Backend Admin Sign In",
      identifierLabel: "Username or Employee Code",
      identifierPlaceholder: "Enter username or employee code",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter password",
      loginBtn: "Sign In",
      authNote: "Authorized IT staff and administrators only",
      appTitle: "IT Database Admin",
      notifBtn: "Alerts",
      notifPanelTitle: "Backend Notifications",
      markAllRead: "Mark all read",
      settingsBtn: "Settings",
      logoutBtn: "Log Out",
      homeNav: "Home & Dashboard",
      sidebarCategories: "Data Categories",
      collapseAll: "Collapse All",
      homeBannerTitle: "IT Backoffice Administration",
      homeBannerDesc: "Centralized hub for IT-001..008 requests, IT routine logs (F-COM), Audit tracking, and database management",
      openFrontendBtn: "Open User Portal (Frontend)",
      refreshOverviewBtn: "Refresh Overview",
      quickShortcutsTitle: "IT Operations & System Shortcuts",
      quickShortcutsHint: "Click any card to open data management immediately",
      recentChatsTitle: "Recent IT Helpdesk Chats (Reply directly from Backoffice)",
      recentChatsHint: "Click \"Reply\" to open the chat room and update ticket status",
      viewAllInboxBtn: "View All Inbox →",
      recentRequestsTitle: "Recent Service Requests (Track & Fill IT Section)",
      recentRequestsHint: "Click \"Fill IT Form\" to record details or \"Manage Status\" to update",
      homeSearchPlaceholder: "Search request ID, requester, department...",
      colReqId: "Request ID",
      colForm: "Form",
      colSubject: "Subject",
      colRequester: "Requester",
      colDept: "Department",
      colStatus: "Status",
      colAction: "Action",
    },
  };

  function getDbLang() {
    try {
      return localStorage.getItem(DB_LANG_KEY) === "en" ? "en" : "th";
    } catch (_e) {
      return "th";
    }
  }

  function applyDbLang(lang) {
    var activeLang = lang === "en" ? "en" : "th";
    try {
      localStorage.setItem(DB_LANG_KEY, activeLang);
    } catch (_e) {}
    document.documentElement.lang = activeLang;
    var dict = DB_I18N[activeLang] || DB_I18N.th;
    document.title = dict.pageTitle;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === activeLang);
    });
    if (state.tables && state.tables.length > 0) {
      renderTableList();
    }
    if (state.dashboardData) {
      renderDashboard();
    }
  }

  document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyDbLang(btn.getAttribute("data-lang-btn"));
    });
  });

  // Intercept fetch to attach x-lang & Accept-Language on DB Viewer API calls
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var nextInit = Object.assign({}, init || {});
    var headers = new Headers(nextInit.headers || {});
    var curLang = getDbLang();
    if (!headers.has("x-lang")) headers.set("x-lang", curLang);
    if (!headers.has("accept-language")) headers.set("accept-language", curLang);
    nextInit.headers = headers;
    return origFetch(input, nextInit);
  };

  applyDbLang(getDbLang());
  checkSession();
})();
