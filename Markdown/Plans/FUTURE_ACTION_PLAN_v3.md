# แผนการพัฒนาระบบ IMH-IT E-Service Portal (ฉบับปรับปรุง v3.0)

**วันที่จัดทำ:** 22 พฤศจิกายน 2569  
**โปรเจกต์:** IMH IT E-Service Portal — โรงพยาบาล อินเตอร์เมดฯ  
**มาตรฐานกำกับดูแล:** ITGC-01 ประจำปี 2569 / PDPA  
**สถานะเอกสาร:** ฉบับปรับปรุง — สร้างไฟล์ใหม่ ไม่ลบหรือทับ `FUTURE_ACTION_PLAN.md` (v2.0) ตามกฎ Preserve & Append  
**หมายเหตุ:** แผนฉบับนี้จัดทำจากการสำรวจโค้ดจริงใน workspace `D:\Project\imh-eform-portal-main` แทนการก็อปปี้แผนเก่า `Markdown/FUTURE_ACTION_PLAN.md` (v2.0) ซึ่งล้าสมัยแล้ว  
**ความคืบหน้า Phase 0.1:** ✅ เสร็จแล้ว — จัดทำแผน v3.0 ฉบับนี้ขึ้นมาแล้ว

---

## 1. สรุปผู้บริหาร (Executive Summary)

ระบบได้พัฒนาข้ามช่วง "เชื่อม Frontend–Backend" ไปแล้ว ตามที่สรุปไว้ใน `Markdown/DAILY_WORK_SUMMARY_2026-11-20.md` ของจริงใน repo ตอนนี้มีทั้ง REST API, Authentication, Workflow อนุมัติ, Audit Trail, IT Helpdesk, Routine Logs และ Backoffice DB Viewer ใช้งานได้

อย่างไรก็ตาม ยังมี **ความเสี่ยงด้านความปลอดภัยและความถูกต้องของข้อมูล (P0)** ที่ต้องปิดก่อนนำเข้าผู้ใช้จริง (UAT) อีก 3 ประการ คือ (1) การเชื่อตัวตนผู้ใช้จาก HTTP header ที่ปลอมได้ (2) การ fallback เขียนลง LocalStorage แบบเงียบเมื่อ API ล้มเหลว (3) การไม่มีระบบ Migration/Backup สำหรับฐานข้อมูล

แผนนี้จึงจัดลำดับใหม่โดยให้ **Security & Data Integrity มาก่อน** ตามด้วย Core UX, ITGC Audit/Print QA, Ops และ Quality Rollout

---

## 2. สภาพจริงของระบบ (Verified Current State)

| ประเด็น | สิ่งที่ตรวจพบจากโค้ด | หลักฐาน |
|---|---|---|
| Stack | React 19 + Vite 8 + Tailwind 4 / Express + `node:sqlite` พร้อม adapter MySQL | `frontend/package.json`, `backend/src/config/db.js` |
| Schema | มี **19 ตาราง** (ไม่ใช่ 17 ตาม README/แผนเก่า) | `backend/sql/schema.sql` |
| ฟอร์ม | 001-008 ครบ พร้อม Stepper Wizard 3 ขั้นตอน | `frontend/src/components/forms/` |
| Workflow | อนุมัติ 3 ฝ่าย + เขียน Audit Trail ใน service หลัก | `backend/src/services/requestService.js`, `workflowAuditRepo.js` |
| Auth | JWT/Bcrypt, Login, Force Change Password, หน้า Permissions | `backend/src/services/authService.js`, `frontend/src/pages/` |
| ฟีเจอร์เสริม | IT Chat, Routine Logs F-COM-001..008, `/db` Viewer (CSV/XLS/Print) | `backend/src/routes/index.js` |
| คุณภาพ | Backend มี 8 ชุดทดสอบ, Frontend มี ErrorBoundary + oxlint แต่ **ไม่มี test** | `backend/tests/`, `frontend/package.json` |
| ข้อมูล | ไฟล์ `backend/data/imh_it_portal.sqlite` ถูก ignore โดย `.gitignore` | `.gitignore` lines 17-20 |
| Git | สาขา `Autsadayut`, working tree สะอาด (ก่อนสร้างเอกสารนี้) | `git status`, `git log` |

---

## 3. ช่องว่างและความเสี่ยง (Gap Analysis)

