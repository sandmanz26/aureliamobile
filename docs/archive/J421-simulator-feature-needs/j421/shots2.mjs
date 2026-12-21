import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const URL = 'http://localhost:5841/admin/simulation'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const shot = async (page, sel, file, w, extraSel) => {
  const box = await page.evaluate(([s, e]) => { const r = document.querySelector(s).getBoundingClientRect(); const r2 = e ? document.querySelector(e).getBoundingClientRect() : r; return { y: r.top + scrollY, h: Math.max(r.bottom, r2.bottom) - r.top } }, [sel, extraSel])
  await page.screenshot({ path: `${S}/${file}`, fullPage: true, clip: { x: 0, y: Math.max(0, box.y - 8), width: w, height: box.h + 16 } })
}
for (const w of [375, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } })
  const page = await ctx.newPage()
  await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'tmp-j421-lock'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  await page.goto(`${URL}?it=series-b-iteration-4&tab=results`)
  await page.waitForSelector('[data-sim-need]', { timeout: 20000 }); await page.waitForTimeout(1200)
  await shot(page, '[data-sim-group="needs"]', `j421-feature-needs-${w}.png`, w)
  await shot(page, '[data-sim-iteration-verdict]', `j421-verdict-top-need-${w}.png`, w, '[data-sim-top-need]')
  await page.$$eval('[data-sim-needs-all]', (ds) => ds.forEach((d) => (d.open = true)))
  if (w === 1440) await shot(page, '[data-sim-group="needs"]', `j421-feature-needs-all-1440.png`, w)
  // open the top need's info tip
  await page.locator('[data-sim-need] button[aria-label^="What"]').first().click()
  await page.waitForTimeout(200)
  await shot(page, '[data-sim-need]', `j421-feature-need-info-${w}.png`, w, '[role=tooltip]')
  await page.goto(`${URL}?it=series-b-iteration-3&tab=results`); await page.waitForSelector('[data-sim-group="needs"]'); await page.waitForTimeout(1000)
  if (w === 1440) await shot(page, '[data-sim-group="needs"]', `j421-results-3rd-not-measured-1440.png`, w)
  await page.goto(`${URL}?it=series-b-iteration-4&tab=next`); await page.waitForSelector('[data-sim-next-needs]', { timeout: 20000 }); await page.waitForTimeout(800)
  await shot(page, '[data-sim-next-needs]', `j421-next-feature-needs-${w}.png`, w)
  await ctx.close()
}
await b.close()
