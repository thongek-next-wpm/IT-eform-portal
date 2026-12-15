import fs from 'node:fs';

export default async function globalTeardown() {
  const sqlitePath = process.env.E2E_SQLITE_PATH;
  if (!sqlitePath) return;

  for (const suffix of ['', '-wal', '-shm']) {
    const target = `${sqlitePath}${suffix}`;
    try {
      if (fs.existsSync(target)) {
        fs.rmSync(target, { force: true });
      }
    } catch {
      // Best-effort cleanup of temp SQLite file
    }
  }
}
