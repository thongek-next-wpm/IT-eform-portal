const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { createApp } = require('../src/app');
const { createSqlitePool, setPool, closePool } = require('../src/config/db');
const { ensureAuthBootstrap } = require('../src/services/authBootstrap');

function makeRequest(server, options, bodyData) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const reqOptions = {
      hostname: '127.0.0.1',
      port: address.port,
      path: options.path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-actor-role': 'IT_MANAGER',
        'x-actor-emp-code': 'IMH-EXEC-01',
        ...(options.headers || {}),
      },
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

test('Employee & Permissions Management API (SQLite backed)', async (t) => {
  const schemaSql = fs.readFileSync(
    path.resolve(__dirname, '../sql/schema.sqlite.sql'),
    'utf8'
  );
  const pool = createSqlitePool(':memory:');
  pool.rawDb.exec(schemaSql);
  setPool(pool, 'sqlite');
  await ensureAuthBootstrap();

  const app = createApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  });

  await t.test('1. List employees with roles and departments', async () => {
    const res = await makeRequest(server, { path: '/api/employees' });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 5);

    const first = res.body.data.find((e) => e.empCode === 'IMH-5012');
    assert.ok(first);
    assert.equal(first.roleCode, 'REQUESTER');
    assert.equal(first.firstNameTh, 'ศิริพร');
  });

  await t.test('2. Update employee role and department', async () => {
    const res = await makeRequest(
      server,
      { path: '/api/employees/IMH-5012', method: 'PUT' },
      {
        roleCode: 'DEPT_HEAD',
        position: 'หัวหน้าส่วนการเงิน',
      }
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.roleCode, 'DEPT_HEAD');
    assert.equal(res.body.data.position, 'หัวหน้าส่วนการเงิน');

    // Restore back to REQUESTER
    await makeRequest(
      server,
      { path: '/api/employees/IMH-5012', method: 'PUT' },
      {
        roleCode: 'REQUESTER',
        position: 'เจ้าหน้าที่การเงินอาวุโส',
      }
    );
  });

  await t.test('3. Reset employee password back to Imh@2569 default', async () => {
    const res = await makeRequest(
      server,
      { path: '/api/employees/IMH-5012', method: 'PUT' },
      { resetDefaultPassword: true }
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  await t.test('4. Create new employee and verify initial login capability', async () => {
    const uniqueCode = `TEST-EMP-${Date.now().toString().slice(-4)}`;
    const createRes = await makeRequest(
      server,
      { path: '/api/employees', method: 'POST' },
      {
        empCode: uniqueCode,
        title: 'นาย',
        firstNameTh: 'ทดสอบ',
        lastNameTh: 'ระบบสิทธิ์',
        nickname: 'เทสต์',
        position: 'เจ้าหน้าที่ทดสอบ',
        department: 'แผนกสิ่งแวดล้อม',
        roleCode: 'REQUESTER',
        email: `${uniqueCode.toLowerCase()}@intermed.co.th`,
      }
    );

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    assert.equal(createRes.body.data.empCode, uniqueCode);
    assert.equal(createRes.body.data.roleCode, 'REQUESTER');

    // Test that the newly created employee can login with default password Imh@2569
    const loginRes = await makeRequest(
      server,
      { path: '/api/auth/login', method: 'POST' },
      {
        identifier: uniqueCode,
        password: 'Imh@2569',
      }
    );
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);
    assert.equal(createRes.body.data.empCode, uniqueCode);
    assert.equal(loginRes.body.data.user.empId, uniqueCode);

    // 5. Department-based IT tool restriction: non-IT denied F-COM / Audit / Helpdesk Inbox, IT allowed
    const nonItRoutineRes = await makeRequest(server, {
      path: '/api/routine/summary',
      headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': 'IMH-5012' },
    });
    assert.equal(nonItRoutineRes.status, 403);

    const nonItInboxRes = await makeRequest(server, {
      path: '/api/messages',
      headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': 'IMH-5012' },
    });
    assert.equal(nonItInboxRes.status, 403);

    // Non-IT department can still create and view service requests (IMH-IT-XXX)
    const nonItReqRes = await makeRequest(server, {
      path: '/api/requests',
      headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': 'IMH-5012' },
    });
    assert.equal(nonItReqRes.status, 200);

    // IT department user (e.g. even with REQUESTER role) has full IT access
    const itMemberRes = await makeRequest(
      server,
      { path: '/api/employees', method: 'POST' },
      {
        empCode: `IT-MEM-${Date.now().toString().slice(-4)}`,
        title: 'นาย',
        firstNameTh: 'ไอที',
        lastNameTh: 'แผนกคอม',
        position: 'พนักงานแผนกไอที',
        department: 'ฝ่ายบริหารสารสนเทศ (IT)',
        roleCode: 'REQUESTER',
      }
    );
    assert.equal(itMemberRes.status, 201);

    const itDeptRoutineRes = await makeRequest(server, {
      path: '/api/routine/summary',
      headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': itMemberRes.body.data.empCode },
    });
    assert.equal(itDeptRoutineRes.status, 200);
    assert.equal(itDeptRoutineRes.body.success, true);
  });
});
