import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const b = await chromium.launch()
for (const width of [1280, 402]) {
  const p = await b.newPage({ viewport: { width, height: 900 } })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  await p.goto('http://localhost:5291/__demo')
  await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  await p.goto('http://localhost:5291/admin/command-center')
  await p.waitForSelector('#cc-summary', { timeout: 20000 })
  const sum = await p.textContent('section[aria-labelledby=cc-summary]')
  const sw = await p.evaluate(() => document.documentElement.scrollWidth)
  await p.screenshot({ path: `${out}/cc-${width}.png`, fullPage: true })
  const slider = p.locator('input[type=range]').first()
  await slider.fill('4')
  const sum2 = await p.textContent('section[aria-labelledby=cc-summary]')
  console.log(width, 'scrollWidth', sw, '\n', sum.slice(0, 700), '\n--budget 4:', sum2.slice(0, 260), '\nerrors', errs.slice(0, 5))
  await p.close()
}
await b.close()
