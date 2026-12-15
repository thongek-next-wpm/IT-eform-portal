const EXACT_EN_MESSAGES = {
  'กรุณากรอกชื่อผู้ใช้ (หรือรหัสพนักงาน) และรหัสผ่าน': 'Please enter your username (or employee code) and password',
  'ไม่พบรหัสพนักงานหรือชื่อผู้ใช้ (User) นี้ หรือรหัสผ่านไม่ถูกต้อง': 'Employee code / username not found or password is incorrect',
  'รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง': 'Incorrect password. Please try again',
  'รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง (หรือบัญชีนี้ยังไม่ได้ตั้งรหัสผ่าน)': 'Incorrect password. Please try again (or this account has no password set)',
  'บัญชีนี้ไม่มีสิทธิ์เข้าใช้งานระบบหลังบ้าน (กรุณาเปิดสิทธิ์การใช้งานในตารางสิทธิ์ผู้ใช้งาน)': 'This account does not have permission to access the admin backend',
  'กรุณากรอกชื่อผู้ใช้ (User), รหัสผ่าน, ชื่อ และนามสกุลให้ครบถ้วน': 'Please fill in username, password, first name, and last name',
  'ไม่พบข้อมูลพนักงาน': 'Employee not found',
  'ไม่พบข้อมูลคำขอ': 'Service request not found',
  'รูปแบบ JSON ในคำขอไม่ถูกต้อง': 'Invalid JSON payload in request',
  'ข้อมูลซ้ำกับที่มีอยู่ในฐานข้อมูล': 'Duplicate entry already exists in database',
  'ข้อมูลอ้างอิงไม่ถูกต้องหรือไม่สามารถลบได้เนื่องจากมีรายการที่เชื่อมโยงอยู่': 'Invalid reference or cannot delete because linked records exist',
  'ข้อมูลบางคอลัมน์ห้ามเป็นค่าว่าง (NOT NULL)': 'Required fields cannot be empty (NOT NULL)',
  'ไม่สามารถเชื่อมต่อฐานข้อมูล MariaDB/MySQL ได้ กรุณาตรวจสอบการตั้งค่า .env และสถานะบริการฐานข้อมูล': 'Unable to connect to MariaDB/MySQL database. Please check .env configuration and database service status',
  'ฐานข้อมูล MariaDB ใช้ปลั๊กอินยืนยันตัวตนที่ไม่รองรับ (เช่น auth_gssapi) กรุณาเปลี่ยนบัญชีผู้ใช้ฐานข้อมูลให้ใช้ mysql_native_password (ดู backend/sql/mariadb-auth-setup.sql)': 'MariaDB uses an unsupported authentication plugin (e.g. auth_gssapi). Please switch the database account to mysql_native_password (see backend/sql/mariadb-auth-setup.sql)',
  'เกิดข้อผิดพลาดภายในระบบ': 'Internal server error',
};

const CODE_EN_MESSAGES = {
  INVALID_JSON: 'Invalid JSON payload in request',
  DUPLICATE_ENTRY: 'Duplicate entry already exists in database',
  FOREIGN_KEY_CONSTRAINT: 'Invalid reference or cannot delete because linked records exist',
  NOT_NULL_CONSTRAINT: 'Required fields cannot be empty (NOT NULL)',
  DATABASE_UNAVAILABLE: 'Database connection is currently unavailable',
  INTERNAL_SERVER_ERROR: 'Internal server error',
};

function resolveRequestLang(req) {
  if (!req) return 'th';
  const raw =
    req.query?.lang ||
    req.headers?.['x-lang'] ||
    req.headers?.['accept-language'] ||
    'th';
  const normalized = String(raw).trim().toLowerCase();
  if (normalized.startsWith('en')) return 'en';
  return 'th';
}

function localizeErrorMessage(message, code, lang) {
  if (lang !== 'en') return message;
  if (message && EXACT_EN_MESSAGES[message]) {
    return EXACT_EN_MESSAGES[message];
  }
  if (code && CODE_EN_MESSAGES[code]) {
    return CODE_EN_MESSAGES[code];
  }
  return message;
}

module.exports = {
  resolveRequestLang,
  localizeErrorMessage,
};
