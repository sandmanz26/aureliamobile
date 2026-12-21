import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const URL = 'http://localhost:5841/admin/simulation'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const its = ['series-b-iteration-4', 'series-b-iteration-3', 'series-b-iteration-2', 'series-b-iteration-1']
const report = []
for (const w of [375, 768, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } })
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(String(e)))
  await page.addInitScript(() => {
    localStorage.setItem('aurelia.site.unlocked', 'tmp-j421-lock')
    localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
  })
  for (const it of its) for (const tab of ['results', 'next', 'math']) {
    await page.goto(`${URL}?it=${it}&tab=${tab}`)
    await page.waitForSelector('[role=tabpanel]', { timeout: 20000 })
    await page.waitForTimeout(tab === 'results' ? 1500 : 800)
    // open every disclosure
    await page.$$eval('details', (ds) => ds.forEach((d) => (d.open = true)))
    await page.waitForTimeout(200)
    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, needs: document.querySelectorAll('[data-sim-need]').length, nm: [...document.querySelectorAll('[data-sim-not-measured]')].some((x) => /Feature needs/.test(x.textContent)), top: document.querySelector('[data-sim-top-need]')?.textContent ?? null, nextNeeds: document.querySelectorAll('[data-sim-next-need]').length }))
    report.push({ w, it, tab, overflow: o.sw > o.cw, ...o })
    if (it === its[0] && tab === 'results') {
      const g = await page.$('[data-sim-group="needs"]')
      await g.screenshot({ path: `${S}/j421-feature-needs-${w}.png` })
      const v = await page.$('[data-sim-group="verdict"] > section, [data-sim-group="verdict"]')
      await page.$$eval('details', (ds) => ds.forEach((d) => (d.open = false)))
      const vh = await page.$('[data-sim-iteration-verdict]')
      const top = await page.$('[data-sim-top-need]')
      const bb1 = await vh.boundingBox(), bb2 = await top.boundingBox()
      await page.screenshot({ path: `${S}/j421-verdict-top-need-${w}.png`, clip: { x: 0, y: Math.max(0, bb1.y - 8), width: w, height: bb2.y + bb2.height - bb1.y + 16 } })
    }
    if (it === 'series-b-iteration-3' && tab === 'results' && w === 1440) {
      const g = await page.$('[data-sim-group="needs"]')
      await g.screenshot({ path: `${S}/j421-results-3rd-not-measured-1440.png` })
    }
    if (it === its[0] && tab === 'next') {
      const g = await page.$('[data-sim-next-needs]')
      await g.screenshot({ path: `${S}/j421-next-feature-needs-${w}.png` })
    }
    if (it === its[0] && tab === 'math' && w === 1440) {
      const c = page.getByText('10 · Feature-need priority')
      await c.scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${S}/j421-math-priority-1440.png` })
    }
  }
  report.push({ w, errs })
  await ctx.close()
}
await b.close()
console.log(JSON.stringify(report.filter((r) => r.overflow || (r.errs && r.errs.length) || r.it === 'series-b-iteration-4' || r.tab === 'results'), null, 0))
