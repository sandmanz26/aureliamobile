import { chromium } from "/opt/node22/lib/node_modules/playwright/index.mjs"
const OUT = process.argv[2]
const b = await chromium.launch()
for (const w of [1280, 400]) {
  const pg = await b.newPage({ viewport: { width: w, height: 900 } })
  const errs = []
  pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); pg.on('pageerror', (e) => errs.push(e.message))
  await pg.goto('file://' + OUT + '/aurelia-simulation-board.html')
  await pg.waitForTimeout(800)
  const res = await pg.evaluate(() => {
    const out = []
    for (const p of window.SIM.personas) {
      document.querySelector(`#pick button[data-p="${p.id}"]`).click()
      const ids = [...document.querySelectorAll('details.ch')].map((d) => +d.id.split('-').pop())
      const ok = ids.length === p.end.ch && ids.every((n, i) => n === i + 1)
      out.push(p.id + ':' + ids.length + (ok ? '' : ' BAD'))
    }
    const cov = document.querySelectorAll('#cov tr').length - 1
    return { out, cov, sw: document.documentElement.scrollWidth, open: document.querySelectorAll('details.ch[open]').length }
  })
  console.log(w, JSON.stringify(res), 'errors', errs)
  await pg.screenshot({ path: OUT + `/../shot-${w}.png`, fullPage: false })
  await pg.click('#pick button[data-p="tomas"]'); await pg.evaluate(() => document.getElementById('c-tomas-8').scrollIntoView())
  await pg.screenshot({ path: OUT + `/../shot-${w}-chat.png` })
}
await b.close()
