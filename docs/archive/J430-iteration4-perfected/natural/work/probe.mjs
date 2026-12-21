const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const base = 'http://localhost:5701'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/natural'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const res = []
for (const w of [1440, 375]) {
  const page = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 })
  await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-j429'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  await page.goto(`${base}/admin/simulation?it=series-b-iteration-4&tab=simulation`)
  await page.waitForSelector('ul[aria-label="Personas"]', { timeout: 40000 })
  for (const who of ['Maya', 'Ken', 'Lina', 'Tomás']) {
    await page.locator('ul[aria-label="Personas"] button').filter({ hasText: who }).first().click()
    await page.waitForTimeout(500)
    if (await page.locator('label:has-text("Autoplay") input').isChecked()) await page.locator('label:has-text("Autoplay")').first().click({ force: true })
    for (let ch = 1; ch <= 4; ch++) {
      if (ch > 1) await page.getByRole('button', { name: 'Next chapter' }).click()
      await page.waitForTimeout(150)
      if (await page.locator('label:has-text("Autoplay") input').isChecked()) await page.locator('label:has-text("Autoplay")').first().click({ force: true })
      await page.getByRole('button', { name: 'Show all', exact: true }).click().catch(() => {})
      await page.waitForTimeout(500)
      const frame = page.frames().find((f) => f.url().includes('/__sim/'))
      const pg = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      const ph = await frame.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, text: document.body.innerText, chapter: !!document.querySelector('[data-sim-chapter]'), here: document.body.innerText.includes('Here it is:') }))
      res.push(`${w} ${who} ch${ch}: page overflow ${pg}px, phone overflow ${ph.over}px, chapter card ${ph.chapter}, "Here it is" ${ph.here}`)
      if (ch === 1 || ch === 4) { const fr = page.locator('iframe').first(); await fr.scrollIntoViewIfNeeded(); await fr.screenshot({ path: `${out}/after-${w}-${who.toLowerCase().replace('á', 'a')}-ch${ch}.png` }) }
    }
  }
  await page.close()
}
await b.close()
console.log(res.join('\n'))
