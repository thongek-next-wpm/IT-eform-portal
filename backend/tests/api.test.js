const test = require('node:test');
const assert = require('node:assert/strict');
const { createInMemoryPool } = require('./helpers/mockDb');
const { createApp } = require('../src/app');

async function startTestServer() {
  const pool = createInMemoryPool();
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  return { server, baseUrl, pool };
}

async function apiFetch(baseUrl, path, { method = 'GET', body = null, role = 'REQUESTER', empCode = null } = {}) {
  const headers = { 'content-type': 'application/json', 'x-actor-role': role };
  if (empCode) headers['x-actor-emp-code'] = empCode;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

test('End-to-end API lifecycle across master data, assets, all 8 forms, approvals, and audit trails', async () => {
  const { server, baseUrl, pool } = await startTestServer();

  try {
    // 1. Health & Master Bootstrap
    const health = await apiFetch(baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.data.database, 'connected');

    const bootstrap = await apiFetch(baseUrl, '/api/master/bootstrap');
    assert.equal(bootstrap.status, 200);
    assert.equal(bootstrap.json.data.departments.length, 11);
    assert.equal(bootstrap.json.data.roles.length, 6);
    assert.equal(bootstrap.json.data.employees.length, 6);
    assert.equal(bootstrap.json.data.employees[0].hasPassword, true);
    assert.equal(bootstrap.json.data.employees[0].password_hash, undefined);
    assert.equal(bootstrap.json.data.formCatalog.length, 8);

    // 2. Asset creation
    const assetRes = await apiFetch(baseUrl, '/api/assets', {
      method: 'POST',
      role: 'IT_OFFICER',
      body: {
        assetCode: 'NB-FIN-01',
        serialNumber: 'SN-DELL-3420',
        deviceType: 'Notebook',
        brand: 'Dell',
        model: 'Latitude 3420',
        department: 'ฝ่ายบริหารสารสนเทศ (IT)',
      },
    });
    assert.equal(assetRes.status, 201);
    assert.equal(assetRes.json.data.status, 'ACTIVE');

    // 3. Create Draft IMH-IT-003 -> Submit -> Dept Head Approve -> IT Officer Approve -> Executive Approve
    const draft003 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      role: 'REQUESTER',
      empCode: 'IMH-5012',
      body: {
        formCode: 'IMH-IT-003',
        status: 'DRAFT',
        department: 'แผนกฝ่ายการเงิน',
        formData: {
          requestDate: '2026-11-18',
          name: 'น.ส. ศิริพร บุญมี',
          department: 'แผนกฝ่ายการเงิน',
          purposes: { requestAccess: true },
          purposeDetails: 'ขอเปิดสิทธิ์ VPN',
          reasons: 'ปฏิบัติงานตรวจสอบบัญชี',
        },
      },
    });
    assert.equal(draft003.status, 201);
    assert.equal(draft003.json.data.id, 'REQ-2569-001');
    assert.equal(draft003.json.data.status, 'DRAFT');

    const submitted = await apiFetch(baseUrl, `/api/requests/${draft003.json.data.id}/submit`, {
      method: 'POST',
      role: 'REQUESTER',
      empCode: 'IMH-5012',
    });
    assert.equal(submitted.status, 200);
    assert.equal(submitted.json.data.status, 'PENDING_HEAD');
    assert.equal(submitted.json.data.approvals.length, 4);

    // Requester cannot approve
    const forbiddenApprove = await apiFetch(baseUrl, `/api/requests/${draft003.json.data.id}/approve`, {
      method: 'POST',
      role: 'REQUESTER',
    });
    assert.equal(forbiddenApprove.status, 403);

    // Dept head approves -> PENDING_IT
    const headApproved = await apiFetch(baseUrl, `/api/requests/${draft003.json.data.id}/approve`, {
      method: 'POST',
      role: 'DEPT_HEAD',
      empCode: 'IMH-4022',
      body: { comment: 'เห็นควรอนุมัติ 15 วัน' },
    });
    assert.equal(headApproved.status, 200);
    assert.equal(headApproved.json.data.status, 'PENDING_IT');
    assert.equal(headApproved.json.data.formData.approvals.deptHeadApproved, true);

    // IT Officer approves -> IN_PROGRESS
    const itApproved = await apiFetch(baseUrl, `/api/requests/${draft003.json.data.id}/approve`, {
      method: 'POST',
      role: 'IT_OFFICER',
      empCode: 'IMH-IT-03',
      body: { comment: 'ระบบ FortiGate รองรับได้' },
    });
    assert.equal(itApproved.status, 200);
    assert.equal(itApproved.json.data.status, 'IN_PROGRESS');
    assert.equal(itApproved.json.data.formData.approvals.itFeasible, true);

    // IT Manager approves -> COMPLETED
    const execApproved = await apiFetch(baseUrl, `/api/requests/${draft003.json.data.id}/approve`, {
      method: 'POST',
      role: 'IT_MANAGER',
      empCode: 'IMH-EXEC-01',
      body: { comment: 'อนุมัติตามเสนอ' },
    });
    assert.equal(execApproved.status, 200);
    assert.equal(execApproved.json.data.status, 'COMPLETED');
    assert.equal(execApproved.json.data.formData.approvals.executiveApproved, true);

    // Completed request cannot be edited via PUT
    const editCompleted = await apiFetch(baseUrl, `/api/requests/${draft003.json.data.id}`, {
      method: 'PUT',
      role: 'REQUESTER',
      body: { title: 'Tampered Title' },
    });
    assert.equal(editCompleted.status, 400);

    // Print export log works on COMPLETED request
    const printLog = await apiFetch(baseUrl, `/api/requests/${draft003.json.data.id}/print-export`, {
      method: 'POST',
      role: 'REQUESTER',
    });
    assert.equal(printLog.status, 200);
    assert.equal(printLog.json.data.recorded, true);

    // 4. Form 004 Asset Handover completion syncs asset holder!
    const form004 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      role: 'REQUESTER',
      empCode: 'IMH-5012',
      body: {
        formCode: 'IMH-IT-004',
        status: 'PENDING_HEAD',
        department: 'แผนกฝ่ายการเงิน',
        formData: {
          transferType: 'receive',
          employeeName: 'น.ส. ศิริพร บุญมี',
          empId: 'IMH-5012',
          department: 'แผนกฝ่ายการเงิน',
          items: [
            { no: 1, itemName: 'Notebook Dell', brandModel: 'Latitude 3420', serialNo: 'SN-DELL-3420', condition: 'ปกติ' },
          ],
        },
      },
    });
    assert.equal(form004.status, 201);

    const complete004 = await apiFetch(baseUrl, `/api/requests/${form004.json.data.id}/approve`, {
      method: 'POST',
      role: 'IT_MANAGER',
      empCode: 'IMH-EXEC-01',
    });
    assert.equal(complete004.status, 200);
    assert.equal(complete004.json.data.status, 'COMPLETED');

    const assetAfterHandover = await apiFetch(baseUrl, '/api/assets/NB-FIN-01');
    assert.equal(assetAfterHandover.json.data.holderEmpCode, 'IMH-5012');
    assert.equal(assetAfterHandover.json.data.departmentCode, 'FIN');

    // 5. Reject requires comment & Draft can be deleted while Submitted cannot
    const form005 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      role: 'REQUESTER',
      body: {
        formCode: 'IMH-IT-005',
        status: 'PENDING_HEAD',
        formData: { username: 'siriporn.b', reason: 'Forgot password' },
      },
    });
    assert.equal(form005.status, 201);

    const rejectNoComment = await apiFetch(baseUrl, `/api/requests/${form005.json.data.id}/reject`, {
      method: 'POST',
      role: 'DEPT_HEAD',
      body: {},
    });
    assert.equal(rejectNoComment.status, 400);

    const rejectOk = await apiFetch(baseUrl, `/api/requests/${form005.json.data.id}/reject`, {
      method: 'POST',
      role: 'DEPT_HEAD',
      body: { comment: 'กรุณาติดต่อยืนยันตัวตนกับฝ่าย HR ก่อน' },
    });
    assert.equal(rejectOk.status, 200);
    assert.equal(rejectOk.json.data.status, 'REJECTED');

    // Create remaining forms 001, 002, 006, 007, 008
    for (const sample of [
      {
        formCode: 'IMH-IT-001',
        status: 'PENDING_HEAD',
        formData: { empId: 'IMH-6001', firstNameTh: 'นภาภรณ์', lastNameTh: 'ชัยชนะ', position: 'การตลาด', department: 'แผนกการตลาด' },
      },
      {
        formCode: 'IMH-IT-002',
        status: 'PENDING_HEAD',
        formData: { problemDescription: 'เปิดเครื่องไม่ติด', department: 'แผนกจัดซื้อ' },
      },
      {
        formCode: 'IMH-IT-006',
        status: 'PENDING_HEAD',
        formData: { reason: 'Hard Disk Bad Sector', destructionMethod: 'physical', serialNo: 'SN-DELL-3420', department: 'ฝ่ายบริหารสารสนเทศ (IT)' },
      },
      {
        formCode: 'IMH-IT-007',
        status: 'PENDING_HEAD',
        formData: { dataDetails: 'DICOM X-Ray files', department: 'แผนกประมวล' },
      },
      {
        formCode: 'IMH-IT-008',
        status: 'DRAFT',
        formData: { deviceType: 'PC-PUR-01', checkDate: '2026-11-19', overallResult: 'NORMAL', checklist: [{ id: 1, title: 'Hardware', isNormal: true, detail: 'OK' }] },
      },
    ]) {
      const created = await apiFetch(baseUrl, '/api/requests', {
        method: 'POST',
        role: 'REQUESTER',
        body: sample,
      });
      assert.equal(created.status, 201, `Failed creating ${sample.formCode}: ${JSON.stringify(created.json)}`);
    }

    // Check summary & audit trails
    const summary = await apiFetch(baseUrl, '/api/requests/summary');
    assert.equal(summary.status, 200);
    assert.equal(summary.json.data.total, 8);
    assert.equal(summary.json.data.completed, 2);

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
    assert.ok(audits.json.data.length >= 10);

    // Invalid role header rejected cleanly
    const badRole = await apiFetch(baseUrl, '/api/requests', { role: 'SUPER_ADMIN' });
    assert.equal(badRole.status, 400);

    // Confirm auto-registered new employee IMH-6001 exists in state
    assert.ok(pool.state.employees.some((e) => e.emp_code === 'IMH-6001'));

    // 6. Verify GET /api/requests/:id round-trips form details for 001, 002, 006, 007, 008
    const listAll = await apiFetch(baseUrl, '/api/requests?includeDetails=true');
    assert.equal(listAll.status, 200);
    assert.equal(listAll.json.data.length, 8);
    const req008 = listAll.json.data.find((r) => r.formCode === 'IMH-IT-008');
    assert.ok(req008);
    assert.equal(req008.formData.checklist.length, 1);

    // 7. Delete DRAFT succeeds; delete PENDING_HEAD forbidden
    const delDraft = await apiFetch(baseUrl, `/api/requests/${req008.id}`, { method: 'DELETE' });
    assert.equal(delDraft.status, 200);
    assert.equal(delDraft.json.data.deleted, true);

    const req002 = listAll.json.data.find((r) => r.formCode === 'IMH-IT-002');
    const delPending = await apiFetch(baseUrl, `/api/requests/${req002.id}`, { method: 'DELETE' });
    assert.equal(delPending.status, 403);

    // 8. Complete IMH-IT-006 -> asset SN-DELL-3420 becomes DISPOSED
    const req006 = listAll.json.data.find((r) => r.formCode === 'IMH-IT-006');
    const dispose006 = await apiFetch(baseUrl, `/api/requests/${req006.id}/approve`, {
      method: 'POST',
      role: 'IT_MANAGER',
      empCode: 'IMH-EXEC-01',
    });
    assert.equal(dispose006.status, 200);
    const assetDisposed = await apiFetch(baseUrl, '/api/assets/NB-FIN-01');
    assert.equal(assetDisposed.json.data.status, 'DISPOSED');
    assert.equal(assetDisposed.json.data.currentHolderEmpId, null);

    // 9. Validation & conflict & 404 checks
    const invalidSubmit002 = await apiFetch(baseUrl, '/api/requests', {
      method: 'POST',
      body: { formCode: 'IMH-IT-002', status: 'PENDING_HEAD', formData: { problemDescription: '' } },
    });
    assert.equal(invalidSubmit002.status, 400);

    const dupDept = await apiFetch(baseUrl, '/api/departments', {
      method: 'POST',
      body: { code: 'IT', nameTh: 'ซ้ำ' },
    });
    assert.equal(dupDept.status, 409);

    const missingReq = await apiFetch(baseUrl, '/api/requests/REQ-2569-999');
    assert.equal(missingReq.status, 404);

    const unknownRoute = await apiFetch(baseUrl, '/api/does-not-exist');
    assert.equal(unknownRoute.status, 404);

    // 10. Auth & User/Password Management
    const badLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'wrong-password' },
    });
    assert.equal(badLogin.status, 401);

    const adminLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'admin1234' },
    });
    assert.equal(adminLogin.status, 200);
    assert.ok(adminLogin.json.data.token);
    assert.equal(adminLogin.json.data.user.username, 'admin');
    assert.equal(adminLogin.json.data.user.password_hash, undefined);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { authorization: `Bearer ${adminLogin.json.data.token}` },
    });
    assert.equal(meRes.status, 200);
    const meJson = await meRes.json();
    assert.equal(meJson.data.user.username, 'admin');

    // Public registration cannot self-assign privileged role
    const badReg = await apiFetch(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        username: 'hacker01',
        password: 'password123',
        firstNameTh: 'ทดสอบ',
        lastNameTh: 'แฮก',
        roleCode: 'IT_MANAGER',
      },
    });
    assert.equal(badReg.status, 403);

    const regRes = await apiFetch(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        empCode: 'IMH-9001',
        username: 'nurse01',
        password: 'nursePassword1',
        firstNameTh: 'พยาบาล',
        lastNameTh: 'ใจดี',
        department: 'แผนกฝ่ายการเงิน',
      },
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.json.data.user.username, 'nurse01');
    assert.equal(regRes.json.data.user.roleCode, 'REQUESTER');

    const nurseLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'nurse01', password: 'nursePassword1' },
    });
    assert.equal(nurseLogin.status, 200);

    // Change password and re-login
    const chgPwRes = await fetch(`${baseUrl}/api/auth/change-password`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${nurseLogin.json.data.token}`,
      },
      body: JSON.stringify({ currentPassword: 'nursePassword1', newPassword: 'nursePassword2' }),
    });
    assert.equal(chgPwRes.status, 200);

    const nurseNewLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'nurse01', password: 'nursePassword2' },
    });
    assert.equal(nurseNewLogin.status, 200);

    const empCreateRes = await apiFetch(baseUrl, '/api/employees', {
      method: 'POST',
      role: 'IT_MANAGER',
      empCode: 'ADMIN-01',
      body: {
        empCode: 'IMH-9002',
        username: 'doctor01',
        password: 'docPassword1',
        firstNameTh: 'สมหมาย',
        lastNameTh: 'รักษาดี',
        position: 'แพทย์',
        departmentCode: 'LAB',
        roleCode: 'DEPT_HEAD',
      },
    });
    assert.equal(empCreateRes.status, 201);
    assert.equal(empCreateRes.json.data.username, 'doctor01');
    assert.equal(empCreateRes.json.data.hasPassword, true);

    const docLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'doctor01', password: 'docPassword1' },
    });
    assert.equal(docLogin.status, 200);
    assert.equal(docLogin.json.data.user.roleCode, 'DEPT_HEAD');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
