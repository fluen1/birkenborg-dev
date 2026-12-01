import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './src/tests',
  use: { baseURL: 'http://localhost:4321', channel: process.env.PW_CHANNEL || undefined },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
