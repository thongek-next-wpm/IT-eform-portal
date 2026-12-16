import { test, expect } from '@playwright/test';

async function loginViaUI(page, identifier, password) {
  await page.goto('/');
  const form = page.locator('form');
  await expect(form.locator('input[type="text"]')).toBeVisible();
  await form.locator('input[type="text"]').fill(identifier);
  await form.locator('input[type="password"]').fill(password);
  await form.locator('button[type="submit"]').click();
}

async function waitForDashboard(page) {
  await expect(page.locator('header')).toBeVisible();
  await expect(
    page.locator('header button[title="ออกจากระบบ"], header button[title="Log Out"]').first()
  ).toBeVisible();
}

test.describe('IMH-IT E-Form Portal — Admin Capability Showcase E2E', () => {
  test('Flow 1: Admin telemetry, scenario seeding, workflow advance & bulk triage, audit trail, Routine/Audit pages, and safe reset', async ({
    page,
  }) => {
    test.setTimeout(90_000);

    const pageErrors = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });
    const api5xxErrors = [];
    page.on('response', (res) => {
      if (res.url().includes('/api/') && res.status() >= 500) {
        api5xxErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    // 1. Create a real non-showcase request beforehand so safe reset isolation is verified
    const realCreateRes = await page.request.post('/api/requests', {
      headers: {
        'x-actor-role': 'REQUESTER',
        'x-actor-emp-code': 'IMH-5012',
      },
      data: {
        formCode: 'IMH-IT-001',
        status: 'PENDING_HEAD',
        department: 'แผนกฝ่ายการเงิน',
        formData: {
          requestDate: '2026-12-16',
          startDate: '2026-12-20',
          title: 'น.ส.',
          firstNameTh: 'ศิริพร',
          lastNameTh: 'บุญมี',
          empId: 'IMH-5012',
          position: 'เจ้าหน้าที่การเงิน',
          department: 'แผนกฝ่ายการเงิน',
          mobile: '081-456-7890',
          usage: { pc: true, email: true, internet: true },
        },
      },
    });
    expect(realCreateRes.ok()).toBeTruthy();
    const realReqJson = await realCreateRes.json();
    const realRequestId = realReqJson.data.id;
    expect(realRequestId).toMatch(/^REQ-\d{4}-\d+$/);
    expect(realRequestId).not.toMatch(/^REQ-9999-/);

    // 2. Log in as admin via UI and open Admin Showcase via Sidebar
    await loginViaUI(page, 'admin', 'admin1234');
    await waitForDashboard(page);

    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('ERR_NAME_NOT_RESOLVED')) {
        consoleErrors.push(msg.text());
      }
    });

    const showcaseNav = page.getByTestId('nav-admin-showcase');
    await expect(showcaseNav).toBeVisible();
    await showcaseNav.click();
    await expect(page).toHaveURL(/[?&]tab=admin_showcase/);
    await expect(page.getByTestId('admin-showcase-page')).toBeVisible();

    // 3. Verify live Operations Telemetry KPIs, runtime badge, and 19 database table counts
    await expect(page.getByTestId('runtime-db-badge')).toContainText('DB: sqlite');
    await expect(page.getByTestId('kpi-total-requests')).toBeVisible();
    await expect(page.getByTestId('kpi-assets')).toBeVisible();
    await expect(page.getByTestId('kpi-messages')).toBeVisible();

    const tableNames = [
      'departments',
      'roles',
      'employees',
      'assets',
      'service_requests',
      'form_001_accounts',
      'form_008_checklist_items',
      'approval_workflows',
      'audit_trails',
      'it_helpdesk_messages',
      'it_routine_logs',
    ];
    for (const tbl of tableNames) {
      await expect(page.locator(`[title="${tbl}"]`)).toBeVisible();
    }

    // 4. Seed FULL_ITGC_SUITE in Tab 2 (Demo Scenario Orchestrator)
    await page.getByTestId('tab-orchestrator').click();
    await page.getByTestId('scenario-card-FULL_ITGC_SUITE').click();

    const [seedRes] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/api/admin/demo/seed') && res.request().method() === 'POST'
      ),
      page.getByTestId('btn-seed-scenario').click(),
    ]);
    expect(seedRes.status()).toBe(200);

    const seedSummary = page.getByTestId('seed-summary-panel');
    await expect(seedSummary).toBeVisible();
    await expect(seedSummary).toContainText('FULL_ITGC_SUITE');
    await expect(seedSummary).toContainText('Requests: 8 | Assets: 4 | Messages: 3');

    // Verify telemetry KPIs reflect seeded data + real request
    await page.getByTestId('tab-overview').click();
    const totalRequestsText = await page.getByTestId('kpi-total-requests').innerText();
    expect(Number(totalRequestsText.trim())).toBeGreaterThanOrEqual(9);
    const totalAssetsText = await page.getByTestId('kpi-assets').innerText();
    expect(Number(totalAssetsText.trim())).toBeGreaterThanOrEqual(4);
    const totalMessagesText = await page.getByTestId('kpi-messages').innerText();
    expect(Number(totalMessagesText.trim())).toBeGreaterThanOrEqual(3);

    // 5. Tab 3: Bulk Triage & Workflow Simulator — advance 1 step + bulk approve
    await page.getByTestId('tab-triage').click();
    const row003 = page.getByTestId('triage-row-REQ-9999-003');
    const row004 = page.getByTestId('triage-row-REQ-9999-004');
    await expect(row003).toBeVisible();
    await expect(row004).toBeVisible();

    const [advanceRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/admin/requests/REQ-9999-003/advance') &&
          res.request().method() === 'POST'
      ),
      page.getByTestId('btn-advance-REQ-9999-003').click(),
    ]);
    expect(advanceRes.status()).toBe(200);

    await expect(row003).toContainText(/รอฝ่าย IT ตรวจ|Pending IT|PENDING_IT/);
    const hash003 = page.getByTestId('sig-hash-REQ-9999-003');
    await expect(hash003).toBeVisible();
    expect((await hash003.innerText()).trim()).toMatch(/^IMH-[0-9A-F]{24}$/);

    // Bulk approve REQ-9999-004 (PENDING_IT -> IN_PROGRESS)
    await page.locator('input[aria-label="Select REQ-9999-004"]').check();
    await page.getByTestId('bulk-triage-comment').fill('E2E bulk approve verification');

    const [bulkRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/admin/requests/bulk-triage') && res.request().method() === 'POST'
      ),
      page.getByTestId('btn-bulk-approve').click(),
    ]);
    expect(bulkRes.status()).toBe(200);

    const bulkSummary = page.getByTestId('bulk-triage-result');
    await expect(bulkSummary).toBeVisible();
    await expect(bulkSummary).toContainText('REQ-9999-004: PENDING_IT → IN_PROGRESS');
    const hash004 = page.getByTestId('sig-hash-REQ-9999-004');
    await expect(hash004).toBeVisible();
    expect((await hash004.innerText()).trim()).toMatch(/^IMH-[0-9A-F]{24}$/);

    // 6. Tab 4: RBAC SoD Matrix & Live Audit Trail (/api/admin/audit-trails)
    await page.getByTestId('tab-governance').click();
    await expect(page.getByTestId('matrix-row-ADMIN')).toBeVisible();
    await expect(page.getByTestId('matrix-row-AUDIT')).toBeVisible();
    await expect(page.getByTestId('matrix-row-REQUESTER')).toBeVisible();

    const [auditBulkRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/admin/audit-trails') &&
          res.url().includes('actionType=ADMIN_BULK_TRIAGE')
      ),
      page.getByTestId('audit-action-filter').selectOption('ADMIN_BULK_TRIAGE'),
    ]);
    expect(auditBulkRes.status()).toBe(200);
    await expect(page.locator('#admin-panel-governance table').nth(1)).toContainText(
      'ADMIN_BULK_TRIAGE'
    );

    await page.getByTestId('audit-action-filter').selectOption('ALL');
    const [auditReqRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes('/api/admin/audit-trails') &&
          res.url().includes('requestId=REQ-9999-003')
      ),
      page.getByTestId('audit-request-filter').fill('REQ-9999-003'),
    ]);
    expect(auditReqRes.status()).toBe(200);
    const auditTable = page.locator('#admin-panel-governance table').nth(1);
    await expect(auditTable).toContainText('REQ-9999-003');
    await expect(auditTable).toContainText('APPROVE');

    // 7. Navigate via Sidebar to RoutineLogsPage and AuditTrackerPage
    await page.getByTestId('nav-routine-logs').click();
    await expect(page).toHaveURL(/[?&]tab=routine_logs/);
    await expect(page.locator('table').first()).toContainText('F-COM-001');
    await expect(page.locator('table').first()).toContainText('F-COM-008');

    await page.getByTestId('nav-audit-tracker').click();
    await expect(page).toHaveURL(/[?&]tab=audit_tracker/);
    await expect(page.locator('table').first()).toContainText('REQ-9999-003');
    await expect(page.locator('table').first()).toContainText(realRequestId);

    // 8. Return to Admin Showcase and execute Safe Reset via ConfirmDialog
    await page.getByTestId('nav-admin-showcase').click();
    await expect(page.getByTestId('admin-showcase-page')).toBeVisible();
    await page.getByTestId('tab-orchestrator').click();
    await page.getByTestId('btn-reset-showcase').click();

    const confirmDialog = page.getByRole('dialog');
    await expect(confirmDialog).toBeVisible();
    const [resetRes] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/api/admin/demo/reset') && res.request().method() === 'POST'
      ),
      confirmDialog.getByRole('button', { name: /ยืนยันล้างข้อมูลสาธิต|Confirm Reset/ }).click(),
    ]);
    expect(resetRes.status()).toBe(200);

    await expect(page.getByTestId('reset-summary-panel')).toBeVisible();

    // Verify REQ-9999-% removed while real non-showcase request remains intact
    await page.getByTestId('tab-triage').click();
    await expect(page.getByTestId('triage-row-REQ-9999-003')).toHaveCount(0);
    await expect(page.getByTestId(`triage-row-${realRequestId}`)).toBeVisible();

    const afterReqsRes = await page.request.get('/api/requests');
    expect(afterReqsRes.ok()).toBeTruthy();
    const afterReqsJson = await afterReqsRes.json();
    const ids = (afterReqsJson.data || []).map((r) => r.id);
    expect(ids.some((id) => id.startsWith('REQ-9999-'))).toBe(false);
    expect(ids).toContain(realRequestId);

    expect(api5xxErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('Flow 2: RBAC enforcement hides/blocks REQUESTER and keeps AUDIT strictly read-only', async ({
    page,
  }) => {
    test.setTimeout(90_000);

    // Part A: REQUESTER (siriporn) cannot see nav, is redirected on ?tab=admin_showcase, and gets 403 on APIs
    await loginViaUI(page, 'siriporn', 'imh1234');
    await waitForDashboard(page);

    await expect(page.getByTestId('nav-admin-showcase')).toHaveCount(0);
    await expect(page.getByTestId('nav-audit-tracker')).toHaveCount(0);
    await expect(page.getByTestId('nav-routine-logs')).toHaveCount(0);

    await page.goto('/?tab=admin_showcase');
    await waitForDashboard(page);
    await expect(page.getByTestId('admin-showcase-page')).toHaveCount(0);

    const reqOverviewRes = await page.request.get('/api/admin/overview');
    expect(reqOverviewRes.status()).toBe(403);
    const reqSeedRes = await page.request.post('/api/admin/demo/seed', {
      data: { scenario: 'FULL_ITGC_SUITE' },
    });
    expect(reqSeedRes.status()).toBe(403);

    // Part B: Provision a fresh AUDIT user via admin API, seed backlog, and verify read-only enforcement
    await page.context().clearCookies();
    const adminLoginRes = await page.request.post('/api/auth/login', {
      data: { identifier: 'admin', password: 'admin1234' },
    });
    expect(adminLoginRes.ok()).toBeTruthy();

    const seedRes = await page.request.post('/api/admin/demo/seed', {
      data: { scenario: 'APPROVAL_BACKLOG' },
    });
    expect(seedRes.ok()).toBeTruthy();

    const suffix = Date.now().toString().slice(-6);
    const auditUsername = `e2eaudit${suffix}`;
    const auditEmpCode = `AUD-${suffix}`;
    const initPassword = `AuditInit#${suffix}`;
    const finalPassword = `AuditFinal#${suffix}`;

    const createAuditRes = await page.request.post('/api/employees', {
      data: {
        empCode: auditEmpCode,
        username: auditUsername,
        password: initPassword,
        title: 'นาง',
        firstNameTh: 'กัลยา',
        lastNameTh: 'ผู้ตรวจสอบ',
        position: 'ผู้ตรวจสอบภายใน',
        departmentCode: 'ACC',
        roleCode: 'AUDIT',
      },
    });
    expect(createAuditRes.status()).toBe(201);

    // Log in as the new AUDIT user, complete forced password change, and inspect Admin Showcase
    await page.context().clearCookies();
    await page.evaluate(() => localStorage.clear());

    await loginViaUI(page, auditUsername, initPassword);
    await expect(
      page.getByRole('heading', { name: /ตั้งรหัสผ่านใหม่|Set New Password/ })
    ).toBeVisible();
    const pwInputs = page.locator('form input[type="password"]');
    await pwInputs.nth(0).fill(finalPassword);
    await pwInputs.nth(1).fill(finalPassword);
    await page.locator('form button[type="submit"]').click();
    await waitForDashboard(page);

    await expect(page.getByTestId('nav-admin-showcase')).toBeVisible();
    await expect(page.getByTestId('nav-audit-tracker')).toBeVisible();
    await expect(page.getByTestId('nav-routine-logs')).toHaveCount(0);

    await page.getByTestId('nav-admin-showcase').click();
    await expect(page.getByTestId('admin-showcase-page')).toBeVisible();
    await expect(page.getByTestId('admin-readonly-badge')).toBeVisible();

    // Write controls are disabled for AUDIT in Tab 2 (Orchestrator) and Tab 3 (Bulk Triage)
    await page.getByTestId('tab-orchestrator').click();
    await expect(page.getByTestId('btn-seed-scenario')).toBeDisabled();
    await expect(page.getByTestId('btn-reset-showcase')).toBeDisabled();

    await page.getByTestId('tab-triage').click();
    await expect(page.getByTestId('bulk-triage-comment')).toBeDisabled();
    await expect(page.getByTestId('btn-bulk-approve')).toBeDisabled();
    await expect(page.getByTestId('btn-bulk-reject')).toBeDisabled();
    await expect(page.getByTestId('btn-advance-REQ-9999-001')).toBeDisabled();

    // Tab 4 shows AUDIT read-only flag
    await page.getByTestId('tab-governance').click();
    await expect(page.locator('#admin-panel-governance')).toContainText(/อ่านอย่างเดียว \(403\)|Read-Only \(403\)/);

    // Backend API enforces 200 on read and 403 on write for AUDIT
    const auditOverviewRes = await page.request.get('/api/admin/overview');
    expect(auditOverviewRes.status()).toBe(200);
    const auditSeedDenied = await page.request.post('/api/admin/demo/seed', {
      data: { scenario: 'FULL_ITGC_SUITE' },
    });
    expect(auditSeedDenied.status()).toBe(403);

    // Clean up seeded showcase data as admin
    await page.context().clearCookies();
    const cleanupLogin = await page.request.post('/api/auth/login', {
      data: { identifier: 'admin', password: 'admin1234' },
    });
    expect(cleanupLogin.ok()).toBeTruthy();
    const cleanupReset = await page.request.post('/api/admin/demo/reset');
    expect(cleanupReset.ok()).toBeTruthy();
  });
});
