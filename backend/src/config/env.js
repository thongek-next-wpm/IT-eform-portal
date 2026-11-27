const path = require('path');
const dotenv = require('dotenv');

const BACKEND_ROOT = path.resolve(__dirname, '../..');

dotenv.config({
  path: path.resolve(BACKEND_ROOT, '.env'),
  quiet: true,
});

function resolveSqlitePath(rawPath) {
  if (!rawPath || rawPath === ':memory:') {
    return rawPath || path.resolve(BACKEND_ROOT, 'data/imh_it_portal.sqlite');
  }
  return path.isAbsolute(rawPath) ? rawPath : path.resolve(BACKEND_ROOT, rawPath);
}

const rawClient = String(process.env.DB_CLIENT || 'mysql').trim().toLowerCase();
const dbClient = rawClient === 'sqlite' || rawClient === 'sqlite3' ? 'sqlite' : 'mysql';

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5050),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  signSecret: process.env.SIGN_SECRET || 'imh-itgc-01-2569-dev-secret',
  jwtSecret: process.env.JWT_SECRET || process.env.SIGN_SECRET || 'imh-itgc-01-2569-dev-secret',
  authCookieName: 'imh_auth_token',
  dbCookieName: 'imh_db_token',
  db: {
    client: dbClient,
    sqlitePath: resolveSqlitePath(process.env.DB_SQLITE_PATH || process.env.SQLITE_PATH || './data/imh_it_portal.sqlite'),
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'imh_it_portal',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  },
};

module.exports = env;
