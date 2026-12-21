const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const [base, tag, widths = '375,768,1440', people = 'Maya,Hana,Ken', chs = '3'] = process.argv.slice(2)
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const report = []
for (const w of widths.split(',').map(Number)) {
  const page = await b.newPage({ viewport: { width: w, height: w < 500 ? 812 : 900 } })
  await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'throwaway-j423'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(`${base}/admin/simulation?it=series-b-iteration-4&tab=simulation`)
  await page.waitForSelector('ul[aria-label="Personas"]', { timeout: 30000 })
  for (const who of people.split(',')) {
    await page.locator('ul[aria-label="Personas"] button').filter({ hasText: who }).first().click()
    await page.waitForTimeout(600)
    for (let k = 1; k <= Number(chs); k++) {
      if (k > 1) { const nx = page.locator('button[aria-label="Next chapter"]'); if (await nx.isDisabled()) break; await nx.click(); await page.waitForTimeout(500) }
      const auto = page.locator('label:has-text("Autoplay") input'); if (await auto.count() && await auto.isChecked()) await page.locator(`label:has-text("Autoplay")`).first().click({ force: true })
      const all = page.getByRole('button', { name: 'Show all', exact: true }); if (await all.isEnabled()) await all.click()
      await page.waitForTimeout(900)
      const clock = await page.getAttribute('[aria-label^="Clock:"]', 'aria-label')
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      const frame = page.frames().find((f) => f.url().includes('/__sim/'))
      let bubbles = null, times = null
      if (frame) {
        bubbles = await frame.evaluate(() => document.body.innerText.slice(0, 4000))
      }
      report.push({ w, who, k, clock, overflow: over, errors: errors.length })
      if (k <= 2) {
        const phone = page.locator('iframe').first()
        const box = await phone.boundingBox()
        await page.screenshot({ path: `${S}/j423-${tag}-${who.toLowerCase()}-ch${k}-${w}.png`, fullPage: false, ...(box && w >= 768 ? { clip: { x: Math.max(0, box.x - 10), y: Math.max(0, box.y - 50), width: Math.min(w - Math.max(0, box.x - 10), box.width + 20), height: Math.min(box.height + 60, 2000) } } : {}) })
      }
      if (frame && who === people.split(',')[0] && k === 1) console.log(`--- ${tag} ${w} ${who} ch${k} phone text ---\n${bubbles}`)
    }
  }
  await page.close()
}
console.log(JSON.stringify(report))
await b.close()
