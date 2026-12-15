import { test, expect } from '@playwright/test';

// Genuine 1x1 pixel valid PNG image buffer for IMH-IT-004 photo upload
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

async function switchLanguage(page, target) {
  const switcher = page.locator('[aria-label="Language switcher"]').first();
  await expect(switcher).toBeVisible();
  await switcher.getByRole('button', { name: target, exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', target.toLowerCase());
}

async function loginViaUI(page, identifier, password) {
  await page.goto('/');
  const form = page.locator('form');
  await expect(form.locator('input[type="text"]')).toBeVisible();
  await form.locator('input[type="text"]').fill(identifier);
  await form.locator('input[type="password"]').fill(password);
  await form.locator('button[type="submit"]').click();
}

async function logoutViaUI(page) {
  const logoutBtn = page.locator('header button[title="ออกจากระบบ"], header button[title="Log Out"]').first();
  await expect(logoutBtn).toBeVisible();
  await logoutBtn.click();
  await expect(page.locator('form input[type="text"]')).toBeVisible();
}

async function waitForDashboard(page) {
  await expect(page.locator('header')).toBeVisible();
  await expect(
    page.locator('header button[title="ออกจากระบบ"], header button[title="Log Out"]').first()
  ).toBeVisible();
}

async function submitOpenFormAndVerify(page, expectedFormCode) {
  const submitBtn = page.getByRole('button', { name: /ส่งคำขออนุมัติ|Submit Request/ });
  await expect(submitBtn).toBeVisible();
  await submitBtn.click();

  // Wait for redirect to /?req=<ID> after real POST /api/requests
  await expect(page).toHaveURL(/[?&]req=[^&]+/, { timeout: 15_000 });
  const url = new URL(page.url());
  const requestId = url.searchParams.get('req');
  expect(requestId).toBeTruthy();

  // Verify the backend persisted the request with status PENDING_HEAD
  const res = await page.request.get(`/api/requests/${encodeURIComponent(requestId)}`);
  expect(res.ok()).toBeTruthy();
  const payload = await res.json();
  expect(payload.success).toBe(true);
  expect(payload.data.id).toBe(requestId);
  expect(payload.data.formCode).toBe(expectedFormCode);
  expect(payload.data.status).toBe('PENDING_HEAD');

  return requestId;
}

test.describe('IMH-IT E-Form Portal — E2E Smoke Tests (Issue #4)', () => {
  test('Flow 1: TH/EN language switching persists across reload and translates forms & modals', async ({
    page,
  }) => {
    await page.goto('/');

    // Default language is TH
    await expect(page.locator('html')).toHaveAttribute('lang', 'th');
    await expect(page.getByRole('heading', { name: 'เข้าสู่ระบบ IT E-Service Portal' })).toBeVisible();

    // Switch to EN on LoginPage
    await switchLanguage(page, 'EN');
    await expect(page.getByRole('heading', { name: 'Sign in to IT E-Service Portal' })).toBeVisible();
    const storedLang = await page.evaluate(() => localStorage.getItem('imh_portal_lang'));
    expect(storedLang).toBe('en');

    // Reload and verify EN persists
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { name: 'Sign in to IT E-Service Portal' })).toBeVisible();

    // Log in and verify TH <-> EN switching inside Form IMH-IT-001
    await loginViaUI(page, 'siriporn', 'imh1234');
    await waitForDashboard(page);

    await page.goto('/?form=IMH-IT-001');
    await expect(page.getByText('Requester Information')).toBeVisible();
    await switchLanguage(page, 'TH');
    await expect(page.getByText('ส่วนของพนักงานที่ขอใช้งาน')).toBeVisible();
    await switchLanguage(page, 'EN');
    await expect(page.getByText('Requester Information')).toBeVisible();

    // Open UserProfileModal from Navbar and verify EN/TH modal localization
    await page.locator('header button[title="คลิกเพื่อแก้ไขข้อมูลส่วนตัวและรูปโปรไฟล์"]').click();
    const profileDialog = page.getByRole('dialog');
    await expect(profileDialog).toBeVisible();
    await expect(profileDialog.locator('#user-profile-title')).toHaveText('User Profile');

    // Close modal, switch to TH, reopen modal and verify Thai title
    await profileDialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(profileDialog).toBeHidden();

    await switchLanguage(page, 'TH');
    await page.locator('header button[title="คลิกเพื่อแก้ไขข้อมูลส่วนตัวและรูปโปรไฟล์"]').click();
    await expect(profileDialog).toBeVisible();
    await expect(profileDialog.locator('#user-profile-title')).toHaveText('ข้อมูลส่วนตัวผู้ใช้งาน');
  });

  test('Flow 2: Login rejects invalid credentials, succeeds with seeded user, and logs out cleanly', async ({
    page,
  }) => {
    await page.goto('/');

    // Invalid password -> rose error banner shown & stays on LoginPage
    await loginViaUI(page, 'siriporn', 'wrong-password-999');
    const errorBanner = page.locator('.bg-rose-50.text-rose-700');
    await expect(errorBanner).toBeVisible();
    await expect(page.locator('form input[type="password"]')).toBeVisible();

    // Valid seeded credentials -> Dashboard loads
    await loginViaUI(page, 'siriporn', 'imh1234');
    await waitForDashboard(page);
    await expect(page.locator('header')).toContainText('ศิริพร');

    // Logout -> returns to LoginPage
    await logoutViaUI(page);
    await expect(page.locator('form button[type="submit"]')).toBeVisible();
  });

  test('Flow 3: Force Password Change blocks default password and activates new password', async ({
    page,
  }) => {
    // 1. Log in as admin via real API and register a fresh employee (sets must_change_password = 1)
    const uniqueSuffix = Date.now().toString().slice(-6);
    const username = `e2eforce${uniqueSuffix}`;
    const empCode = `E2E-${uniqueSuffix}`;
    const initialPassword = `Init#${uniqueSuffix}`;
    const updatedPassword = `NewPass#${uniqueSuffix}`;

    const adminLoginRes = await page.request.post('/api/auth/login', {
      data: { identifier: 'admin', password: 'admin1234' },
    });
    expect(adminLoginRes.ok()).toBeTruthy();

    const registerRes = await page.request.post('/api/auth/register', {
      data: {
        empCode,
        username,
        password: initialPassword,
        title: 'นาย',
        firstNameTh: 'ทดสอบ',
        lastNameTh: 'เปลี่ยนรหัส',
        position: 'เจ้าหน้าที่ทดสอบ',
        departmentCode: 'FIN',
        roleCode: 'REQUESTER',
      },
    });
    expect(registerRes.ok()).toBeTruthy();
    const regJson = await registerRes.json();
    expect(regJson.success).toBe(true);
    expect(regJson.data.user.mustChangePassword).toBe(true);

    // Clear admin auth cookie so browser starts unauthenticated
    await page.context().clearCookies();

    // 2. Log in as the new user in the browser -> ForceChangePasswordPage renders
    await loginViaUI(page, username, initialPassword);
    await expect(page.getByRole('heading', { name: /ตั้งรหัสผ่านใหม่|Set New Password/ })).toBeVisible();

    const pwInputs = page.locator('form input[type="password"]');
    const savePwBtn = page.locator('form button[type="submit"]');

    // 3. Verify default system password 'Imh@2569' is rejected (submit button remains disabled)
    await pwInputs.nth(0).fill('Imh@2569');
    await pwInputs.nth(1).fill('Imh@2569');
    await expect(savePwBtn).toBeDisabled();

    // 4. Enter valid new password + confirmation -> submit -> redirect to Dashboard
    await pwInputs.nth(0).fill(updatedPassword);
    await pwInputs.nth(1).fill(updatedPassword);
    await expect(savePwBtn).toBeEnabled();
    await savePwBtn.click();

    await waitForDashboard(page);
    await expect(page.locator('header')).toContainText('ทดสอบ');

    // 5. Log out and re-login with the new password -> succeeds directly to Dashboard
    await logoutViaUI(page);
    await loginViaUI(page, username, updatedPassword);
    await waitForDashboard(page);
    await expect(page.locator('header')).toContainText('ทดสอบ');
  });

  test('Flow 4: Submit all 8 forms (IMH-IT-001 through IMH-IT-008) in real browser UI', async ({
    page,
  }) => {
    test.setTimeout(120_000);

    await loginViaUI(page, 'siriporn', 'imh1234');
    await waitForDashboard(page);

    // IMH-IT-001: Computer Account (required fields auto-filled from currentUser)
    await page.goto('/?form=IMH-IT-001');
    await expect(page.getByText('IT-001', { exact: true }).first()).toBeVisible();
    await submitOpenFormAndVerify(page, 'IMH-IT-001');

    // IMH-IT-002: Service Repair (fill problemDescription)
    await page.goto('/?form=IMH-IT-002');
    await expect(page.getByText('IT-002', { exact: true }).first()).toBeVisible();
    await page.locator('textarea').first().fill('เครื่องคอมพิวเตอร์เปิดไม่ติด ต้องการให้ฝ่าย IT ตรวจสอบ');
    await submitOpenFormAndVerify(page, 'IMH-IT-002');

    // IMH-IT-003: IT Service Request (fill purposeDetails & reasons)
    await page.goto('/?form=IMH-IT-003');
    await expect(page.getByText('IT-003', { exact: true }).first()).toBeVisible();
    const f003Textareas = page.locator('textarea');
    await f003Textareas.nth(0).fill('ขอติดตั้งโปรแกรมวิเคราะห์รายงานทางการเงิน');
    await f003Textareas.nth(1).fill('จำเป็นต้องใช้ในการจัดทำรายงานประจำเดือนของฝ่ายการเงิน');
    await submitOpenFormAndVerify(page, 'IMH-IT-003');

    // IMH-IT-004: Asset Handover (navigate to Step 2 and upload genuine 1x1 PNG buffer)
    await page.goto('/?form=IMH-IT-004');
    await expect(page.getByText('IT-004', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: /ถัดไป|Next/ }).click();
    const fileInput = page.locator('input[type="file"][accept="image/*"]');
    await fileInput.setInputFiles({
      name: 'evidence-e2e.png',
      mimeType: 'image/png',
      buffer: TINY_PNG_BUFFER,
    });
    // Wait until photo badge reflects 1 attached photo
    await expect(page.getByText(/แนบแล้ว 1\/6 รูป|Attached 1\/6/)).toBeVisible();
    await submitOpenFormAndVerify(page, 'IMH-IT-004');

    // IMH-IT-005: Reset Password (navigate to Step 2 and fill reason)
    await page.goto('/?form=IMH-IT-005');
    await expect(page.getByText('IT-005', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: /ถัดไป|Next/ }).click();
    await page.locator('textarea').first().fill('ลืมรหัสผ่านเข้าใช้งานระบบ Active Directory');
    await submitOpenFormAndVerify(page, 'IMH-IT-005');

    // IMH-IT-006: Media Disposal (fill serialNo and reason on Step 1)
    await page.goto('/?form=IMH-IT-006');
    await expect(page.getByText('IT-006', { exact: true }).first()).toBeVisible();
    await page.locator('input[placeholder*="Serial Number"]').first().fill('SN-E2E-006-999');
    await page.locator('input[placeholder*="ระบุเหตุผล"], input[placeholder*="reason"]').first().fill('ฮาร์ดดิสก์ชำรุดหมดอายุการใช้งาน');
    await submitOpenFormAndVerify(page, 'IMH-IT-006');

    // IMH-IT-007: Data Transfer (navigate to Step 2 and fill transferItems[0].dataDetails)
    await page.goto('/?form=IMH-IT-007');
    await expect(page.getByText('IT-007', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: /ถัดไป|Next/ }).click();
    await page.locator('textarea').first().fill('โอนย้ายไฟล์รายงานบัญชีประจำปี 2569 ไปยังเครื่องใหม่');
    await submitOpenFormAndVerify(page, 'IMH-IT-007');

    // IMH-IT-008: Computer PM Checklist (select custom device and enter pcAssetNo/deviceType)
    await page.goto('/?form=IMH-IT-008');
    await expect(page.getByText('IT-008', { exact: true }).first()).toBeVisible();
    const deviceSelect = page.locator('select').nth(1);
    await deviceSelect.selectOption('__CUSTOM__');
    await page.locator('input[placeholder*="PC-PUR"]').first().fill('IMH-PC-E2E-008');
    await submitOpenFormAndVerify(page, 'IMH-IT-008');
  });

  test('Flow 5: Approval Center workflow approves a newly submitted request', async ({ page }) => {
    // 1. Submit a fresh IMH-IT-001 request as siriporn (REQUESTER)
    await loginViaUI(page, 'siriporn', 'imh1234');
    await waitForDashboard(page);

    await page.goto('/?form=IMH-IT-001');
    const requestId = await submitOpenFormAndVerify(page, 'IMH-IT-001');

    // 2. Log out and log in as admin (approver with full scope)
    await logoutViaUI(page);
    await loginViaUI(page, 'admin', 'admin1234');
    await waitForDashboard(page);

    // 3. Navigate to Approval Center and locate the newly submitted request
    await page.goto('/?tab=approvals');
    const requestCard = page.locator('div.bg-white.rounded-xl.border', { hasText: requestId }).first();
    await expect(requestCard).toBeVisible();

    // 4. Approve via UI button
    const approveBtn = requestCard.getByRole('button', { name: /^(อนุมัติ|Approve)$/ });
    await expect(approveBtn).toBeVisible();
    await approveBtn.click();

    // 5. Verify status updated in backend (PENDING_HEAD -> PENDING_IT)
    await expect
      .poll(
        async () => {
          const res = await page.request.get(`/api/requests/${encodeURIComponent(requestId)}`);
          const json = await res.json();
          return json?.data?.status;
        },
        { timeout: 10_000 }
      )
      .toBe('PENDING_IT');

    // 6. Verify card reflects updated status in UI
    await expect(requestCard).toContainText(/รอฝ่าย IT ตรวจ|Pending IT/);
  });
});
