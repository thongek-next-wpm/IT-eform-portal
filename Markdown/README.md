# ดัชนีเอกสารโครงการ IMH IT E-Service Portal (Documentation Index)

**โรงพยาบาล อินเตอร์เมดฯ (IMH)**  
**มาตรฐานกำกับดูแล:** ITGC-01 ประจำปี 2569 / PDPA  
**โครงสร้างโฟลเดอร์:** จัดหมวดหมู่แยกตามประเภทการใช้งานเพื่อให้ค้นหาและบำรุงรักษาได้สะดวก

---

## 📂 โครงสร้างโฟลเดอร์เอกสาร (Directory Overview)

```
Markdown/
├── README.md                           # สารบัญหลักและดัชนีนำทาง (ไฟล์นี้)
│
├── NextSteps/                          # 🚀 แผนปฏิบัติการเฉพาะหน้าบ้าน (Frontend Action Plans แยก 4 Sprints)
│   ├── POST_FRONTEND_ACTION_PLAN.md    # แผนภาพรวม Roadmap หน้าบ้าน (Overview Sprints 1–4)
│   ├── 01_SPRINT1_SECURITY_AND_SIGNATURES.md # Sprint 1: ปลด Fake Signature, Token, Requester Name (P0)
│   ├── 02_SPRINT2_VALIDATION_AND_CLEANUP.md  # Sprint 2: Form Validation ครบ 8 ฟอร์ม, ConfirmDialog (P1)
│   ├── 03_SPRINT3_ROUTING_AND_AUDIT_EXPORT.md# Sprint 3: URL Routing, Export CSV UTF-8 BOM, Smart Polling (P1)
│   └── 04_SPRINT4_TESTING_AND_PRINT_QA.md    # Sprint 4: Vitest Unit Test, Env URL, Print QA A4 100% (P2)
│
├── Plans/                              # 📋 แผนงานพัฒนาระบบและ Roadmap หลัก
│   ├── FRONTEND_GAPS_AND_NEXT_STEPS.md # รายการช่องโหว่และข้อควรปรับปรุงหน้าบ้าน (F1–F13)
│   ├── FUTURE_ACTION_PLAN_v3.md        # แผนงานพัฒนาระบบฉบับสมบูรณ์ v3.0 (หลังเชื่อม Backend)
│   └── FUTURE_ACTION_PLAN.md           # แผนงานพัฒนาระบบฉบับตั้งต้น v2.0 (เก็บเป็นประวัติ)
│
├── Guides/                             # 📖 คู่มือทางเทคนิคและข้อตกลงการพัฒนา
│   ├── COMMANDS_CHEATSHEET.md          # กฎเหล็ก 6 ข้อในการทำงาน และชุดคำสั่งสั่งงาน AI
│   ├── ROLES_AND_PERMISSIONS_GUIDE.md  # โครงสร้างบทบาทและสิทธิ์ผู้ใช้งาน 4 ระดับ (ITGC Matrix)
│   ├── BACKEND_TROUBLESHOOTING_GUIDE.md# คู่มือตรวจสอบ แก้ปัญหาพอร์ต และคำสั่งทดสอบ Backend
│   └── PLUGINS_AND_SKILLS_SETUP_GUIDE.md# คู่มือติดตั้งและตั้งค่า Plugins & Skills ของระบบ
│
└── DailyLogs/                          # 📝 บันทึกสรุปการทำงานและบทสนทนาประจำวัน
    ├── DAILY_WORK_SUMMARY_2026-11-20.md # สรุปการทำงานประจำวันที่ 20 พ.ย. 2569
    ├── CHAT_CONVERSATION_SUMMARY_2026-11-20.md # สรุปบทสนทนาและการตัดสินใจทางเทคนิค (20 พ.ย. 2569)
    ├── DAILY_WORK_SUMMARY_2026-11-19.md # สรุปการทำงานประจำวันที่ 19 พ.ย. 2569
    └── DAILY_WORK_SUMMARY_2026-11-18.md # สรุปการทำงานประจำวันที่ 18 พ.ย. 2569
```

---

## 📌 สรุปรายละเอียดในแต่ละหมวดหมู่

