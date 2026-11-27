const { checkConnection } = require('../config/db');
const env = require('../config/env');

async function getHealth(_req, res) {
  let database = 'connected';
  let statusCode = 200;

  try {
    await checkConnection();
  } catch (_err) {
    database = 'disconnected';
    statusCode = 503;
  }

  return res.status(statusCode).json({
    success: statusCode === 200,
    data: {
      service: 'imh-it-eform-backend',
      standard: 'ITGC-01 (2569)',
      database,
      dbClient: env.db.client,
      dbName: env.db.client === 'sqlite' ? env.db.sqlitePath : env.db.database,
      timestamp: new Date().toISOString(),
    },
  });
}

module.exports = {
  getHealth,
};
