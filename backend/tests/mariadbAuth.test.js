const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const errorHandler = require('../src/middlewares/errorHandler');
const { isMariaDbAuthPluginError, formatMysqlConnectionError } = require('../src/scripts/checkDb');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('errorHandler returns 503 DATABASE_UNAVAILABLE with mysql_native_password guidance for ER_NOT_SUPPORTED_AUTH_MODE (TH & EN)', () => {
  const err = Object.assign(new Error('Client does not support authentication protocol'), {
    code: 'ER_NOT_SUPPORTED_AUTH_MODE',
  });

  const resTh = createMockRes();
  errorHandler(err, { headers: {} }, resTh, () => {});
  assert.equal(resTh.statusCode, 503);
  assert.equal(resTh.body.success, false);
  assert.equal(resTh.body.error.code, 'DATABASE_UNAVAILABLE');
  assert.match(resTh.body.error.message, /mysql_native_password/);
  assert.match(resTh.body.error.message, /auth_gssapi/);

  const resEn = createMockRes();
  errorHandler(err, { headers: { 'x-lang': 'en' } }, resEn, () => {});
  assert.equal(resEn.statusCode, 503);
  assert.equal(resEn.body.error.code, 'DATABASE_UNAVAILABLE');
  assert.match(resEn.body.error.message, /MariaDB uses an unsupported authentication plugin/);
  assert.match(resEn.body.error.message, /mysql_native_password/);
});

test('errorHandler returns 503 DATABASE_UNAVAILABLE with mysql_native_password guidance for auth_gssapi_client errors', () => {
  const err = new Error('AuthSwitchRequest: plugin auth_gssapi_client is not supported');

  const resEn = createMockRes();
  errorHandler(err, { headers: { 'x-lang': 'en' } }, resEn, () => {});
  assert.equal(resEn.statusCode, 503);
  assert.equal(resEn.body.error.code, 'DATABASE_UNAVAILABLE');
  assert.match(resEn.body.error.message, /mysql_native_password/);
});

test('errorHandler keeps generic DB unavailable message for ECONNREFUSED', () => {
  const err = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:3306'), {
    code: 'ECONNREFUSED',
  });

  const resEn = createMockRes();
  errorHandler(err, { headers: { 'x-lang': 'en' } }, resEn, () => {});
  assert.equal(resEn.statusCode, 503);
  assert.equal(resEn.body.error.code, 'DATABASE_UNAVAILABLE');
  assert.match(resEn.body.error.message, /Unable to connect to MariaDB\/MySQL database/);
  assert.doesNotMatch(resEn.body.error.message, /mysql_native_password/);
});

test('checkDb diagnostics detect ER_NOT_SUPPORTED_AUTH_MODE and auth_gssapi and emit ALTER USER guidance', () => {
  const authModeErr = Object.assign(new Error('Unsupported auth mode'), {
    code: 'ER_NOT_SUPPORTED_AUTH_MODE',
  });
  const gssapiErr = new Error('Server requested auth_gssapi_client plugin');
  const connRefusedErr = Object.assign(new Error('connect ECONNREFUSED'), {
    code: 'ECONNREFUSED',
  });

  assert.equal(isMariaDbAuthPluginError(authModeErr), true);
  assert.equal(isMariaDbAuthPluginError(gssapiErr), true);
  assert.equal(isMariaDbAuthPluginError(connRefusedErr), false);
  assert.equal(isMariaDbAuthPluginError(null), false);

  const dbConfig = {
    host: 'mariadb',
    port: 3306,
    user: 'imh_app',
    database: 'imh_it_portal',
  };

  const authLines = formatMysqlConnectionError(gssapiErr, dbConfig).join('\n');
  assert.match(authLines, /ALTER USER 'imh_app'@'%' IDENTIFIED VIA mysql_native_password/);
  assert.match(authLines, /ALTER USER 'imh_app'@'localhost' IDENTIFIED VIA mysql_native_password/);
  assert.match(authLines, /FLUSH PRIVILEGES;/);
  assert.match(authLines, /mariadb-auth-setup\.sql/);

  const genericLines = formatMysqlConnectionError(connRefusedErr, dbConfig).join('\n');
  assert.match(genericLines, /ECONNREFUSED/);
  assert.doesNotMatch(genericLines, /ALTER USER/);
});

test('MariaDB SQL provisioning scripts and Docker Compose specify mysql_native_password', () => {
  const repoRoot = path.resolve(__dirname, '..', '..');
  const setupSql = fs.readFileSync(
    path.join(repoRoot, 'backend', 'sql', 'mariadb-auth-setup.sql'),
    'utf8'
  );
  const dockerInitSh = fs.readFileSync(
    path.join(repoRoot, 'docker', 'mariadb', 'init', '01-auth-native-password.sh'),
    'utf8'
  );
  const composeYml = fs.readFileSync(path.join(repoRoot, 'docker-compose.mariadb.yml'), 'utf8');

  assert.match(setupSql, /IDENTIFIED VIA mysql_native_password/i);
  assert.match(setupSql, /GRANT ALL PRIVILEGES ON `imh_it_portal`\.\*/i);
  assert.match(setupSql, /FLUSH PRIVILEGES;/i);
  assert.match(setupSql, /SELECT User, Host, plugin/i);

  assert.match(dockerInitSh, /MARIADB_USER/);
  assert.match(dockerInitSh, /MARIADB_PASSWORD/);
  assert.match(dockerInitSh, /IDENTIFIED VIA mysql_native_password/i);
  assert.match(dockerInitSh, /FLUSH PRIVILEGES;/i);
  assert.doesNotMatch(dockerInitSh, /imh_app_change_me/);

  assert.match(composeYml, /image:\s*mariadb:11/);
  assert.match(composeYml, /healthcheck\.sh.*--connect.*--innodb_initialized/);
  assert.match(composeYml, /01-auth-native-password\.sh/);
  assert.match(composeYml, /backend\/sql\/schema\.sql/);
  assert.match(composeYml, /DB_CLIENT:\s*mysql/);
  assert.match(composeYml, /DB_HOST:\s*mariadb/);
  assert.match(composeYml, /DB_PORT:\s*3306/);
});