### 1. [NextSteps/](file:///d:/Project/imh-eform-portal/Markdown/NextSteps/) — แผนปฏิบัติการเฉพาะหน้าบ้าน (Frontend-Only Sprints)
- [POST_FRONTEND_ACTION_PLAN.md](file:///d:/Project/imh-eform-portal/Markdown/NextSteps/POST_FRONTEND_ACTION_PLAN.md): ภาพรวม Roadmap หน้าบ้าน 4 Sprints ปิดช่องโหว่ F1–F13
- [01_SPRINT1_SECURITY_AND_SIGNATURES.md](file:///d:/Project/imh-eform-portal/Markdown/NextSteps/01_SPRINT1_SECURITY_AND_SIGNATURES.md): **Sprint 1 (P0)** ปลดลายเซ็น Hardcoded Fallback, ยกเลิก Token ใน LocalStorage, แก้ไขชื่อผู้ขอ Form 001
- [02_SPRINT2_VALIDATION_AND_CLEANUP.md](file:///d:/Project/imh-eform-portal/Markdown/NextSteps/02_SPRINT2_VALIDATION_AND_CLEANUP.md): **Sprint 2 (P1)** Input Validation ทุกแบบฟอร์ม, จัดการ ConfirmDialog และ Toast กลาง, ล้าง Mock Data
- [03_SPRINT3_ROUTING_AND_AUDIT_EXPORT.md](file:///d:/Project/imh-eform-portal/Markdown/NextSteps/03_SPRINT3_ROUTING_AND_AUDIT_EXPORT.md): **Sprint 3 (P1)** Declarative URL Routing, Export CSV ภาษาไทย UTF-8 BOM, Smart Polling
- [04_SPRINT4_TESTING_AND_PRINT_QA.md](file:///d:/Project/imh-eform-portal/Markdown/NextSteps/04_SPRINT4_TESTING_AND_PRINT_QA.md): **Sprint 4 (P2)** ติดตั้ง Vitest Unit Tests, ตั้งค่า Environment และทดสอบพิมพ์ A4 หน้าเดียวครบ 8 ฟอร์ม

### 2. [Plans/](file:///d:/Project/imh-eform-portal/Markdown/Plans/) — แผนงานและสถาปัตยกรรมระบบ
- [FRONTEND_GAPS_AND_NEXT_STEPS.md](file:///d:/Project/imh-eform-portal/Markdown/Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md): เอกสารวิเคราะห์ช่องโหว่หน้าบ้าน 13 จุด (F1–F13)
- [FUTURE_ACTION_PLAN_v3.md](file:///d:/Project/imh-eform-portal/Markdown/Plans/FUTURE_ACTION_PLAN_v3.md): สถาปัตยกรรมระบบปัจจุบันที่เชื่อมต่อ Frontend กับ SQLite Backend
- [FUTURE_ACTION_PLAN.md](file:///d:/Project/imh-eform-portal/Markdown/Plans/FUTURE_ACTION_PLAN.md): แผนงานตั้งต้นเดิม (เก็บบันทึกประวัติการพัฒนาตามกฎ Preserve & Append)

### 3. [Guides/](file:///d:/Project/imh-eform-portal/Markdown/Guides/) — คู่มือมาตรฐานและแนวทางปฏิบัติ
- [COMMANDS_CHEATSHEET.md](file:///d:/Project/imh-eform-portal/Markdown/Guides/COMMANDS_CHEATSHEET.md): กฎ 6 ข้อในการปฏิบัติงาน (รวมกฎ Strict No Auto-Commit) และ Template คำสั่งสำหรับผู้ใช้
- [ROLES_AND_PERMISSIONS_GUIDE.md](file:///d:/Project/imh-eform-portal/Markdown/Guides/ROLES_AND_PERMISSIONS_GUIDE.md): กำหนดสิทธิ์การเข้าถึงข้อมูลและเมนูตาม 4 บทบาทหลัก
- [BACKEND_TROUBLESHOOTING_GUIDE.md](file:///d:/Project/imh-eform-portal/Markdown/Guides/BACKEND_TROUBLESHOOTING_GUIDE.md): การทดสอบพอร์ต 5050, การตรวจสอบ Service, และคำสั่งรัน Backend Tests
- [PLUGINS_AND_SKILLS_SETUP_GUIDE.md](file:///d:/Project/imh-eform-portal/Markdown/Guides/PLUGINS_AND_SKILLS_SETUP_GUIDE.md): คำแนะนำการติดตั้ง Plugin และเครื่องมือเสริมสำหรับการพัฒนา

### 4. [DailyLogs/](file:///d:/Project/imh-eform-portal/Markdown/DailyLogs/) — ประวัติการดำเนินงานรายวัน
- เก็บรวบรวมบันทึกผลการพัฒนา การแก้ไขบั๊ก และการทดสอบระบบในแต่ละวันอย่างละเอียด เพื่อให้สามารถสอบทานย้อนหลังได้ตลอดเวลา
