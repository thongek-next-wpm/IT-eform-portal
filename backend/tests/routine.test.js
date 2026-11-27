const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { createApp } = require('../src/app');
const { createSqlitePool, setPool, closePool } = require('../src/config/db');
const { ensureAuthBootstrap } = require('../src/services/authBootstrap');
const routineService = require('../src/services/routineService');
const requestService = require('../src/services/requestService');

test('IT Routine Logs API & Service - F-COM-001 to F-COM-008 CRUD', async (t) => {
  const schemaSql = fs.readFileSync(
    path.resolve(__dirname, '../sql/schema.sqlite.sql'),
    'utf8'
  );
  const pool = createSqlitePool(':memory:');
  pool.rawDb.exec(schemaSql);
  setPool(pool, 'sqlite');
  await ensureAuthBootstrap();

  t.after(async () => {
    await closePool();
  });
  await t.test('1. Get summary returns 8 routine forms with initial counts', async () => {
    const summary = await routineService.getLogSummary();
    assert.strictEqual(summary.length, 8);
    const fcom001 = summary.find((s) => s.formCode === 'F-COM-001');
    assert.ok(fcom001);
    assert.ok(fcom001.count >= 3);
  });

  await t.test('2. List logs by formCode F-COM-001 returns server check records', async () => {
    const result = await routineService.listLogs({ formCode: 'F-COM-001' });
    assert.ok(result.items.length >= 3);
    const item = result.items[0];
    assert.strictEqual(item.formCode, 'F-COM-001');
    assert.ok(item.details.server_status);
    assert.ok(item.operatorName);
  });

  let createdId = null;

  await t.test('3. Create new routine log entry for F-COM-002 (Temperature)', async () => {
    const newLog = await routineService.createLog({
      formCode: 'F-COM-002',
      logDate: '2026-11-04',
      logTime: '09:00',
      itemName: 'ห้องเซิร์ฟเวอร์หลัก',
      department: 'ฝ่ายบริหารสารสนเทศ (IT)',
      status: 'NORMAL',
      operatorName: 'นายธนกฤต สุวรรณดี',
      details: {
        temperature_c: '20.8',
        aircon_status: 'ปกติ',
      },
      remark: 'ทดสอบบันทึกอุณหภูมิเช้าวันพุธ',
    });

    assert.ok(newLog.id);
    assert.strictEqual(newLog.formCode, 'F-COM-002');
    assert.strictEqual(newLog.details.temperature_c, '20.8');
    createdId = newLog.id;
  });

  await t.test('4. Update routine log entry', async () => {
    assert.ok(createdId);
    const updated = await routineService.updateLog(createdId, {
      remark: 'อัปเดตหมายเหตุ: แอร์ทำงานเรียบร้อยดีมาก',
      details: {
        temperature_c: '21.0',
        aircon_status: 'ปกติ',
      },
    });

    assert.strictEqual(updated.id, createdId);
    assert.strictEqual(updated.remark, 'อัปเดตหมายเหตุ: แอร์ทำงานเรียบร้อยดีมาก');
    assert.strictEqual(updated.details.temperature_c, '21.0');
  });

  await t.test('5. Delete routine log entry', async () => {
    assert.ok(createdId);
    const delRes = await routineService.deleteLog(createdId);
    assert.strictEqual(delRes.success, true);

    const listAfter = await routineService.listLogs({ formCode: 'F-COM-002' });
    const found = listAfter.items.find((i) => i.id === createdId);
    assert.strictEqual(found, undefined);
  });

  await t.test('6. HTTP API routes /api/routine/logs and /api/routine/summary work via Express', async () => {
    const app = createApp();
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;

    const request = (method, p, body) =>
      new Promise((resolve, reject) => {
        const req = http.request(
          {
            hostname: '127.0.0.1',
            port,
            path: p,
            method,
            headers: {
              'Content-Type': 'application/json',
              'x-actor-role': 'IT_OFFICER',
              'x-actor-emp-code': 'IMH-IT-001',
            },
          },
          (res) => {
            let data = '';
            res.on('data', (c) => (data += c));
            res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(data) }));
          }
        );
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
      });

    try {
      // 1. GET /api/routine/summary
      const sumRes = await request('GET', '/api/routine/summary');
      assert.strictEqual(sumRes.status, 200);
      assert.strictEqual(sumRes.body.success, true);
      assert.strictEqual(sumRes.body.data.length, 8);

      // 2. GET /api/routine/logs?formCode=F-COM-001
      const listRes = await request('GET', '/api/routine/logs?formCode=F-COM-001');
      assert.strictEqual(listRes.status, 200);
      assert.strictEqual(listRes.body.success, true);
      assert.ok(Array.isArray(listRes.body.data));

      // 3. POST /api/routine/logs
      const postRes = await request('POST', '/api/routine/logs', {
        formCode: 'F-COM-001',
        logDate: '2026-11-20',
        logTime: '10:00',
        operatorName: 'ทดสอบผ่าน HTTP',
        details: { server_status: 'ปกติ' },
      });
      assert.strictEqual(postRes.status, 201);
      assert.strictEqual(postRes.body.success, true);
      const httpCreatedId = postRes.body.data.id;
      assert.ok(httpCreatedId);

      // 4. PUT /api/routine/logs/:id
      const putRes = await request('PUT', `/api/routine/logs/${httpCreatedId}`, {
        remark: 'อัปเดตผ่าน HTTP สำเร็จ',
      });
      assert.strictEqual(putRes.status, 200);
      assert.strictEqual(putRes.body.success, true);

      // 5. DELETE /api/routine/logs/:id
      const delHttpRes = await request('DELETE', `/api/routine/logs/${httpCreatedId}`);
      assert.strictEqual(delHttpRes.status, 200);
      assert.strictEqual(delHttpRes.body.success, true);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  await t.test('7. Submitting & approving IMH-IT-XXX requests auto-syncs into F-COM-008 without duplicates', async () => {
    pool.rawDb.exec(`
      INSERT OR IGNORE INTO departments (id, code, name_th, division) VALUES (1, 'HR', 'แผนกฝ่ายบุคคล', 'HR'), (2, 'IT', 'ฝ่ายบริหารสารสนเทศ (IT)', 'IT');
      INSERT OR IGNORE INTO employees (id, emp_code, title, first_name_th, last_name_th, position, department_id, role_id, is_active, account_status)
      VALUES
        (1, 'IMH-5012', 'น.ส.', 'ศิริพร', 'บุญมี', 'เจ้าหน้าที่ HR', 1, 1, 1, 'ACTIVE'),
        (2, 'IMH-4022', 'นาย', 'สมชาย', 'วัฒนกุล', 'หัวหน้าแผนก', 1, 2, 1, 'ACTIVE'),
        (3, 'IMH-IT-03', 'นาย', 'ธนกฤต', 'สุวรรณดี', 'เจ้าหน้าที่ IT', 2, 3, 1, 'ACTIVE');
    `);

    const created = await requestService.createRequest(
      {
        formCode: 'IMH-IT-002',
        status: 'PENDING_HEAD',
        department: 'HR',
        formData: {
          problemDescription: 'เครื่องปริ้นเตอร์ห้อง HR พิมพ์ไม่ออก',
        },
      },
      { empCode: 'IMH-5012', roleCode: 'REQUESTER' }
    );
    assert.ok(created.id);

    await requestService.approveRequest(
      created.id,
      { comment: 'หัวหน้าแผนกอนุมัติแล้ว' },
      { empCode: 'IMH-4022', roleCode: 'DEPT_HEAD' }
    );
    await requestService.approveRequest(
      created.id,
      { completeImmediately: true, comment: 'เปลี่ยนสาย USB และตั้งค่าไดรเวอร์ใหม่เรียบร้อย' },
      { empCode: 'IMH-IT-03', roleCode: 'IT_OFFICER' }
    );

    const f8Logs = await routineService.listLogs({ formCode: 'F-COM-008', search: created.id });
    assert.strictEqual(f8Logs.items.length, 1);
    const synced = f8Logs.items[0];
    assert.strictEqual(synced.itemName, created.id);
    assert.strictEqual(synced.details.source_form_code, 'IMH-IT-002');
    assert.strictEqual(synced.details.service_status, 'เรียบร้อย');
    assert.ok(synced.details.issue_description.includes('IMH-IT-002'));
    assert.ok(synced.details.solution_description.includes('เปลี่ยนสาย USB'));
  });
});
