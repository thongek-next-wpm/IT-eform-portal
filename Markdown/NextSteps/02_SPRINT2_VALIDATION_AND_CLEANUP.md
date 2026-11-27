# Frontend Sprint 2: ความสมบูรณ์ของฟอร์ม (Validation, Confirm Dialog, Clean Mock)

**ระบบ:** IMH IT E-Service Portal  
**ระดับความสำคัญ:** 🟠 **P1 High (ประสบการณ์ผู้ใช้และการป้องกันข้อมูลสูญหาย/ผิดพลาด)**  
**ขอบเขต:** รายการ F5, F6, F7 จาก [Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md](../Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md)

---

## 1. รายละเอียดงานใน Sprint 2

### 1.1 [F5] ระบบตรวจสอบข้อมูลก่อนส่งฟอร์ม (Form Input Validation)
- **ปัญหา:** ใน `pages/FormDetailPage.jsx` ผู้ใช้สามารถกดปุ่ม "ส่งคำขอ" (Submit) ได้ทันที แม้ว่ายังไม่ได้กรอกข้อมูลใดๆ เลย ทำให้เกิดรายการคำขอว่างเปล่าในฐานข้อมูล
- **สถานะปัจจุบัน:** 🟡 **เริ่มต้นพัฒนาแล้ว** ใน Working Tree
  - มีการสร้างไฟล์ [frontend/src/utils/validation.js](file:///d:/Project/imh-eform-portal/frontend/src/utils/validation.js)
- **สิ่งที่ต้องทำต่อให้สมบูรณ์:**
  1. นิยาม `REQUIRED_FIELDS` ให้ครบทั้ง 8 แบบฟอร์ม:
     - Form 001: ชื่อ-นามสกุล, ตำแหน่ง, แผนก, วัตถุประสงค์การขอสิทธิ์
     - Form 002: ประเภทอุปกรณ์, อาการเสีย, สถานที่ตั้ง
     - Form 003: เหตุผลความจำเป็นในการขอใช้อินเทอร์เน็ต
     - Form 004: ชื่ออีเมลที่ต้องการ (เช่น `name.s@intermedthai.com`)
     - Form 005: รายการสิทธิ์ระบบ HIS / โปรแกรมโรงพยาบาล
     - Form 006: รายการอุปกรณ์ที่จะนำออกนอกสถานที่, วันที่ส่งคืน
     - Form 007: จุดกล้อง CCTV, ช่วงวันและเวลาที่ต้องการเปิดดู, เหตุผล
     - Form 008: ประเภท External Drive, การขออนุญาตเข้าถึงพอร์ต USB
  2. การแสดงผล UI เมื่อเกิดข้อผิดพลาด:
     - แสดงข้อความสีแดงใต้ Input แต่ละช่อง (Inline Validation Error)
     - ไฮไลต์ขอบช่องกรอกเป็นสีแดง (`border-red-500`)
     - ทำฟังก์ชัน Auto-scroll เลื่อนหน้าจอไปยังช่องแรกที่กรอกผิดพลาด
     - ปิดการทำงาน (Disable) ปุ่ม Submit หากข้อมูลยังไม่ครบถ้วน
- **ไฟล์เป้าหมาย:**
  - [frontend/src/utils/validation.js](file:///d:/Project/imh-eform-portal/frontend/src/utils/validation.js)
  - [frontend/src/pages/FormDetailPage.jsx](file:///d:/Project/imh-eform-portal/frontend/src/pages/FormDetailPage.jsx)
- **เกณฑ์การตรวจรับ:**
  - เปิดฟอร์มใดๆ แล้วกดส่งทันที → ระบบปฏิเสธการส่ง เลื่อนหน้าจอไปช่องที่บังคับกรอก และไม่มีข้อมูลส่งไปยัง Server

---

### 1.2 [F6] กล่องยืนยันการทำรายการแบบโมเดิร์น (ConfirmDialog & Modern Toast)
- **ปัญหา:** ระบบยังใช้ `window.confirm()` และ `alert()` แบบดั้งเดิมของเบราว์เซอร์ ซึ่งหยุดการทำงานของหน้าเว็บ ดูไม่ทันสมัย และส่งผลต่อ UX บนมือถือ
- **สถานะปัจจุบัน:** 🟡 **ดำเนินการแล้วในหลายหน้า** ใน Working Tree
  - สร้างคอมโพเนนต์ [frontend/src/components/common/ConfirmDialog.jsx](file:///d:/Project/imh-eform-portal/frontend/src/components/common/ConfirmDialog.jsx)
  - นำไปใช้ใน `FormDetailPage.jsx`, `ITInboxModal.jsx`, `ITChatPage.jsx`, `PermissionsPage.jsx`, `RoutineLogsPage.jsx`
- **สิ่งที่ต้องทำต่อให้สมบูรณ์:**
  1. กวาดล้างคำสั่ง `alert()` และ `window.confirm()` ให้เหลือ 0 ทั่วทั้ง `frontend/src`
  2. ตรวจสอบการทำรายการสำคัญ เช่น:
     - การอนุมัติคำขอ (Approve Confirmation)
     - การปฏิเสธคำขอ (Reject Modal พร้อมให้กรอกเหตุผล)
     - การลบข้อมูลสมุดงาน F-COM
     - การรีเซ็ตรหัสผ่านพนักงาน
- **เกณฑ์การตรวจรับ:**
  - รันคำสั่ง `grep -rnE "window\.confirm|alert\(" frontend/src` แล้วต้องได้ผลลัพธ์เป็น 0 รายการ

---

### 1.3 [F7] ล้าง Mock Data ออกจาก Storage
- **ปัญหา:**
  ใน `frontend/src/utils/storage.js` มีการกำหนด `INITIAL_MESSAGES` ซึ่งมีข้อมูลตัวอย่าง (ชื่อพนักงาน, อีเมล, เบอร์โทรปลอม) และถูก Seed ลงใน Storage โดยอัตโนมัติเมื่อเปิดแอป ทำให้สับสนว่าเป็นข้อมูลจริง
- **แนวทางแก้ไข:**
  1. ลบ `INITIAL_MESSAGES` ออกจาก `storage.js` ในระดับ Production
  2. หากต้องการคงไว้สำหรับการพัฒนา ให้ย้ายไปที่ `src/mocks/helpdesk.mock.js` และโหลดเข้ามาเฉพาะเมื่อ `import.meta.env.DEV`
  3. ปรับฟังก์ชัน `getStoredMessages()` ให้คืนค่า `[]` (อาร์เรย์ว่าง) หากไม่มีข้อมูลตอบกลับมาจากเซิร์ฟเวอร์
- **ไฟล์เป้าหมาย:** [frontend/src/utils/storage.js](file:///d:/Project/imh-eform-portal/frontend/src/utils/storage.js)
- **เกณฑ์การตรวจรับ:**
  - เปิดหน้า Helpdesk บนเบราว์เซอร์โหมดไม่ระบุตัวตน (Incognito) → รายการแชทต้องว่างเปล่า ไม่มีแชทตัวอย่างปรากฏ
