// node simui.mjs <phase:before|after> [--shots-only|--no-shots]
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { writeFileSync } from 'node:fs'
const phase = process.argv[2] ?? 'after'
const flags = process.argv.slice(3)
const URL = 'http://localhost:5191'
const LOCK = 'tmp-sim-ui-9'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const ITS = ['series-b-iteration-4', 'series-b-iteration-3', 'series-b-iteration-2', 'series-b-iteration-1']
const TABS = ['results', 'simulation', 'learning', 'data', 'next', 'math']
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const mk = async (w) => {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 500 ? 800 : 900 } })
  await ctx.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) }, LOCK)
  return ctx.newPage()
}
const go = async (page, it, tab) => {
  await page.goto(`${URL}/admin/simulation?it=${it}&tab=${tab}`)
  await page.waitForSelector('[role="tabpanel"]', { timeout: 30000 })
  await page.waitForTimeout(tab === 'learning' || tab === 'next' ? 1500 : 700)
}
const outline = {}
const overflow = []
if (!flags.includes('--shots-only')) {
  for (const w of [375, 768, 1440]) {
    const page = await mk(w)
    for (const it of ITS) for (const tab of TABS) {
      await go(page, it, tab)
      await page.$$eval('details', (xs) => xs.forEach((d) => { d.open = true }))
      await page.waitForTimeout(150)
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
      if (o.sw > o.cw) overflow.push(`${w} ${it} ${tab}: ${o.sw} > ${o.cw}`)
      if (w === 1440) {
        outline[`${it} ${tab}`] = await page.$$eval('main h1, main h2, main h3, main h4, h1', (xs) => [...new Set(xs)].filter((x) => x.offsetParent !== null || x.closest('details')).map((x) => `${x.tagName.toLowerCase()} ${x.textContent.trim().replace(/\s+/g, ' ').slice(0, 70)}`))
      }
    }
    await page.context().close()
  }
  writeFileSync(`${OUT}/outline-${phase}.json`, JSON.stringify(outline, null, 1))
  console.log('overflow:', overflow.length ? overflow : 'none')
  // skipped levels
  const skips = []
  for (const [k, hs] of Object.entries(outline)) { let prev = 1; for (const h of hs) { const l = +h[1]; if (l > prev + 1) skips.push(`${k}: ${h} after h${prev}`); prev = l } }
  console.log('skipped levels:', skips.length, skips.slice(0, 30))
}
if (!flags.includes('--no-shots')) {
  for (const w of [1440, 375]) {
    const page = await mk(w)
    await go(page, ITS[0], 'results')
    await page.screenshot({ path: `${OUT}/j-ui-results-top-${phase}-${w}.png` })
    await page.screenshot({ path: `${OUT}/j-ui-results-full-${phase}-${w}.png`, fullPage: true })
    await go(page, ITS[0], 'next')
    await page.screenshot({ path: `${OUT}/j-ui-next-${phase}-${w}.png`, fullPage: true })
    await go(page, ITS[0], 'simulation')
    await page.screenshot({ path: `${OUT}/j-ui-simulation-${phase}-${w}.png`, fullPage: true })
    await go(page, ITS[1], 'next')
    await page.screenshot({ path: `${OUT}/j-ui-next3-${phase}-${w}.png`, fullPage: true })
    await page.context().close()
  }
}
await b.close()
