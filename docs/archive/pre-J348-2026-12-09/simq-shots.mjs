import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = 'http://localhost:5481'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const w of [1280, 402]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light' })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('ERR', e.message))
  await page.goto(base + '/admin'); await page.waitForTimeout(4000)
  await page.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock(); localStorage.setItem('aurelia.admin.theme', 'light') })
  await page.goto(base + '/admin/brain-dashboard'); await page.waitForSelector('main h1', { timeout: 60000 }); await page.waitForTimeout(2000)
  await page.screenshot({ path: `${out}/simq-dashboard-${w}.png` })
  const ov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, small: [...document.querySelectorAll('main *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13 && e.getClientRects().length).length }))
  console.log(w, 'dashboard', JSON.stringify(ov))
  await page.click('[data-headline-explain="quality"]'); await page.waitForTimeout(1000)
  await page.screenshot({ path: `${out}/simq-drawer-${w}.png` })
  await page.keyboard.press('Escape')
  await page.goto(base + '/admin/akp-3'); await page.waitForSelector('[data-akp3-section="better"]', { timeout: 60000 }); await page.waitForTimeout(1500)
  await page.locator('[data-akp3-section="better"]').screenshot({ path: `${out}/simq-akp3-better-${w}.png` })
  const ov2 = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, small: [...document.querySelectorAll('[data-akp3-section="better"] *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).length }))
  console.log(w, 'akp3', JSON.stringify(ov2))
  await ctx.close()
}
await browser.close()
