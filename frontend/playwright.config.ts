import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:5279';
export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'vite --host 127.0.0.1 --port 5279 --strictPort',
    url: baseURL,
  },
});
