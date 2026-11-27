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
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path: options.path,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(data) });
          } catch (_e) {
            resolve({ status: res.statusCode, headers: res.headers, body: data });
          }
        });
      }
    );

    req.on('error', reject);
    if (bodyData) {
      req.write(typeof bodyData === 'string' ? bodyData : JSON.stringify(bodyData));
    }
    req.end();
  });
}

test('Backend DB Notifications API (/db/api/notifications)', async (t) => {
  const schemaSql = fs.readFileSync(
    path.resolve(__dirname, '../sql/schema.sqlite.sql'),
    'utf8'
  );
  const pool = createSqlitePool(':memory:');
  pool.rawDb.exec(schemaSql);
  setPool(pool, 'sqlite');
  await ensureAuthBootstrap();
  const defaultHash = await hashSecretIfProvided('Imh@2569');
  await query('UPDATE employees SET password_hash = ? WHERE emp_code = ?', [defaultHash, 'IMH-EXEC-01']);

  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  });

  await t.test('unauthenticated request is rejected', async () => {
    const res = await makeRequest(server, { path: '/db/api/notifications' });
    assert.equal(res.status, 401);
  });

  await t.test('IT admin receives pending requests and new helpdesk messages', async () => {
    const loginRes = await makeRequest(
      server,
      { path: '/db/api/auth/login', method: 'POST' },
      { identifier: 'IMH-EXEC-01', password: 'Imh@2569' }
    );
    assert.equal(loginRes.status, 200);
    const cookieHeader = (loginRes.headers['set-cookie'] || [])
      .map((c) => c.split(';')[0])
      .join('; ');
    assert.ok(cookieHeader);

    const createReqRes = await makeRequest(
      server,
      {
        path: '/api/requests',
        method: 'POST',
        headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': 'IMH-5012' },
      },
      {
        formCode: 'IMH-IT-001',
        title: 'ขอเปิด User พนักงานใหม่',
        status: 'PENDING_HEAD',
        formData: {
          firstNameTh: 'ศิริพร',
          lastNameTh: 'วงศ์สุวรรณ',
          usage: { pc: true, email: true },
        },
      }
    );
    assert.equal(createReqRes.status, 201);
    const reqId = createReqRes.body.data.id;

    const approveHeadRes = await makeRequest(
      server,
      {
        path: `/api/requests/${reqId}/approve`,
        method: 'POST',
        headers: { 'x-actor-role': 'DEPT_HEAD', 'x-actor-emp-code': 'IMH-EXEC-01' },
      },
      { comment: 'หัวหน้าอนุมัติแล้ว' }
    );
    assert.equal(approveHeadRes.status, 200);
    assert.equal(approveHeadRes.body.data.status, 'PENDING_IT');

    const createMsgRes = await makeRequest(
      server,
      { path: '/api/messages', method: 'POST' },
      {
        category: 'แจ้งปัญหาเร่งด่วน',
        senderName: 'ศิริพร วงศ์สุวรรณ',
        empCode: 'IMH-5012',
        department: 'แผนกการตลาด',
        message: 'เปิดเครื่องไม่ติดครับ',
      }
    );
    assert.equal(createMsgRes.status, 201);
    const msgId = createMsgRes.body.data.id;

    const notifRes = await makeRequest(server, {
      path: '/db/api/notifications',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(notifRes.status, 200);
    assert.equal(notifRes.body.success, true);

    const { items, pendingItCount, newMessageCount } = notifRes.body.data;
    assert.ok(Array.isArray(items));
    assert.ok(pendingItCount >= 1);
    assert.ok(newMessageCount >= 1);

    const reqItem = items.find((i) => i.searchHint === reqId && i.kind === 'request');
    assert.ok(reqItem);
    assert.equal(reqItem.table, 'form_001_accounts');
    assert.equal(reqItem.secondaryTable, 'service_requests');

    const msgItem = items.find((i) => i.searchHint === msgId && i.kind === 'message');
    assert.ok(msgItem);
    assert.equal(msgItem.table, 'it_helpdesk_messages');

    // Verify backend filtering on service_requests (Audit tracker) and it_routine_logs (F-COM)
    const auditReqRes = await makeRequest(server, {
      path: '/db/api/tables/service_requests?statusFilter=PENDING_IT',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(auditReqRes.status, 200);
    assert.ok(auditReqRes.body.data.rows.some((r) => r.id === reqId));
    assert.ok(auditReqRes.body.data.filterCounts.PENDING_IT >= 1);

    const routineRes = await makeRequest(server, {
      path: '/db/api/tables/it_routine_logs?formCode=F-COM-001',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(routineRes.status, 200);
    assert.ok(routineRes.body.data.rows.every((r) => r.form_code === 'F-COM-001'));
    assert.ok(routineRes.body.data.filterCounts.ALL >= routineRes.body.data.rows.length);

    // Verify bulk CSV/Excel import into assets (ทะเบียนอุปกรณ์ไอที)
    const assetImportRes = await makeRequest(
      server,
      {
        path: '/db/api/tables/assets/import',
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        rows: [
          {
            'รหัสทรัพย์สิน': 'PC-TEST-901',
            'หมายเลขเครื่อง (S/N)': 'SN-901-XYZ',
            'ประเภทอุปกรณ์': 'PC',
            'ยี่ห้อ': 'Dell',
            'รุ่น': 'OptiPlex 7010',
            'แผนก': 'IT',
            'พนักงานผู้ถือครอง': 'IMH-5012',
            'สถานะ': 'ใช้งานอยู่',
          },
        ],
      }
    );
    assert.equal(assetImportRes.status, 201);
    assert.equal(assetImportRes.body.data.insertedCount, 1);

    const assetsListRes = await makeRequest(server, {
      path: '/db/api/tables/assets',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(assetsListRes.status, 200);
    const importedAsset = assetsListRes.body.data.rows.find((a) => a.asset_code === 'PC-TEST-901');
    assert.ok(importedAsset);
    assert.equal(importedAsset.status, 'ACTIVE');
    assert.equal(importedAsset.brand, 'Dell');

    // Verify repeated site/prefix asset codes in a single CSV import do NOT overwrite each other
    const batchAssetRes = await makeRequest(
      server,
      {
        path: '/db/api/tables/assets/import',
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        rows: [
          { 'รหัสทรัพย์สิน': 'IMH-BW', 'ฝ่าย/แผนก': 'สื่อสารองค์กร', 'ประเภทอุปกรณ์': 'PC', รุ่น: 'DELL' },
          { 'รหัสทรัพย์สิน': 'IMH-BW', 'ฝ่าย/แผนก': 'สื่อสารองค์กร', 'ประเภทอุปกรณ์': 'Notebook', รุ่น: 'HP' },
          { 'รหัสทรัพย์สิน': 'IMH-BW', 'ฝ่าย/แผนก': 'IT', 'ประเภทอุปกรณ์': 'PC', รุ่น: 'Lenovo' },
        ],
      }
    );
    assert.equal(batchAssetRes.status, 201);
    assert.equal(batchAssetRes.body.data.insertedCount, 3);
    assert.equal(batchAssetRes.body.data.updatedCount, 0);

    const batchReimportRes = await makeRequest(
      server,
      {
        path: '/db/api/tables/assets/import',
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        rows: [
          { 'รหัสทรัพย์สิน': 'IMH-BW', 'ฝ่าย/แผนก': 'สื่อสารองค์กร', 'ประเภทอุปกรณ์': 'PC', รุ่น: 'DELL-V2' },
          { 'รหัสทรัพย์สิน': 'IMH-BW', 'ฝ่าย/แผนก': 'สื่อสารองค์กร', 'ประเภทอุปกรณ์': 'Notebook', รุ่น: 'HP' },
          { 'รหัสทรัพย์สิน': 'IMH-BW', 'ฝ่าย/แผนก': 'IT', 'ประเภทอุปกรณ์': 'PC', รุ่น: 'Lenovo' },
        ],
      }
    );
    assert.equal(batchReimportRes.status, 201);
    assert.equal(batchReimportRes.body.data.insertedCount, 0);
    assert.equal(batchReimportRes.body.data.updatedCount, 3);

    // Verify importing employees without explicit username generates FirstName.LastInitial
    const empImportRes = await makeRequest(
      server,
      {
        path: '/db/api/tables/employees/import',
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        rows: [
          {
            'รหัสพนักงาน': '166049',
            'ชื่อผู้ใช้ (ไทย)': 'น.ส. อารียา แจ้งอรุณ',
            'ชื่อภาษาอังกฤษ': 'Areeya Jaengarun',
            'ฝ่าย/แผนก': 'สื่อสารองค์กร',
            'ตำแหน่ง': 'หัวหน้าสื่อสารองค์กร',
          },
          {
            'รหัสพนักงาน': '166050',
            'ชื่อ (ไทย)': 'อารียา',
            'นามสกุล (ไทย)': 'จิราพงศ์',
            'ชื่อ (อังกฤษ)': 'Areeya',
            'นามสกุล (อังกฤษ)': 'Jirapong',
            'แผนก': 'สื่อสารองค์กร',
          },
        ],
      }
    );
    assert.equal(empImportRes.status, 201);
    assert.equal(empImportRes.body.data.insertedCount, 2);

    const empListRes = await makeRequest(server, {
      path: '/db/api/tables/employees',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(empListRes.status, 200);
    const impEmp1 = empListRes.body.data.rows.find((e) => e.emp_code === '166049');
    const impEmp2 = empListRes.body.data.rows.find((e) => e.emp_code === '166050');
    assert.equal(impEmp1?.username, 'Areeya.J');
    assert.equal(impEmp2?.username, 'Areeya.Ji');

    // Verify referenced employee cannot be deleted without ?force=true, and succeeds with ?force=true
    const refEmp1 = await makeRequest(
      server,
      { path: '/db/api/tables/assets/import', method: 'POST', headers: { Cookie: cookieHeader } },
      { rows: [{ 'รหัสทรัพย์สิน': 'PC-DEL-TEST-2', 'พนักงานผู้ถือครอง': '166049' }] }
    );
    assert.equal(refEmp1.status, 201);
    const blockedDel = await makeRequest(server, {
      path: `/db/api/tables/employees/rows/${impEmp1.id}`,
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(blockedDel.status, 409);

    const forceDel = await makeRequest(server, {
      path: `/db/api/tables/employees/rows/${impEmp1.id}?force=true`,
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(forceDel.status, 200);
    assert.equal(forceDel.body.data.forceDelete, true);

    // Verify native .xlsx parser endpoint (/db/api/parse-xlsx) preserves Thai text & sparse columns
    const { buildZipArchive } = require('../src/utils/xlsxParser');
    const xlsxBuf = buildZipArchive({
      'xl/workbook.xml':
        '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="IMH-HO" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels':
        '<?xml version="1.0" encoding="UTF-8"?><Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/sharedStrings.xml':
        '<?xml version="1.0" encoding="UTF-8"?><sst><si><t>รหัสพนักงาน</t></si><si><t>ชื่อผู้ใช้ (ไทย)</t></si><si><t>Areeya Jaengarun</t></si><si><t>อารียา แจ้งอรุณ</t></si></sst>',
      'xl/worksheets/sheet1.xml':
        '<?xml version="1.0" encoding="UTF-8"?><worksheet><sheetData>' +
          '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row>' +
          '<row r="2"><c r="A2"><v>166049</v></c><c r="B2" t="s"><v>2</v></c><c r="C2" t="s"><v>3</v></c></row>' +
        '</sheetData></worksheet>',
    });
    const parseXlsxRes = await makeRequest(
      server,
      { path: '/db/api/parse-xlsx', method: 'POST', headers: { Cookie: cookieHeader } },
      { fileName: 'Assetlist_IMH_IT.xlsx', base64: xlsxBuf.toString('base64') }
    );
    assert.equal(parseXlsxRes.status, 200);
    assert.equal(parseXlsxRes.body.data.sheets.length, 1);
    assert.equal(parseXlsxRes.body.data.sheets[0].name, 'IMH-HO');
    assert.deepEqual(parseXlsxRes.body.data.sheets[0].matrix, [
      ['รหัสพนักงาน', '', 'ชื่อผู้ใช้ (ไทย)'],
      ['166049', 'Areeya Jaengarun', 'อารียา แจ้งอรุณ'],
    ]);

    // Verify Thai HR export column aliases (ชื่อต้น / ชื่อตัว / ชื่อสกุล / ชื่อตำแหน่ง / ชื่อแผนก)
    const hrImportRes = await makeRequest(
      server,
      { path: '/db/api/tables/employees/import', method: 'POST', headers: { Cookie: cookieHeader } },
      {
        rows: [
          {
            'ลำดับ': '1',
            'ชื่อต้น': 'นาง',
            'ชื่อตัว': 'สมหญิง',
            'ชื่อสกุล': 'รักดี',
            'รหัสพนักงาน': '169999',
            'ชื่อตำแหน่ง': 'พยาบาลวิชาชีพ',
            'ชื่อแผนก': 'แผนกผู้ป่วยนอก',
          },
        ],
      }
    );
    assert.equal(hrImportRes.status, 201);
    assert.equal(hrImportRes.body.data.insertedCount, 1);

    const hrListRes = await makeRequest(server, {
      path: '/db/api/tables/employees',
      headers: { Cookie: cookieHeader },
    });
    const hrEmp = hrListRes.body.data.rows.find((e) => e.emp_code === '169999');
    assert.equal(hrEmp?.title, 'นาง');
    assert.equal(hrEmp?.first_name_th, 'สมหญิง');
    assert.equal(hrEmp?.last_name_th, 'รักดี');
    assert.equal(hrEmp?.position, 'พยาบาลวิชาชีพ');

    // Verify backend Home Dashboard summary API
    const dashRes = await makeRequest(server, {
      path: '/db/api/dashboard',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.success, true);
    assert.ok(dashRes.body.data.stats.totalRequests >= 1);
    assert.ok(dashRes.body.data.stats.assetTotalCount >= 1);
    assert.ok(Array.isArray(dashRes.body.data.recentRequests));
    assert.ok(dashRes.body.data.recentRequests.some((r) => r.id === reqId));

    // Verify backend blocks creating or deleting rows directly in it_helpdesk_messages
    const blockedMsgInsertRes = await makeRequest(
      server,
      {
        path: '/db/api/tables/it_helpdesk_messages/rows',
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        values: {
          id: 'MSG-TEST-99',
          category: 'ทั่วไป',
          sender_name: 'IT Admin',
          message: 'Test direct insert',
          status: 'NEW',
        },
      }
    );
    assert.equal(blockedMsgInsertRes.status, 403);

    const blockedMsgDeleteRes = await makeRequest(server, {
      path: `/db/api/tables/it_helpdesk_messages/rows/${msgId}`,
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(blockedMsgDeleteRes.status, 403);

    // Verify backend report-status / 2-way chat API for it_helpdesk_messages and service_requests
    const reply1Res = await makeRequest(
      server,
      {
        path: `/db/api/messages/${msgId}/report-status`,
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        status: 'IN_PROGRESS',
        replyText: 'รับเรื่องแล้ว กำลังเข้าตรวจสอบให้ครับ',
        resolvedBy: 'เจ้าหน้าที่ IT ทดสอบ',
      }
    );
    assert.equal(reply1Res.status, 200);
    assert.equal(reply1Res.body.data.status, 'IN_PROGRESS');
    assert.equal(reply1Res.body.data.replies.length, 1);

    // Non-IT owner sees their own thread via GET /api/messages/my and replies back via POST /api/messages/:id/reply
    const nonItMyMsgsRes = await makeRequest(server, {
      path: '/api/messages/my',
      headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': 'IMH-5012' },
    });
    assert.equal(nonItMyMsgsRes.status, 200);
    assert.ok(nonItMyMsgsRes.body.data.some((m) => m.id === msgId));

    const userReplyRes = await makeRequest(
      server,
      {
        path: `/api/messages/${msgId}/reply`,
        method: 'POST',
        headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': 'IMH-5012' },
      },
      { text: 'เครื่องเปิดได้แล้ว แต่ยังเข้าบัญชีเดิมไม่ได้ค่ะ' }
    );
    assert.equal(userReplyRes.status, 200);

    // Second IT chat reply from /db appends cleanly without overwriting prior chat history
    const reply2Res = await makeRequest(
      server,
      {
        path: `/db/api/messages/${msgId}/report-status`,
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        status: 'RESOLVED',
        replyText: 'ปลดล็อกบัญชีและทดสอบเรียบร้อยแล้วครับ',
        resolvedBy: 'เจ้าหน้าที่ IT ทดสอบ',
      }
    );
    assert.equal(reply2Res.status, 200);
    assert.equal(reply2Res.body.data.status, 'RESOLVED');
    assert.equal(reply2Res.body.data.replies.length, 3);
    assert.equal(reply2Res.body.data.replies[0].senderRole, 'IT');
    assert.equal(reply2Res.body.data.replies[1].senderRole, 'USER');
    assert.equal(reply2Res.body.data.replies[2].senderRole, 'IT');

    // Resolved chat from backend is archived and hidden from frontend active chat list
    const myAfterResolveRes = await makeRequest(server, {
      path: '/api/messages/my',
      headers: { 'x-actor-role': 'REQUESTER', 'x-actor-emp-code': 'IMH-5012' },
    });
    assert.equal(myAfterResolveRes.status, 200);
    assert.equal(myAfterResolveRes.body.data.some((m) => m.id === msgId), false);

    const reportReqRes = await makeRequest(
      server,
      {
        path: `/db/api/requests/${reqId}/report-status`,
        method: 'POST',
        headers: { Cookie: cookieHeader },
      },
      {
        status: 'COMPLETED',
        comment: 'ตั้งค่าบัญชีและเปิดสิทธิ์เสร็จสมบูรณ์',
      }
    );
    assert.equal(reportReqRes.status, 200);
    assert.equal(reportReqRes.body.data.current_status, 'COMPLETED');

    // Verify role-based /db visibility: IT_OFFICER cannot see or access roles/employees/departments
    await query('UPDATE employees SET password_hash = ?, must_change_password = 0 WHERE emp_code = ?', [
      defaultHash,
      'IMH-IT-03',
    ]);
    const officerLogin = await makeRequest(
      server,
      { path: '/db/api/auth/login', method: 'POST' },
      { identifier: 'IMH-IT-03', password: 'Imh@2569' }
    );
    assert.equal(officerLogin.status, 200);
    const officerCookie = (officerLogin.headers['set-cookie'] || [])
      .map((c) => c.split(';')[0])
      .join('; ');

    const officerTablesRes = await makeRequest(server, {
      path: '/db/api/tables',
      headers: { Cookie: officerCookie },
    });
    assert.equal(officerTablesRes.status, 200);
    const officerTableNames = officerTablesRes.body.data.tables.map((tbl) => tbl.name);
    assert.ok(officerTableNames.includes('service_requests'));
    assert.ok(officerTableNames.includes('it_routine_logs'));
    assert.ok(officerTableNames.includes('employees'));
    assert.ok(!officerTableNames.includes('roles'));
    assert.ok(!officerTableNames.includes('departments'));

    const officerRolesBlocked = await makeRequest(server, {
      path: '/db/api/tables/roles',
      headers: { Cookie: officerCookie },
    });
    assert.equal(officerRolesBlocked.status, 403);

    const officerDeptsBlocked = await makeRequest(server, {
      path: '/db/api/tables/departments',
      headers: { Cookie: officerCookie },
    });
    assert.equal(officerDeptsBlocked.status, 403);
  });
});
