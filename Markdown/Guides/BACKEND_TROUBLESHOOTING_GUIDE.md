# คู่มือการแก้ไขปัญหาและการเข้าใช้งานระบบหลังบ้าน (Backend Troubleshooting & Access Guide)
## IMH-IT E-Service Portal (มาตรฐาน ITGC-01 ประจำปี 2569)
### โรงพยาบาล อินเตอร์เมดฯ | บริษัท โรงพยาบาลอินเตอร์เมดฯ จำกัด (มหาชน)

---

## 1. ข้อมูลสถาปัตยกรรมระบบและพอร์ตการทำงาน (System Architecture)

ระบบ **IMH-IT E-Service Portal** แบ่งการทำงานออกเป็น 2 ส่วนหลักที่เชื่อมต่อกันผ่าน REST API:

| ส่วนของระบบ | เทคโนโลยี (Technology) | พอร์ต (Port) | URL สำหรับเข้าใช้งาน |
|:---|:---|:---:|:---|
| **Frontend UI** | Vite 8 + React 19 + Tailwind CSS v4 | **`5173`** | `http://localhost:5173` |
| **Backend API** | Node.js (v20+) + Express 5 | **`5050`** | `http://localhost:5050` |
| **Database Viewer** | Built-in Web DB Viewer (HTML/CSS/JS) | **`5050` / `5173`** | `http://localhost:5050/db` หรือ `http://localhost:5173/db` |
| **Database Engine** | SQLite 3 (ผ่าน `node:sqlite` Built-in) | File-based | `backend/data/imh_it_portal.sqlite` |

> **หมายเหตุการทำ Proxy:**
> ไฟล์ `frontend/vite.config.js` ได้ตั้งค่า Reverse Proxy ไว้ล่วงหน้า:
> - คำขอที่ขึ้นต้นด้วย `/api/*` จะถูกส่งต่อไปยัง `http://127.0.0.1:5050/api/*`
> - คำขอที่ขึ้นต้นด้วย `/db/*` จะถูกส่งต่อไปยัง `http://127.0.0.1:5050/db/*`

---

## 2. คำสั่งเริ่มต้นระบบ (How to Start Services)

### 2.1 รันระบบพร้อมกันทั้ง Frontend + Backend (แนะนำ)
เปิด Terminal ที่โฟลเดอร์รากของโปรเจกต์ (`imh-eform-portal`):
```bash
npm run dev
```
*คำสั่งนี้จะใช้ `concurrently` เปิดทั้ง Backend (`:5050`) และ Frontend (`:5173`) พร้อมกันในหน้าจอเดียว*

### 2.2 รันแยกเฉพาะฝั่ง Backend
หากต้องการดู Log การทำงานของ Backend อย่างละเอียด:
```bash
npm run dev:backend
```
หรือเข้าไปที่โฟลเดอร์ backend:
```bash
cd backend
npm run dev
```

### 2.3 ตรวจสอบสถานะว่า Backend ทำงานอยู่หรือไม่ (Health Check)
เปิดเว็บเบราว์เซอร์หรือใช้คำสั่ง curl:
```bash
curl http://localhost:5050/api/health
```
**ผลลัพธ์ที่ถูกต้อง:**
```json
{
  "status": "ok",
  "database": {
    "status": "connected",
    "dialect": "sqlite"
  },
  "timestamp": "2026-11-19T..."
}
```

---

## 3. รวมวิธีแก้ปัญหาที่พบบ่อย (Troubleshooting Guide)

---

### ปัญหาที่ 1: "npm run dev แล้วแต่ Backend ไม่มา" (Backend ไม่เปิด / หลุด)

#### สาเหตุที่อาจเกิดขึ้น:
1. กระบวนการ (Process) ของ Backend เดิมค้างอยู่ที่พอร์ต `5050` ทำให้โปรแกรมใหม่เปิดพอร์ตไม่ติด (EADDRINUSE)
2. เครื่องไม่ได้รัน `concurrently` หรือรันคำสั่งผิดโฟลเดอร์
3. ไฟล์ฐานข้อมูล SQLite หรือโมดูล npm ในโฟลเดอร์ `backend` ยังไม่ได้ติดตั้ง

#### วิธีแก้ไข:
1. **ตรวจสอบว่ามีโปรแกรมอื่นใช้พอร์ต 5050 อยู่หรือไม่ (บน Windows):**
   ```powershell
   netstat -ano | findstr :5050
   ```
   หากพบแถวข้อมูลที่มีสถานะ `LISTENING` ให้ดูตัวเลข **PID** ที่อยู่ขวาสุด แล้วสั่งปิด:
   ```powershell
   taskkill /F /PID <ตัวเลข_PID>
   ```

