const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env');
const { closePool } = require('../config/db');
const { ensureAuthBootstrap } = require('../services/authBootstrap');

async function initSqliteDatabase() {
  const { DatabaseSync } = require('node:sqlite');
  const schemaPath = path.resolve(__dirname, '../../sql/schema.sqlite.sql');
  const rawSql = fs.readFileSync(schemaPath, 'utf8');

  if (env.db.sqlitePath !== ':memory:') {
    fs.mkdirSync(path.dirname(env.db.sqlitePath), { recursive: true });
  }

  const db = new DatabaseSync(env.db.sqlitePath);
  try {
    db.exec('PRAGMA foreign_keys = ON;');

    let alreadySeeded = false;
    try {
      const row = db.prepare('SELECT COUNT(*) AS cnt FROM departments').get();
      alreadySeeded = Number(row?.cnt || 0) > 0;
    } catch (_err) {
      alreadySeeded = false;
    }

    if (alreadySeeded) {
      const ddlOnly = rawSql.split('-- 5. INITIAL SEED DATA')[0];
      db.exec(ddlOnly);
      console.log(
        `[DB Init] SQLite schema verified at "${env.db.sqlitePath}" (seed data already present).`
      );
    } else {
      db.exec(rawSql);
      console.log(
        `[DB Init] SQLite database initialized and seeded successfully at "${env.db.sqlitePath}".`
      );
    }
  } finally {
    db.close();
  }
}

async function initMysqlDatabase() {
  const schemaPath = path.resolve(__dirname, '../../sql/schema.sql');
  const rawSql = fs.readFileSync(schemaPath, 'utf8');

  const conn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  try {
    let alreadySeeded = false;
    try {
      const [rows] = await conn.query(
        `SELECT COUNT(*) AS cnt FROM \`${env.db.database}\`.departments`
      );
      alreadySeeded = Number(rows[0]?.cnt || 0) > 0;
    } catch (_err) {
      alreadySeeded = false;
    }

    if (alreadySeeded) {
      const ddlOnly = rawSql.split('-- 5. INITIAL SEED DATA')[0];
      await conn.query(ddlOnly);
      console.log(`[DB Init] Schema verified on "${env.db.database}" (seed data already present).`);
    } else {
      await conn.query(rawSql);
      console.log(`[DB Init] Database "${env.db.database}" initialized and seeded successfully.`);
    }
  } finally {
    await conn.end();
  }
}

async function initDatabase() {
  if (env.db.client === 'sqlite') {
    await initSqliteDatabase();
  } else {
    await initMysqlDatabase();
  }
  try {
    await ensureAuthBootstrap();
  } finally {
    await closePool();
  }
}

if (require.main === module) {
  initDatabase().catch((err) => {
    console.error('[DB Init] Failed:', err.message);
    process.exit(1);
  });
}

module.exports = { initDatabase, initSqliteDatabase, initMysqlDatabase };
