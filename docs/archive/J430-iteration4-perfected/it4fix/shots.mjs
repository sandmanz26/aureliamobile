const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const out = process.argv[2], url = process.argv[3] ?? 'http://localhost:5793', tag = process.argv[4] ?? ''
const shot = async (page, sel, file) => {
  const el = await page.$(sel)
  if (!el || !(await el.isVisible())) { console.log('hidden', sel); return }
  await el.scrollIntoViewIfNeeded()
  await el.screenshot({ path: file, timeout: 8000 }).catch((e) => console.log('fail', sel, e.message.slice(0, 80)))
}
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const w of [1440, 375]) {
  const page = await b.newPage({ viewport: { width: w, height: w === 1440 ? 900 : 812 } })
  await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'probe-local'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  for (const tab of ['results', 'next', 'math']) {
    await page.goto(`${url}/admin/simulation?it=series-b-iteration-4&tab=${tab}`)
    await page.waitForTimeout(2500)
    if (tab === 'results') {
      await page.waitForSelector('[data-sim-iteration-verdict]', { timeout: 30000 })
      await page.screenshot({ path: `${out}/it4-results-top-${w}${tag}.png` })
      await page.screenshot({ path: `${out}/it4-results-full-${w}${tag}.png`, fullPage: true })
      await shot(page, '[data-sim-iteration-verdict]', `${out}/it4-verdict-${w}${tag}.png`)
      for (const d of await page.$$('details:not([open]) > summary')) { if (await d.isVisible()) await d.click().catch(() => {}) }
      await page.waitForTimeout(500)
      await shot(page, '[data-sim-attempts]', `${out}/it4-attempts-${w}${tag}.png`)
      await shot(page, '[data-sim-pool]', `${out}/it4-pool-diagnosis-${w}${tag}.png`)
      await shot(page, '[data-sim-improvement]', `${out}/it4-rule-checks-${w}${tag}.png`)
      await shot(page, '[data-sim-needs]', `${out}/it4-needs-${w}${tag}.png`)
      const wide = await page.evaluate(() => { const W = document.documentElement.clientWidth; return { sw: document.documentElement.scrollWidth, over: [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > W + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed' }).slice(0, 5).map((e) => `${e.tagName}.${String(e.className).slice(0, 60)} ${Math.round(e.getBoundingClientRect().right)}`) } })
      console.log(w, 'results', JSON.stringify(wide))
    } else {
      await page.screenshot({ path: `${out}/it4-${tab}-full-${w}${tag}.png`, fullPage: true })
      if (tab === 'math') await shot(page, '[data-sim-howweknow]', `${out}/it4-howweknow-${w}${tag}.png`)
    }
  }
  await page.close()
}
await b.close()
