const { getDialect } = require('../config/db');
const { currentBuddhistYear } = require('./date');

async function generateSequenceId(conn, { table, column, prefix }) {
  const year = currentBuddhistYear();
  const fullPrefix = `${prefix}-${year}-`;
  const lockClause = getDialect() === 'mysql' ? ' FOR UPDATE' : '';

  const [rows] = await conn.execute(
    `SELECT ${column} AS code
     FROM ${table}
     WHERE ${column} LIKE ?
     ORDER BY LENGTH(${column}) DESC, ${column} DESC
     LIMIT 1${lockClause}`,
    [`${fullPrefix}%`]
  );

  let nextNum = 1;
  if (rows.length > 0 && rows[0].code) {
    const suffix = String(rows[0].code).slice(fullPrefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      nextNum = parsed + 1;
    }
  }

  return `${fullPrefix}${String(nextNum).padStart(3, '0')}`;
}

async function generateRequestId(conn) {
  return generateSequenceId(conn, {
    table: 'service_requests',
    column: 'id',
    prefix: 'REQ',
  });
}

async function generateDocNo(conn, formCode) {
  if (formCode === 'IMH-IT-006') {
    return generateSequenceId(conn, {
      table: 'form_006_media_disposals',
      column: 'doc_no',
      prefix: 'MD',
    });
  }
  if (formCode === 'IMH-IT-007') {
    return generateSequenceId(conn, {
      table: 'form_007_data_transfers',
      column: 'doc_no',
      prefix: 'DT',
    });
  }
  return null;
}

module.exports = {
  generateSequenceId,
  generateRequestId,
  generateDocNo,
};
