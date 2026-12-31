import { defineConfig, devices } from '@playwright/test';

const PORT = 3100;
const WAYL_MOCK_PORT = 3101;
const E2E_DATABASE_URL = process.env.E2E_DATABASE_URL ?? 'postgres://bahja:bahja@localhost:5432/bahja_e2e_test';

/**
 * CI runs the tests on several machines at once, each with its own database (`E2E_PART`, .github/workflows/ci.yml).
 * `rest` is whatever the named parts leave, so a new test file always runs. Unset: everything.
 */
const PARTS: Record<string, RegExp> = {
  designs: /[\\/]themes\.spec\.ts$/,
  museum: /[\\/]museum-(for-two|rooms)\.spec\.ts$/,
  // Only look at designs' previews: they need nothing another test leaves behind.
  previews: /[\\/](theme-clashes|qr-captions|all-editable)\.spec\.ts$/,
};
const part = process.env.E2E_PART;
if (part && part !== 'rest' && !PARTS[part]) throw new Error(`Unknown E2E_PART: ${part}`);

export default defineConfig({
  testDir: './e2e',
  ...(part === 'rest' ? { testIgnore: Object.values(PARTS) } : part ? { testMatch: PARTS[part] } : {}),
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Environments with a preinstalled Chromium can point at it instead of downloading one.
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: 'mobile-360', use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true } },
    { name: 'mobile-390', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'mobile-430', use: { ...devices['Desktop Chrome'], viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    // Stand-in for WAYL (e2e/wayl-mock.ts); the real API is never called from tests.
    {
      command: 'pnpm exec tsx e2e/wayl-mock.ts',
      url: `http://localhost:${WAYL_MOCK_PORT}/health`,
      reuseExistingServer: false,
      env: { WAYL_MOCK_PORT: String(WAYL_MOCK_PORT) },
    },
    {
      command: `pnpm exec next start -p ${PORT}`,
      url: `http://localhost:${PORT}/robots.txt`,
      reuseExistingServer: false,
      env: {
        DATABASE_URL: E2E_DATABASE_URL,
        E2E_DATABASE_URL,
        APP_URL: `http://localhost:${PORT}`,
        WAYL_API_KEY: 'mock-key',
        WAYL_API_BASE_URL: `http://localhost:${WAYL_MOCK_PORT}`,
        WAYL_ENV: 'test',
        // PDFs: the renderer opens this server's own print pages.
        PRINT_ORIGIN: `http://localhost:${PORT}`,
        // Background jobs (src/server/scheduler.ts) stay off so test runs are deterministic.
        DISABLE_SCHEDULER: '1',
        // Every test comes from one address: don't let the per-visitor picture limit fail later tests.
        PREVIEW_RENDERS_PER_HOUR: '100000',
        ...(process.env.PW_CHROMIUM_PATH ? { CHROMIUM_PATH: process.env.PW_CHROMIUM_PATH } : {}),
      },
    },
  ],
});
