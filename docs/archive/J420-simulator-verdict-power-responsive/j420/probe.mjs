import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const URL = 'http://localhost:5743'
const widths = (process.env.W ?? '375,768,1024,1440').split(',').map(Number)
const its = ['series-b-iteration-4', 'series-b-iteration-3', 'series-b-iteration-2', 'series-b-iteration-1']
const tabs = ['results', 'simulation', 'learning', 'data', 'next', 'math']
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const problems = []
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } })
  await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'j420-throwaway'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => problems.push(`${w} pageerror ${e.message}`))
  for (const it of its) for (const tab of tabs) {
    await page.goto(`${URL}/admin/simulation?it=${it}&tab=${tab}`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(tab === 'learning' ? 1500 : 600)
    // open every disclosure so hidden content is measured too
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)))
    await page.waitForTimeout(150)
    const r = await page.evaluate(() => {
      const de = document.documentElement
      const over = de.scrollWidth - de.clientWidth
      const vw = de.clientWidth
      const wide = []
      for (const el of document.querySelectorAll('main *')) {
        const rc = el.getBoundingClientRect()
        if (rc.width === 0) continue
        if (rc.right > vw + 1 && !el.closest('.truncate')) {
          // ignore elements inside a horizontally scrollable container
          let p = el.parentElement, clipped = false
          while (p && p !== document.body) { const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowX) && p.getBoundingClientRect().right <= vw + 1) { clipped = true; break } p = p.parentElement }
          if (!clipped) wide.push(`${el.tagName.toLowerCase()}.${(el.className?.baseVal ?? el.className ?? '').toString().slice(0, 60)} r=${Math.round(rc.right)}`)
        }
      }
      const empty = [...document.querySelectorAll('[data-sim-group]')].filter((g) => g.textContent.trim().length < 40).map((g) => g.getAttribute('data-sim-group'))
      const verdict = document.querySelector('[data-sim-iteration-verdict]')?.getAttribute('data-sim-iteration-verdict') ?? null
      return { over, wide: wide.slice(0, 5), nWide: wide.length, empty, verdict, notMeasured: document.querySelectorAll('[data-sim-not-measured]').length }
    })
    const line = `${w} ${it.replace('series-b-iteration-', 'it')} ${tab}: over=${r.over} wide=${r.nWide} verdict=${r.verdict} nm=${r.notMeasured}${r.empty.length ? ' EMPTY ' + r.empty : ''}`
    console.log(line)
    if (r.over > 0 || r.nWide) problems.push(line + ' ' + r.wide.join(' ; '))
  }
  await ctx.close()
}
await b.close()
console.log('\nPROBLEMS', problems.length)
for (const p of problems) console.log(p)
