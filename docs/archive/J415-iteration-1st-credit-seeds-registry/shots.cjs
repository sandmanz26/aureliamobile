const { chromium } = require('/opt/node-tools/node_modules/playwright')
const S = process.argv[2]
const B = 'http://localhost:5191'
;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript(() => { try { localStorage.setItem('aurelia.site.unlocked', 'probe-pass-918') } catch {} })
  const page = await ctx.newPage()
  const go = async (url, wait) => { await page.goto(B + url, { waitUntil: 'domcontentloaded' }); await page.waitForSelector(wait, { timeout: 60000 }); await page.waitForTimeout(1500) }
  // 1 picker with new name + results (values strip)
  await go('/admin/simulation', '[data-sim-values]')
  await page.screenshot({ path: `${S}/u309-1-picker-results.png` })
  // 2 learning: seeds bands
  await go('/admin/simulation?tab=learning', '[data-sim-seeds]')
  await page.locator('[data-sim-seeds-verdict]').scrollIntoViewIfNeeded()
  await page.evaluate(() => document.querySelector('[data-sim-seeds-verdict]').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${S}/u309-2-learning-seeds.png` })
  // 3 credit before/after
  await page.evaluate(() => document.querySelector('[data-sim-credit]').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${S}/u309-3-credit-before-after.png` })
  // 4 simulation: log with follow chips, wellness map composed by log, reasoning plans
  await go('/admin/simulation?tab=simulation', '[data-sim-log]')
  await page.waitForTimeout(9000)
  await page.evaluate(() => document.querySelector('[data-sim-log]').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${S}/u309-4-log-follow-map.png` })
  await page.evaluate(() => document.querySelector('[data-sim-wellmap]').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${S}/u309-5-wellmap-reasoning-plans.png` })
  // 6 causal ai page
  await go('/admin/causal-ai', '[data-causal-live]')
  await page.waitForTimeout(2500)
  await page.screenshot({ path: `${S}/u309-6-causal-ai-page.png`, fullPage: true })
  // 7 data used: metric registry marks
  await go('/admin/simulation?tab=data', '[data-sim-metrics]')
  await page.evaluate(() => document.querySelector('[data-sim-metrics]').scrollIntoView({ block: 'start' }))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${S}/u309-7-data-metrics.png` })
  // picker open state: options text
  const opts = await page.$$eval('#sim-iteration option', (o) => o.map((x) => x.textContent))
  console.log('options', opts)
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
