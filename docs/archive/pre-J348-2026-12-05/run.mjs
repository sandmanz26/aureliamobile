import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const b = await chromium.launch()
for (const w of [402, 1280]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  await p.goto('http://localhost:5271/__demo')
  await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  for (const s of ['', '/features', '/buyers']) {
    await p.goto(`http://localhost:5271/admin/next${s}`)
    await p.waitForTimeout(3000)
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    await p.screenshot({ path: `${out}/${w}${s.replace('/', '-') || '-hub'}.png`, fullPage: true })
    console.log(w, s, 'overflow', ov, errs.join('|'))
  }
}
await b.close()
