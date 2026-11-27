# แผนปฏิบัติการพัฒนาเฉพาะหน้าบ้าน (Frontend-Only Action Plan)

**ระบบ:** IMH IT E-Service Portal (โรงพยาบาล อินเตอร์เมดฯ)  
**ขอบเขต:** **เฉพาะ `frontend/` เท่านั้น (ไม่มีการแตะต้องหรือพัฒนา Backend)**  
**มาตรฐานกำกับดูแล:** ITGC-01 ประจำปี 2569 / การพิมพ์เอกสารแบบ A4 หน้าเดียว  
**เอกสารอ้างอิงหลัก:** [Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md](../Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md) (รายการ F1–F13)  
**โฟลเดอร์เอกสาร:** `Markdown/NextSteps/`

---

## 📌 1. ภาพรวมและสถานะการดำเนินงาน (Frontend Roadmap)

แผนงานนี้จัดทำขึ้นสำหรับทีมพัฒนา Frontend โดยเฉพาะ เพื่อปิดช่องโหว่ความปลอดภัย ยกระดับความน่าเชื่อถือของเอกสาร และปรับปรุงประสบการณ์ผู้ใช้งานให้พร้อมสำหรับการตรวจรับรองระบบ (ITGC-01) โดยแบ่งออกเป็น 4 Sprints:

```
┌────────────────────────────────────────────────────────────────────────┐
│ Sprint 1: ความปลอดภัยของ Token, ลายเซ็นดิจิทัล และความถูกต้องของข้อมูล │
│ (F1, F2, F3, F4) ─── 🔴 P0 Critical                                    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Sprint 2: ความสมบูรณ์ของฟอร์ม (Validation, Confirm Dialog, Clean Mock) │
│ (F5, F6, F7) ─── 🟠 P1 High                                            │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Sprint 3: สถาปัตยกรรม URL Routing, Audit Export CSV, Smart Polling     │
│ (F8, F9, F10) ─── 🟠 P1 High                                           │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Sprint 4: การทดสอบ Frontend Test Suite, Environment & Print QA A4      │
│ (F11, F12, F13) ─── 🟡 P2 Quality                                      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📂 สารบัญเอกสารเจาะลึกแต่ละ Sprint (Sub-Plans)

| Sprint | เอกสารแผนงาน | ขอบเขตงาน (F1–F13) | สถานะปัจจุบัน | ระดับความสำคัญ |
|:---:|:---|:---|:---:|:---:|
| **Sprint 1** | [01_SPRINT1_SECURITY_AND_SIGNATURES.md](01_SPRINT1_SECURITY_AND_SIGNATURES.md) | **F1** ยกเลิก Token ใน LocalStorage<br>**F2** ลบ Hardcoded Fallback ในลายเซ็นดิจิทัล<br>**F3** จัดการ Error ปิด Silent LocalStorage<br>**F4** จัดรูปแบบชื่อผู้ขอ Form 001 | ✅ เสร็จสมบูรณ์ | 🔴 P0 |
| **Sprint 2** | [02_SPRINT2_VALIDATION_AND_CLEANUP.md](02_SPRINT2_VALIDATION_AND_CLEANUP.md) | **F5** Input Validation ทุกฟอร์ม + แสดงข้อผิดพลาด<br>**F6** ทำ ConfirmDialog กลาง แทน alert/confirm<br>**F7** ลบ Mock Data / INITIAL_MESSAGES ออกจาก Storage | ✅ เสร็จสมบูรณ์ | 🟠 P1 |
| **Sprint 3** | [03_SPRINT3_ROUTING_AND_AUDIT_EXPORT.md](03_SPRINT3_ROUTING_AND_AUDIT_EXPORT.md) | **F8** ติดตั้ง URL Deep Linking รองรับ Direct URL<br>**F9** Export CSV ภาษาไทย UTF-8 BOM ในหน้า Audit<br>**F10** Smart Event Polling ลดโหลด 90% | ✅ เสร็จสมบูรณ์ | 🟠 P1 |
| **Sprint 4** | [04_SPRINT4_TESTING_AND_PRINT_QA.md](04_SPRINT4_TESTING_AND_PRINT_QA.md) | **F11** Frontend Unit Testing (Automated Tests)<br>**F12** จัดการ `VITE_API_URL` ป้องกัน Config Drift<br>**F13** ตรวจสอบการพิมพ์ A4 หน้าเดียวครบ 8/8 ฟอร์ม | ✅ เสร็จสมบูรณ์ | 🟡 P2 |

---

## ⏱️ สรุปกรอบเวลาการดำเนินงาน Frontend

| Sprint | ระยะเวลาประเมิน | ผลลัพธ์ที่ส่งมอบ (Deliverables) |
|---|:---:|---|
| **Sprint 1** | 2–3 วัน | เอกสารที่พิมพ์และแสดงผลไม่มีชื่อผู้อนุมัติปลอม, ข้อมูลส่งตรงเข้า API ไม่แอบเซฟลงเครื่อง |
| **Sprint 2** | 2–3 วัน | ผู้ใช้กรอกฟอร์มไม่ครบจะมีแจ้งเตือนชัดเจน, ไม่มี Dialog `window.confirm` โบราณ, สตอเรจสะอาด |
| **Sprint 3** | 3–4 วัน | แชร์ลิงก์หน้ารายละเอียดคำขอได้โดยตรง, ส่งออกรายงาน Audit เป็น Excel/CSV ภาษาไทยถูกต้อง |
| **Sprint 4** | 2–3 วัน | มี Test Suite ป้องกัน Regression, เอกสารพิมพ์พอดี 1 หน้า A4 100% |
| **รวมทั้งสิ้น** | **9–13 วัน** | **Frontend สมบูรณ์แบบ 100% พร้อมปล่อยขึ้น Production** |
