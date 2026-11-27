const { query } = require('../config/db');
const { hashSecretIfProvided } = require('../utils/crypto');

async function seedAdmin() {
  try {
    // 1. Clean up temporary test accounts
    await query("DELETE FROM employees WHERE emp_code LIKE 'TEST-EMP-%'");

    // 2. Check if admin already exists
    const existing = await query(
      "SELECT id, emp_code, username, email FROM employees WHERE username = 'admin' OR emp_code = 'ADMIN-01' OR email = 'admin@intermed.co.th'"
    );

    if (existing.length > 0) {
      console.log('Admin already exists in DB:', existing);
      return existing[0];
    }

    // 3. Get ADMIN role id and IT department id
    const roleRows = await query("SELECT id FROM roles WHERE role_code = 'ADMIN' LIMIT 1");
    const deptRows = await query("SELECT id FROM departments WHERE code = 'IT' LIMIT 1");

    const roleId = roleRows[0]?.id || 13;
    const deptId = deptRows[0]?.id || 10;

    // Default password 'admin1234' (also accepts 'Imh@2569')
    const passwordHash = await hashSecretIfProvided('admin1234');

    const insertSql = `
      INSERT INTO employees (
        emp_code,
        username,
        password_hash,
        title,
        first_name_th,
        last_name_th,
        nickname,
        first_name_en,
        last_name_en,
        position,
        department_id,
        phone,
        email,
        role_id,
        is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `;

    const params = [
      'ADMIN-01',
      'admin',
      passwordHash,
      'นาย',
      'ผู้ดูแลระบบ',
      'ฝ่ายสารสนเทศ',
      'แอดมิน',
      'System',
      'Administrator',
      'ผู้ดูแลระบบสารสนเทศ (System Admin)',
      deptId,
      '02-123-4500',
      'admin@intermed.co.th',
      roleId,
    ];

    await query(insertSql, params);
    console.log('Successfully created user admin!');

    const created = await query(`
      SELECT 
        e.id, 
        e.emp_code, 
        e.username, 
        e.title, 
        e.first_name_th, 
        e.last_name_th, 
        e.position,
        r.role_code, 
        r.role_name_th, 
        d.name_th as department_name,
        e.email
      FROM employees e 
      JOIN roles r ON r.id = e.role_id 
      JOIN departments d ON d.id = e.department_id 
      WHERE e.username = 'admin'
    `);

    console.log('Admin account details:', created[0]);
    return created[0];
  } catch (err) {
    console.error('Error seeding admin:', err);
    throw err;
  }
}

if (require.main === module) {
  seedAdmin().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = { seedAdmin };
