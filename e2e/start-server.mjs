import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawn } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const distIndexPath = path.join(repoRoot, 'frontend', 'dist', 'index.html');
if (!fs.existsSync(distIndexPath)) {
  console.error(
    `[e2e] Missing built frontend at ${distIndexPath}. Run "npm run build:frontend" first.`
  );
  process.exit(1);
}

const sqlitePath =
  process.env.DB_SQLITE_PATH ||
  process.env.E2E_SQLITE_PATH ||
  path.join(os.tmpdir(), `imh-eform-e2e-${process.pid}.sqlite`);

const port = process.env.PORT || '5055';

// Ensure a clean ephemeral database on each E2E run
for (const suffix of ['', '-wal', '-shm']) {
  const target = `${sqlitePath}${suffix}`;
  if (fs.existsSync(target)) {
    fs.rmSync(target, { force: true });
  }
}

const serverEnv = {
  ...process.env,
  PORT: String(port),
  SERVE_STATIC: 'true',
  DB_CLIENT: 'sqlite',
  DB_SQLITE_PATH: sqlitePath,
  NODE_ENV: 'test',
};

// Initialize schema + seeded accounts in the ephemeral SQLite DB
execFileSync(process.execPath, [path.join(repoRoot, 'backend', 'src', 'scripts', 'initDb.js')], {
  cwd: path.join(repoRoot, 'backend'),
  env: serverEnv,
  stdio: 'inherit',
});

// Start the real Express backend serving the built frontend SPA
const child = spawn(process.execPath, [path.join(repoRoot, 'backend', 'src', 'server.js')], {
  cwd: path.join(repoRoot, 'backend'),
  env: serverEnv,
  stdio: 'inherit',
});

function shutdown(signal) {
  if (!child.killed) {
    child.kill(signal);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.exit(0);
  }
  process.exit(code ?? 0);
});
