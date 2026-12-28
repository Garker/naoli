import { chromium, expect, test as base } from '@playwright/test'

// 默认的隐身上下文禁止安装。使用 Chrome 的临时独立用户目录。
const test = base.extend({
  context: async ({ baseURL, viewport, hasTouch, isMobile, locale, channel }, use) => {
    const context = await chromium.launchPersistentContext('', {
      baseURL,
      viewport,
      hasTouch,
      isMobile,
      locale,
      channel,
    })
    try {
      await use(context)
    } finally {
      await context.close()
    }
  },
})

test('手机安装清单、作用域与全屏切换', async ({ page, baseURL }) => {
  await page.goto('./')
  const manifest = await page
    .locator('link[rel=manifest]')
    .evaluate(async (link: HTMLLinkElement) => {
      const response = await fetch(link.href)
      return response.json()
    })
  expect(new URL(manifest.start_url, baseURL).href).toBe(baseURL)
  expect(new URL(manifest.scope, baseURL).href).toBe(baseURL)
  expect(manifest.display).toBe('fullscreen')
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.ready).scope)
  expect(scope).toBe(baseURL)
  const cdp = await page.context().newCDPSession(page)
  expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors).toEqual([])
  await page.getByLabel('进入全屏').tap()
  await expect(page.getByLabel('退出全屏')).toBeVisible()
  await page.getByLabel('退出全屏').tap()
  await expect(page.getByLabel('进入全屏')).toBeVisible()
  await page.getByRole('link', { name: '设置' }).tap()
  await expect(page.getByText(/已可离线训练/)).toBeVisible()
  await page.screenshot({ path: test.info().outputPath('settings.png') })
})

test('托管平台将 index.html 重定向到目录时，主屏幕入口仍可正常启动', async ({
  page,
  context,
  baseURL,
}) => {
  // 模拟 Cloudflare 的默认首页跳转。线上测试直接使用真实响应。
  if (!process.env.PWA_URL) {
    await context.route(new URL('index.html', baseURL).href, (route) =>
      route.fulfill({ status: 307, headers: { location: baseURL! } }),
    )
  }
  await page.goto('./')
  const start = await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    const manifest = document.querySelector<HTMLLinkElement>('link[rel=manifest]')!
    const { start_url } = await (await fetch(manifest.href)).json()
    return new URL(start_url, manifest.href).href
  })
  await page.close()
  const app = await context.newPage()
  expect((await app.goto(start))?.fromServiceWorker()).toBe(true)
  await expect(app.locator('.game-card')).toHaveCount(5)
})

test('只在线访问首页，离线冷启动、打开所有训练、完成方格并查看历史', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.close()
  await context.setOffline(true)
  const app = await context.newPage()
  const errors: string[] = []
  app.on('pageerror', (error) => errors.push(error.message))
  const response = await app.goto('./')
  expect(response?.fromServiceWorker()).toBe(true)
  await expect(app.locator('.game-card')).toHaveCount(5)
  await expect
    .poll(() =>
      app.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0)),
    )
    .toBe(true)
  for (const game of ['stroop', 'aim', 'gonogo', 'choice', 'schulte']) {
    await app.locator('.game-card.' + game + ' a').tap()
    await expect(app.getByRole('button', { name: '开始训练' })).toBeVisible()
    if (game !== 'schulte') await app.getByText('返回首页').tap()
  }
  await app.reload()
  await app.getByText('入门 3×3').tap()
  await app.getByText('开始训练').tap()
  for (let n = 1; n <= 9; n++)
    await app.locator('.board').getByText(String(n), { exact: true }).tap()
  await app.getByText('查看记录').tap()
  await app.reload()
  await expect(app.locator('.record')).toHaveCount(1)
  await app.getByRole('link', { name: '设置' }).tap()
  await expect(app.getByText(/已可离线训练/)).toBeVisible()
  expect(errors).toEqual([])
})
