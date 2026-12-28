import { defineConfig } from '@playwright/test'

const baseURL = process.env.PWA_URL || 'http://127.0.0.1:4173/naoli/'

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results/pwa',
  testMatch: 'pwa.ts',
  use: {
    channel: 'chrome',
    locale: 'zh-CN',
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  },
  webServer: process.env.PWA_URL
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --base /naoli/',
        url: baseURL,
      },
})
