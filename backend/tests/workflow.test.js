const test = require('node:test');
const assert = require('node:assert/strict');
const { resolveApprovalTransition, resolveRejectionStep } = require('../src/services/requestService');
const { createDigitalSignatureHash, hashSecretIfProvided, verifySecret } = require('../src/utils/crypto');
const { toMysqlDate, toDecimal, toIntOrNull, toNullableBool } = require('../src/utils/date');

test('Role-based workflow approval transitions match ITGC rules', () => {
  assert.throws(() => resolveApprovalTransition('REQUESTER', 'PENDING_HEAD'), { statusCode: 403 });
  assert.throws(() => resolveApprovalTransition('DEPT_HEAD', 'PENDING_IT'), { statusCode: 403 });

  const headStep = resolveApprovalTransition('DEPT_HEAD', 'PENDING_HEAD');
  assert.deepEqual(headStep, { nextStatus: 'PENDING_IT', stepName: 'DEPT_HEAD' });

  const headCoSignStep = resolveApprovalTransition('DEPT_HEAD', 'IN_PROGRESS', {
    allowPendingDeptHeadStep: true,
  });
  assert.deepEqual(headCoSignStep, { nextStatus: 'IN_PROGRESS', stepName: 'DEPT_HEAD' });

  const itStep1 = resolveApprovalTransition('IT_OFFICER', 'PENDING_IT');
  assert.deepEqual(itStep1, { nextStatus: 'IN_PROGRESS', stepName: 'IT_ACTION' });

  const itStep2 = resolveApprovalTransition('IT_OFFICER', 'IN_PROGRESS');
  assert.deepEqual(itStep2, { nextStatus: 'COMPLETED', stepName: 'IT_ACTION' });

  const execStep = resolveApprovalTransition('IT_MANAGER', 'IN_PROGRESS');
  assert.deepEqual(execStep, { nextStatus: 'COMPLETED', stepName: 'EXECUTIVE' });

  const itHeadStep = resolveApprovalTransition('IT_HEAD', 'PENDING_IT');
  assert.deepEqual(itHeadStep, { nextStatus: 'COMPLETED', stepName: 'IT_ACTION' });

  const adminStep = resolveApprovalTransition('ADMIN', 'IN_PROGRESS');
  assert.deepEqual(adminStep, { nextStatus: 'COMPLETED', stepName: 'EXECUTIVE' });

  assert.throws(() => resolveRejectionStep('REQUESTER', 'PENDING_HEAD'), { statusCode: 403 });
  assert.equal(resolveRejectionStep('DEPT_HEAD', 'PENDING_HEAD'), 'DEPT_HEAD');
  assert.equal(resolveRejectionStep('IT_HEAD', 'PENDING_IT'), 'IT_ACTION');
  assert.equal(resolveRejectionStep('ADMIN', 'IN_PROGRESS'), 'EXECUTIVE');
});

test('Digital signature hash and bcrypt helper utilities behave deterministically and securely', async () => {
  const sig1 = createDigitalSignatureHash({
    requestId: 'REQ-2569-001',
    stepName: 'DEPT_HEAD',
    approverRole: 'DEPT_HEAD',
    empCode: 'IMH-4022',
    timestamp: '2026-11-19T09:00:00.000Z',
  });
  const sig2 = createDigitalSignatureHash({
    requestId: 'REQ-2569-001',
    stepName: 'DEPT_HEAD',
    approverRole: 'DEPT_HEAD',
    empCode: 'IMH-4022',
    timestamp: '2026-11-19T09:00:00.000Z',
  });
  assert.equal(sig1, sig2);
  assert.match(sig1, /^IMH-[0-9A-F]{24}$/);

  assert.equal(await hashSecretIfProvided('••••••••'), null);
  const hashed = await hashSecretIfProvided('ImhPass#2569');
  assert.equal(await verifySecret('ImhPass#2569', hashed), true);
  assert.equal(await verifySecret('WrongPass', hashed), false);
});

test('Date and numeric sanitization helpers normalize frontend formats safely', () => {
  assert.equal(toMysqlDate('', null), null);
  assert.equal(toMysqlDate('2026-11-19T08:00:00Z'), '2026-11-19');
  assert.equal(toDecimal('1,250.75'), 1250.75);
  assert.equal(toDecimal(''), 0);
  assert.equal(toIntOrNull(' 14 '), 14);
  assert.equal(toIntOrNull(''), null);
  assert.equal(toNullableBool(null), null);
  assert.equal(toNullableBool('false'), false);
  assert.equal(toNullableBool(1), true);
});