| # | ความสำคัญ | ปัญหา | ไฟล์ที่เกี่ยวข้อง | ผลกระทบข้อมูล |
|---|---|---|---|---|
| G1 | 🔴 P0 | `actorContext` เชื่อ header `x-actor-role` / `x-actor-emp-code` เมื่อไม่มี JWT และ default เป็น `REQUESTER` | `backend/src/middlewares/actorContext.js` | ปลอมตัวตนเพื่ออนุมัติคำขอได้ |
| G2 | 🔴 P0 | `callApi()` catch error แล้ว return `null` → ทุก API ตัวอย่าง `saveRequest` fallback เขียน LocalStorage แบบเงียบ | `frontend/src/utils/api.js` | ข้อมูลใน DB กับเครื่อง user คลาดเคลื่อน Audit Trail หาย |
| G3 | 🔴 P0 | ไม่มี versioned migration; `initDb.js` เป็น `CREATE TABLE IF NOT EXISTS`; ไม่มี backup script | `backend/src/scripts/initDb.js`, `.gitignore` | อัปเกรด schema เสี่ยงเสียข้อมูล, ไม่ผ่าน ITGC |
| G4 | 🟠 P1 | ใช้ `useState(activeTab)` แทน URL routing → Refresh ดีดกลับ Dashboard, แชร์ลิงก์ไม่ได้ | `frontend/src/App.jsx:47` | UAT และ Audit ส่งลิงก์เอกสารไม่ได้ |
| G5 | 🟠 P1 | ไม่มี required-field validation; ยื่นฟอร์มว่างได้ | `frontend/src/pages/FormDetailPage.jsx` | ข้อมูลคำขอไม่สมบูรณ์ |
| G6 | 🟠 P1 | Audit Tracker ยังขาด Date-range filter / CSV Export / Timeline ตามแผนเก่า | `frontend/src/pages/AuditTrackerPage.jsx` | ส่งหลักฐานตรวจไม่สะดวก |
| G7 | 🟠 P1 | กฎ "A4 หน้าเดียวจบ" ยังไม่มีชุดทดสอบอัตโนมัติ ต้องเช็กด้วยตา 8 ฟอร์ม | `frontend/src/print.css`, ฟอร์ม 001-008 | ความเสี่ยงเอกสารล้นหน้าตอน Audit |
| G8 | 🟡 P2 | Polling ทุก 4 วินาที ดึง requests + messages ทั้งหมด | `frontend/src/App.jsx:165-178` | โหลด server ไม่จำเป็น |
| G9 | 🟡 P2 | Frontend ไม่มี test/CI; เอกสาร README และแผนเก่าอ้าง path/จำนวนตารางผิด | `frontend/package.json`, `README.md`, `Markdown/FUTURE_ACTION_PLAN.md` | regression ไม่ถูกจับ, คู่มือเข้าใจผิด |

---

## 4. Roadmap แบบแบ่งระยะ (Phase 0 - 5)

### Phase 0 — Sync เอกสารให้ตรงโค้ด (≈1 วัน)

| รายการ | รายละเอียด | ไฟล์เป้าหมาย | เกณฑ์ผ่าน | สถานะ |
|---|---|---|---|---|
| 0.1 | อัปเดตแผน v2.0 → v3.0 สะท้อนสถานะหลังเชื่อม Backend | `Markdown/FUTURE_ACTION_PLAN_v3.md` | เอกสารไม่กล่าวว่า "Backend ยังไม่ทำ" อีก | ✅ เสร็จ |
| 0.2 | แก้ README: path `D:\Src\...` → workspace จริง, จำนวนตาราง 17 → 19, ระบุ DB จริงคือ SQLite (MySQL เป็น option) | `README.md` | ทำตามคำสั่งใน README แล้วรันได้จริง | ⬜ รอ |
| 0.3 | บันทึก baseline: ผล build/lint/test ปัจจุบัน | `Markdown/DAILY_WORK_SUMMARY_*.md` | มีตัวเลขอ้างอิงก่อนแก้ | ⬜ รอ |

### Phase 1 — Security & Data Integrity (≈3-5 วัน) 🔴 แนะนำทำก่อน

| รายการ | รายละเอียด | ไฟล์เป้าหมาย | เกณฑ์ผ่าน |
|---|---|---|---|
| 1.1 | บังคับ JWT สำหรับทุก endpoint ที่เปลี่ยนแปลงข้อมูล (POST/PUT/PATCH/DELETE) | `backend/src/app.js`, `middlewares/actorContext.js`, `utils/token.js` | ยิง request ไม่มี token → 401 |
| 1.2 | ใน production ละเว้น `x-actor-role` / `x-actor-emp-code` ทั้งหมด; ใช้ claims จาก token เท่านั้น | `backend/src/middlewares/actorContext.js`, `frontend/src/utils/api.js` | ปลอม header เป็น `IT_MANAGER` → 403 |
| 1.3 | ย้าย role/permission check จาก Frontend ขึ้น Server ให้ครบทุก route | `backend/src/middlewares/requireItAccess.js`, `routes/*.js` | Request role ต่ำที่เรียก API สูงถูกปฏิเสธ |
| 1.4 | เปลี่ยน silent fallback: เมื่อ API พังให้แจ้งเตือนและ **บล็อกการบันทึก** (หรือทำ outbox queue ซิงก์ภายหลัง) แทนการเขียน LocalStorage | `frontend/src/utils/api.js`, `App.jsx` | จำลอง API down → มี banner แจ้งเตือน, ไม่มีข้อมูลใหม่ใน LocalStorage |
| 1.5 | ตรวจ `SIGN_SECRET` จาก `.env.example` (ค่าตัวอย่างอ่อน) + บังคับตั้งค่าใน production | `backend/.env.example`, `backend/src/utils/crypto.js` | ไม่มี default secret ใน production |
| 1.6 | เพิ่ม hash-chain (audit trail แต่ละแถวอ้างอิงแถวก่อนหน้า) เพื่อตรวจแก้ไขย้อนหลัง | `backend/src/repositories/workflowAuditRepo.js` | แก้ audit row ด้วยตนเอง → ตรวจสอบ hash ไม่ตรง |

