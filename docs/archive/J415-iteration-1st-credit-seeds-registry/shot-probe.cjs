const { chromium } = require('/opt/node-tools/node_modules/playwright')
const S = process.argv[2]
;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(() => { try { localStorage.setItem('aurelia.site.unlocked', 'probe-pass-918') } catch {} })
  const page = await ctx.newPage()
  await page.goto('http://localhost:5191/admin/simulation', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('[data-sim-values]', { timeout: 60000 })
  await page.evaluate(async () => {
    const m = await import('/src/admin/data/simulation/simulation.ts')
    const b = m.ITERATIONS[0]
    m.ITERATIONS.push({ ...b, id: 'probe', label: 'Older iteration (probe)', ran: 'screenshot only', modules: ['outcomes', 'values', 'replay', 'goals'], metrics: ['felt', 'stateflip'], values: ['stateflips', 'cost-chapter'], variant: undefined })
  })
  await page.click('#sim-tab-simulation'); await page.click('#sim-tab-results')
  await page.selectOption('#sim-iteration', 'probe')
  await page.waitForSelector('[data-sim-not-measured]', { timeout: 30000 })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${S}/u309-8-registry-not-measured.png` })
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
