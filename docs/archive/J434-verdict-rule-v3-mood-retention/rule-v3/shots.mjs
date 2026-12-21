const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const S = process.argv[2], url = 'http://localhost:5191'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const w of [1440, 375]) {
  const page = await b.newPage({ viewport: { width: w, height: 900 } })
  await page.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'AURELIA3.0'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
  const over = async (tag) => { const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); console.log(w, tag, 'overflow', o) }
  // Loop & math: rule v3
  await page.goto(`${url}/admin/simulation?tab=math`); await page.waitForSelector('[data-sim-rule-v3]', { timeout: 60000 }); await page.waitForTimeout(800)
  await page.locator('[data-sim-rule-v3]').screenshot({ path: `${S}/loop-math-rule-v3-${w}.png` }); await over('math')
  // Results of 5th: verdict with the post-hoc line, and its ⓘ open
  await page.goto(`${url}/admin/simulation?it=series-b-iteration-5&tab=results`); await page.waitForSelector('[data-sim-posthoc-v3]', { timeout: 60000 }); await page.waitForTimeout(800)
  await page.locator('section[aria-label="Verdict"]').screenshot({ path: `${S}/verdict-5th-posthoc-${w}.png` }); await over('results5')
  const tip = page.locator('section[aria-label="Verdict"] button[aria-label*="How the verdict is decided"], section[aria-label="Verdict"] [aria-label*="How the verdict is decided"]').first()
  if (await tip.count()) { await tip.click(); await page.waitForTimeout(500); await page.screenshot({ path: `${S}/verdict-5th-info-${w}.png`, fullPage: false }) } else console.log('no tip button')
  await page.keyboard.press('Escape')
  // Trend ⓘ
  const tt = page.locator('[data-sim-trend] [aria-label*="the trend"]').first()
  if (await tt.count()) { await tt.scrollIntoViewIfNeeded(); await tt.click(); await page.waitForTimeout(500); await page.screenshot({ path: `${S}/trend-info-${w}.png` }); await page.keyboard.press('Escape') } else console.log('no trend tip')
  // Next tab of 6th: How we'll know
  await page.goto(`${url}/admin/simulation?it=series-b-iteration-6&tab=next`); await page.waitForSelector('[data-sim-next-rule]', { timeout: 60000 }); await page.waitForTimeout(800)
  await page.locator('[data-sim-next-rule]').scrollIntoViewIfNeeded()
  await page.locator('section:has([data-sim-next-rule])').last().screenshot({ path: `${S}/next-how-we-know-${w}.png` }); await over('next6')
  await page.close()
}
await b.close()
