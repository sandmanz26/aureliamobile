import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const URL = 'http://localhost:5841/admin/simulation'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const bad = []; let n = 0
for (const w of [375, 768, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => bad.push(`${w} pageerror ${e}`))
  await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'tmp-j421-lock'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  for (const it of ['series-b-iteration-4', 'series-b-iteration-3', 'series-b-iteration-2', 'series-b-iteration-1']) for (const tab of ['results', 'simulation', 'learning', 'data', 'next', 'math']) {
    await page.goto(`${URL}?it=${it}&tab=${tab}`); await page.waitForSelector('[role=tabpanel]', { timeout: 30000 }); await page.waitForTimeout(tab === 'learning' ? 2500 : 900)
    await page.$$eval('details', (ds) => ds.forEach((d) => (d.open = true))); await page.waitForTimeout(150)
    const o = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth])
    n++; if (o[0] > o[1]) bad.push(`${w} ${it} ${tab} overflow ${o[0]}>${o[1]}`)
  }
  await page.goto(`${URL}?it=series-b-iteration-4&tab=results`); await page.waitForSelector('[data-sim-reality-note]', { timeout: 30000 }); await page.waitForTimeout(800)
  const shot = async (sel, file, extra) => { const box = await page.evaluate(([s, e]) => { const r = document.querySelector(s).getBoundingClientRect(); const r2 = e ? document.querySelector(e).getBoundingClientRect() : r; return { y: r.top + scrollY, h: Math.max(r.bottom, r2.bottom) - r.top } }, [sel, extra]); await page.screenshot({ path: `${S}/${file}`, fullPage: true, clip: { x: 0, y: Math.max(0, box.y - 8), width: w, height: box.h + 16 } }) }
  if (w !== 768) {
    await shot('[data-sim-group="people"]', `j422-reality-note-insights-${w}.png`)
    await shot('[data-sim-group="needs"]', `j421-feature-needs-${w}.png`)
    await page.goto(`${URL}?it=series-b-iteration-4&tab=math`); await page.waitForSelector('[data-sim-validity]', { timeout: 30000 }); await page.waitForTimeout(600)
    await shot('[data-sim-howweknow]', `j422-validity-line-${w}.png`, '[data-sim-validity]')
  }
  await ctx.close()
}
await b.close()
console.log(`${n} page/tab/width combinations, ${bad.length} problems`); for (const x of bad) console.log(x)
