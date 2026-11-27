const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('./env');

let pool = null;
let dialect = env.db.client;

function formatDateTimeParam(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function normalizeSqliteParams(params = []) {
  return params.map((val) => {
    if (val === undefined) return null;
    if (typeof val === 'boolean') return val ? 1 : 0;
    if (val instanceof Date) return formatDateTimeParam(val);
    return val;
  });
}

function mapSqliteError(err) {
  const fullMsg = `${err?.errstr || ''} ${err?.message || ''}`;
  const errcode = err?.errcode;

  if (errcode === 2067 || errcode === 1555 || fullMsg.includes('UNIQUE constraint failed')) {
    err.code = 'ER_DUP_ENTRY';
  } else if (errcode === 787 || fullMsg.includes('FOREIGN KEY constraint failed')) {
    err.code = 'ER_NO_REFERENCED_ROW_2';
  } else if (errcode === 1299 || fullMsg.includes('NOT NULL constraint failed')) {
    err.code = 'ER_BAD_NULL_ERROR';
  }
  return err;
}

function createSqlitePool(sqlitePath) {
  const { DatabaseSync } = require('node:sqlite');
  if (sqlitePath !== ':memory:') {
    fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  }

  const db = new DatabaseSync(sqlitePath);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

  let txLock = Promise.resolve();

  function acquireLock() {
    let releaseFn;
    const prev = txLock;
    txLock = new Promise((resolve) => {
      releaseFn = resolve;
    });
    return prev.then(() => releaseFn);
  }

  async function execute(sql, params = []) {
    const trimmed = sql.trim();
    const upper = trimmed.toUpperCase();
    const cleanParams = normalizeSqliteParams(params);

    try {
      const stmt = db.prepare(trimmed);
      if (upper.startsWith('SELECT') || upper.startsWith('WITH') || upper.startsWith('PRAGMA')) {
        const rows = stmt.all(...cleanParams).map((row) => ({ ...row }));
        return [rows];
      }
      const info = stmt.run(...cleanParams);
      return [
        {
          insertId: Number(info.lastInsertRowid || 0),
          affectedRows: Number(info.changes || 0),
        },
      ];
    } catch (err) {
      throw mapSqliteError(err);
    }
  }

  async function getConnection() {
    const unlock = await acquireLock();
    let inTx = false;
    let released = false;

    return {
      execute,
      async beginTransaction() {
        db.exec('BEGIN IMMEDIATE');
        inTx = true;
      },
      async commit() {
        if (inTx) {
          db.exec('COMMIT');
          inTx = false;
        }
      },
      async rollback() {
        if (inTx) {
          db.exec('ROLLBACK');
          inTx = false;
        }
      },
      release() {
        if (!released) {
          released = true;
          unlock();
        }
      },
    };
  }

  async function end() {
    db.close();
  }

  return {
    dialect: 'sqlite',
    rawDb: db,
    execute,
    getConnection,
    end,
  };
}

function createMysqlPool() {
  const mysqlPool = mysql.createPool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    waitForConnections: true,
    connectionLimit: env.db.connectionLimit,
    queueLimit: 0,
    charset: 'utf8mb4',
    dateStrings: ['DATE'],
    decimalNumbers: true,
  });
  mysqlPool.dialect = 'mysql';
  return mysqlPool;
}

function getPool() {
  if (!pool) {
    if (env.db.client === 'sqlite') {
      dialect = 'sqlite';
      pool = createSqlitePool(env.db.sqlitePath);
    } else {
      dialect = 'mysql';
      pool = createMysqlPool();
    }
  }
  return pool;
}

function getDialect() {
  if (pool && pool.dialect) return pool.dialect;
  return dialect;
}

/**
 * Allows tests to inject an in-memory SQLite or stubbed pool.
 */
function setPool(customPool, customDialect = 'mysql') {
  pool = customPool;
  dialect = customPool?.dialect || customDialect;
}

async function query(sql, params = [], executor = null) {
  const target = executor || getPool();
  const [rows] = await target.execute(sql, params);
  return rows;
}

async function withTransaction(callback) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (err) {
    try {
      await conn.rollback();
    } catch (_rollbackErr) {
      // Preserve the original failure when rollback itself fails
    }
    throw err;
  } finally {
    conn.release();
  }
}

async function checkConnection() {
  await query('SELECT 1 AS ok');
  return true;
}

async function closePool() {
  if (pool && typeof pool.end === 'function') {
    await pool.end();
  }
  pool = null;
}

module.exports = {
  getPool,
  getDialect,
  setPool,
  createSqlitePool,
  query,
  withTransaction,
  checkConnection,
  closePool,
};
