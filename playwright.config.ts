import { defineConfig, devices } from '@playwright/test';

// Own ports, so the tests never meet the shop that you have open.
const PORT = '3077';
const SHOP = `http://localhost:${PORT}`;
const isCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCi,
  // A test that fails once and then passes is reported as flaky, not hidden.
  retries: isCi ? 1 : 0,
  workers: isCi ? 2 : 4,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: SHOP,
    locale: 'en-AU',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  // The command of the README, with the real back end. A false one would agree with every mistake of ours.
  webServer: {
    command: 'npm run demo',
    // Two steps stand between a browser and the back end, and each test comes from its own address.
    env: { PORT, API_PORT: '5077', TRUST_PROXY: '2' },
    url: `${SHOP}/sign-in`,
    timeout: 300_000,
  },
});
