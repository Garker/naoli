import { test, expect, type Page } from '@playwright/test'

async function setup(page: Page, game: string) {
  page.on('pageerror', (e) => {
    throw e
  })
  const now = new Date(2026, 0, 1, 12)
  await page.clock.install({ time: now })
  await page.goto('/train/' + game)
  await expect(page.getByText('开始训练')).toBeVisible()
  await page.clock.pauseAt(new Date(now.getTime() + 10000))
}
async function start(page: Page, practice = false) {
  await page.getByText(practice ? '先练习' : '开始训练', { exact: true }).click()
  await expect(page.getByText('准备开始')).toBeVisible()
  await page.clock.runFor(3100)
  await expect(page.locator('.meters')).toBeVisible()
}
async function snapshot(page: Page, file: string) {
  const width = page.viewportSize()!.width
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  await page.screenshot({ path: test.info().outputPath(file + '.png'), fullPage: true })
}

test('手机触屏命中、误点、旋转、暂停恢复、历史和复训', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  await page.goto('/')
  await page.getByLabel('开始训练 · 目标点击测试').tap()
  await page.getByRole('button', { name: '开始训练' }).tap()
  const area = page.locator('.aim-area'),
    target = page.locator('.aim-target')
  await expect(target).toBeVisible()
  await area.tap({ position: { x: 8, y: 8 } })
  await expect(page.getByText('误点 1 次', { exact: false })).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.getByText('继续训练').tap()
  await snapshot(page, 'aim')
  for (const [width, height] of [
    [844, 390],
    [320, 640],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    const board = (await area.boundingBox())!,
      dot = (await target.boundingBox())!
    expect(dot.x).toBeGreaterThan(board.x)
    expect(dot.y).toBeGreaterThan(board.y)
    expect(dot.x + dot.width).toBeLessThan(board.x + board.width)
    expect(dot.y + dot.height).toBeLessThan(board.y + board.height)
    expect(board.y + board.height).toBeLessThan(height)
  }
  for (let i = 0; i < 20; i++) await target.tap()
  await expect(page.getByText('点击命中率').locator('..')).toContainText('95.2%')
  await expect(page.locator('.click-map i:not([data-intensity="0"])').first()).toBeVisible()
  await page.waitForTimeout(300)
  await snapshot(page, 'aim-result')
  await page.reload()
  await page.getByText('查看记录').tap()
  await page.getByLabel('游戏类型').selectOption('aim')
  await expect(page.getByText('最佳完成时间')).toBeVisible()
  await page.locator('.records .record').tap()
  await page.getByText('再次训练').tap()
  await expect(page.getByText('20 个', { exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.close()
})
test('目标生存与限时模式分别结算，历史按模式筛选', async ({ page }) => {
  await setup(page, 'aim')
  await page.getByText('生存', { exact: true }).click()
  await page.getByText('专家', { exact: true }).click()
  await start(page)
  await page.locator('.aim-target').click()
  await page.clock.runFor(3500)
  await page.clock.resume()
  await expect(page.getByText('超时数量').locator('..')).toContainText('3')
  await page.getByText('再次训练').click()
  await page.getByText('限时', { exact: true }).click()
  await start(page)
  await page.clock.runFor(30200)
  await expect(page.getByText('总完成时间').locator('..')).toContainText('30.00 秒')
  await page.getByText('查看记录').click()
  await page.getByLabel('游戏类型').selectOption('aim')
  await page.getByLabel('游戏模式').selectOption('生存')
  await expect(page.locator('.records .record')).toHaveCount(1)
})
test('Go/No-Go 提前响应、练习不保存、空格与正式成绩', async ({ page }) => {
  await setup(page, 'gonogo')
  await page.getByText('简单', { exact: true }).click()
  await start(page, true)
  await page.keyboard.press('Space')
  await expect(page.getByText('请等图形出现后再响应')).toBeVisible()
  await page.clock.runFor(12000)
  await expect(page.getByText(/练习完成/)).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('naoli-v1') ?? '{"state":{"records":[]}}').state.records
            .length,
      ),
    )
    .toBe(0)
  await start(page)
  await page.clock.runFor(1000)
  await snapshot(page, 'go')
  await page.keyboard.down('Space')
  await page.clock.runFor(250)
  await page.keyboard.down('Space')
  await page.keyboard.up('Space')
  await page.clock.runFor(1050)
  await page.locator('.go-area').click()
  await page.clock.runFor(80000)
  await page.clock.resume()
  await expect(page.getByText('提前响应', { exact: true }).locator('..')).toHaveText('提前响应0')
  await page.getByText('逐题明细').click()
  await expect(page.locator('tbody tr')).toHaveCount(30)
  await expect(page.locator('tbody tr').first()).toContainText(/命中|冲动/)
  await page.getByText('查看记录').click()
  await expect(page.locator('.records .record')).toHaveCount(1)
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('naoli-v1')!).state.records,
  )
  expect(saved).toHaveLength(1)
  expect(saved[0].score).toMatchObject({ name: '正确率', unit: '%' })
  expect(saved[0].answers).toHaveLength(30)
  await page.getByText('首页', { exact: true }).click()
  await expect(page.getByText('今日训练').locator('..')).toContainText('1次')
})
test('选择反应方向键长按、失焦暂停、重复挑战与成绩分布', async ({ page }) => {
  await setup(page, 'choice')
  await page.getByText('专家', { exact: true }).click()
  await expect(page.locator('.choice-options>div')).toHaveCount(4)
  await start(page)
  await page.clock.runFor(410)
  const arrow = page.locator('.choice-symbol')
  const key = await arrow.getAttribute('aria-label')
  await page.keyboard.down('Arrow' + ['Left', 'Right', 'Up', 'Down']['左右上下'.indexOf(key!)])
  await page.clock.runFor(600)
  await expect(arrow).toBeVisible()
  await page.keyboard.down('Arrow' + ['Left', 'Right', 'Up', 'Down']['左右上下'.indexOf(key!)])
  await expect(arrow).toBeVisible()
  await page.keyboard.press('Escape')
  await page.clock.runFor(5000)
  await page.getByText('继续训练').click()
  await expect(arrow).toBeVisible()
  await snapshot(page, 'choice')
  await page.clock.runFor(32000)
  await page.clock.resume()
  await expect(page.getByText('超时次数').locator('..')).toContainText('19')
  await expect(page.getByText('正确率', { exact: true }).locator('..')).toContainText('5%')
  await expect(page.locator('.distribution')).toHaveCount(6)
  await page.getByRole('button', { name: '查看平均反应时间' }).click()
  await expect(page.getByRole('heading', { name: /平均反应时间趋势/ })).toBeVisible()
  await expect(page.locator('.recharts-line-dot')).toHaveCount(1)
  await snapshot(page, 'choice-result')
  await page.getByText('再次训练').click()
  await expect(page.getByText('专家', { exact: true })).toHaveAttribute('aria-pressed', 'true')
})
test('暗色手机虚拟按钮与练习、平板布局和旧偏好兼容', async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 640 },
  })
  await page.addInitScript(() =>
    localStorage.setItem(
      'naoli-v1',
      JSON.stringify({
        state: {
          records: [],
          prefs: { sound: false, theme: '暗色', schulte: '标准', stroop: '简单' },
        },
        version: 0,
      }),
    ),
  )
  await setup(page, 'choice')
  await expect(page.getByText('普通', { exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByText('专家', { exact: true }).tap()
  await page.getByText('颜色', { exact: true }).tap()
  await snapshot(page, 'mapping')
  await start(page, true)
  await page.clock.runFor(410)
  const name = await page.locator('.choice-symbol').getAttribute('aria-label')
  await snapshot(page, 'color')
  await page.getByRole('button', { name: name!, exact: true }).tap()
  await expect(page.locator('.choice-stage')).toContainText('正确')
  await page.clock.runFor(17000)
  await expect(page.getByText(/练习完成/)).toBeVisible()
  await page.setViewportSize({ width: 820, height: 1080 })
  await page.getByText('图形', { exact: true }).tap()
  await start(page)
  await page.clock.runFor(450)
  await snapshot(page, 'shape')
  await page.getByLabel('退出训练').tap()
  await page.getByText('数字', { exact: true }).tap()
  await start(page)
  await page.clock.runFor(450)
  await page.keyboard.press(await page.locator('.choice-symbol').innerText())
  await expect(page.locator('.choice-stage')).toContainText('正确')
  await page.close()
})
test('手机 Go/No-Go 触控仅计一次，切后台暂停并可重新开始', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 360, height: 740 },
    isMobile: true,
    hasTouch: true,
  })
  await setup(page, 'gonogo')
  await start(page, true)
  await page.clock.runFor(1000)
  await snapshot(page, 'go-touch')
  await page.locator('.go-area').tap()
  await page.locator('.go-area').tap()
  await expect(page.locator('.meters')).toContainText('1/4')
  await page.clock.runFor(800)
  await expect(page.locator('.meters')).toContainText('2/4')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
  })
  await expect(page.getByText('训练已暂停')).toBeVisible()
  await page.getByRole('button', { name: '重新开始' }).last().tap()
  await expect(page.getByText('准备开始')).toBeVisible()
  await page.clock.runFor(3100)
  await expect(page.locator('.meters')).toContainText('1/4')
  await page.close()
})
