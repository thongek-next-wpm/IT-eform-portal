# Frontend Sprint 1: ความปลอดภัยของ Token, ลายเซ็นดิจิทัล และความสมบูรณ์ของข้อมูล

**ระบบ:** IMH IT E-Service Portal  
**ระดับความสำคัญ:** 🔴 **P0 Critical (ความเสี่ยงร้ายแรงด้าน ITGC / กฎหมายลายมือชื่ออิเล็กทรอนิกส์)**  
**ขอบเขต:** รายการ F1, F2, F3, F4 จาก [Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md](../Plans/FRONTEND_GAPS_AND_NEXT_STEPS.md)

---

## 1. รายละเอียดงานใน Sprint 1

### 1.1 [F1] ยกเลิกการเก็บ JWT Token ใน LocalStorage
- **ปัญหา:** `frontend/src/utils/storage.js` เคยเขียน Token ลง `localStorage` (`TOKEN_KEY = 'imh_auth_token_v1'`) ทำให้เสี่ยงต่อการถูกขโมยผ่าน XSS
- **สถานะปัจจุบัน:** ✅ **ดำเนินการแล้ว** ใน Working Tree
  - ลบ `setAuthToken()` ออกจากการบันทึกลง `localStorage`
  - ให้ระบบพึ่งพา HttpOnly Cookie (`credentials: 'include'`) เป็น Single Source of Truth
  - ปรับปรุง `api.js` และ `authApi.js` ให้ติดต่อผ่าน Cookie
- **เกณฑ์การตรวจรับ:**
  - หลัง Login ในโหมด Production เปิดดู `Application > Local Storage` จะต้องไม่พบคีย์ `imh_auth_token_v1` แต่สามารถดึงข้อมูล `/api/auth/me` ได้ปกติ

---

### 1.2 [F2] ปลด Hardcoded Fallback ในกล่องลายเซ็นดิจิทัล (⚠️ ร้ายแรงที่สุด)
- **ปัญหา:**
  ใน `frontend/src/components/common/SignatureBox.jsx` และฟอร์มต่างๆ มีการใส่ชื่อผู้มีอำนาจอนุมัติเป็นค่าเริ่มต้นไว้ล่วงหน้า เช่น:
  - Form 003: `ดร.สิทธิวัตน์ กำกัดวงษ์ (CEO)`
  - Form 004, 008: `ธนกฤต สุวรรณดี`, `เจ้าหน้าที่ฝ่ายไอที`
  - Form 006: `ธนกฤต สุวรรณดี`, `ดร.สิทธิวัตน์...`
  - Form 007: `ธีรภัทร ชาญวิทย์`, `ศิริรัตน์ กลิ่นเกสร`, `ดร.สิทธิวัตน์...`
  ส่งผลให้เอกสารที่เพิ่งถูกสร้างขึ้นมาใหม่ (ยังไม่มีใครอนุมัติ) กลับพิมพ์ชื่อ CEO และแสดงข้อความ "อนุมัติดิจิทัลเรียบร้อย" พร้อม Hash ปลอม ซึ่งผิดหลักการตรวจสอบ ITGC อย่างรุนแรง
- **แนวทางแก้ไข:**
  1. แก้ไข `SignatureBox.jsx`:
     - ต้องไม่สร้าง Hash สุ่มขึ้นมาเอง (`HASH: IMH-...` ที่คำนวณจาก String Arithmetic)
     - จะแสดงสถานะ "อนุมัติดิจิทัล" ก็ต่อเมื่อมีข้อมูล `approval` หรือ `digitalSignature` ที่ได้รับตอบกลับมาจาก Backend อย่างแท้จริงเท่านั้น
  2. แก้ไขแบบฟอร์ม 003, 004, 006, 007, 008:
     - นำข้อความ Hardcoded ชื่อและตำแหน่งที่เป็น Fallback ออกทั้งหมด
     - หากคำขอยังอยู่ในสถานะ `PENDING` หรือยังไม่ผ่านการอนุมัติ ให้แสดงเป็นเส้นประว่างเปล่า สำหรับรอเซ็นจริงเท่านั้น