### Phase 2 — Core UX ให้ใช้งานได้จริง (≈3-4 วัน) 🟠

| รายการ | รายละเอียด | ไฟล์เป้าหมาย | เกณฑ์ผ่าน |
|---|---|---|---|
| 2.1 | ติด `react-router-dom` เปลี่ยน `activeTab` เป็น route จริง: `/dashboard`, `/catalog`, `/forms/:code`, `/requests/:id`, `/audit`, `/chat`, `/permissions`, `/routine`, `/db` | `frontend/src/App.jsx`, `Navbar.jsx`, `Sidebar.jsx` | Refresh ไม่หลุดหน้า, copy URL เปิดตรงหน้าเดิมได้ |
| 2.2 | Required-field validation + inline error ก่อน Submit ทุกฟอร์ม 001-008 | `FormDetailPage.jsx`, `components/forms/*` | ยื่นฟอร์มว่าง → แจ้งเตือนและไม่บันทึก |
| 2.3 | Confirm Modal แทน `window.confirm` ก่อน Submit/Approve/Reject | `FormDetailPage.jsx`, `common/` component ใหม่ | มีปุ่มยืนยัน/ยกเลิกในธีมโรงพยาบาล |
| 2.4 | Auto-fill ชื่อ/แผนกตาม role ที่เลือก (ใช้ `SAMPLE_EMPLOYEES`) | `FormDetailPage.jsx`, `data/masterData.js` | สลับ role → ช่องผู้ขอเติมอัตโนมัติ |
| 2.5 | ตรวจว่า approval workflow เขียนกลับเข้า `formData.approvals` และกล่องลายเซ็นแสดงตรงกับสถานะจริง | `frontend/src/components/common/SignatureBox.jsx`, `backend/src/services/requestService.js` | อนุมัติแล้วเปิดเอกสารใหม่ → เห็นชื่อ/วันที่ลายเซ็น |
| 2.6 | Mobile Drawer สำหรับ Sidebar (Hamburger toggle) | `Navbar.jsx`, `Sidebar.jsx` | จอ < 768px ใช้เมนูได้โดยไม่บังเนื้อหา |

### Phase 3 — ITGC Audit & Print QA (≈3-5 วัน) 🟠

| รายการ | รายละเอียด | เกณฑ์ผ่าน |
|---|---|---|
| 3.1 | Date-range filter ใน Audit Tracker (`ตั้งแต่วันที่ - ถึงวันที่`) | กรองตามช่วงวันที่ได้ |
| 3.2 | Export CSV (UTF-8 BOM) จากตาราง Audit/Requests | เปิดใน Excel ภาษาไทยไม่เพี้ยน |
| 3.3 | Audit Trail Timeline: ใครสร้าง/อนุมัติ/แก้ไข เมื่อใด | แสดงลำดับเหตุการณ์ต่อคำขอ |
| 3.4 | Digital stamp: hash + timestamp + เลขที่เอกสารที่ตรวจย้อนกลับได้ | เอกสารพิมพ์มี QR/รหัสอ้างอิง |
| 3.5 | ทดสอบพิมพ์ A4 1 หน้าครบ 8 ฟอร์ม (ทำ Playwright พิมพ์ PDF หรือ checklist เปรียบเทียบ PDF) ตามตารางด้านล่าง | 8/8 ฟอร์มไม่ล้น ไม่แหว่ง |

**ตาราง Print QA (สืบทอดจากแผน v2.0 ปรับสถานะให้เป็น "รอทดสอบซ้ำหลัง Stepper")**

