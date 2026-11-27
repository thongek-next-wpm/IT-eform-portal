# Frontend Sprint 4: การทดสอบ Unit Test, จัดการ Environment และ Print QA แบบ A4

**ระบบ:** IMH IT E-Service Portal  
**ระดับความสำคัญ:** 🟡 **P2 Quality & Compliance (ความต่อเนื่องและการควบคุมคุณภาพการพิมพ์)**  
**ขอบเขต:** รายการ F11, F12, F13 จาก [Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md](../Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md)

---

## 1. รายละเอียดงานใน Sprint 4

### 1.1 [F11] ติดตั้งระบบทดสอบ Frontend Unit Testing (Vitest + React Testing Library)
- **ปัญหา:** ปัจจุบันฝั่ง Frontend มีเพียงเครื่องมือตรวจไวยากรณ์ (Oxlint) แต่ยังไม่มี Automated Test ใดๆ หากมีการแก้ไขโค้ดในอนาคต อาจเกิดข้อผิดพลาดถอยหลัง (Regression) โดยไม่รู้ตัว
- **แนวทางแก้ไข:**
  1. ติดตั้ง `vitest` และ `@testing-library/react` ใน `frontend/package.json`
  2. เขียน Unit Tests ครอบคลุมฟังก์ชันวิกฤต:
     - `normalizeRequesterName`: ทดสอบการแปลงชื่อผู้ขอจากทุกฟอร์มและบทบาท
     - `validateForm`: ทดสอบว่าเมื่อกรอกข้อมูลไม่ครบ ฟังก์ชันจะส่งรายการข้อผิดพลาดถูกต้อง
     - `storage.js`: ตรวจสอบว่าไม่มีฟังก์ชันที่แอบบันทึก Token หรือ Mutation ลง LocalStorage
     - `ConfirmDialog.jsx`: ทดสอบการกดปุ่ม ยืนยัน และ ยกเลิก
  3. เพิ่มคำสั่งใน `package.json`:
     ```json
     "scripts": {
       "test": "vitest run",
       "test:watch": "vitest"
     }
     ```
- **ไฟล์เป้าหมาย:** `frontend/package.json`, `frontend/src/__tests__/*.test.jsx`
- **เกณฑ์การตรวจรับ:**
  - สั่งรันคำสั่ง `npm --prefix frontend test` แล้วชุดทดสอบผ่าน 100%

---

### 1.2 [F12] จัดการ Environment และป้องกัน Config Drift (VITE_API_URL)
- **ปัญหา:** ใน `frontend/vite.config.js` มีการตั้ง Proxy ไปที่พอร์ต `5050` แต่ไฟล์เอกสารและ `.env.example` เดิมบางตัวระบุเป็นพอร์ต `5000` ทำให้เกิดความสับสนเมื่อนำไปรันบนเซิร์ฟเวอร์ใหม่
- **แนวทางแก้ไข:**
  1. สร้างตัวแปรสภาพแวดล้อม `VITE_API_BASE_URL` ใน `frontend/.env.development` และ `frontend/.env.production`
  2. ให้ `api.js` และ `authApi.js` อ่าน URL พื้นฐานจาก `import.meta.env.VITE_API_BASE_URL` โดยตรง (และ fallback เป็น `/api` เมื่อรันผ่าน Vite Proxy)
  3. อัปเดตเอกสาร README ของ Frontend ให้ระบุพอร์ตมาตรฐาน `5050` ตรงกันทั้งโปรเจกต์
- **ไฟล์เป้าหมาย:**
  - `frontend/vite.config.js`
  - `frontend/.env.example`
  - `frontend/src/utils/api.js`
- **เกณฑ์การตรวจรับ:**
  - เปลี่ยนค่า `VITE_API_BASE_URL` แล้วระบบเชื่อมต่อ API ไปยังเป้าหมายได้อย่างถูกต้อง

---

### 1.3 [F13] การทดสอบและรับรองคุณภาพการพิมพ์เอกสาร A4 ครบ 8/8 ฟอร์ม (Print QA)
- **ปัญหา:**
  ตามเกณฑ์ ITGC-01 และข้อกำหนดของโรงพยาบาล แบบฟอร์มคำขอ IMH-IT-001 ถึง 008 (ยกเว้นแบบฟอร์ม 005 ที่มีรายการสิทธิ์ยาว) จะต้องสามารถสั่งพิมพ์ (Print / Save as PDF) ออกมาเป็น **กระดาษ A4 หน้าเดียวพอดี (Single-page portrait)** ห้ามมีข้อความหรือลายเซ็นล้นไปหน้าที่ 2
- **แนวทางแก้ไข:**
  1. ใช้ Playwright (หรือทดสอบจำลองผ่าน Chrome Headless Print) ในการ Render และบันทึก PDF ของทั้ง 8 แบบฟอร์ม
  2. ตรวจสอบระยะ Margin, Spacing, และ Padding ใน `frontend/src/print.css`
  3. ปรับขนาดฟอนต์และช่องไฟของฟอร์มที่มีเนื้อหาแน่น (เช่น Form 001, Form 006, Form 007) ไม่ให้ตกหล่นไปหน้าที่ 2
  4. ทำรายงานการตรวจสอบคุณภาพการพิมพ์ (Print QA Matrix) แนบไว้เป็นหลักฐานตรวจรับงาน
- **ไฟล์เป้าหมาย:**
  - [frontend/src/print.css](file:///d:/Project/imh-eform-portal/frontend/src/print.css)
  - `frontend/src/components/forms/Form001ComputerAccount.jsx` ถึง `Form008ExternalDrive.jsx`
- **เกณฑ์การตรวจรับ:**
  - สั่งพิมพ์ฟอร์ม 001, 002, 003, 004, 006, 007, 008 ออกมาเป็น PDF → ตรวจนับจำนวนหน้าแล้วต้องมี **ความยาว 1 หน้าถ้วน 100%**
