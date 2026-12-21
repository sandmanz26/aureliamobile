import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 402, height: 874 } })
await p.goto('http://localhost:5211/__demo')
await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
await p.goto('http://localhost:5211/admin/akp-proposal-2-1')
await p.waitForTimeout(2000)
console.log(await p.evaluate(() => [...document.querySelectorAll('main h2')].map((h) => h.textContent).join(' | ')))
for (const id of ['p21-wellness', 'p21-business', 'p21-defaults']) {
  const el = p.locator('#' + id)
  await el.screenshot({ path: dir + 's-' + id + '.png' })
}
await b.close()
