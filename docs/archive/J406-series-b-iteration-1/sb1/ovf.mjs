import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 402, height: 874 } })
await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-sb1') })
const pg = await ctx.newPage()
for (const id of ['series-b-iteration-1', 'iteration-2']) {
  await pg.goto('http://localhost:5193/admin/simulation', { waitUntil: 'networkidle', timeout: 120000 })
  await pg.selectOption('#sim-iteration', id)
  await pg.waitForTimeout(4000)
  console.log(id, await pg.evaluate(() => {
    const W = document.documentElement.clientWidth
    const out = []
    for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.right > W + 1 && r.width > 0) out.push(el.tagName + '.' + (el.className?.toString?.() ?? '').slice(0, 80) + ' ' + Math.round(r.right)) }
    return [document.documentElement.scrollWidth, out.slice(0, 6)]
  }))
}
await b.close()