2. **เปิด Backend ในหน้าต่าง Terminal แยกต่างหาก:**
   เปิด Terminal อีกหน้าต่าง แล้วสั่ง:
   ```powershell
   cd backend
   npm run dev
   ```
   สังเกตว่ามีข้อความดังนี้ปรากฏขึ้นหรือไม่:
   ```
   [IMH-IT Server] Running on http://localhost:5050 (sqlite)
   ```

3. **ตรวจสอบว่าติดตั้งแพ็กเกจของ Backend ครบถ้วนหรือไม่:**
   ```powershell
   cd backend
   npm install
   ```

---

### ปัญหาที่ 2: เข้าสู่ระบบไม่ได้ / ขึ้น "รหัสพนักงานหรือรหัสผ่านไม่ถูกต้อง"

#### ข้อมูลบัญชีเริ่มต้นในระบบที่สามารถใช้ล็อกอินได้ทันที:

| รหัสผู้ใช้งาน / รหัสพนักงาน (Username/EmpCode) | อีเมล (Email) | รหัสผ่าน (Password) | บทบาทสิทธิ์ (Role) | ตำแหน่งงาน |
|:---|:---|:---|:---:|:---|
| **`admin`** | `admin@intermed.co.th` | **`admin1234`** หรือ **`Imh@2569`** | `ADMIN` | ผู้ดูแลระบบสูงสุด |
| **`IMH-5012`** | `siriporn.b@intermed.co.th` | **`Imh@2569`** | `REQUESTER` | เจ้าหน้าที่การเงิน (ผู้ขอ) |
| **`IMH-4022`** | `somchai.w@intermed.co.th` | **`Imh@2569`** | `DEPT_HEAD` | หัวหน้าแผนกแลบ |
| **`IMH-IT-03`** | `thanakrit.s@intermed.co.th` | **`Imh@2569`** | `IT_OFFICER` | เจ้าหน้าที่ฝ่ายไอที |
| **`IMH-EXEC-01`** | `sithiwat.k@intermed.co.th` | **`Imh@2569`** | `IT_MANAGER` | ผู้จัดการ IT / ผู้บริหาร |

#### วิธีแก้ไขเมื่อต้องการรีเซ็ตรหัสผ่าน Admin:
หากต้องการสร้างบัญชีหรือตั้งรหัสผ่าน Admin ใหม่อย่างรวดเร็ว ให้รันสคริปต์:
```powershell
node backend/src/scripts/seedAdmin.js
```
*สคริปต์นี้จะอัปเดตบัญชี `admin` ให้สามารถเข้าสู่ระบบด้วยรหัสผ่าน `admin1234` หรือ `Imh@2569` ได้ทันที*

#### วิธีรีเซ็ตฐานข้อมูลเริ่มต้นใหม่ทั้งหมด (Factory Reset DB):
หากต้องการล้างข้อมูลและเริ่มต้นฐานข้อมูล SQLite ใหม่ทั้งหมด (17 ตารางตามเกณฑ์ ITGC-01):
```powershell
npm run db:init
npm run db:check
```

---

### ปัญหาที่ 3: วิธีเข้าใช้งานหน้าจัดการฐานข้อมูล (Web DB Viewer - `/db`)

#### 1. เข้าผ่าน Web Browser:
- เข้าสู่ระบบโดยตรงที่: **`http://localhost:5050/db`**
- หรือเข้าผ่าน Vite Proxy: **`http://localhost:5173/db`**

#### 2. การล็อกอินเข้าหน้า `/db`:
- หน้านี้มีระบบความปลอดภัยตรวจสอบสิทธิ์ (Security Guard) ตามมาตรฐาน ITGC-01
- **ต้องล็อกอินด้วยผู้ใช้ที่มีสิทธิ์ระดับ IT เท่านั้น** เช่น:
  - ชื่อผู้ใช้: **`admin`**
  - รหัสผ่าน: **`admin1234`** หรือ **`Imh@2569`**

#### 3. ความสามารถของหน้า Web DB Viewer:
- ดูข้อมูลตารางทั้งหมด 19 ตาราง (รวมแบบฟอร์ม 001 - 008, ทรัพย์สิน IT, ผู้ใช้งาน, บันทึก F-COM)
- ตารางประวัติการใช้งานระบบ **`audit_trails`** จะถูกล็อกเป็น **Read-Only** (ไม่อนุญาตให้แก้ไขหรือลบ) เพื่อความโปร่งใสตามเกณฑ์ตรวจประเมิน Audit ITGC
- รหัสผ่านทุกช่อง (`password_hash`) จะถูก Mask ซ่อนค่าจริงเพื่อความปลอดภัยตาม PDPA

#### 4. หากต้องการเปิดไฟล์ฐานข้อมูลด้วยโปรแกรมภายนอก:
สามารถดาวน์โหลดและเปิดโปรแกรม **DB Browser for SQLite** แล้วเปิดไฟล์นี้ได้โดยตรง:
`d:\Project\imh-eform-portal\backend\data\imh_it_portal.sqlite`

