import { describe, it, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_USERS,
  DEMO_DEFAULT_ROLE_PERMISSIONS,
  DEMO_INITIAL_ROUTINE_LOGS,
  createDemoSignatureHash,
  resetAllDemoData,
  demoGetRequests,
  demoGetRoutineLogs,
  demoGetAdminOverview,
  demoGetRolesMatrix,
  demoGetAuditTrails,
  demoSeedScenario,
  demoResetScenario,
  demoAdvanceRequest,
  demoBulkTriageRequests,
} from '../src/utils/demoStore.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';
import {
  FORM_CATALOG,
  DEPARTMENTS,
  canUserApproveRequest,
  isItDepartmentUser,
} from '../src/data/masterData.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
);

const ADMIN_ACTOR = DEMO_USERS.find((u) => u.roleCode === 'ADMIN');
const IT_OFFICER_ACTOR = DEMO_USERS.find((u) => u.roleCode === 'IT_OFFICER');
const AUDIT_ACTOR = DEMO_USERS.find((u) => u.roleCode === 'AUDIT');
const REQUESTER_ACTOR = DEMO_USERS.find((u) => u.roleCode === 'REQUESTER');

describe('Admin Showcase Frontend Logic & Demo Mode Parity', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
      writable: true,
    });
    resetAllDemoData();
  });

  after(() => {
    if (originalLocalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
    } else {
      delete globalThis.localStorage;
    }
  });

  it('aligns DEMO_USERS permissions with 9-role DEFAULT_ROLE_PERMISSIONS and enforces RBAC in demoGetRolesMatrix', () => {
    assert.equal(DEMO_USERS.length, 9);
    for (const user of DEMO_USERS) {
      assert.deepEqual(
        user.permissions,
        DEMO_DEFAULT_ROLE_PERMISSIONS[user.roleCode],
        `Permissions mismatch for ${user.roleCode}`,
      );
    }

    const adminMatrix = demoGetRolesMatrix(ADMIN_ACTOR);
    assert.equal(adminMatrix.ok, true);
    assert.equal(adminMatrix.data.roles.length, 9);
    assert.equal(adminMatrix.data.currentActor.canReadAdminShowcase, true);
    assert.equal(adminMatrix.data.currentActor.canWriteAdminShowcase, true);

    const auditMatrix = demoGetRolesMatrix(AUDIT_ACTOR);
    assert.equal(auditMatrix.ok, true);
    assert.equal(auditMatrix.data.currentActor.canReadAdminShowcase, true);
    assert.equal(auditMatrix.data.currentActor.canWriteAdminShowcase, false);

    const reqMatrix = demoGetRolesMatrix(REQUESTER_ACTOR);
    assert.equal(reqMatrix.ok, false);
    assert.equal(reqMatrix.status, 403);
  });

  it('normalizes DEMO_INITIAL_ROUTINE_LOGS fields for RoutineLogsPage compatibility', () => {
    assert.ok(DEMO_INITIAL_ROUTINE_LOGS.length >= 3);
    const logs = demoGetRoutineLogs();
    assert.ok(logs.length >= 3);
    for (const log of logs) {
      assert.ok(log.itemName, 'Expected itemName');
      assert.ok(log.operatorName, 'Expected operatorName');
      assert.ok(log.remark !== undefined, 'Expected remark');
      assert.equal(typeof log.details, 'object');
    }
  });

  it('seeds FULL_ITGC_SUITE with all 8 forms, 19-table overview, and isolates reset to showcase records', () => {
    const seedRes = demoSeedScenario('FULL_ITGC_SUITE', ADMIN_ACTOR);
    assert.equal(seedRes.ok, true);
    assert.equal(seedRes.data.scenario, 'FULL_ITGC_SUITE');
    assert.equal(seedRes.data.seeded.requests, 8);
    assert.equal(seedRes.data.seeded.assets, 4);
    assert.equal(seedRes.data.seeded.messages, 3);

    const allReqs = demoGetRequests();
    const seededReqs = allReqs.filter((r) => r.id.startsWith('REQ-9999-'));
    assert.equal(seededReqs.length, 8);
    const seededFormCodes = new Set(seededReqs.map((r) => r.formCode));
    for (const f of FORM_CATALOG) {
      assert.ok(seededFormCodes.has(f.code), `Missing ${f.code} in FULL_ITGC_SUITE`);
    }

    const overviewRes = demoGetAdminOverview(ADMIN_ACTOR);
    assert.equal(overviewRes.ok, true);
    assert.equal(overviewRes.data.runtime.dbClient, 'demo');
    assert.equal(overviewRes.data.requests.demoCount, 8);
    assert.equal(overviewRes.data.requests.byDepartment.length, DEPARTMENTS.length);
    assert.equal(overviewRes.data.tableCounts.length, 19);

    const resetRes = demoResetScenario(ADMIN_ACTOR);
    assert.equal(resetRes.ok, true);
    assert.equal(resetRes.data.removed.requests, 8);
    assert.equal(resetRes.data.removed.assets, 4);
    assert.equal(resetRes.data.removed.messages, 3);

    const remainingReqs = demoGetRequests();
    assert.equal(remainingReqs.some((r) => r.id.startsWith('REQ-9999-')), false);
    assert.ok(remainingReqs.some((r) => r.id.startsWith('REQ-2569-')));
  });

  it('advances workflow step-by-step with IMH-<24 hex> signature hashes and enforces AUDIT/IT_OFFICER rules', () => {
    demoSeedScenario('APPROVAL_BACKLOG', ADMIN_ACTOR);

    // AUDIT cannot advance
    const auditAdvance = demoAdvanceRequest('REQ-9999-001', {}, AUDIT_ACTOR);
    assert.equal(auditAdvance.ok, false);
    assert.equal(auditAdvance.status, 403);

    // IT_OFFICER cannot advance PENDING_HEAD
    const officerHead = demoAdvanceRequest('REQ-9999-001', {}, IT_OFFICER_ACTOR);
    assert.equal(officerHead.ok, false);
    assert.equal(officerHead.status, 403);

    // ADMIN advances PENDING_HEAD -> PENDING_IT -> IN_PROGRESS -> COMPLETED
    const step1 = demoAdvanceRequest('REQ-9999-001', {}, ADMIN_ACTOR);
    assert.equal(step1.ok, true);
    assert.equal(step1.data.status, 'PENDING_IT');

    const step2 = demoAdvanceRequest('REQ-9999-001', {}, IT_OFFICER_ACTOR);
    assert.equal(step2.ok, true);
    assert.equal(step2.data.status, 'IN_PROGRESS');

    const step3 = demoAdvanceRequest('REQ-9999-001', {}, ADMIN_ACTOR);
    assert.equal(step3.ok, true);
    assert.equal(step3.data.status, 'COMPLETED');

    const execStep = step3.data.approvals.find((a) => a.stepName === 'EXECUTIVE');
    assert.ok(execStep?.digitalSignatureHash);
    assert.match(execStep.digitalSignatureHash, /^IMH-[0-9A-F]{24}$/);

    // Deterministic hash helper
    assert.equal(
      createDemoSignatureHash('REQ-9999-001:TEST'),
      createDemoSignatureHash('REQ-9999-001:TEST'),
    );
  });

  it('supports bulk triage approval/rejection, comment validation, and records audit trail events', () => {
    demoSeedScenario('APPROVAL_BACKLOG', ADMIN_ACTOR);

    const missingCommentReject = demoBulkTriageRequests(
      { requestIds: ['REQ-9999-001'], action: 'REJECT', comment: '   ' },
      ADMIN_ACTOR,
    );
    assert.equal(missingCommentReject.ok, false);
    assert.equal(missingCommentReject.status, 400);

    const nullCommentReject = demoBulkTriageRequests(
      { requestIds: ['REQ-9999-001'], action: 'REJECT', comment: null },
      ADMIN_ACTOR,
    );
    assert.equal(nullCommentReject.ok, false);
    assert.equal(nullCommentReject.status, 400);

    // IT_OFFICER cannot bulk-reject PENDING_HEAD requests
    const officerRejectHead = demoBulkTriageRequests(
      { requestIds: ['REQ-9999-001'], action: 'REJECT', comment: 'Cannot reject head step' },
      IT_OFFICER_ACTOR,
    );
    assert.equal(officerRejectHead.ok, true);
    assert.equal(officerRejectHead.data.succeededCount, 0);
    assert.equal(officerRejectHead.data.failedCount, 1);

    const bulkRes = demoBulkTriageRequests(
      {
        requestIds: ['REQ-9999-001', 'REQ-9999-999'],
        action: 'APPROVE',
        comment: 'Batch ITGC verification',
      },
      ADMIN_ACTOR,
    );
    assert.equal(bulkRes.ok, true);
    assert.equal(bulkRes.data.succeededCount, 1);
    assert.equal(bulkRes.data.failedCount, 1);

    const trailsRes = demoGetAuditTrails({ actionType: 'ADMIN_BULK_TRIAGE' }, ADMIN_ACTOR);
    assert.equal(trailsRes.ok, true);
    assert.equal(trailsRes.status, 200);
    assert.equal(trailsRes.data.length, 2);
    assert.equal(trailsRes.data[0].details.succeededCount, 1);
  });

  it('enforces RBAC and safe numeric limit/offset fallback in demoGetAuditTrails', () => {
    demoSeedScenario('FULL_ITGC_SUITE', ADMIN_ACTOR);

    const anonTrails = demoGetAuditTrails({}, null);
    assert.equal(anonTrails.ok, false);
    assert.equal(anonTrails.status, 401);

    const requesterTrails = demoGetAuditTrails({}, REQUESTER_ACTOR);
    assert.equal(requesterTrails.ok, false);
    assert.equal(requesterTrails.status, 403);

    const auditTrails = demoGetAuditTrails({ limit: 'abc', offset: 'xyz' }, AUDIT_ACTOR);
    assert.equal(auditTrails.ok, true);
    assert.equal(auditTrails.status, 200);
    assert.ok(auditTrails.data.length >= 1);
  });

  it('provides full TH/EN translations for Admin Showcase and keeps AUDIT read-only in masterData helpers', () => {
    for (const lang of ['th', 'en']) {
      const tr = TRANSLATIONS[lang];
      assert.ok(tr.nav.adminShowcase, `Missing nav.adminShowcase in ${lang}`);
      assert.ok(tr.formDetail.readOnlyBadge, `Missing formDetail.readOnlyBadge in ${lang}`);
      assert.ok(tr.adminShowcase.title, `Missing adminShowcase.title in ${lang}`);
      assert.ok(tr.adminShowcase.tabs.overview);
      assert.ok(tr.adminShowcase.tabs.orchestrator);
      assert.ok(tr.adminShowcase.tabs.triage);
      assert.ok(tr.adminShowcase.tabs.governance);
      assert.ok(tr.adminShowcase.orchestrator.scenarios.FULL_ITGC_SUITE.title);
      assert.ok(tr.adminShowcase.orchestrator.scenarios.APPROVAL_BACKLOG.title);
      assert.ok(tr.adminShowcase.orchestrator.scenarios.SECURITY_INCIDENT_AUDIT.title);
    }

    assert.equal(isItDepartmentUser(AUDIT_ACTOR), false);
    assert.equal(
      canUserApproveRequest(AUDIT_ACTOR, { id: 'REQ-1', status: 'PENDING_HEAD' }),
      false,
    );
  });
});
