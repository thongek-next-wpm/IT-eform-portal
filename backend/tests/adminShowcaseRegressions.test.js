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
  return {
    server,
    baseUrl: `http://127.0.0.1:${server.address().port}`,
  };
}

async function apiFetch(baseUrl, reqPath, { method = 'GET', body = null, headers = {}, token = null } = {}) {
  const h = { 'content-type': 'application/json', ...headers };
  if (token) h.authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${reqPath}`, {
    method,
    headers: h,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  return { status: res.status, json };
}

test('Gate 2 Regressions: advance preserves payload.comments and rejects nonexistent explicit empCode spoofing', async () => {
  const { server, baseUrl } = await startSqliteServer();

  try {
    const adminLogin = await apiFetch(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { identifier: 'admin', password: 'admin1234' },
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.json.data.token;

    // 1. Regression: AdminShowcasePage.jsx sends `{ comments: ... }` (plural) to /api/admin/requests/:id/advance
    const seedRes = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      token: adminToken,
      body: { scenario: 'FULL_ITGC_SUITE' },
    });
    assert.equal(seedRes.status, 200);

    const advanceRes = await apiFetch(baseUrl, '/api/admin/requests/REQ-9999-003/advance', {
      method: 'POST',
      token: adminToken,
      body: { comments: 'Custom UI triage comment', completeImmediately: false },
    });
    assert.equal(advanceRes.status, 200);
    const headStep = advanceRes.json.data.approvals.find((a) => a.stepName === 'DEPT_HEAD');
    assert.equal(headStep?.comments, 'Custom UI triage comment');

    // 2. Regression: explicit nonexistent x-actor-emp-code + forged x-actor-role=ADMIN must not succeed
    const spoofedRes = await apiFetch(baseUrl, '/api/admin/demo/seed', {
      method: 'POST',
      headers: {
        'x-actor-emp-code': 'FAKE-NONEXISTENT-999',
        'x-actor-role': 'ADMIN',
      },
      body: { scenario: 'FULL_ITGC_SUITE' },
    });
    assert.ok(
      spoofedRes.status === 401 || spoofedRes.status === 403,
      `Expected 401/403 for nonexistent x-actor-emp-code, got ${spoofedRes.status}`
    );
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  }
});