| ฟอร์ม | จุดเสี่ยง |
|---|---|
| 001 | รหัสผ่าน Masked + ลายเซ็น 3 ฝ่าย |
| 002 | ช่องอาการเสีย/อะไหล่/ค่าใช้จ่ายสูง |
| 003 | ช่องวัตถุประสงค์ + ลายเซ็นผู้บริหาร |
| 004 | จำนวนแถวตารางอุปกรณ์ (เคยแก้ปุ่มลบแล้ว) |
| 005 | ฟอร์มสั้น ต้องไหลตามเนื้อหา (ข้อยกเว้นการขึงความสูง) |
| 006 | ตารางซีเรียลสื่อ + วิธีทำลาย |
| 007 | มาตรการรักษาความลับ / PDPA |
| 008 | Checklist ต้องบีบ padding ให้กะทัดรัด |

### Phase 4 — Ops & Reliability (≈3-5 วัน) 🟡

| รายการ | รายละเอียด | เกณฑ์ผ่าน |
|---|---|---|
| 4.1 | สร้างตาราง `schema_migrations` + script `npm run db:migrate` | รันซ้ำได้ไม่ซ้ำข้อมูล (idempotent) |
| 4.2 | Backup อัตโนมัติรายวันของ `imh_it_portal.sqlite` พร้อม retention 30 วัน | restore จาก backup จำลองสำเร็จ |
| 4.3 | Dockerfile (frontend build + backend) + `docker-compose.yml` + Nginx reverse proxy | `docker compose up` แล้วเปิด HTTPS ได้ |
| 4.4 | ติดตั้ง SSL และปิด CORS ให้จำกัด domain | ไม่มี `Access-Control-Allow-Origin: *` |
| 4.5 | ลด polling 4s → SSE/Socket.IO หรือ manual refresh + notification badge | ลด request ต่อนาทีได้ > 90% |
| 4.6 | LINE Notify/Webhook แจ้งคำขอใหม่/งานด่วน ตามข้อเสนอ 20 พ.ย. | มีข้อความแจ้งเข้า group ทดสอบ |

### Phase 5 — Quality & Rollout (≈5-7 วัน) 🟡

| รายการ | รายละเอียด | เกณฑ์ผ่าน |
|---|---|---|
| 5.1 | Vitest + React Testing Library ทดสอบ Submit/Approve/Validation/Routing | coverage ของ critical flow > 70% |
| 5.2 | CI pipeline: `npm run build` + `oxlint` + `node --test` + vitest ทุกครั้งที่ push | CI ผ่าน 0 error |
| 5.3 | UAT script แยกตามบทบาท: Requester / Dept Head / IT Officer / IT Manager | แต่ละบทบาทเซ็นรับผลได้ |
| 5.4 | คู่มือผู้ใช้ 3 ฉบับ (ผู้ยื่น, ผู้อนุมัติ, เจ้าหน้าที่ IT) | เก็บใน `Markdown/` |
| 5.5 | ตัดสินใจ Production DB: คง SQLite หรือย้าย MariaDB ตาม `backend/sql/schema.sql` | มีการตัดสินใจและบันทึกไว้ในเอกสาร |

---

## 5. กฎเหล็กที่ต้องยึดถือระหว่างทำ (จาก `Markdown/COMMANDS_CHEATSHEET.md`)

1. **Ask & Confirm First** — ถามและยืนยันก่อนแตะโค้ดโครงสร้างหลักทุกครั้ง
2. **Mandatory Work Summary** — หลังเสร็จงานต้องสรุปไฟล์ที่แก้ + ผล build/lint/test พร้อมลิงก์
3. **Preserve & Append** — ไม่ลบของเดิม ให้ต่อยอด/อัปเดตเฉพาะจุดที่สั่ง
4. **Zero-Error Verification** — Frontend build ผ่าน 0 error, Backend test ผ่าน 100% ก่อนส่งมอบ
5. **Direct & Token Efficient** — ตอบตรงประเด็น ใช้ตาราง/bullet ไม่เกริ่นนำเยิ่นเย้อ

---

## 6. จุดที่ต้องให้ผู้ใช้ตัดสินใจก่อนเริ่ม

| # | คำถาม | ตัวเลือกแนะนำ |
|---|---|---|
| 1 | ลำดับความสำคัญ | **Phase 1 Security ก่อน** (แนะนำ) หรือ UAT/Print QA ก่อนหากต้องส่งตรวจเร็ว |
| 2 | Production DB | อยู่ **SQLite** ต่อไป (เร็ว) หรือย้าย **MariaDB/MySQL** ตาม README เดิม |
| 3 | ที่เก็บแผนนี้ | ✅ ตอบแล้ว — ใช้ไฟล์ `FUTURE_ACTION_PLAN_v3.md` ใน `Markdown/` และเก็บ v2.0 ไว้เหมือนเดิม |

---

*เอกสารฉบับนี้สร้างขึ้นใน `D:\Project\imh-eform-portal-main\Markdown\` — ไฟล์เดิม `FUTURE_ACTION_PLAN.md` (v2.0) ยังคงอยู่ครบถ้วนตามกฎ Preserve & Append*
