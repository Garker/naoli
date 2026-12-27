import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e',
  timeout: 30000,
  workers: 1,
  use: { channel: 'chrome', baseURL: 'http://127.0.0.1:5173', locale: 'zh-CN' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
  },
})
