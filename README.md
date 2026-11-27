# IMH-IT E-Service Portal (ระบบแบบฟอร์มอิเล็กทรอนิกส์ด้านไอที)

**โรงพยาบาล อินเตอร์เมดฯ (Intermed Hospital)**  
**มาตรฐานการควบคุมทั่วไปด้านเทคโนโลยีสารสนเทศ (ITGC-01 ประจำปี 2569)**

---

## 📌 ภาพรวมโครงการ (Project Overview)

ระบบ **IMH-IT E-Service Portal** พัฒนาขึ้นเพื่อแปลงแบบฟอร์มเอกสารของฝ่ายบริหารสารสนเทศ (IT Department) จำนวน 8 ฉบับ จากรูปแบบเอกสาร Microsoft Word (.docx) เดิม ให้เป็นระบบ Web Portal ออนไลน์แบบรวมศูนย์ รองรับ:
1. การยื่นคำขอ อนุมัติ และติดตามสถานะทางอิเล็กทรอนิกส์
2. การจัดหน้าพิมพ์เอกสาร A4 / Export PDF ที่ตรงตามฟอร์มทางการของโรงพยาบาลเป๊ะๆ เพื่อใช้ส่งตรวจ Audit ITGC
3. การบันทึกและสืบค้นข้อมูลใน Audit Tracker พร้อมระเบียบปฏิบัติความปลอดภัยสารสนเทศ และ PDPA
4. สถาปัตยกรรมระดับ Enterprise: สถาปัตยกรรมแยก Frontend (React + Tailwind CSS) และ Backend (Express.js + MariaDB/MySQL)

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```text
imh-eform-portal/
├── frontend/               # Frontend Client (React 19, Vite, Tailwind CSS v4)
│   ├── src/
│   │   ├── components/     # UI Components (forms 001-008, layout, common)
│   │   ├── pages/          # Pages (Dashboard, Catalog, Detail, Audit Tracker)
│   │   ├── data/           # Master Data & Mock Data
│   │   └── utils/          # Storage utilities & API client
│   ├── public/             # Static Assets
│   ├── package.json
│   └── vite.config.js
│
├── backend/                # Backend API Server (Node.js / Express 5 + mysql2)
│   ├── sql/
│   │   └── schema.sql      # MariaDB / MySQL 8.0+ Database Schema (17 ตาราง)
│   ├── src/
│   │   ├── config/         # Environment & MySQL connection pool
│   │   ├── constants/      # Form codes, statuses, roles, workflow steps
│   │   ├── controllers/    # HTTP request handlers
│   │   ├── middlewares/    # Actor context, error handler, 404
│   │   ├── repositories/   # SQL queries for master, assets, forms 001-008, workflow, audit
│   │   ├── routes/         # Express API routes
│   │   ├── scripts/        # DB init (`initDb.js`) & health check (`checkDb.js`)
│   │   ├── services/       # Business logic & ITGC workflow/signature rules
│   │   ├── utils/          # Password/HMAC hashing, dates, ID generator
│   │   ├── app.js          # Express app setup
│   │   └── server.js       # Express server entry point
│   ├── tests/              # Unit & API tests (`node --test`)
│   ├── .env.example
│   └── package.json
│
├── package.json            # Root workspaces configuration
└── README.md
```

---

## 📋 รายการแบบฟอร์มมาตรฐาน 8 ฉบับ (Form Catalog)

| รหัสฟอร์ม        | ชื่อแบบฟอร์ม                                   | วัตถุประสงค์และการใช้งาน                                                                  |
| -------------- | ------------------------------------------- | ------------------------------------------------------------------------------------- |
| **IMH-IT-001** | แบบฟอร์มขอใช้งาน Computer และ User Password   | ขอเปิดบัญชีผู้ใช้, อีเมล, สิทธิ์อินเทอร์เน็ต, PC, Notebook, VPN, Smart Health                      |
| **IMH-IT-002** | แบบฟอร์มการแจ้งซ่อม และแก้ไขปัญหาต่าง ๆ           | แจ้งปัญหาคอมพิวเตอร์ โปรแกรมโรงพยาบาล เน็ตเวิร์ก โทรศัพท์ และบันทึกผลซ่อม/ส่งเคลม                  |
| **IMH-IT-003** | แบบฟอร์มร้องขอดำเนินการด้าน IT (IT Request Form) | ขอซื้ออุปกรณ์, ติดตั้งโปรแกรม, ขอสิทธิ์ระบบ พร้อมความเห็น IT และผู้บริหารอนุมัติ                        |
| **IMH-IT-004** | แบบฟอร์มรับ-คืนทรัพย์สินอุปกรณ์ไอทีของบริษัท           | บันทึกการส่งมอบและรับคืน Notebook/PC อุปกรณ์ต่อพ่วง พร้อมตาราง Serial No. และสภาพเครื่อง          |
| **IMH-IT-005** | แบบฟอร์มการ RESET PASSWORD                   | ขอกู้คืนรหัสผ่าน AD, Email, VPN, Smart Health พร้อมระบบ Password Masking ตามเกณฑ์ ITGC       |
| **IMH-IT-006** | แบบฟอร์มการทำลายสื่อบันทึกข้อมูล (Media Disposal)   | ขออนุมัติทำลาย HDD, SSD, Flash Drive (เจาะรู/บดทำลาย หรือ Data Wiping ตามมาตรฐาน)            |
| **IMH-IT-007** | แบบฟอร์มการโอนย้ายข้อมูล (Data Transfer Form)   | บันทึกขอโอนย้ายข้อมูลสำคัญระหว่างอุปกรณ์/ระบบ สอดคล้องกับ พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล                |
| **IMH-IT-008** | การตรวจสอบและดูแลรักษาคอมพิวเตอร์ในองค์กร        | Checklist ตรวจเช็คสภาพเครื่องประจำรอบ 10 รายการ (OS, AD, Winspeed, Smart Health, ไดรฟ์ Z:) |

---

## 🚀 วิธีการรันใช้งาน (Getting Started)

### 1. เข้าสู่โฟลเดอร์โปรเจกต์
```bash
cd D:\Src\imh-eform-portal
```

### 2. รัน Frontend (เปิดหน้าเว็บทันที)
```bash
npm run dev
# หรือ cd frontend && npm run dev
```
เปิดเบราว์เซอร์ไปที่: `http://localhost:5173`

### 3. ตั้งค่าและรัน Backend API
```bash
cp backend/.env.example backend/.env
npm run db:check
npm run db:init
npm run dev:backend
npm run test:backend
```

### 4. Build Production
```bash
npm run build:frontend
```
