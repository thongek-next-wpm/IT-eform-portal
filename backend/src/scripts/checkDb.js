const fs = require('fs');
const mysql = require('mysql2/promise');
const env = require('../config/env');

const EXPECTED_TABLES = [
  'departments',
  'roles',
  'employees',
  'assets',
  'service_requests',
  'form_001_accounts',
  'form_002_repairs',
  'form_003_requests',
  'form_004_assets',
  'form_004_asset_items',
  'form_005_reset_passwords',
  'form_006_media_disposals',
  'form_007_data_transfers',
  'form_008_maintenance_checklists',
  'form_008_checklist_items',
  'approval_workflows',
  'audit_trails',
];

async function checkSqliteServer() {
  const { DatabaseSync } = require('node:sqlite');
  const exists = env.db.sqlitePath === ':memory:' || fs.existsSync(env.db.sqlitePath);

  if (!exists) {
    console.log(`[DB Check] SQLite file does NOT exist yet at: ${env.db.sqlitePath}`);
    console.log('[DB Check] Run "npm.cmd run db:init" to create and seed the SQLite database.');
    return { connected: true, client: 'sqlite', schemaExists: false, tables: [] };
  }

  const db = new DatabaseSync(env.db.sqlitePath);
  try {
    const ver = db.prepare('SELECT sqlite_version() AS version').get();
    console.log(`[DB Check] SQLite file connected: ${env.db.sqlitePath}`);
    console.log(`[DB Check] SQLite Version: ${ver.version}`);

    const tableRows = db
      .prepare(
        `SELECT name AS TABLE_NAME
         FROM sqlite_master
         WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
         ORDER BY name ASC`
      )
      .all();

    const tablesWithCounts = tableRows.map((row) => {
      const cntRow = db.prepare(`SELECT COUNT(*) AS cnt FROM "${row.TABLE_NAME}"`).get();
      return { TABLE_NAME: row.TABLE_NAME, TABLE_ROWS: Number(cntRow?.cnt || 0) };
    });

    const existingNames = new Set(tablesWithCounts.map((r) => r.TABLE_NAME));
    const missing = EXPECTED_TABLES.filter((t) => !existingNames.has(t));

    console.log(`[DB Check] Found ${tablesWithCounts.length} tables:`);
    for (const row of tablesWithCounts) {
      console.log(`  - ${row.TABLE_NAME} (${row.TABLE_ROWS} rows)`);
    }

    if (missing.length > 0) {
      console.log(`[DB Check] Missing tables (${missing.length}): ${missing.join(', ')}`);
      console.log('[DB Check] Run "npm.cmd run db:init" to create missing tables.');
    } else {
      console.log('[DB Check] All 17 ITGC-01 tables are present (ready for DB Browser for SQLite).');
    }

    return { connected: true, client: 'sqlite', schemaExists: true, tables: tablesWithCounts, missing };
  } finally {
    db.close();
  }
}

async function checkMysqlServer() {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      charset: 'utf8mb4',
    });

    const [[info]] = await conn.query(
      'SELECT VERSION() AS version, CURRENT_USER() AS currentUser'
    );
    console.log(`[DB Check] Connected: ${env.db.host}:${env.db.port}`);
    console.log(`[DB Check] Server Version: ${info.version}`);
    console.log(`[DB Check] Logged in as: ${info.currentUser}`);

    const [schemas] = await conn.query(
      'SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?',
      [env.db.database]
    );

    if (schemas.length === 0) {
      console.log(
        `[DB Check] Database "${env.db.database}" does NOT exist yet. Run "npm.cmd run db:init".`
      );
      return { connected: true, client: 'mysql', schemaExists: false, tables: [] };
    }

    const [tableRows] = await conn.query(
      `SELECT TABLE_NAME, TABLE_ROWS
       FROM INFORMATION_SCHEMA.TABLES
       WHERE TABLE_SCHEMA = ?
       ORDER BY TABLE_NAME ASC`,
      [env.db.database]
    );

    const existingNames = new Set(tableRows.map((r) => r.TABLE_NAME));
    const missing = EXPECTED_TABLES.filter((t) => !existingNames.has(t));

    console.log(`[DB Check] Database "${env.db.database}" found (${tableRows.length} tables):`);
    for (const row of tableRows) {
      console.log(`  - ${row.TABLE_NAME} (~${row.TABLE_ROWS ?? 0} rows)`);
    }

    if (missing.length > 0) {
      console.log(`[DB Check] Missing tables (${missing.length}): ${missing.join(', ')}`);
      console.log('[DB Check] Run "npm.cmd run db:init" to create missing tables.');
    } else {
      console.log('[DB Check] All 17 ITGC-01 tables are present.');
    }

    return { connected: true, client: 'mysql', schemaExists: true, tables: tableRows, missing };
  } finally {
    if (conn) {
      await conn.end();
    }
  }
}

async function checkDatabaseServer() {
  if (env.db.client === 'sqlite') {
    return checkSqliteServer();
  }
  return checkMysqlServer();
}

function isMariaDbAuthPluginError(err) {
  if (!err) return false;
  if (err.code === 'ER_NOT_SUPPORTED_AUTH_MODE') return true;
  const message = String(err.message || '').toLowerCase();
  return (
    message.includes('auth_gssapi') ||
    message.includes('client does not support authentication protocol')
  );
}

function formatMysqlConnectionError(err, dbConfig = env.db) {
  const user = dbConfig?.user || 'imh_app';
  const host = dbConfig?.host || '127.0.0.1';
  const port = dbConfig?.port || 3306;
  const database = dbConfig?.database || 'imh_it_portal';

  const lines = [
    `[DB Check] Connection failed (${err?.code || err?.message || 'UNKNOWN_ERROR'})`,
    `[DB Check] Target: ${host}:${port} user="${user}" db="${database}"`,
  ];

  if (isMariaDbAuthPluginError(err)) {
    lines.push(
      '[DB Check] Detected unsupported MariaDB authentication plugin (e.g. auth_gssapi / ER_NOT_SUPPORTED_AUTH_MODE).',
      '[DB Check] Node.js mysql2 requires mysql_native_password. Run the following as MariaDB root:',
      `  ALTER USER '${user}'@'%' IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');`,
      `  ALTER USER '${user}'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');`,
      '  FLUSH PRIVILEGES;',
      '[DB Check] Or provision the production account using: backend/sql/mariadb-auth-setup.sql'
    );
  }

  return lines;
}

if (require.main === module) {
  checkDatabaseServer().catch((err) => {
    if (env.db.client === 'sqlite') {
      console.error(`[DB Check] Connection failed (${err.code || err.message})`);
      console.error(`[DB Check] SQLite path: ${env.db.sqlitePath}`);
    } else {
      for (const line of formatMysqlConnectionError(err, env.db)) {
        console.error(line);
      }
    }
    process.exit(1);
  });
}

module.exports = {
  checkDatabaseServer,
  EXPECTED_TABLES,
  isMariaDbAuthPluginError,
  formatMysqlConnectionError,
};
