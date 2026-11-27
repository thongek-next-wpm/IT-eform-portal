const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createSqlitePool, setPool, closePool } = require('../src/config/db');
const { createApp } = require('../src/app');
const { ensureAuthBootstrap } = require('../src/services/authBootstrap');

async function startSqliteTestServer() {
  const schemaPath = path.resolve(__dirname, '../sql/schema.sqlite.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const pool = createSqlitePool(':memory:');
  pool.rawDb.exec(schemaSql);
  setPool(pool, 'sqlite');

  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const address = server.address();
  return {
    server,
    pool,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

async function apiFetch(
  baseUrl,
  reqPath,
  { method = 'GET', body = null, role = 'REQUESTER', empCode = null, token = null, cookie = null } = {}
) {
  const headers = { 'content-type': 'application/json', 'x-actor-role': role };
  if (empCode) headers['x-actor-emp-code'] = empCode;
  if (token) headers.authorization = `Bearer ${token}`;
  if (cookie) headers.cookie = cookie;

  const res = await fetch(`${baseUrl}${reqPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json, setCookie: res.headers.get('set-cookie') };
}

test('Real SQLite engine (schema.sqlite.sql): full CRUD, all 8 forms, approvals, assets, constraints, and audit trails', async () => {
  const { server, pool, baseUrl } = await startSqliteTestServer();

  try {
    // 1. Verify all 19 SQLite tables exist with initial seed data
    const tables = pool.rawDb
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all();
    assert.equal(tables.length, 19);

    const bootstrap = await apiFetch(baseUrl, '/api/master/bootstrap');
    assert.equal(bootstrap.status, 200);
    assert.equal(bootstrap.json.data.departments.length, 11);
    assert.equal(bootstrap.json.data.roles.length, 9);
    assert.equal(bootstrap.json.data.employees.length, 6);

    // 2. Duplicate department triggers SQLite UNIQUE -> 409 Conflict
    const dupDept = await apiFetch(baseUrl, '/api/departments', {
      method: 'POST',
      body: { code: 'IT', nameTh: 'แผนกซ้ำ' },
    });
    assert.equal(dupDept.status, 409);

    // 3. Create IT Asset
    const asset = await apiFetch(baseUrl, '/api/assets', {
      method: 'POST',
      role: 'IT_OFFICER',
      empCode: 'IMH-IT-03',
      body: {
        assetCode: 'PC-MKT-08',
        serialNumber: 'SN-HP-8811',
        deviceType: 'PC',
        brand: 'HP',
        model: 'ProDesk 400',
        department: 'แผนกการตลาด',
      },
    });
    assert.equal(asset.status, 201);

    // 4. Create & update & submit & approve all 8 forms (IMH-IT-001 .. IMH-IT-008) against real SQLite!
    const f1Draft = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      role: 'REQUESTER',
      body: {
        formCode: 'IMH-IT-001',
        status: 'DRAFT',
        department: 'แผนกการตลาด',
        formData: {
          requestDate: '2026-11-19',
          startDate: '2026-11-25',
          title: 'น.ส.',
          firstNameTh: 'นภาภรณ์',
          lastNameTh: 'ชัยชนะ',
          empId: 'IMH-6001',
          position: 'เจ้าหน้าที่การตลาด',
          department: 'แผนกการตลาด',
          mobile: '083-999-1122',
          usage: { pc: true, notebook: false, email: true, internet: true, domainUser: true },
        },
      },
    });
    assert.equal(f1Draft.status, 201);
    assert.equal(f1Draft.json.data.id, 'REQ-2569-001');

    // Submit F1 -> Dept Head Approve -> IT Officer Approve with itSetup password -> IT Manager Complete
    const f1Submit = await apiFetch(baseUrl, `/api/requests/${f1Draft.json.data.id}/submit`, { method: 'POST' });
    assert.equal(f1Submit.status, 200);
    assert.equal(f1Submit.json.data.status, 'PENDING_HEAD');

    const f1Head = await apiFetch(baseUrl, `/api/requests/${f1Draft.json.data.id}/approve`, {
      method: 'POST',
      role: 'DEPT_HEAD',
      empCode: 'IMH-4022',
    });
    assert.equal(f1Head.status, 200);
    assert.equal(f1Head.json.data.status, 'PENDING_IT');

    const f1It = await apiFetch(baseUrl, `/api/requests/${f1Draft.json.data.id}/approve`, {
      method: 'POST',
      role: 'IT_OFFICER',
      empCode: 'IMH-IT-03',
      body: {
        formData: {
          itSetup: {
            username: 'napaporn.c',
            passwordMasked: 'Temp@2569',
            pcAssetNo: 'PC-MKT-08',
            vpnRequired: false,
            smartHealthUser: 'MKT_FAH',
            otherNotes: 'Z: Drive granted',
          },
        },
      },
    });
    assert.equal(f1It.status, 200);
    assert.equal(f1It.json.data.status, 'IN_PROGRESS');
    assert.equal(f1It.json.data.formData.usage.pc, true);
    assert.equal(f1It.json.data.formData.itSetup.hasPassword, true);
    assert.equal(f1It.json.data.formData.itSetup.passwordMasked, '••••••••');

    const f1Done = await apiFetch(baseUrl, `/api/requests/${f1Draft.json.data.id}/approve`, {
      method: 'POST',
      role: 'IT_MANAGER',
      empCode: 'IMH-EXEC-01',
    });
    assert.equal(f1Done.status, 200);
    assert.equal(f1Done.json.data.status, 'COMPLETED');

    // Asset PC-MKT-08 should now be assigned to IMH-6001
    const assetAssigned = await apiFetch(baseUrl, '/api/assets/PC-MKT-08');
    assert.equal(assetAssigned.json.data.holderEmpCode, 'IMH-6001');

    // Form 002 Repair (with comma-formatted cost)
    const f2 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: {
        formCode: 'IMH-IT-002',
        status: 'PENDING_HEAD',
        department: 'แผนกห้องปฏิบัติการแลบ',
        formData: {
          problemDescription: 'เครื่องพิมพ์ไม่ดึงกระดาษ',
          itAction: { deviceType: 'Printer', deviceCode: 'PRN-01', cost: '1,500', actualDays: '2' },
        },
      },
    });
    assert.equal(f2.status, 201);
    assert.equal(f2.json.data.formData.itAction.cost, '1500');

    // Form 003 IT Request + multi-step approval syncing form_003_requests columns
    const f3 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: {
        formCode: 'IMH-IT-003',
        status: 'PENDING_HEAD',
        department: 'แผนกบัญชี',
        formData: {
          purposes: { requestAccess: true },
          purposeDetails: 'ขอเปิด VPN ชั่วคราว',
          reasons: 'ตรวจสอบบัญชีประจำปี',
        },
      },
    });
    assert.equal(f3.status, 201);
    await apiFetch(baseUrl, `/api/requests/${f3.json.data.id}/approve`, {
      method: 'POST',
      role: 'DEPT_HEAD',
      body: { comment: 'เห็นชอบ' },
    });
    await apiFetch(baseUrl, `/api/requests/${f3.json.data.id}/approve`, {
      method: 'POST',
      role: 'IT_OFFICER',
      body: { comment: 'ดำเนินการได้' },
    });
    const f3Done = await apiFetch(baseUrl, `/api/requests/${f3.json.data.id}/approve`, {
      method: 'POST',
      role: 'IT_MANAGER',
    });
    assert.equal(f3Done.status, 200);
    assert.equal(f3Done.json.data.formData.approvals.deptHeadApproved, true);
    assert.equal(f3Done.json.data.formData.approvals.itFeasible, true);
    assert.equal(f3Done.json.data.formData.approvals.executiveApproved, true);

    // Form 004 Asset Handover (RETURN clears holder!)
    const f4 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: {
        formCode: 'IMH-IT-004',
        status: 'PENDING_HEAD',
        department: 'แผนกการตลาด',
        formData: {
          transferType: 'return',
          items: [{ no: 1, itemName: 'PC HP', brandModel: 'ProDesk 400', serialNo: 'SN-HP-8811', condition: 'ปกติ' }],
        },
      },
    });
    assert.equal(f4.status, 201);
    await apiFetch(baseUrl, `/api/requests/${f4.json.data.id}/approve`, { method: 'POST', role: 'IT_MANAGER' });
    const assetReturned = await apiFetch(baseUrl, '/api/assets/PC-MKT-08');
    assert.equal(assetReturned.json.data.currentHolderEmpId, null);

    // Form 005 Reset Password + Form 006 Media Disposal + Form 007 Data Transfer + Form 008 Checklist
    const f5 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: {
        formCode: 'IMH-IT-005',
        status: 'PENDING_HEAD',
        formData: { username: 'siriporn.b', passwordMasked: 'Reset#99', reason: 'Locked out', targetSystems: { smartHealth: true } },
      },
    });
    assert.equal(f5.status, 201);
    assert.equal(f5.json.data.formData.hasTempPassword, true);

    const f6 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: {
        formCode: 'IMH-IT-006',
        status: 'PENDING_HEAD',
        formData: { reason: 'Bad sectors', destructionMethod: 'physical', serialNo: 'SN-HP-8811', mediaTypes: { hdd: true } },
      },
    });
    assert.equal(f6.status, 201);
    assert.match(f6.json.data.formData.docNo, /^MD-\d{4}-001$/);

    const f7 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: {
        formCode: 'IMH-IT-007',
        status: 'PENDING_HEAD',
        formData: { dataDetails: 'X-Ray backup', storageTypes: { ssd: true } },
      },
    });
    assert.equal(f7.status, 201);
    assert.match(f7.json.data.formData.docNo, /^DT-\d{4}-001$/);

    const f8 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: {
        formCode: 'IMH-IT-008',
        status: 'PENDING_HEAD',
        formData: {
          deviceType: 'PC-MKT-08',
          checkDate: '2026-11-19',
          overallResult: 'NORMAL',
          checklist: [
            { id: 1, title: 'สภาพตัวเครื่องภายนอก', isNormal: true, detail: 'OK' },
            { id: 2, title: 'OS', isNormal: true, detail: 'Windows 11 Pro' },
          ],
        },
      },
    });
    assert.equal(f8.status, 201);
    assert.equal(f8.json.data.formData.checklist.length, 2);

    // Verify list, summary, print export, and audit trails
    const listRes = await apiFetch(baseUrl, '/api/requests?includeDetails=true');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.json.data.length, 8);

    const summary = await apiFetch(baseUrl, '/api/requests/summary');
    assert.equal(summary.status, 200);
    assert.equal(summary.json.data.total, 8);
    assert.equal(summary.json.data.completed, 3);

    const printRes = await apiFetch(baseUrl, `/api/requests/${f1Done.json.data.id}/print-export`, { method: 'POST' });
    assert.equal(printRes.status, 200);

    const auditsDenied = await apiFetch(baseUrl, '/api/audit-trails', {
      role: 'REQUESTER',
      empCode: 'IMH-5012',
    });
    assert.equal(auditsDenied.status, 403);

    const audits = await apiFetch(baseUrl, '/api/audit-trails', {
      role: 'IT_MANAGER',
      empCode: 'IMH-EXEC-01',
    });
    assert.equal(audits.status, 200);
    assert.ok(audits.json.data.some((a) => a.actionType === 'PRINT_EXPORT'));

    // Verify built-in Web DB Viewer (/db) with Login Gate + User & Password CRUD
    const dbHtmlRes = await fetch(`${baseUrl}/db`);
    assert.equal(dbHtmlRes.status, 200);
    const dbHtmlText = await dbHtmlRes.text();
    assert.match(dbHtmlText, /จัดการฐานข้อมูล IMH-IT/);
    assert.match(dbHtmlText, /เข้าสู่ระบบหลังบ้าน IMH-IT/);

    const dbCssRes = await fetch(`${baseUrl}/db/styles.css`);
    assert.equal(dbCssRes.status, 200);
    const dbJsRes = await fetch(`${baseUrl}/db/app.js`);
    assert.equal(dbJsRes.status, 200);

    // Unauthenticated access to /db/api/* is rejected (401)
    const unauthTables = await apiFetch(baseUrl, '/db/api/tables');
    assert.equal(unauthTables.status, 401);

    // Non-IT role cannot log into /db (403)
    const requesterDbLogin = await apiFetch(baseUrl, '/db/api/auth/login', {
      method: 'POST',
      body: { identifier: 'siriporn', password: 'imh1234' },
    });
    assert.equal(requesterDbLogin.status, 403);

    // Admin logs into /db and receives session cookie & token
    const adminDbLogin = await apiFetch(baseUrl, '/db/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'admin1234' },
    });
    assert.equal(adminDbLogin.status, 200);
    assert.ok(adminDbLogin.json.data.token);
    assert.ok(adminDbLogin.setCookie);
    const dbCookie = adminDbLogin.setCookie.split(';')[0];

    const dbAuthMe = await apiFetch(baseUrl, '/db/api/auth/me', { cookie: dbCookie });
    assert.equal(dbAuthMe.status, 200);
    assert.equal(dbAuthMe.json.data.user.username, 'admin');

    const dbLookups = await apiFetch(baseUrl, '/db/api/lookups', { cookie: dbCookie });
    assert.equal(dbLookups.status, 200);
    assert.equal(Array.isArray(dbLookups.json.data.department_id), true);
    assert.equal(Array.isArray(dbLookups.json.data.role_id), true);

    const dbTables = await apiFetch(baseUrl, '/db/api/tables', { cookie: dbCookie });
    assert.equal(dbTables.status, 200);
    assert.equal(dbTables.json.data.tables.length, 18);

    const dbEmployees = await apiFetch(baseUrl, '/db/api/tables/employees', { cookie: dbCookie });
    assert.equal(dbEmployees.status, 200);
    const adminEmpRow = dbEmployees.json.data.rows.find((r) => r.username === 'admin');
    assert.ok(adminEmpRow);
    assert.equal(adminEmpRow.password_hash, '[HASHED ••••••]');

    // Create a user with User & Password via /db and verify login works
    const createEmpViaDb = await apiFetch(baseUrl, '/db/api/tables/employees/rows', {
      method: 'POST',
      cookie: dbCookie,
      body: {
        values: {
          emp_code: 'IMH-TEST-99',
          username: 'testuser99',
          password_hash: 'SecretPass99',
          title: 'นาย',
          first_name_th: 'ทดสอบ',
          last_name_th: 'รหัสผ่าน',
          position: 'เจ้าหน้าที่ทดสอบ',
          department_id: 10,
          role_id: 1,
          is_active: 1,
        },
      },
    });
    assert.equal(createEmpViaDb.status, 201);

    const loginCreatedUser = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'testuser99', password: 'SecretPass99' },
    });
    assert.equal(loginCreatedUser.status, 200);
    assert.equal(loginCreatedUser.json.data.user.empCode, 'IMH-TEST-99');
    assert.equal(loginCreatedUser.json.data.user.accountStatus, 'ACTIVE');
    assert.equal(loginCreatedUser.json.data.user.mustChangePassword, true);
    const createdUserCookie = loginCreatedUser.setCookie;

    // Mark created employee as RESIGNED via /db -> auto-syncs is_active=0, blocks login & active session
    const createdEmpList = await apiFetch(baseUrl, '/db/api/tables/employees', { cookie: dbCookie });
    const createdEmpRow = createdEmpList.json.data.rows.find((r) => r.username === 'testuser99');
    assert.ok(createdEmpRow);

    const markResignedRes = await apiFetch(baseUrl, `/db/api/tables/employees/rows/${createdEmpRow.id}`, {
      method: 'PUT',
      cookie: dbCookie,
      body: { values: { account_status: 'RESIGNED', is_active: 1 } },
    });
    assert.equal(markResignedRes.status, 200);

    const resignedFilterRes = await apiFetch(
      baseUrl,
      '/db/api/tables/employees?accountStatus=RESIGNED',
      { cookie: dbCookie }
    );
    assert.equal(resignedFilterRes.status, 200);
    assert.equal(resignedFilterRes.json.data.rows.length, 1);
    assert.equal(resignedFilterRes.json.data.rows[0].username, 'testuser99');
    assert.equal(resignedFilterRes.json.data.rows[0].is_active, 0);
    assert.equal(resignedFilterRes.json.data.filterCounts.RESIGNED, 1);
    assert.equal(resignedFilterRes.json.data.filterCounts.ACTIVE, 7);
    assert.equal(resignedFilterRes.json.data.filterCounts.ALL, 8);

    // Master API also supports filtering employees by accountStatus=RESIGNED
    const apiResignedList = await apiFetch(baseUrl, '/api/employees?accountStatus=RESIGNED');
    assert.equal(apiResignedList.status, 200);
    assert.equal(apiResignedList.json.data.length, 1);
    assert.equal(apiResignedList.json.data[0].username, 'testuser99');
    assert.equal(apiResignedList.json.data[0].accountStatus, 'RESIGNED');
    assert.equal(apiResignedList.json.data[0].accountStatusLabel, 'ลาออกแล้ว');
    assert.equal(apiResignedList.json.data[0].isActive, false);

    const blockedResignedLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'testuser99', password: 'SecretPass99' },
    });
    assert.equal(blockedResignedLogin.status, 403);
    assert.ok(blockedResignedLogin.json.error.message.includes('ลาออกแล้ว'));

    const oldSessionRes = await apiFetch(baseUrl, '/api/auth/me', { cookie: createdUserCookie });
    assert.equal(oldSessionRes.status, 401);

    // Bootstrap hides resigned employee while retaining historical record in /db
    const bootstrapAfterResign = await apiFetch(baseUrl, '/api/master/bootstrap');
    assert.equal(
      bootstrapAfterResign.json.data.employees.some((e) => e.username === 'testuser99'),
      false
    );

    // Self-disable guard: admin cannot disable or mark self resigned
    const selfDisableBlock = await apiFetch(
      baseUrl,
      `/db/api/tables/employees/rows/${adminEmpRow.id}`,
      {
        method: 'PUT',
        cookie: dbCookie,
        body: { values: { account_status: 'RESIGNED' } },
      }
    );
    assert.equal(selfDisableBlock.status, 400);

    // Reactivate via ACTIVE, then test SUSPENDED via legacy is_active=0 toggle
    const reactivateRes = await apiFetch(baseUrl, `/db/api/tables/employees/rows/${createdEmpRow.id}`, {
      method: 'PUT',
      cookie: dbCookie,
      body: { values: { account_status: 'ACTIVE' } },
    });
    assert.equal(reactivateRes.status, 200);

    const suspendLegacyRes = await apiFetch(baseUrl, `/db/api/tables/employees/rows/${createdEmpRow.id}`, {
      method: 'PUT',
      cookie: dbCookie,
      body: { values: { is_active: 0 } },
    });
    assert.equal(suspendLegacyRes.status, 200);

    const suspendedFilterRes = await apiFetch(
      baseUrl,
      '/db/api/tables/employees?accountStatus=SUSPENDED',
      { cookie: dbCookie }
    );
    assert.equal(suspendedFilterRes.status, 200);
    assert.equal(suspendedFilterRes.json.data.rows.length, 1);
    assert.equal(suspendedFilterRes.json.data.rows[0].account_status, 'SUSPENDED');

    const blockedSuspendedLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'testuser99', password: 'SecretPass99' },
    });
    assert.equal(blockedSuspendedLogin.status, 403);
    assert.ok(blockedSuspendedLogin.json.error.message.includes('ระงับการใช้งานชั่วคราว'));

    // Bulk File Import (/db/api/tables/:table/import) for departments and employees with Thai headers
    const importDeptsRes = await apiFetch(baseUrl, '/db/api/tables/departments/import', {
      method: 'POST',
      cookie: dbCookie,
      body: {
        rows: [
          { 'รหัสย่อ': 'OPD', 'ชื่อภาษาไทย': 'แผนกผู้ป่วยนอก', 'ฝ่าย / สายงาน': 'สายงานการพยาบาล' },
          { 'รหัสย่อ': 'MKT', 'ชื่อภาษาไทย': 'แผนกการตลาดและสื่อสาร', 'ฝ่าย / สายงาน': 'สายงานพัฒนาธุรกิจ' },
        ],
      },
    });
    assert.equal(importDeptsRes.status, 201);
    assert.equal(importDeptsRes.json.data.insertedCount, 1);
    assert.equal(importDeptsRes.json.data.updatedCount, 1);

    const importEmpsRes = await apiFetch(baseUrl, '/db/api/tables/employees/import', {
      method: 'POST',
      cookie: dbCookie,
      body: {
        rows: [
          {
            'รหัสพนักงาน': '168099',
            'ชื่อผู้ใช้ (User)': 'Somsak.K',
            'รหัสผ่าน (Password)': 'Intermed01',
            'คำนำหน้า': 'นาย',
            'ชื่อ (ไทย)': 'สมศักดิ์',
            'นามสกุล (ไทย)': 'เกียรติขจร',
            'ตำแหน่ง': 'เจ้าหน้าที่การตลาด',
            'แผนก': 'แผนกผู้ป่วยนอก',
            'สิทธิ์ผู้ใช้งาน': 'พนักงานทั่วไป',
            'สถานะบัญชี': 'ใช้งานปกติ',
          },
        ],
      },
    });
    assert.equal(importEmpsRes.status, 201);
    assert.equal(importEmpsRes.json.data.insertedCount, 1);

    const importedEmpLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'Somsak.K', password: 'Intermed01' },
    });
    assert.equal(importedEmpLogin.status, 200);
    assert.equal(importedEmpLogin.json.data.user.empCode, '168099');
    assert.equal(importedEmpLogin.json.data.user.department, 'แผนกผู้ป่วยนอก');

    const dbF1 = await apiFetch(baseUrl, '/db/api/tables/form_001_accounts', { cookie: dbCookie });
    assert.equal(dbF1.status, 200);
    assert.equal(dbF1.json.data.rows.length, 1);
    assert.equal(dbF1.json.data.rows[0].it_password_hash, '[HASHED ••••••]');

    const dbBadTable = await apiFetch(baseUrl, '/db/api/tables/sqlite_master', { cookie: dbCookie });
    assert.equal(dbBadTable.status, 400);

    // /db CRUD: Insert -> Update -> Delete on departments
    const dbInsert = await apiFetch(baseUrl, '/db/api/tables/departments/rows', {
      method: 'POST',
      cookie: dbCookie,
      body: { values: { code: 'TESTD', name_th: 'แผนกทดสอบ', division: 'ทดสอบ' } },
    });
    assert.equal(dbInsert.status, 201);
    assert.ok(dbInsert.json.data.insertId > 11);

    const dbUpdate = await apiFetch(baseUrl, `/db/api/tables/departments/rows/${dbInsert.json.data.insertId}`, {
      method: 'PUT',
      cookie: dbCookie,
      body: { values: { name_th: 'แผนกทดสอบแก้ไข', division: null } },
    });
    assert.equal(dbUpdate.status, 200);
    assert.equal(dbUpdate.json.data.affectedRows, 1);

    const dbDeptsAfter = await apiFetch(baseUrl, '/db/api/tables/departments', { cookie: dbCookie });
    const updatedDeptRow = dbDeptsAfter.json.data.rows.find((r) => r.id === dbInsert.json.data.insertId);
    assert.equal(updatedDeptRow.name_th, 'แผนกทดสอบแก้ไข');
    assert.equal(updatedDeptRow.division, null);

    const dbDelete = await apiFetch(baseUrl, `/db/api/tables/departments/rows/${dbInsert.json.data.insertId}`, {
      method: 'DELETE',
      cookie: dbCookie,
    });
    assert.equal(dbDelete.status, 200);
    assert.equal(dbDelete.json.data.deleted, true);

    // Deleting a referenced department triggers FK error cleanly (400)
    const dbDeleteFk = await apiFetch(baseUrl, '/db/api/tables/departments/rows/5', {
      method: 'DELETE',
      cookie: dbCookie,
    });
    assert.equal(dbDeleteFk.status, 400);

    // Updating form_001_accounts with masked placeholder preserves existing bcrypt hash
    const rawHashBefore = pool.rawDb
      .prepare('SELECT it_password_hash FROM form_001_accounts WHERE request_id = ?')
      .get('REQ-2569-001').it_password_hash;
    const dbUpdF1 = await apiFetch(baseUrl, '/db/api/tables/form_001_accounts/rows/REQ-2569-001', {
      method: 'PUT',
      cookie: dbCookie,
      body: { values: { it_password_hash: '[HASHED ••••••]', it_notes: 'Updated via /db' } },
    });
    assert.equal(dbUpdF1.status, 200);
    const rawHashAfter = pool.rawDb
      .prepare('SELECT it_password_hash, it_notes FROM form_001_accounts WHERE request_id = ?')
      .get('REQ-2569-001');
    assert.equal(rawHashAfter.it_password_hash, rawHashBefore);
    assert.equal(rawHashAfter.it_notes, 'Updated via /db');

    // audit_trails is read-only and includes actor identity + DB_INSERT/DB_UPDATE/DB_DELETE logs
    const dbAuditRes = await apiFetch(baseUrl, '/db/api/tables/audit_trails', { cookie: dbCookie });
    assert.equal(dbAuditRes.status, 200);
    assert.equal(dbAuditRes.json.data.readOnly, true);
    const dbInsertLog = dbAuditRes.json.data.rows.find((r) => r.action_type === 'DB_INSERT');
    assert.ok(dbInsertLog);
    assert.equal(dbInsertLog.actor_username, 'admin');

    const auditInsertBlock = await apiFetch(baseUrl, '/db/api/tables/audit_trails/rows', {
      method: 'POST',
      cookie: dbCookie,
      body: { values: { action_type: 'FAKE' } },
    });
    assert.equal(auditInsertBlock.status, 403);

    const auditUpdateBlock = await apiFetch(baseUrl, `/db/api/tables/audit_trails/rows/${dbInsertLog.id}`, {
      method: 'PUT',
      cookie: dbCookie,
      body: { values: { action_type: 'FAKE' } },
    });
    assert.equal(auditUpdateBlock.status, 403);

    const auditDeleteBlock = await apiFetch(baseUrl, `/db/api/tables/audit_trails/rows/${dbInsertLog.id}`, {
      method: 'DELETE',
      cookie: dbCookie,
    });
    assert.equal(auditDeleteBlock.status, 403);

    // Editing own ADMIN password in /db STILL forces must_change_password=1, blocks /db/api/tables until changed, and closes admin1234/Imh@2569 bypass
    const adminSelfResetViaDb = await apiFetch(baseUrl, `/db/api/tables/employees/rows/${adminEmpRow.id}`, {
      method: 'PUT',
      cookie: dbCookie,
      body: { values: { password_hash: 'TempAdminReset99', must_change_password: 0 } },
    });
    assert.equal(adminSelfResetViaDb.status, 200);

    const adminLoginAfterReset = await apiFetch(baseUrl, '/db/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'TempAdminReset99' },
    });
    assert.equal(adminLoginAfterReset.status, 200);
    assert.equal(adminLoginAfterReset.json.data.user.mustChangePassword, true);
    const adminResetCookie = adminLoginAfterReset.setCookie.split(';')[0];

    // Old admin1234 and Imh@2569 must NOT work anymore
    const oldAdminPwFail = await apiFetch(baseUrl, '/db/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'admin1234' },
    });
    assert.equal(oldAdminPwFail.status, 401);
    const defaultPwBypassFail = await apiFetch(baseUrl, '/db/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'Imh@2569' },
    });
    assert.equal(defaultPwBypassFail.status, 401);

    // /db data access is blocked until password is changed
    const blockedDbTables = await apiFetch(baseUrl, '/db/api/tables', { cookie: adminResetCookie });
    assert.equal(blockedDbTables.status, 403);
    assert.equal(blockedDbTables.json.error.code, 'PASSWORD_CHANGE_REQUIRED');

    const adminForceChg = await apiFetch(baseUrl, '/db/api/auth/change-password', {
      method: 'POST',
      cookie: adminResetCookie,
      body: { newPassword: 'AdminFinalPass#2026' },
    });
    assert.equal(adminForceChg.status, 200);
    assert.equal(adminForceChg.json.data.user.mustChangePassword, false);

    const allowedDbTables = await apiFetch(baseUrl, '/db/api/tables', { cookie: adminResetCookie });
    assert.equal(allowedDbTables.status, 200);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  }
});

test('ensureAuthBootstrap safely upgrades legacy SQLite schema without username/password_hash', async () => {
  const pool = createSqlitePool(':memory:');
  pool.rawDb.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE departments (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE, name_th TEXT NOT NULL);
    CREATE TABLE roles (id INTEGER PRIMARY KEY AUTOINCREMENT, role_code TEXT NOT NULL UNIQUE, role_name_th TEXT NOT NULL);
    CREATE TABLE employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      emp_code TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      first_name_th TEXT NOT NULL,
      last_name_th TEXT NOT NULL,
      nickname TEXT DEFAULT NULL,
      position TEXT NOT NULL,
      department_id INTEGER NOT NULL,
      phone TEXT DEFAULT NULL,
      email TEXT DEFAULT NULL,
      role_id INTEGER NOT NULL,
      is_active INTEGER DEFAULT 1
    );
    INSERT INTO departments (code, name_th) VALUES ('IT', 'ฝ่ายบริหารสารสนเทศ (IT)');
    INSERT INTO roles (role_code, role_name_th) VALUES ('REQUESTER', 'พนักงานทั่วไป'), ('IT_MANAGER', 'ผู้จัดการ IT');
    INSERT INTO employees (emp_code, title, first_name_th, last_name_th, position, department_id, role_id, is_active)
    VALUES ('OLD-INACTIVE', 'นาย', 'ทดสอบ', 'ปิดเดิม', 'พนักงาน', 1, 1, 0);
  `);
  setPool(pool, 'sqlite');

  try {
    await ensureAuthBootstrap();
    const cols = pool.rawDb.prepare('PRAGMA table_info(employees)').all().map((c) => c.name);
    assert.ok(cols.includes('username'));
    assert.ok(cols.includes('password_hash'));
    assert.ok(cols.includes('account_status'));
    const adminRow = pool.rawDb
      .prepare("SELECT emp_code, username, password_hash, account_status FROM employees WHERE username = 'admin'")
      .get();
    assert.equal(adminRow.emp_code, 'ADMIN-01');
    assert.ok(adminRow.password_hash);
    assert.equal(adminRow.account_status, 'ACTIVE');
    const oldInactiveRow = pool.rawDb
      .prepare("SELECT account_status FROM employees WHERE emp_code = 'OLD-INACTIVE'")
      .get();
    assert.equal(oldInactiveRow.account_status, 'SUSPENDED');
  } finally {
    await closePool();
  }
});
