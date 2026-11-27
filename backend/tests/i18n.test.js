const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveRequestLang, localizeErrorMessage } = require('../src/utils/i18n');

test('resolveRequestLang detects en from x-lang, query, or accept-language and defaults to th', () => {
  assert.equal(resolveRequestLang({ headers: { 'x-lang': 'en' } }), 'en');
  assert.equal(resolveRequestLang({ query: { lang: 'EN' }, headers: {} }), 'en');
  assert.equal(resolveRequestLang({ headers: { 'accept-language': 'en-US,en;q=0.9' } }), 'en');
  assert.equal(resolveRequestLang({ headers: { 'accept-language': 'th-TH,th;q=0.9' } }), 'th');
  assert.equal(resolveRequestLang({ headers: {} }), 'th');
});

test('localizeErrorMessage translates backend error messages when lang is en and preserves th', () => {
  const thMsg = 'ไม่พบรหัสพนักงานหรือชื่อผู้ใช้ (User) นี้ หรือรหัสผ่านไม่ถูกต้อง';
  assert.equal(localizeErrorMessage(thMsg, 'UNAUTHORIZED', 'th'), thMsg);
  assert.equal(
    localizeErrorMessage(thMsg, 'UNAUTHORIZED', 'en'),
    'Employee code / username not found or password is incorrect'
  );
  assert.equal(
    localizeErrorMessage('unknown', 'DUPLICATE_ENTRY', 'en'),
    'Duplicate entry already exists in database'
  );
});
