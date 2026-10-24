import { defineConfig, devices } from '@playwright/test';

// Locally: the installed Google Chrome (no browser download). In CI: Chromium, Firefox and WebKit (PRD §15.10).
const ci = !!process.env.CI;
const chrome = ci ? {} : { channel: 'chrome' as const };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  retries: ci ? 1 : 0,
  reporter: ci ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4321', trace: 'retain-on-failure' },
  webServer: { command: 'npm run preview', url: 'http://localhost:4321', reuseExistingServer: !ci, timeout: 60_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...chrome, viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...chrome } },
    ...(ci ? [
      { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
      { name: 'webkit', use: { ...devices['Desktop Safari'] } }
    ] : [])
  ]
});