---

### ปัญหาที่ 4: ข้อผิดพลาด "Vite Proxy Error: 500" หรือ "ECONNREFUSED"

#### สาเหตุ:
หน้าบ้าน (Frontend) พยายามติดต่อกับ `127.0.0.1:5050` แต่เซิร์ฟเวอร์ Backend ยังไม่พร้อมใช้งาน

#### วิธีแก้ไข:
1. ตรวจสอบไฟล์ `frontend/vite.config.js` ต้องมีค่าดังนี้:
   ```javascript
   server: {
     port: 5173,
     proxy: {
       '/api': {
         target: 'http://127.0.0.1:5050',
         changeOrigin: true,
       },
       '/db': {
         target: 'http://127.0.0.1:5050',
         changeOrigin: true,
       },
     },
   }
   ```
2. รีสตาร์ต Frontend ใหม่:
   กด `Ctrl + C` แล้วรัน `npm run dev` ใหม่อีกครั้ง

---

### ปัญหาที่ 5: เชื่อมต่อ MariaDB Production ไม่ได้ (`ER_NOT_SUPPORTED_AUTH_MODE` หรือ `auth_gssapi`)

#### สาเหตุ:
เมื่อตั้งค่า `DB_CLIENT=mysql` เพื่อเชื่อมต่อกับ MariaDB บนเซิร์ฟเวอร์จริง หากบัญชีผู้ใช้ฐานข้อมูลใช้ปลั๊กอินยืนยันตัวตนแบบ `auth_gssapi` หรือ `unix_socket` ไลบรารี `mysql2` ของ Node.js จะไม่รองรับและแจ้งข้อผิดพลาด `ER_NOT_SUPPORTED_AUTH_MODE` / `auth_gssapi_client` (API จะตอบกลับ `503 DATABASE_UNAVAILABLE`)

#### วิธีแก้ไข:
1. **เปลี่ยนบัญชีผู้ใช้ MariaDB ให้ใช้ `mysql_native_password`** (รันด้วยสิทธิ์ `root` ของ MariaDB):
   ```sql
   ALTER USER 'imh_app'@'%'
     IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');
   ALTER USER 'imh_app'@'localhost'
     IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');
   FLUSH PRIVILEGES;
   ```
   หรือใช้สคริปต์สำเร็จรูปที่เตรียมไว้ในโปรเจกต์ (แก้ไขรหัสผ่านก่อนรัน):
   ```bash
   mariadb -u root -p < backend/sql/mariadb-auth-setup.sql
   ```
2. **ตรวจสอบปลั๊กอินของบัญชีผู้ใช้:**
   ```sql
   SELECT User, Host, plugin FROM mysql.user WHERE User = 'imh_app';
   ```
   ค่าในคอลัมน์ `plugin` ต้องเป็น `mysql_native_password`
3. **ทดสอบการเชื่อมต่อจาก Backend:**
   ```bash
   npm run db:check
   ```
4. **หากใช้งานผ่าน Docker Compose สำหรับ Production (MariaDB 11):**
   ```bash
   docker compose -f docker-compose.mariadb.yml up -d --build
   ```

---

## 4. รายการคำสั่งลัดที่มีประโยชน์ (Useful NPM Commands)

| คำสั่ง | ตำแหน่งที่รัน | หน้าที่การทำงาน |
|:---|:---:|:---|
| `npm run dev` | root | รันทั้ง Frontend และ Backend พร้อมกัน |
| `npm run dev:backend` | root | รันเฉพาะ Backend API (Port 5050) |
| `npm run dev:frontend` | root | รันเฉพาะ Frontend Vite (Port 5173) |
| `npm run test:backend` | root | ทดสอบระบบ API หลังบ้านทั้งหมด (25 Test Cases) |
| `npm run build:frontend` | root | ตรวจสอบการคอมไพล์และ Build Frontend |
| `npm run db:init` | root | สร้างตารางฐานข้อมูล SQLite และ Seed ข้อมูลตั้งต้นใหม่ |
| `npm run db:check` | root | ตรวจสอบความถูกต้องของตารางทั้งหมดในฐานข้อมูล |

---

## 5. สรุป Checklist ด่วน 3 ขั้นตอนก่อนใช้งาน

1. **เปิดเซิร์ฟเวอร์:** รัน `npm run dev` ตรวจสอบให้แน่ใจว่าเห็น `Running on http://localhost:5050`
2. **ทดสอบ API:** เปิด `http://localhost:5050/api/health` ดูว่า `status: "ok"`
3. **ล็อกอินเข้าสู่ระบบ:** เปิด `http://localhost:5173` ล็อกอินด้วย `admin` / `admin1234` หรือ `IMH-5012` / `Imh@2569`
