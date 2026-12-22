import { defineConfig, devices } from '@playwright/test';
// E2E_BASE_URL points the same suite at a deployed site, such as the GitHub Pages preview.
const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:8765/', view = { viewport: { width: 1280, height: 900 } };
export default defineConfig({
  testDir: './e2e', testMatch: '*.spec.mjs', timeout: 90_000, globalTimeout: 1_500_000, forbidOnly: !!process.env.CI, retries: 0, fullyParallel: true, workers: process.env.CI ? 4 : 6,
  reporter: [['list'], ['html', { open: 'never' }]], use: { baseURL, ...view, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [['chromium', 'Desktop Chrome'], ['firefox', 'Desktop Firefox'], ['webkit', 'Desktop Safari']].map(([name, d]) => ({ name, use: { ...devices[d], ...view } })),
  webServer: process.env.E2E_BASE_URL ? undefined : { command: 'npm run build:static && node scripts/preview.mjs 8765', url: baseURL, reuseExistingServer: false, timeout: 60_000 }
});
