const test = require('node:test');
const assert = require('node:assert/strict');
const { createInMemoryPool } = require('./helpers/mockDb');
const { getFormHandler } = require('../src/repositories/formDetailRepo');
const { sanitizeForAudit, verifySecret } = require('../src/utils/crypto');
const { VALID_FORM_CODES } = require('../src/constants/portal');

test('All 8 IMH-IT-001..008 form handlers exist and round-trip SQL columns accurately', async () => {
  const pool = createInMemoryPool();
  const conn = await pool.getConnection();

  assert.equal(VALID_FORM_CODES.length, 8);

  // IMH-IT-001: password hashing + masked preservation
  const h001 = getFormHandler('IMH-IT-001');
  await h001.upsert(conn, 'REQ-2569-001', {
    requestDate: '2026-11-10',
    startDate: '2026-11-15',
    usage: { pc: true, notebook: false, email: true, internet: true, domainUser: true },
    itSetup: {
      username: 'napaporn.c',
      passwordMasked: 'TempPass!2569',
      pcAssetNo: 'PC-MKT-08',
      vpnRequired: true,
      smartHealthUser: 'MKT_FAH',
      otherNotes: 'เปิดสิทธิ์ Z:',
    },
  });

  const row001 = await h001.findByRequestId(conn, 'REQ-2569-001');
  assert.equal(row001.it_username, 'napaporn.c');
  assert.ok(row001.it_password_hash.startsWith('$2'));
  assert.equal(await verifySecret('TempPass!2569', row001.it_password_hash), true);

  // Re-save with masked placeholder must NOT overwrite hash
  await h001.upsert(conn, 'REQ-2569-001', {
    requestDate: '2026-11-10',
    startDate: '2026-11-15',
    usage: { pc: true, notebook: false, email: true, internet: true, domainUser: true },
    itSetup: { username: 'napaporn.c', passwordMasked: '••••••••', pcAssetNo: 'PC-MKT-09' },
  });
  const row001After = await h001.findByRequestId(conn, 'REQ-2569-001');
  assert.equal(row001After.it_password_hash, row001.it_password_hash);
  assert.equal(row001After.it_pc_asset_no, 'PC-MKT-09');

  const dto001 = h001.toFrontendFormData(row001After, null, {
    requester: { emp_code: 'IMH-6001', title: 'น.ส.', first_name_th: 'นภาภรณ์', last_name_th: 'ชัยชนะ', position: 'การตลาด' },
    department: { name_th: 'แผนกการตลาด' },
    workflows: [],
  });
  assert.equal(dto001.itSetup.passwordMasked, '••••••••');
  assert.equal(dto001.itSetup.hasPassword, true);
  assert.equal(dto001.usage.pc, true);

  // IMH-IT-002: comma-formatted cost & nullable dates
  const h002 = getFormHandler('IMH-IT-002');
  await h002.upsert(conn, 'REQ-2569-002', {
    requestDate: '2026-11-17',
    problemDescription: 'Printer paper jam',
    itAction: {
      receivedDate: '',
      actionDate: '2026-11-17',
      deviceType: 'Printer',
      deviceCode: 'PRN-LAB-03',
      cost: '1,200.50',
      actualDays: '3',
    },
  });
  const row002 = await h002.findByRequestId(conn, 'REQ-2569-002');
  assert.equal(row002.received_date, null);
  assert.equal(row002.cost, 1200.5);
  assert.equal(row002.actual_days, 3);

  // IMH-IT-004: asset handover & items & evidencePhotos
  const h004 = getFormHandler('IMH-IT-004');
  await h004.upsert(conn, 'REQ-2569-004', {
    transferType: 'return',
    division: 'สายงานการเงิน',
    items: [
      { no: 1, itemName: 'Notebook', brandModel: 'Dell 3420', serialNo: 'SN-1', peripherals: 'Adapter', condition: 'ปกติ' },
    ],
    evidencePhotos: [
      { id: 'p1', name: 'laptop.jpg', dataUrl: 'data:image/jpeg;base64,/9j/4AAQ', caption: 'สภาพตัวเครื่อง' },
    ],
  });
  const bundle004 = await h004.findByRequestId(conn, 'REQ-2569-004');
  assert.equal(bundle004.header.transfer_type, 'RETURN');
  assert.equal(bundle004.items.length, 1);
  const fe004 = h004.toFrontendFormData(bundle004, null, { workflows: [] });
  assert.equal(fe004.evidencePhotos.length, 1);
  assert.equal(fe004.evidencePhotos[0].caption, 'สภาพตัวเครื่อง');

  // IMH-IT-007: multiple transfer items + fallback summary columns
  const h007 = getFormHandler('IMH-IT-007');
  const multiItems = [
    { no: 1, modelName: 'WD My Passport 2TB', serialNo: 'SN-WD-001', dataDetails: 'สำรองไฟล์แผนกบัญชี Q1' },
    { no: 2, modelName: 'SanDisk Extreme 1TB', serialNo: 'SN-SD-002', dataDetails: 'โอนย้ายภาพเอ็กซเรย์' },
  ];
  assert.deepEqual(h007.validateForSubmit({ transferItems: multiItems }), []);
  assert.equal(h007.validateForSubmit({ transferItems: [{ modelName: 'WD', serialNo: '1', dataDetails: '' }] }).length, 1);
  await h007.upsert(conn, 'REQ-2569-007', {
    docNo: 'DT-2569-007',
    requestDate: '2026-11-23',
    storageTypes: { hdd: true, ssd: true },
    transferItems: multiItems,
  });
  const row007 = await h007.findByRequestId(conn, 'REQ-2569-007');
  assert.ok(row007.model_name.includes('WD My Passport 2TB'));
  assert.ok(row007.model_name.includes('SanDisk Extreme 1TB'));
  assert.ok(row007.serial_no.includes('SN-SD-002'));
  assert.ok(row007.data_details.includes('1. [WD My Passport 2TB / SN-WD-001] สำรองไฟล์แผนกบัญชี Q1'));
  assert.ok(row007.data_details.includes('2. [SanDisk Extreme 1TB / SN-SD-002] โอนย้ายภาพเอ็กซเรย์'));
  const fe007 = h007.toFrontendFormData(row007, null, {
    workflows: [],
    uiMeta: { transferItems: multiItems },
  });
  assert.equal(fe007.transferItems.length, 2);
  assert.equal(fe007.transferItems[1].serialNo, 'SN-SD-002');

  // IMH-IT-008: checklist items
  const h008 = getFormHandler('IMH-IT-008');
  await h008.upsert(conn, 'REQ-2569-008', {
    deviceType: 'PC-PUR-01',
    checkDate: '2026-11-12',
    overallResult: 'NORMAL',
    checklist: [
      { id: 1, title: 'สภาพตัวเครื่องภายนอก', isNormal: true, detail: 'OK' },
      { id: 2, title: 'OS', isNormal: false, detail: 'Pending activation' },
    ],
  });
  const bundle008 = await h008.findByRequestId(conn, 'REQ-2569-008');
  assert.equal(bundle008.items.length, 2);
  assert.equal(bundle008.items[1].is_normal, 0);
});

test('sanitizeForAudit redacts sensitive password fields for PDPA compliance', () => {
  const sanitized = sanitizeForAudit({
    username: 'somchai.w',
    password: 'SecretValue!',
    itSetup: { passwordMasked: 'PlainTemp123', pcAssetNo: 'PC-01' },
  });
  assert.equal(sanitized.password, '[REDACTED]');
  assert.equal(sanitized.itSetup.passwordMasked, '[REDACTED]');
  assert.equal(sanitized.itSetup.pcAssetNo, 'PC-01');
});
