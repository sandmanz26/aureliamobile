import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const OUT = process.argv[2]
const b = await chromium.launch()
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } })
await pg.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway123') })
await pg.goto('http://localhost:5931/admin/simulation')
await pg.waitForSelector('[data-sim-seriesb]', { timeout: 30000 })
await pg.waitForTimeout(1500)
await pg.screenshot({ path: OUT + '/u301-summary-1440x900.png' })
await pg.click('button[aria-label="What “insights the person saw” means"]')
await pg.waitForTimeout(200)
await pg.screenshot({ path: OUT + '/u301-summary-info-1440x900.png' })
await pg.click('button[aria-label="Pause"]').catch(() => {})
// scroll so the chapter controls bar is at the top of the viewport
await pg.evaluate(() => { const el = document.querySelector('[data-sim-frame]').closest('.grid').previousElementSibling; el.scrollIntoView({ block: 'start' }) })
await pg.waitForTimeout(2500)
const m = await pg.evaluate(() => {
  const f = document.querySelector('[data-sim-frame]').parentElement.parentElement.getBoundingClientRect()
  const c = document.querySelector('[data-sim-frame]').closest('.grid').previousElementSibling.getBoundingClientRect()
  return { controlsTop: c.top, phoneTop: f.top, phoneBottom: f.bottom, phoneW: f.width, vh: innerHeight }
})
console.log(JSON.stringify(m))
await pg.screenshot({ path: OUT + '/u301-phone-1440x900.png' })
const m2 = await pg.evaluate(() => { const r = document.querySelector('[data-sim-seriesb]').getBoundingClientRect(); return { scrollW: document.documentElement.scrollWidth } })
console.log(JSON.stringify(m2))
await b.close()
