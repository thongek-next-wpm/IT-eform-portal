# Frontend — ช่องโหว่และสิ่งที่ควรแก้/ไปต่อ (ฉบับเฉพาะหน้าบ้าน)

**วันที่:** 22 พฤศจิกายน 2569  
**ขอบเขต:** เฉพาะ `frontend/` — **ไม่มีการแก้ backend** (รายการฝั่ง backend ระบุไว้ท้ายเอกสารเพื่อส่งต่อเท่านั้น)  
**วิธีตรวจ:** อ่านโค้ดจริงใน `D:\Project\imh-eform-portal-main\frontend\src` ทั้งหน้า ฟอร์ม และ utils  
**สถานะเอกสาร:** ย้ายจากร่างใน `C:\Users\Pc\.opencode\plan\` มาเก็บใน `Markdown/` ของ repo — เอกสารเดิมอื่นๆ ยังคงอยู่ครบตามกฎ Preserve & Append

---

## 1. สิ่งที่ทำไปแล้ว (อย่าแก้ซ้ำ)

| รายการ | หลักฐาน |
|---|---|
| ErrorBoundary ครอบ `<App />` | `frontend/src/main.jsx`, `components/common/ErrorBoundary.jsx` |
| Stepper Wizard 3 ขั้นตอนครบ 001-008 | `components/common/FormStepper.jsx`, `components/forms/*` |
| Mobile Drawer พร้อมแล้ว (มีปุ่ม Hamburger ใน Navbar ส่ง props ให้ Sidebar) | `Navbar.jsx:13-14, 82-94`, `Sidebar.jsx:35-50` |
| Print CSS แบบ A4 พร้อมข้อยกเว้นฟอร์ม 005 และรายงาน Audit | `frontend/src/print.css:6, 85, 106` |
| oxlint config พร้อม | `frontend/.oxlintrc.json` |
| ไม่มี `dangerouslySetInnerHTML` (React escape ข้อความแชทอยู่แล้ว) | ผล grep ทั่ว `src` = ไม่พบ |

---

## 2. ช่องโหว่ P0 — ควรแก้ก่อนปล่อย UAT

### F1. เก็บ JWT ไว้ใน localStorage ทั้งที่ใช้ cookie อยู่แล้ว
**ไฟล์:** `frontend/src/utils/storage.js:113-134` (`TOKEN_KEY = 'imh_auth_token_v1'`), `frontend/src/utils/api.js:21-33`

- `setAuthToken()` เขียน token ลง localStorage → XSS จากช่องทางใดๆ (เช่น ข้อความแชท/ชื่อไฟล์) สามารถขโมย token ไปใช้ได้
- ทุก fetch ส่งทั้ง `Authorization: Bearer ...` **และ** `credentials: 'include'` → ระบบมี cookie session อยู่แล้ว (`authApi.js:5, 21, 49, 64`)

**แนวทาง:** ใช้ cookie เป็นแหล่งความจริงเดียว — ให้ `getAuthToken()` คืนค่าว่างใน production, ลบการส่ง header `Authorization` ออกจาก `callApi()` และ `authApi.js`, ลบ `setAuthToken()` ออกจาก flow login/logout

**เกณฑ์ผ่าน:** หลัง login แล้ว `localStorage` ไม่มีคีย์ `imh_auth_token_v1` แต่ยังเรียก `/api/auth/me` สำเร็จ

---

### F2. ลายเซ็นดิจิทัลและชื่อผู้อนุมัติ "สร้างขึ้นมาเอง" ใน frontend ⚠️ ร้ายแรงที่สุด
**ไฟล์:** `components/common/SignatureBox.jsx:20-29`, และฟอร์มเหล่านี้:

| ฟอร์ม | บรรทัด | ชื่อที่ hardcode เป็น fallback |
|---|---|---|
| 003 | 419-421 | `ดร.สิทธิวัตน์ กำกัดวงษ์ (CEO)` |
| 004 | 348-367 | `ธนกฤต สุวรรณดี`, `เจ้าหน้าที่ฝ่ายไอที` |
| 006 | 385-396 | `ธนกฤต สุวรรณดี`, `ดร.สิทธิวัตน์...` |
| 007 | 290-310 | `ธีรภัทร ชาญวิทย์`, `ศิริรัตน์ กลิ่นเกสร`, `ดร.สิทธิวัตน์...` |
| 008 | 330-342 | `ธนกฤต สุวรรณดี` |

- `isDigital = isDigitalSign && !!signerName` → มีชื่อ fallback อยู่แล้วแม้ยังไม่มีใครอนุมัติ
- `SignatureBox.jsx:28` คำนวณ `HASH: IMH-...` จาก `signerName + date` ด้วย hash เลขคณิตธรรมดา (ไม่ใช่ cryptographic) → ปลอม/เดาได้ง่าย
- ผลลัพธ์: เอกสารที่พิมพ์ออกมาอาจแสดง "อนุมัติดิจิทัลเรียบร้อย" พร้อมชื่อ CEO ทั้งที่ backend ไม่เคยบันทึกการอนุมัติ → ความเสี่ยงด้าน ITGC มาก

**แนวทาง:** แสดงลายเซ็นจากข้อมูลที่ backend ส่งมาเท่านั้น (`request.formData.approvals` / workflow) — ลบ fallback ชื่อทั้งหมด, รับ hash/timestamp จาก response จริง, ถ้าไม่มีข้อมูลให้แสดงเส้นประเหมือนเซ็นด้วยปากกา

**เกณฑ์ผ่าน:** เปิดฟอร์มใหม่ที่ยังไม่ได้อนุมัติ → ไม่มีชื่อ CEO/IT เจ้าหน้าที่ปรากฏในกล่องลายเซ็น และไม่มีข้อความ "อนุมัติดิจิทัลเรียบร้อย"

---

### F3. API พังแล้วแจ้งว่าสำเร็จ + เขียนข้อมูลลง LocalStorage แบบเงียบ
**ไฟล์:** `utils/api.js:19-55`, `utils/storage.js:34-85`, `App.jsx:435-480`

- `callApi()` catch แล้ว `return null` ทุกกรณี → ไม่มีทางที่ `App.jsx` จะรู้ว่า API พัง
- `submitRequest()` / `approveRequest()` มี offline fallback เขียน LocalStorage
- `handleSaveForm` / `handleSubmitForm` ไม่ตรวจค่าที่ได้เลย แล้ว `showToast('...เรียบร้อยแล้ว')` เสมอ
- `handleApprove` มี `catch` ที่ `updateRequestStatus()` ในเครื่อง **แล้ว toast ว่าอนุมัติสำเร็จ**

**แนวทาง:** ให้ mutation คืนผลลัพธ์ชัดเจน (`{ ok: true, data }` / `{ ok: false, error }`), `App.jsx` ต้องตรวจแล้วแสดง error toast, แยก banner "อยู่ในโหมดออฟไลน์ — ไม่สามารถบันทึกขึ้น server ได้", **ยุติการเขียน LocalStorage สำหรับ mutation** (คงไว้แค่ read-cache)

**เกณฑ์ผ่าน:** ปิด backend แล้วกดยื่นคำขอ → แจ้งเตือนล้มเหลว, ไม่มีรายการใหม่ปรากฏในตาราง, ไม่มีข้อมูลใหม่ใน `imh_eform_requests_v2`

---

### F4. ชื่อผู้ขอ Form 001 ตกหล่นเป็น "ผู้ขอใช้งาน"
**ไฟล์:** `pages/FormDetailPage.jsx:68` และ `:80`

```js
requesterName: formData.name || formData.employeeName || formData.userFullName || 'ผู้ขอใช้งาน'
```

แต่ `Form001ComputerAccount.jsx:26-27` ใช้ `firstNameTh` / `lastNameTh` → บันทึกชื่อผิดทุกครั้ง (บั๊กตั้งแต่แผน v2.0 ยังไม่ถูกแก้)

**แนวทาง:** ทำ `normalizeRequesterName(formData, currentUser)` กลาง 1 ฟังก์ชัน รองรับทุกชื่อฟิลด์ของฟอร์ม + fallback จาก `currentUser` แทนข้อความคงที่

**เกณฑ์ผ่าน:** ยื่นฟอร์ม 001 → ตารางแสดงชื่อ "นายxxx yyy" ถูกต้อง

---

## 3. ช่องโหว่ P1 — ฟังก์ชันที่ยังไม่เสร็จ

### F5. ไม่มี Input Validation เลย
**ไฟล์:** `pages/FormDetailPage.jsx:74-84` — กด Submit ได้ทันทีแม้ `formData` ว่าง

**แนวทาง:** ตาราง `REQUIRED_FIELDS` ต่อ `formCode`, inline error ใต้ช่อง, scroll ไป error แรก, ปิดปุ่ม Submit จนกว่าจะครบ

**เกณฑ์ผ่าน:** ยื่นฟอร์มเปล่า → ไม่ถูกบันทึก + แจ้งช่องที่ขาด

---

### F6. Confirm Modal ไม่ครบ + ใช้ `alert()` / `window.confirm()` กระจาย
**ไฟล์:** `FormDetailPage.jsx:210-228` (อนุมัติไม่มี confirm, มีเฉพาะ reject), `ITChatPage.jsx:289,293,714`, `ITInboxModal.jsx:281,285,738`, `PermissionsPage.jsx:209-333`, `RoutineLogsPage.jsx:360-382`, `LoginPage.jsx:106`

**แนวทาง:** ทำ `ConfirmDialog.jsx` + `Toast` กลาง ใช้แทนทั้งหมด (โดยเฉพาะก่อน Approve/Reject/Delete/Reset Password)

**เกณฑ์ผ่าน:** `grep -E "window\.confirm|alert\(" frontend/src` ได้ 0 รายการ

---

### F7. ข้อมูลจำลอง (Mock) ยังฝังอยู่ใน Storage
**ไฟล์:** `utils/storage.js:162-205` (`INITIAL_MESSAGES` มีชื่อ/เบอร์/อีเมลปลอม 3 รายการ), `:207-218` (seed ใส่ localStorage อัตโนมัติ)

**แนวทาง:** ลบ `INITIAL_MESSAGES` ออกจาก production build (หรือย้ายไปไฟล์ `*.mock.js` ที่ import เฉพาะ `import.meta.env.DEV`) และให้ `getStoredMessages()` คืน `[]` เมื่อไม่มีข้อมูลจาก server

**เกณฑ์ผ่าน:** login ครั้งแรกบน browser สะอาด → หน้า Helpdesk ไม่มีข้อความตัวอย่าง

---

### F8. ไม่มี URL Routing
**ไฟล์:** `App.jsx:47` (`useState('dashboard')`), `:423-433`, `:440,448,466,479` (ทุก action บังคับ `setActiveTab('dashboard')`)

**แนวทาง:** ติด `react-router-dom` แล้ว map: `/dashboard`, `/catalog`, `/forms/:code`, `/requests/:id`, `/audit`, `/chat`, `/permissions`, `/routine`, `/db` — หลัง Submit/Approve ให้ navigate ไปหน้าเดิมหรือหน้ารายละเอียด แทนดีดไป dashboard เสมอ

**เกณฑ์ผ่าน:** Refresh แล้วอยู่หน้าเดิม, copy URL ส่งให้ Auditor เปิดตรงคำขอได้

---

### F9. Audit Tracker ยังขาด Machine-readable Output
**ไฟล์:** `pages/AuditTrackerPage.jsx:7-30, 152, 206` — มีแค่ค้นหา + กรองฟอร์ม/สถานะ/แผนก

**แนวทาง:** เพิ่ม date range filter, ปุ่ม Export CSV (UTF-8 BOM) จาก `filtered`, และ Timeline แสดง `history`/audit trails ต่อคำขอ

**เกณฑ์ผ่าน:** เปิด CSV ใน Excel ภาษาไทยไม่เพี้ยน, เลือกช่วงวันที่แล้วผลลัพธ์เปลี่ยน

---

### F10. Polling ทุก 4 วินาที
**ไฟล์:** `App.jsx:165-178` (`setInterval(poll, 4000)`)

**แนวทาง:** เปลี่ยนเป็น refresh ตาม event หลัง mutation + `visibilitychange` + ปุ่มรีเฟรช (หรือ SSE ถ้าฝั่ง backend พร้อม)

**เกณฑ์ผ่าน:** จำนวน request ต่อนาทีลดลง > 90% ขณะไม่มีการกระทำ

---

## 4. P2 — คุณภาพและความต่อเนื่อง

| รหัส | รายการ | ไฟล์ | แนวทาง |
|---|---|---|---|
| F11 | ไม่มี frontend test เลย (มีแค่ oxlint) | `frontend/package.json` | เพิ่ม Vitest + RTL ทดสอบ `normalizeRequesterName`, validation, error state ของ submit/approve, routing |
| F12 | Config drift: proxy ชี้ 5050 ตรง `backend/.env` จริง แต่ `.env.example` บอก 5000 | `frontend/vite.config.js:15,19`, `backend/.env.example` | ใช้ `VITE_API_URL` เป็นตัวกลาง และให้คำแนะนำใน README ตรงกัน (ฝั่ง frontend แก้ได้ฝ่ายเดียวโดยอ่าน env) |
| F13 | Print QA ยังไม่มีหลักฐาน 8/8 ฟอร์ม | `src/print.css`, `components/forms/*` | อย่าแก้ CSS โดยไม่มีหลักฐาน — ทำ Playwright พิมพ์ PDF 8 ฟอร์มเก็บไว้ก่อน แล้วค่อยจูนเฉพาะฟอร์มที่ล้น |

---

## 5. ลำดับที่แนะนำ (frontend-only)

| Sprint | งาน | วันโดยประมาณ |
|---|---|---|
| 1 | F2 → F3 → F1 → F4 (ความน่าเชื่อถือของเอกสารและข้อมูล) | 3-4 |
| 2 | F5 → F6 → F7 (ฟอร์มกรอกได้จริง ไม่มีข้อมูลปลอม) | 2-3 |
| 3 | F8 → F9 → F10 (ใช้งานจริง + Audit) | 3-4 |
| 4 | F11 → F12 → F13 (ทดสอบ + หลักฐานพิมพ์) | 2-3 |

---

## 6. รายการที่ "ส่งต่อให้ backend" — ไม่แตะในงานนี้

| รายการ | เหตุผลที่ frontend ต้องรู้ |
|---|---|
| `actorContext` ยังเชื่อ header `x-actor-role` เมื่อไม่มี JWT | ถ้า backend ยังไม่ปิด F1 (token ใน localStorage) จะยังเสี่ยง |
| Audit trail ยังไม่มี hash-chain | F2 ต้องรอ hash จริงจาก backend ก่อนลบ hash ปลอมออกได้เต็มที่ |
| ไม่มี migration/backup | ไม่กระทบ frontend โดยตรง แต่ติด Phase ITGC เดียวกัน |

---

*เอกสารนี้เก็บไว้เพื่อให้เจ้าของ frontend เอาไปทำต่อได้ทันที — ไม่มีการเปลี่ยนไฟล์โค้ดในโปรเจกต์*
