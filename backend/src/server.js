const env = require('./config/env');
const { checkConnection, closePool } = require('./config/db');
const { ensureAuthBootstrap } = require('./services/authBootstrap');
const { createApp } = require('./app');

async function startServer() {
  const app = createApp();

  try {
    await checkConnection();
    await ensureAuthBootstrap();
    const targetDesc =
      env.db.client === 'sqlite'
        ? env.db.sqlitePath
        : `${env.db.host}:${env.db.port}/${env.db.database}`;
    console.log(`[DB] Connected to ${targetDesc}`);
  } catch (err) {
    console.warn(
      `[DB] Warning: Could not connect to DB (${err.code || err.message}). Run "npm.cmd run db:init" after configuring .env.`
    );
  }

  const server = app.listen(env.port, () => {
    console.log(`[Server] IMH-IT E-Service Portal API listening on http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[Server] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
