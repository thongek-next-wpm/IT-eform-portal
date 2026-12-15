import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { defineConfig } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT || 5055);
const BASE_URL = `http://127.0.0.1:${PORT}`;

// Ephemeral SQLite DB in OS temp dir (shared with start-server & globalTeardown, never in repo tree)
if (!process.env.E2E_SQLITE_PATH) {
  process.env.E2E_SQLITE_PATH = path.join(
    os.tmpdir(),
    `imh-eform-e2e-${process.pid}-${Date.now()}.sqlite`
  );
}

function resolveChromeExecutablePath() {
  if (process.env.PLAYWRIGHT_CHROME_PATH && fs.existsSync(process.env.PLAYWRIGHT_CHROME_PATH)) {
    return process.env.PLAYWRIGHT_CHROME_PATH;
  }
  const systemChrome = '/usr/bin/google-chrome';
  if (fs.existsSync(systemChrome)) {
    return systemChrome;
  }
  return undefined;
}

const executablePath = resolveChromeExecutablePath();

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [['list']],
  globalTeardown: './e2e/global-teardown.mjs',
  use: {
    baseURL: BASE_URL,
    headless: true,
    viewport: { width: 1280, height: 860 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: 'node e2e/start-server.mjs',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      ...process.env,
      PORT: String(PORT),
      SERVE_STATIC: 'true',
      DB_CLIENT: 'sqlite',
      DB_SQLITE_PATH: process.env.E2E_SQLITE_PATH,
      NODE_ENV: 'test',
    },
  },
});
