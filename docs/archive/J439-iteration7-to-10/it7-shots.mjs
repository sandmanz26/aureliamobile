const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const [base, outDir] = process.argv.slice(2)
const lock = process.env.SIM_LOCK
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const IT = 'series-b-iteration-7a1'
async function pageAt(w) {
  const page = await b.newPage({ viewport: { width: w, height: w > 600 ? 1000 : 812 }, deviceScaleFactor: 2 })
  await page.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) }, lock)
  return page
}
for (const w of [1440, 375]) {
  const page = await pageAt(w)
  await page.goto(`${base}/admin/simulation?it=${IT}&tab=results`)
  await page.waitForSelector('[data-sim-group="caveats"]', { timeout: 60000 }); await page.waitForTimeout(800)
  await page.locator('section[aria-label="Verdict"]').screenshot({ path: `${outDir}/verdict-${w}.png` })
  await page.locator('section[data-sim-trend]').screenshot({ path: `${outDir}/trend-${w}.png` })
  await page.goto(`${base}/admin/simulation?it=${IT}&summary=1`)
  await page.waitForSelector('[role="dialog"] [data-sim-summary-need]', { timeout: 60000 }); await page.waitForTimeout(600)
  await page.screenshot({ path: `${outDir}/summary-${w}.png` })
  await page.locator('[data-sim-summary-row="7a1"]').scrollIntoViewIfNeeded(); await page.waitForTimeout(300)
  await page.screenshot({ path: `${outDir}/summary-rows-${w}.png` })
  const spots = [['Maya', 'This one tries a different approach', 'maya-plan-change-with-offer', 9], ['Arjun', 'From here, keep a light version', 'arjun-goal-news-with-question', 16], ['Grace', 'Jaw, okay', 'grace-word-back', 4]]
  for (const [who, anchor, name, ch] of spots) {
    await page.goto(`${base}/admin/simulation?it=${IT}&tab=simulation`)
    await page.waitForSelector('ul[aria-label="Personas"]', { timeout: 60000 })
    await page.locator('ul[aria-label="Personas"] button').filter({ hasText: who }).first().click()
    await page.waitForTimeout(600)
    const tog = page.locator('label:has-text("Autoplay")').first()
    if (await page.locator('label:has-text("Autoplay") input').isChecked().catch(() => false)) await tog.click({ force: true })
    await page.locator(`button[aria-label^="Chapter ${ch}:"]`).first().click()
    await page.waitForTimeout(600)
    if (await page.locator('label:has-text("Autoplay") input').isChecked().catch(() => false)) await tog.click({ force: true })
    const all = page.getByRole('button', { name: 'Show all', exact: true })
    if (await all.isEnabled()) await all.click()
    await page.waitForTimeout(1500)
    const frame = page.frames().find((f) => f.url().includes('/__sim/'))
    const found = await frame.evaluate((a) => {
      const el = [...document.querySelectorAll('*')].find((x) => x.childElementCount === 0 && x.textContent.includes(a))
      el?.scrollIntoView({ block: 'center' }); return !!el
    }, anchor)
    await page.waitForTimeout(500)
    const ifr = page.locator('iframe').first()
    await ifr.scrollIntoViewIfNeeded()
    const box = await ifr.boundingBox()
    await page.screenshot({ path: `${outDir}/chat-${name}-${w}.png`, clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 44), width: Math.min(w, box.width + 16), height: box.height + 52 } })
    console.log(w, name, found ? 'found' : 'ANCHOR NOT FOUND')
  }
  await page.close()
}
await b.close()
