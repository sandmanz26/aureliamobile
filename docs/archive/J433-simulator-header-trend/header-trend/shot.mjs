import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const [port, tag, ...rest] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const w of [1440, 375]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  await p.goto(`http://localhost:${port}/__demo`); await p.waitForTimeout(1500)
  await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock(); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  for (const q of ['', ...rest]) {
    await p.goto(`http://localhost:${port}/admin/simulation${q ? '?' + q : ''}`)
    await p.waitForSelector('[role="tablist"], [data-sim-group]', { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500)
    const sw = await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    const name = `${tag}-${w}${q ? '-' + q.replace(/[^a-z0-9]+/gi, '_') : ''}.png`
    await p.screenshot({ path: name, clip: { x: 0, y: 0, width: w, height: w < 500 ? 900 : 620 } })
    console.log(name, 'scroll/client', sw)
  }
  await p.close()
}
await b.close()