- **ไฟล์เป้าหมาย:**
  - [frontend/src/components/common/SignatureBox.jsx](file:///d:/Project/imh-eform-portal/frontend/src/components/common/SignatureBox.jsx)
  - [frontend/src/components/forms/Form003InternetAccount.jsx](file:///d:/Project/imh-eform-portal/frontend/src/components/forms/Form003InternetAccount.jsx)
  - [frontend/src/components/forms/Form004EmailAccount.jsx](file:///d:/Project/imh-eform-portal/frontend/src/components/forms/Form004EmailAccount.jsx)
  - [frontend/src/components/forms/Form006EquipmentMovement.jsx](file:///d:/Project/imh-eform-portal/frontend/src/components/forms/Form006EquipmentMovement.jsx)
  - [frontend/src/components/forms/Form007CctvAccess.jsx](file:///d:/Project/imh-eform-portal/frontend/src/components/forms/Form007CctvAccess.jsx)
  - [frontend/src/components/forms/Form008ExternalDrive.jsx](file:///d:/Project/imh-eform-portal/frontend/src/components/forms/Form008ExternalDrive.jsx)
- **เกณฑ์การตรวจรับ:**
  - สร้างคำขอใหม่แล้วเปิดดูหน้าพิมพ์เอกสาร → ต้องไม่มีชื่อ CEO หรือเจ้าหน้าที่ไอที และไม่มีตราประทับสีเขียว "อนุมัติดิจิทัล" ปรากฏเด็ดขาด

---

### 1.3 [F3] ป้องกัน Silent LocalStorage Fallback เมื่อ API ล้มเหลว
- **ปัญหา:** ระบบเดิมเมื่อเรียก API แล้วเกิดข้อผิดพลาด (เช่น เน็ตหลุด หรือ Backend ดับ) โค้ดจะแอบเขียนข้อมูลลง `localStorage` แล้วแสดง Toast หลอกผู้ใช้ว่า "บันทึกสำเร็จเรียบร้อยแล้ว"
- **สถานะปัจจุบัน:** ✅ **ดำเนินการแล้ว** ใน Working Tree
  - นำฟังก์ชัน `runMutation` เข้ามาจัดการ Error อย่างเป็นระบบ
  - หาก API พัง จะส่ง Error ให้ผู้ใช้ทราบทันที และไม่เขียนข้อมูลคำขอใหม่ลง `localStorage`
- **เกณฑ์การตรวจรับ:**
  - ปิด Backend ชั่วคราว แล้วกดยื่นคำขอ → หน้าจอต้องแจ้งเตือนสีแดงว่าบันทึกล้มเหลว และไม่มีข้อมูลค้างในตาราง

---

### 1.4 [F4] แก้ไขปัญหาชื่อผู้ยื่น Form 001 ตกหล่นเป็น "ผู้ขอใช้งาน"
- **ปัญหา:** ฟอร์ม 001 ใช้ฟิลด์ `firstNameTh` / `lastNameTh` แต่ `FormDetailPage.jsx` คาดหวัง `name` หรือ `employeeName` ทำให้ชื่อผู้ขอในตารางกลายเป็นคำว่า "ผู้ขอใช้งาน"
- **สถานะปัจจุบัน:** ✅ **ดำเนินการแล้ว** ใน Working Tree
  - สร้างโมดูล [frontend/src/utils/requester.js](file:///d:/Project/imh-eform-portal/frontend/src/utils/requester.js) พร้อมฟังก์ชัน `normalizeRequesterName(formData, currentUser)`
  - รองรับชื่อฟิลด์ทุกรูปแบบของทั้ง 8 แบบฟอร์ม
- **เกณฑ์การตรวจรับ:**
  - ยื่น Form 001 → ในหน้า Dashboard และ Audit ตารางต้องแสดงชื่อ-นามสกุลภาษาไทยของผู้ขออย่างถูกต้อง
