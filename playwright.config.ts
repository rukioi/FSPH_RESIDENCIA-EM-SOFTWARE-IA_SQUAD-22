import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://127.0.0.1:5173', browserName: 'chromium' },
  webServer: {
    command: 'tsx tests/e2e/fixtures/test-environment.ts',
    wait: { stdout: /^E2E_HTTP_PRONTO$/m },
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
