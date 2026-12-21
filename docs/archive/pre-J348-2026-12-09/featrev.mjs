import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = 'http://localhost:5491'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const w of [1280, 402]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light' })
  const page = await ctx.newPage()
  await page.goto(base + '/admin'); await page.waitForTimeout(4000)
  await page.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  await page.goto(base + '/admin/feature-review'); await page.waitForSelector('main h1', { timeout: 60000 }); await page.waitForTimeout(1500)
  const m = await page.evaluate(() => {
    const over = document.documentElement.scrollWidth - window.innerWidth
    let small = 0
    for (const el of document.querySelectorAll('main *')) {
      if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) < 12.5 && el.offsetParent) small++
    }
    return { over, small }
  })
  console.log(w, JSON.stringify(m))
  await page.screenshot({ path: `${out}/featrev-${w}-light.png`, fullPage: true })
  await page.locator(w > 1000 ? '[data-matrix-row] button' : '[data-matrix-card] button').first().click(); await page.waitForTimeout(700)
  await page.screenshot({ path: `${out}/featrev-${w}-drawer.png` })
  await ctx.close()
}
await browser.close()
