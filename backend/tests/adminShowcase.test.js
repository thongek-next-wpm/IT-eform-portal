const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createSqlitePool, setPool, closePool } = require('../src/config/db');
const { createApp } = require('../src/app');

async function startSqliteServer() {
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
  { method = 'GET', body = null, role = null, empCode = null, empId = null, token = null, headers: extraHeaders = {} } = {}
) {
  const headers = { 'content-type': 'application/json', ...extraHeaders };
  if (role) headers['x-actor-role'] = role;
  if (empCode) headers['x-actor-emp-code'] = empCode;
  if (empId) headers['x-actor-emp-id'] = String(empId);
  if (token) headers.authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${reqPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

test('Admin Operations & Showcase API: RBAC, telemetry, seed/reset isolation, advance, bulk-triage, and audit trails', async () => {
  const { server, pool, baseUrl } = await startSqliteServer();

  try {
    // Login as admin to get JWT token and trigger bootstrap
    const adminLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'admin1234' },
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.json.data.token;

    // -------------------------------------------------------------------------
    // 1. RBAC & Security Invariants
    // -------------------------------------------------------------------------
    // Anonymous caller -> 401
    const anonOverview = await apiFetch(baseUrl, '/api/admin/overview');
    assert.equal(anonOverview.status, 401);
    const anonSeed = await apiFetch(baseUrl, '/api/admin/demo/seed', { method: 'POST', body: {} });
    assert.equal(anonSeed.status, 401);

    // Body spoofing without headers/JWT -> 401
    const spoofBodyAnon = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      body: { actorRole: 'ADMIN', actorEmpCode: 'ADMIN-01', scenario: 'FULL_ITGC_SUITE' },
    });
    assert.equal(spoofBodyAnon.status, 401);

    // Body spoofing while identified as REQUESTER -> 403
    const spoofBodyRequester = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      empCode: 'IMH-5012',
      body: { actorRole: 'ADMIN', roleCode: 'ADMIN', scenario: 'FULL_ITGC_SUITE' },
    });
    assert.equal(spoofBodyRequester.status, 403);

    // REQUESTER, DEPT_HEAD, HR rejected on read & write (403)
    for (const deniedRole of ['REQUESTER', 'DEPT_HEAD', 'HR']) {
      const readRes = await apiFetch(baseUrl, '/api/admin/overview', { role: deniedRole });
      assert.equal(readRes.status, 403, `Expected 403 read for ${deniedRole}`);
      const writeRes = await apiFetch(baseUrl, '/api/admin/demo/seed', {
        method: 'POST',
        role: deniedRole,
        body: {},
      });
      assert.equal(writeRes.status, 403, `Expected 403 write for ${deniedRole}`);
    }

    // Create an AUDIT employee assigned to the IT department to verify AUDIT precedence over IT dept!
    const auditEmpCreate = await apiFetch(baseUrl, '/api/employees', {
      method: 'POST',
      token: adminToken,
      body: {
        empCode: 'IMH-AUDIT-01',
        username: 'auditor01',
        password: 'AuditPass#1',
        firstNameTh: 'กัลยา',
        lastNameTh: 'ตรวจสอบ',
        position: 'ผู้ตรวจสอบภายใน',
        departmentCode: 'IT',
        roleCode: 'AUDIT',
      },
    });
    assert.equal(auditEmpCreate.status, 201);

    // AUDIT in IT dept can read overview, roles-matrix, audit-trails (200), but NEVER write (403)
    const auditOverview = await apiFetch(baseUrl, '/api/admin/overview', {
      role: 'AUDIT',
      empCode: 'IMH-AUDIT-01',
    });
    assert.equal(auditOverview.status, 200);

    const auditMatrix = await apiFetch(baseUrl, '/api/admin/roles-matrix', {
      role: 'AUDIT',
      empCode: 'IMH-AUDIT-01',
    });
    assert.equal(auditMatrix.status, 200);
    assert.equal(auditMatrix.json.data.currentActor.roleCode, 'AUDIT');
    assert.equal(auditMatrix.json.data.currentActor.canReadAdminShowcase, true);
    assert.equal(auditMatrix.json.data.currentActor.canWriteAdminShowcase, false);

    const auditTrailsRead = await apiFetch(baseUrl, '/api/admin/audit-trails', {
      role: 'AUDIT',
      empCode: 'IMH-AUDIT-01',
    });
    assert.equal(auditTrailsRead.status, 200);

    const auditSeedDenied = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      role: 'AUDIT',
      empCode: 'IMH-AUDIT-01',
      body: { scenario: 'FULL_ITGC_SUITE' },
    });
    assert.equal(auditSeedDenied.status, 403);

    // JWT with must_change_password = 1 -> 403 PASSWORD_CHANGE_REQUIRED
    const auditorLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'auditor01', password: 'AuditPass#1' },
    });
    assert.equal(auditorLogin.status, 200);
    assert.equal(auditorLogin.json.data.user.mustChangePassword, true);

    const blockedMustChange = await apiFetch(baseUrl, '/api/admin/overview', {
      token: auditorLogin.json.data.token,
    });
    assert.equal(blockedMustChange.status, 403);
    assert.equal(blockedMustChange.json.error.code, 'PASSWORD_CHANGE_REQUIRED');

    // Inactive / SUSPENDED employee -> 403
    pool.rawDb.prepare("UPDATE employees SET account_status = 'SUSPENDED', is_active = 0 WHERE emp_code = 'IMH-AUDIT-01'").run();
    const suspendedBlocked = await apiFetch(baseUrl, '/api/admin/overview', {
      empCode: 'IMH-AUDIT-01',
    });
    assert.equal(suspendedBlocked.status, 403);
    // Clean up temporary test employee so starter count assertions stay clean
    pool.rawDb.prepare("DELETE FROM employees WHERE emp_code = 'IMH-AUDIT-01'").run();

    // Custom permission holder (REQUESTER with custom audit_tracker permission) can read overview
    pool.rawDb.prepare("UPDATE employees SET permissions_json = '[\"audit_tracker\"]' WHERE emp_code = 'IMH-5012'").run();
    const customPermRead = await apiFetch(baseUrl, '/api/admin/overview', {
      empCode: 'IMH-5012',
    });
    assert.equal(customPermRead.status, 200);
    const customPermWriteDenied = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      empCode: 'IMH-5012',
      body: {},
    });
    assert.equal(customPermWriteDenied.status, 403);
    pool.rawDb.prepare("UPDATE employees SET permissions_json = NULL WHERE emp_code = 'IMH-5012'").run();

    // -------------------------------------------------------------------------
    // 2. Overview Telemetry & Roles Matrix
    // -------------------------------------------------------------------------
    // Insert an archived message to confirm overview excludes archived messages
    pool.rawDb
      .prepare(
        "INSERT INTO it_helpdesk_messages (id, category, sender_name, message, status, is_archived) VALUES ('MSG-ARCH-1', 'Test', 'User', 'Archived', 'NEW', 1)"
      )
      .run();

    const overviewRes = await apiFetch(baseUrl, '/api/admin/overview', { token: adminToken });
    assert.equal(overviewRes.status, 200);
    const ov = overviewRes.json.data;
    assert.equal(ov.runtime.dbClient, 'sqlite');
    assert.equal(ov.runtime.standardCode, 'ITGC-01');
    assert.equal(ov.runtime.fiscalYear, '2569');
    assert.equal(ov.requests.byDepartment.length, 11);
    assert.equal(ov.messages.total, 0);
    assert.equal(ov.employees.total, 6);
    assert.equal(ov.employees.active, 6);
    assert.equal(ov.tableCounts.length, 19);
    assert.equal(JSON.stringify(ov).includes('password_hash'), false);

    const matrixRes = await apiFetch(baseUrl, '/api/admin/roles-matrix', { token: adminToken });
    assert.equal(matrixRes.status, 200);
    assert.equal(matrixRes.json.data.roles.length, 9);
    assert.ok(matrixRes.json.data.permissionKeys.includes('db_viewer'));
    assert.equal(
      matrixRes.json.data.currentActor.roleCode,
      adminLogin.json.data.user.roleCode
    );
    assert.equal(matrixRes.json.data.currentActor.canWriteAdminShowcase, true);

    const matrixAdminRoleRes = await apiFetch(baseUrl, '/api/admin/roles-matrix', {
      role: 'ADMIN',
    });
    assert.equal(matrixAdminRoleRes.status, 200);
    assert.equal(matrixAdminRoleRes.json.data.currentActor.roleCode, 'ADMIN');
    assert.equal(matrixAdminRoleRes.json.data.currentActor.canWriteAdminShowcase, true);

    // -------------------------------------------------------------------------
    // 3. Demo Seed Scenarios & Idempotency
    // -------------------------------------------------------------------------
    const invalidScenario = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      token: adminToken,
      body: { scenario: 'INVALID_SCENARIO' },
    });
    assert.equal(invalidScenario.status, 400);

    // Seed APPROVAL_BACKLOG
    const seedBacklog = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      token: adminToken,
      body: { scenario: 'APPROVAL_BACKLOG' },
    });
    assert.equal(seedBacklog.status, 200);
    assert.equal(seedBacklog.json.data.scenario, 'APPROVAL_BACKLOG');
    assert.equal(seedBacklog.json.data.seeded.requests, 6);
    assert.equal(seedBacklog.json.data.seeded.messages, 2);

    // Seed SECURITY_INCIDENT_AUDIT
    const seedSecurity = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      token: adminToken,
      body: { scenario: 'SECURITY_INCIDENT_AUDIT' },
    });
    assert.equal(seedSecurity.status, 200);
    assert.equal(seedSecurity.json.data.scenario, 'SECURITY_INCIDENT_AUDIT');
    assert.equal(seedSecurity.json.data.seeded.requests, 5);
    assert.equal(seedSecurity.json.data.overview.requests.total, 5);

    // Seed FULL_ITGC_SUITE twice (idempotency check)
    const seedFull1 = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      token: adminToken,
      body: { scenario: 'FULL_ITGC_SUITE' },
    });
    assert.equal(seedFull1.status, 200);
    assert.equal(seedFull1.json.data.seeded.requests, 8);
    assert.equal(seedFull1.json.data.seeded.assets, 4);
    assert.equal(seedFull1.json.data.seeded.messages, 3);

    const seedFull2 = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      token: adminToken,
      body: { scenario: 'FULL_ITGC_SUITE' },
    });
    assert.equal(seedFull2.status, 200);
    const fullOv = seedFull2.json.data.overview;
    assert.equal(fullOv.requests.total, 8);
    assert.equal(fullOv.requests.draft, 1);
    assert.equal(fullOv.requests.pendingHead, 1);
    assert.equal(fullOv.requests.pendingIt, 2);
    assert.equal(fullOv.requests.pendingApproval, 3);
    assert.equal(fullOv.requests.inProgress, 1);
    assert.equal(fullOv.requests.completed, 2);
    assert.equal(fullOv.requests.rejected, 1);
    assert.equal(fullOv.requests.demoCount, 8);
    assert.equal(fullOv.requests.byFormCode.length, 8);
    assert.equal(fullOv.assets.total, 4);
    assert.equal(fullOv.assets.active, 2);
    assert.equal(fullOv.assets.repairing, 1);
    assert.equal(fullOv.assets.disposed, 1);
    assert.equal(fullOv.messages.total, 3);
    assert.equal(fullOv.messages.newCount, 1);
    assert.equal(fullOv.messages.inProgressCount, 1);
    assert.equal(fullOv.messages.resolvedCount, 1);
    assert.equal(fullOv.employees.total, 6);

    // Verify reserved docNos on IMH-IT-006 / IMH-IT-007
    const req006Res = await apiFetch(baseUrl, '/api/requests/REQ-9999-006', { token: adminToken });
    assert.equal(req006Res.status, 200);
    assert.equal(req006Res.json.data.formData.docNo, 'MD-9999-001');
    const req007Res = await apiFetch(baseUrl, '/api/requests/REQ-9999-007', { token: adminToken });
    assert.equal(req007Res.status, 200);
    assert.equal(req007Res.json.data.formData.docNo, 'DT-9999-001');

    // -------------------------------------------------------------------------
    // 4. Single-step Advance (PENDING_HEAD -> PENDING_IT -> IN_PROGRESS -> COMPLETED)
    // -------------------------------------------------------------------------
    // Terminal / DRAFT requests -> 400
    const advanceDraft = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-008/advance', {
      method: 'POST',
      token: adminToken,
      body: {},
    });
    assert.equal(advanceDraft.status, 400);

    const advanceCompleted = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-001/advance', {
      method: 'POST',
      token: adminToken,
      body: {},
    });
    assert.equal(advanceCompleted.status, 400);

    const advanceMissing = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-999/advance', {
      method: 'POST',
      token: adminToken,
      body: {},
    });
    assert.equal(advanceMissing.status, 404);

    // IT_OFFICER cannot advance PENDING_HEAD -> 403
    const itOfficerHeadDenied = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-003/advance', {
      method: 'POST',
      role: 'IT_OFFICER',
      empCode: 'IMH-IT-03',
      body: {},
    });
    assert.equal(itOfficerHeadDenied.status, 403);

    // Step 1: ADMIN advances REQ-9999-003 (IMH-IT-003) PENDING_HEAD -> PENDING_IT
    const step1 = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-003/advance', {
      method: 'POST',
      token: adminToken,
      body: { comment: 'อนุมัติขั้นหัวหน้าแผนก (Showcase)' },
    });
    assert.equal(step1.status, 200);
    assert.equal(step1.json.data.status, 'PENDING_IT');
    assert.equal(step1.json.data.formData.approvals.deptHeadApproved, true);
    const headWf = step1.json.data.approvals.find((a) => a.stepName === 'DEPT_HEAD');
    assert.equal(headWf.status, 'APPROVED');
    assert.match(headWf.digitalSignatureHash, /^IMH-[0-9A-F]{24}$/);

    // Step 2: IT_OFFICER advances REQ-9999-003 PENDING_IT -> IN_PROGRESS
    const step2 = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-003/advance', {
      method: 'POST',
      role: 'IT_OFFICER',
      empCode: 'IMH-IT-03',
      body: { comment: 'ดำเนินการตั้งค่า VPN แล้ว' },
    });
    assert.equal(step2.status, 200);
    assert.equal(step2.json.data.status, 'IN_PROGRESS');
    assert.equal(step2.json.data.formData.approvals.itFeasible, true);
    const itWf = step2.json.data.approvals.find((a) => a.stepName === 'IT_ACTION');
    assert.equal(itWf.status, 'APPROVED');
    assert.match(itWf.digitalSignatureHash, /^IMH-[0-9A-F]{24}$/);

    // Step 3: ADMIN advances REQ-9999-003 IN_PROGRESS -> COMPLETED
    const step3 = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-003/advance', {
      method: 'POST',
      token: adminToken,
      body: { comment: 'อนุมัติปิดงานสมบูรณ์' },
    });
    assert.equal(step3.status, 200);
    assert.equal(step3.json.data.status, 'COMPLETED');
    assert.equal(step3.json.data.formData.approvals.executiveApproved, true);
    const execWf = step3.json.data.approvals.find((a) => a.stepName === 'EXECUTIVE');
    assert.equal(execWf.status, 'APPROVED');
    assert.match(execWf.digitalSignatureHash, /^IMH-[0-9A-F]{24}$/);

    // -------------------------------------------------------------------------
    // 5. Bulk Triage (validation, partial failure, reject)
    // -------------------------------------------------------------------------
    const badBulkEmpty = await apiFetch(baseUrl, '/api/admin/requests/bulk-triage', {
      method: 'POST',
      token: adminToken,
      body: { requestIds: [], action: 'APPROVE' },
    });
    assert.equal(badBulkEmpty.status, 400);

    const badBulkRejectNoComment = await apiFetch(baseUrl, '/api/admin/requests/bulk-triage', {
      method: 'POST',
      token: adminToken,
      body: { requestIds: ['REQ-9999-004'], action: 'REJECT', comment: '   ' },
    });
    assert.equal(badBulkRejectNoComment.status, 400);

    const badBulkRejectNullComment = await apiFetch(baseUrl, '/api/admin/requests/bulk-triage', {
      method: 'POST',
      token: adminToken,
      body: { requestIds: ['REQ-9999-004'], action: 'REJECT', comment: null },
    });
    assert.equal(badBulkRejectNullComment.status, 400);

    // Partial failure: REQ-9999-004 (PENDING_IT -> IN_PROGRESS), REQ-9999-008 (DRAFT -> fails), REQ-9999-999 (missing -> fails)
    const bulkApprove = await apiFetch(baseUrl, '/api/admin/requests/bulk-triage', {
      method: 'POST',
      token: adminToken,
      body: {
        requestIds: ['REQ-9999-004', 'REQ-9999-008', 'REQ-9999-999'],
        action: 'APPROVE',
        comment: 'Bulk approve triage test',
      },
    });
    assert.equal(bulkApprove.status, 200);
    assert.equal(bulkApprove.json.data.totalRequested, 3);
    assert.equal(bulkApprove.json.data.succeededCount, 1);
    assert.equal(bulkApprove.json.data.failedCount, 2);
    assert.equal(bulkApprove.json.data.results[0].ok, true);
    assert.equal(bulkApprove.json.data.results[0].previousStatus, 'PENDING_IT');
    assert.equal(bulkApprove.json.data.results[0].newStatus, 'IN_PROGRESS');
    assert.equal(bulkApprove.json.data.results[1].ok, false);
    assert.equal(bulkApprove.json.data.results[2].ok, false);

    // Bulk approve with comment: null falls back to default comment 'อนุมัติเรียบร้อย'
    const bulkApproveNullComment = await apiFetch(baseUrl, '/api/admin/requests/bulk-triage', {
      method: 'POST',
      token: adminToken,
      body: {
        requestIds: ['REQ-9999-004'],
        action: 'APPROVE',
        comment: null,
      },
    });
    assert.equal(bulkApproveNullComment.status, 200);
    assert.equal(bulkApproveNullComment.json.data.succeededCount, 1);
    assert.equal(bulkApproveNullComment.json.data.results[0].newStatus, 'COMPLETED');
    const req004AfterBulk = await apiFetch(baseUrl, '/api/requests/REQ-9999-004', {
      token: adminToken,
    });
    assert.equal(req004AfterBulk.status, 200);
    const req004ExecWf = req004AfterBulk.json.data.approvals.find(
      (a) => a.stepName === 'EXECUTIVE'
    );
    assert.equal(req004ExecWf?.comments, 'อนุมัติเรียบร้อย');

    // Bulk reject REQ-9999-005
    const bulkReject = await apiFetch(baseUrl, '/api/admin/requests/bulk-triage', {
      method: 'POST',
      token: adminToken,
      body: {
        requestIds: ['REQ-9999-005'],
        action: 'REJECT',
        comment: 'ขอให้ยื่นคำขอใหม่พร้อมเอกสารยืนยัน',
      },
    });
    assert.equal(bulkReject.status, 200);
    assert.equal(bulkReject.json.data.succeededCount, 1);
    assert.equal(bulkReject.json.data.results[0].newStatus, 'REJECTED');

    // -------------------------------------------------------------------------
    // 6. Reset Isolation (Preserving Real Records!)
    // -------------------------------------------------------------------------
    const realAsset = await apiFetch(baseUrl, '/api/assets', {
      method: 'POST',
      role: 'IT_OFFICER',
      empCode: 'IMH-IT-03',
      body: {
        assetCode: 'PC-REAL-01',
        serialNumber: 'SN-REAL-001',
        deviceType: 'PC',
        brand: 'Dell',
        model: 'OptiPlex 5000',
        department: 'แผนกฝ่ายการเงิน',
      },
    });
    assert.equal(realAsset.status, 201);

    const realReq = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      role: 'REQUESTER',
      empCode: 'IMH-5012',
      body: {
        formCode: 'IMH-IT-002',
        status: 'PENDING_HEAD',
        department: 'แผนกฝ่ายการเงิน',
        formData: { problemDescription: 'Real production ticket should survive demo reset' },
      },
    });
    assert.equal(realReq.status, 201);
    assert.equal(realReq.json.data.id, 'REQ-2569-001');

    const realMsg = await apiFetch(baseUrl, '/api/messages', {
      method: 'POST',
      body: {
        senderName: 'น.ส. ศิริพร บุญมี',
        empCode: 'IMH-5012',
        message: 'Real user helpdesk message',
      },
    });
    assert.equal(realMsg.status, 201);

    const resetRes = await apiFetch(baseUrl, '/api/admin/demo/reset', {
      method: 'POST',
      token: adminToken,
    });
    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.json.data.removed.requests, 8);
    assert.equal(resetRes.json.data.removed.assets, 4);
    assert.equal(resetRes.json.data.removed.messages, 3);
    assert.ok(resetRes.json.data.removed.routineLogs >= 11);

    const afterResetOv = resetRes.json.data.overview;
    assert.equal(afterResetOv.requests.total, 1);
    assert.equal(afterResetOv.requests.demoCount, 0);
    assert.equal(afterResetOv.assets.total, 1);
    assert.equal(afterResetOv.messages.total, 1);
    assert.equal(afterResetOv.employees.total, 6);

    // Real request, real asset, real message still exist
    const realReqCheck = await apiFetch(baseUrl, `/api/requests/${realReq.json.data.id}`);
    assert.equal(realReqCheck.status, 200);
    const realAssetCheck = await apiFetch(baseUrl, '/api/assets/PC-REAL-01');
    assert.equal(realAssetCheck.status, 200);

    // -------------------------------------------------------------------------
    // 7. Admin Audit Trails
    // -------------------------------------------------------------------------
    const demoSeedAudits = await apiFetch(baseUrl, '/api/admin/audit-trails?actionType=DEMO_SEED', {
      role: 'AUDIT',
    });
    assert.equal(demoSeedAudits.status, 200);
    assert.ok(demoSeedAudits.json.data.length >= 3);

    const demoResetAudits = await apiFetch(baseUrl, '/api/admin/audit-trails?actionType=DEMO_RESET', {
      role: 'AUDIT',
    });
    assert.equal(demoResetAudits.status, 200);
    assert.equal(demoResetAudits.json.data.length, 1);

    const bulkAudits = await apiFetch(baseUrl, '/api/admin/audit-trails?actionType=ADMIN_BULK_TRIAGE', {
      token: adminToken,
    });
    assert.equal(bulkAudits.status, 200);
    assert.equal(bulkAudits.json.data.length, 3);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  }
});
