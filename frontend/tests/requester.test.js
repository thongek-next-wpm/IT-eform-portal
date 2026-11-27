import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRequesterName } from '../src/utils/requester.js';

describe('Frontend Requester Name Normalizer (normalizeRequesterName)', () => {
  it('should format full name from firstNameTh and lastNameTh (Form 001)', () => {
    const formData = {
      title: 'นาย',
      firstNameTh: 'อัษฎายุธ',
      lastNameTh: 'ไทยเจริญ',
    };
    const name = normalizeRequesterName(formData, null);
    assert.equal(name, 'นาย อัษฎายุธ ไทยเจริญ');
  });

  it('should format full name without title if title is not provided', () => {
    const formData = {
      firstNameTh: 'สมหญิง',
      lastNameTh: 'รักเรียน',
    };
    const name = normalizeRequesterName(formData, null);
    assert.equal(name, 'สมหญิง รักเรียน');
  });

  it('should pick candidate fields in priority order (requesterName, employeeName, etc.)', () => {
    assert.equal(normalizeRequesterName({ requesterName: 'กิตติศักดิ์' }), 'กิตติศักดิ์');
    assert.equal(normalizeRequesterName({ employeeName: 'จิราภรณ์' }), 'จิราภรณ์');
    assert.equal(normalizeRequesterName({ name: 'มานะ' }), 'มานะ');
    assert.equal(normalizeRequesterName({ userFullName: 'ชูใจ' }), 'ชูใจ');
  });

  it('should trim whitespace around name candidates', () => {
    const formData = { requesterName: '   บุญมี มีชัย   ' };
    assert.equal(normalizeRequesterName(formData), 'บุญมี มีชัย');
  });

  it('should fallback to currentUser Thai name when form data is empty', () => {
    const currentUser = {
      title: 'นางสาว',
      firstNameTh: 'วันเพ็ญ',
      lastNameTh: 'เด่นดวง',
    };
    const name = normalizeRequesterName({}, currentUser);
    assert.equal(name, 'นางสาว วันเพ็ญ เด่นดวง');
  });

  it('should fallback to currentUser name/empName/username when Thai fields are missing', () => {
    assert.equal(normalizeRequesterName({}, { fullName: 'Doctor Smith' }), 'Doctor Smith');
    assert.equal(normalizeRequesterName({}, { empName: 'Nurse Joy' }), 'Nurse Joy');
    assert.equal(normalizeRequesterName({}, { username: 'admin_it' }), 'admin_it');
  });

  it('should return default fallback string when neither form nor user has a name', () => {
    assert.equal(normalizeRequesterName({}, null), 'ผู้ขอใช้งาน');
    assert.equal(normalizeRequesterName(null, null), 'ผู้ขอใช้งาน');
  });
});
