import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateForm, FORM_REQUIRED_FIELDS } from '../src/utils/validation.js';

describe('Frontend Form Validation Suite (IMH-IT-001 - 008)', () => {
  it('should define required field schemas for all 8 forms', () => {
    for (let i = 1; i <= 8; i++) {
      const code = `IMH-IT-00${i}`;
      assert.ok(Array.isArray(FORM_REQUIRED_FIELDS[code]), `Missing schema for ${code}`);
      assert.ok(FORM_REQUIRED_FIELDS[code].length > 0, `Schema for ${code} must have required fields`);
    }
  });

  it('Form 001 (Computer Account): should fail validation when fields are empty', () => {
    const result = validateForm('IMH-IT-001', {});
    assert.equal(result.isValid, false);
    assert.ok(result.missingLabels.length >= 3);
    assert.ok('firstNameTh' in result.errors);
    assert.ok('lastNameTh' in result.errors);
    assert.ok('empId' in result.errors);
  });

  it('Form 001 (Computer Account): should pass validation when all required fields are present', () => {
    const validData = {
      firstNameTh: 'สมชาย',
      lastNameTh: 'ใจดี',
      empId: 'EMP-001',
      department: 'ฝ่ายบริหารสารสนเทศ (IT)',
    };
    const result = validateForm('IMH-IT-001', validData);
    assert.equal(result.isValid, true);
    assert.equal(result.missingLabels.length, 0);
  });

  it('Form 002 (Service Repair): should accept primary or fallback fields', () => {
    // Missing problem
    const emptyResult = validateForm('IMH-IT-002', { requesterName: 'สมศักดิ์', department: 'พยาบาล' });
    assert.equal(emptyResult.isValid, false);
    assert.ok('problemDescription' in emptyResult.errors);

    // Passing with fallback 'problem'
    const fallbackResult = validateForm('IMH-IT-002', {
      requesterName: 'สมศักดิ์',
      department: 'พยาบาล',
      problem: 'จอเปิดไม่ติด',
    });
    assert.equal(fallbackResult.isValid, true);
    assert.equal(fallbackResult.missingLabels.length, 0);
  });

  it('Form 003 (IT Request): should validate reason/purpose', () => {
    const invalid = validateForm('IMH-IT-003', { requesterName: 'ทดสอบ', department: 'การเงิน' });
    assert.equal(invalid.isValid, false);
    assert.ok('reason' in invalid.errors);

    const valid = validateForm('IMH-IT-003', {
      requesterName: 'ทดสอบ',
      department: 'การเงิน',
      reason: 'ขอติดตั้งโปรแกรมบัญชี',
    });
    assert.equal(valid.isValid, true);
    assert.equal(valid.missingLabels.length, 0);
  });

  it('Form 004 (Asset Handover): should validate employee name and equipment', () => {
    const invalid = validateForm('IMH-IT-004', {
      employeeName: 'วิชัย มั่งมี',
      department: 'เภสัชกรรม',
      equipmentType: 'Notebook Dell Latitude 3420',
    });
    assert.equal(invalid.isValid, false);
    assert.ok('evidencePhotos' in invalid.errors);

    const valid = validateForm('IMH-IT-004', {
      employeeName: 'วิชัย มั่งมี',
      department: 'เภสัชกรรม',
      equipmentType: 'Notebook Dell Latitude 3420',
      evidencePhotos: [{ dataUrl: 'data:image/png;base64,mock', name: 'photo1.jpg' }],
    });
    assert.equal(valid.isValid, true);
    assert.equal(valid.missingLabels.length, 0);
  });

  it('Form 005 (Reset Password): should validate target user and systems', () => {
    const valid = validateForm('IMH-IT-005', {
      targetUser: 'somchai.j',
      department: 'เวชระเบียน',
      systemName: 'ระบบโรงพยาบาล (HIS)',
    });
    assert.equal(valid.isValid, true);
    assert.equal(valid.missingLabels.length, 0);
  });

  it('Form 006 (Media Disposal): should validate disposal items', () => {
    const valid = validateForm('IMH-IT-006', {
      requesterName: 'เจ้าหน้าที่ไอที',
      department: 'IT',
      mediaType: 'Harddisk 500GB 2 ตัว ชำรุด',
    });
    assert.equal(valid.isValid, true);
    assert.equal(valid.missingLabels.length, 0);
  });

  it('Form 007 (Data Transfer): should validate data description', () => {
    const valid = validateForm('IMH-IT-007', {
      requesterName: 'นักวิชาการคอมฯ',
      department: 'IT',
      reason: 'ข้อมูลสถิติผู้ป่วยนอกประจำเดือน',
    });
    assert.equal(valid.isValid, true);
    assert.equal(valid.missingLabels.length, 0);
  });

  it('Form 008 (Computer Checklist PM): should validate inspector and asset no', () => {
    const valid = validateForm('IMH-IT-008', {
      inspectorName: 'นายช่างไอที',
      department: 'IT',
      assetNo: 'PC-2569-001',
    });
    assert.equal(valid.isValid, true);
    assert.equal(valid.missingLabels.length, 0);
  });

  it('Unknown form code: should fallback to default requesterName and department', () => {
    const invalid = validateForm('UNKNOWN-CODE', {});
    assert.equal(invalid.isValid, false);
    assert.equal(invalid.missingLabels.length, 2);

    const valid = validateForm('UNKNOWN-CODE', { requesterName: 'ทดสอบ', department: 'ทั่วไป' });
    assert.equal(valid.isValid, true);
    assert.equal(valid.missingLabels.length, 0);
  });

  it('Forms 002, 003, 005: should accept actual UI component field names (name, reasons, purposeDetails, username)', () => {
    const f002 = validateForm('IMH-IT-002', {
      name: 'น.ส. ศิริพร บุญมี',
      department: 'แผนกฝ่ายการเงิน',
      problemDescription: 'เครื่องเปิดไม่ติด',
    });
    assert.equal(f002.isValid, true);

    const f003 = validateForm('IMH-IT-003', {
      name: 'น.ส. ศิริพร บุญมี',
      department: 'แผนกฝ่ายการเงิน',
      reasons: 'จำเป็นต้องใช้ในงานประจำเดือน',
    });
    assert.equal(f003.isValid, true);

    const f003Purpose = validateForm('IMH-IT-003', {
      name: 'น.ส. ศิริพร บุญมี',
      department: 'แผนกฝ่ายการเงิน',
      purposeDetails: 'ขอติดตั้งโปรแกรมบัญชี',
    });
    assert.equal(f003Purpose.isValid, true);

    const f005 = validateForm('IMH-IT-005', {
      name: 'น.ส. ศิริพร บุญมี',
      department: 'แผนกฝ่ายการเงิน',
      reason: 'ลืมรหัสผ่าน AD',
    });
    assert.equal(f005.isValid, true);
  });

  it('Form 003 (IT Request): should reject generic arrays containing only blank or nullish entries', () => {
    const blankArrayResult = validateForm('IMH-IT-003', {
      name: 'น.ส. ศิริพร บุญมี',
      department: 'แผนกฝ่ายการเงิน',
      reasons: ['   '],
    });
    assert.equal(blankArrayResult.isValid, false);
    assert.ok('reason' in blankArrayResult.errors);

    const nullishArrayResult = validateForm('IMH-IT-003', {
      name: 'น.ส. ศิริพร บุญมี',
      department: 'แผนกฝ่ายการเงิน',
      reasons: [null, undefined, '  '],
    });
    assert.equal(nullishArrayResult.isValid, false);
    assert.ok('reason' in nullishArrayResult.errors);

    const validArrayResult = validateForm('IMH-IT-003', {
      name: 'น.ส. ศิริพร บุญมี',
      department: 'แผนกฝ่ายการเงิน',
      reasons: ['   ', 'ขอสิทธิ์ใช้งานระบบ ERP'],
    });
    assert.equal(validArrayResult.isValid, true);
  });
});
