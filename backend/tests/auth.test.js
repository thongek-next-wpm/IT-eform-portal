const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { createApp } = require('../src/app');
const { createSqlitePool, setPool, closePool, query } = require('../src/config/db');
const { ensureAuthBootstrap } = require('../src/services/authBootstrap');
const { hashSecretIfProvided } = require('../src/utils/crypto');

function makeRequest(server, options, bodyData) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const reqOptions = {
      hostname: '127.0.0.1',
      port: address.port,
      path: options.path,
      method: options.method || 'GET',
      headers: options.headers || {},
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        } catch (_e) {
          resolve({ status: res.statusCode, headers: res.headers, body: data });
        }
      });
    });

    req.on('error', reject);

    if (bodyData) {
      req.write(typeof bodyData === 'string' ? bodyData : JSON.stringify(bodyData));
    }
    req.end();
  });
}

test('Authentication API (SQLite backed) - Login, Logout & Audit Trails', async (t) => {
  const schemaSql = fs.readFileSync(
    path.resolve(__dirname, '../sql/schema.sqlite.sql'),
    'utf8'
  );
  const pool = createSqlitePool(':memory:');
  pool.rawDb.exec(schemaSql);
  setPool(pool, 'sqlite');
  await ensureAuthBootstrap();
  const defaultHash = await hashSecretIfProvided('Imh@2569');
  await query('UPDATE employees SET password_hash = ? WHERE emp_code IN (?, ?)', [
    defaultHash,
    'IMH-5012',
    'IMH-4022',
  ]);

  const app = createApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  });

  await t.test('1. Successful login with employee code and default password', async () => {
    const res = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        identifier: 'IMH-5012',
        password: 'Imh@2569',
      }
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.empId, 'IMH-5012');
    assert.equal(res.body.data.user.role, 'REQUESTER');
    assert.ok(res.body.data.token);
  });

  await t.test('2. Successful login with username and rejection of email login', async () => {
    const res = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        identifier: 'somchai',
        password: 'Imh@2569',
      }
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.empId, 'IMH-4022');
    assert.equal(res.body.data.user.role, 'DEPT_HEAD');

    const emailRes = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        identifier: 'somchai.w@intermed.co.th',
        password: 'Imh@2569',
      }
    );
    assert.equal(emailRes.status, 401);
  });

  await t.test('3. Failed login with incorrect password returns 401', async () => {
    const res = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        identifier: 'IMH-5012',
        password: 'wrong-password-1234',
      }
    );

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.match(res.body.error.message, /รหัสผ่านไม่ถูกต้อง/);
  });

  await t.test('4. Failed login with non-existent user returns 401', async () => {
    const res = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        identifier: 'IMH-9999',
        password: 'Imh@2569',
      }
    );

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
    assert.match(res.body.error.message, /ไม่พบรหัสพนักงานหรือชื่อผู้ใช้/);
  });

  await t.test('5. Logout records action in audit trails', async () => {
    const res = await makeRequest(server, {
      path: '/api/auth/logout',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-actor-emp-code': 'IMH-5012',
        'x-actor-emp-id': '1',
      },
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.loggedOut, true);

    // Verify audit log has LOGIN and LOGOUT entries
    const audits = await query(
      `SELECT action_type, details_json FROM audit_trails WHERE action_type IN ('LOGIN', 'LOGOUT', 'AUTH_LOGIN', 'AUTH_LOGOUT') ORDER BY id DESC LIMIT 5`
    );
    assert.ok(audits.length >= 2);
    const actions = audits.map((a) => a.action_type);
    assert.ok(actions.includes('LOGIN') || actions.includes('AUTH_LOGIN'));
    assert.ok(actions.includes('LOGOUT') || actions.includes('AUTH_LOGOUT'));
  });

  await t.test('6. Force password change for every created/reset user and close Imh@2569 bypass', async () => {
    // Create an ADMIN user -> mustChangePassword = true
    const createRes = await makeRequest(
      server,
      {
        path: '/api/employees',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-actor-role': 'ADMIN',
          'x-actor-emp-code': 'ADMIN-01',
        },
      },
      {
        empCode: 'ADM-NEW-01',
        username: 'newadmin',
        password: 'TempAdmin!1',
        firstNameTh: 'ผู้ดูแล',
        lastNameTh: 'ใหม่',
        position: 'System Admin',
        departmentCode: 'IT',
        roleCode: 'ADMIN',
      }
    );
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.mustChangePassword, true);

    // First login with temporary password reports mustChangePassword = true
    const firstLogin = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { identifier: 'newadmin', password: 'TempAdmin!1' }
    );
    assert.equal(firstLogin.status, 200);
    assert.equal(firstLogin.body.data.user.mustChangePassword, true);
    const token = firstLogin.body.data.token;

    // Imh@2569 backdoor must NOT work on user whose password is TempAdmin!1
    const backdoorAttempt = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { identifier: 'newadmin', password: 'Imh@2569' }
    );
    assert.equal(backdoorAttempt.status, 401);

    // Reject changing to Imh@2569 or reusing TempAdmin!1
    const badDefaultChange = await makeRequest(
      server,
      {
        path: '/api/auth/change-password',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: `Bearer ${token}` },
      },
      { newPassword: 'Imh@2569' }
    );
    assert.equal(badDefaultChange.status, 400);

    const samePwChange = await makeRequest(
      server,
      {
        path: '/api/auth/change-password',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: `Bearer ${token}` },
      },
      { newPassword: 'TempAdmin!1' }
    );
    assert.equal(samePwChange.status, 400);

    // Set personal password -> clears mustChangePassword
    const goodChange = await makeRequest(
      server,
      {
        path: '/api/auth/change-password',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: `Bearer ${token}` },
      },
      { newPassword: 'MyPersonalPw!99' }
    );
    assert.equal(goodChange.status, 200);
    assert.equal(goodChange.body.data.user.mustChangePassword, false);

    // Admin resetting ANY user (even self) forces mustChangePassword = true again
    const selfResetRes = await makeRequest(
      server,
      {
        path: '/api/employees/ADM-NEW-01',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-actor-role': 'ADMIN',
          'x-actor-emp-code': 'ADM-NEW-01',
        },
      },
      { password: 'ResetTemp!22' }
    );
    assert.equal(selfResetRes.status, 200);
    assert.equal(selfResetRes.body.data.mustChangePassword, true);

    const relogin = await makeRequest(
      server,
      {
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      { identifier: 'newadmin', password: 'ResetTemp!22' }
    );
    assert.equal(relogin.status, 200);
    assert.equal(relogin.body.data.user.mustChangePassword, true);
  });
});
