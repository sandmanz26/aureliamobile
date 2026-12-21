import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const P = process.argv[2] ?? 'v8deck'
const url = 'http://localhost:5401'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2 })
const page = await ctx.newPage()
page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
await page.goto(url + '/__demo')
await page.waitForTimeout(1500)
await page.evaluate(async () => {
  const m = await import('/src/demo/siteLock.ts')
  m.rememberUnlock()
})
await page.evaluate(() => {
  localStorage.setItem('aurelia.ui.version', '8')
  localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
})
await page.goto(url + '/home')
await page.waitForTimeout(2000)
const go = (u) => page.evaluate((u) => { history.pushState({ usr: null, key: Math.random().toString(36).slice(2), idx: 1 }, '', u); dispatchEvent(new PopStateEvent('popstate')) }, u)
await go('/login')
await page.waitForTimeout(800)
await page.getByRole('button', { name: /continue with google/i }).click()
await page.waitForTimeout(1500)
for (let i = 0; i < 6; i++) {
  const skip = page.getByRole('button', { name: /^skip/i })
  if (await skip.count()) { await skip.first().click().catch(() => {}); await page.waitForTimeout(400) } else break
}
await go('/wellness')
await page.waitForTimeout(2500)
const closeSheet = page.locator('.u-fade').getByRole('button', { name: /close/i })
if (await closeSheet.count()) { await closeSheet.first().click(); await page.waitForTimeout(800) }
const shot = async (name) => { await page.screenshot({ path: `${OUT}/${P}-${name}.png` }); console.log('shot', name) }
const deck = page.locator('[data-recommend-deck]')
await deck.scrollIntoViewIfNeeded()
await page.evaluate(() => { document.querySelector('[data-recommend-deck]').scrollIntoView({ block: 'start' }); window.scrollBy(0, -100) })
await page.waitForTimeout(1500)
await shot('deck-front')
const card = page.locator('[aria-roledescription="card"]')
const box = await card.boundingBox()
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
await page.waitForTimeout(900)
await shot('deck-flipped')
await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
await page.waitForTimeout(900)
await page.mouse.move(box.x + 100, box.y + 200)
await page.mouse.down()
await page.mouse.move(box.x + 160, box.y + 205, { steps: 4 })
await page.mouse.move(box.x + 180, box.y + 205, { steps: 4 })
await page.waitForTimeout(200)
await shot('deck-midswipe')
await page.mouse.move(box.x + 100, box.y + 200, { steps: 4 })
await page.mouse.up()
await page.waitForTimeout(500)
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(400)
await page.getByRole('button', { name: 'Watch your journey' }).click()
await page.waitForTimeout(1200)
for (let k = 1; k <= 6; k++) {
  await shot(`story-${k}`)
  if (k === 4) {
    const f = page.getByRole('button', { name: /Tap to flip$/ })
    if (await f.count()) { await f.evaluate((el) => el.click()); await page.waitForTimeout(1000); await shot('story-4-flipped'); await page.getByRole('button', { name: /flip back/ }).evaluate((el) => el.click()); await page.waitForTimeout(800) }
  }
  const n = page.getByRole('button', { name: 'Next card' })
  if (await n.count()) { await n.evaluate((el) => el.click()); await page.waitForTimeout(1000) }
}
await b.close()
