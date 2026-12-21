import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const OUT = process.argv[2]
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
async function open(h = 874) {
  const ctx = await browser.newContext({ viewport: { width: 402, height: h } })
  const page = await ctx.newPage()
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('aurelia.site.unlocked', 'throwaway123')
    localStorage.setItem('aurelia.ui.version', '15')
    localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
    localStorage.setItem('aurelia.sources.v15', JSON.stringify({ garmin: 'connected', strava: 'connected' }))
  })
  await page.goto('http://localhost:5631/login')
  await page.getByText('Continue with Google').click()
  await page.waitForTimeout(1200)
  return { ctx, page }
}
const nav = async (page, url) => { await page.evaluate((u) => { history.pushState({ idx: 1 }, '', u); dispatchEvent(new PopStateEvent('popstate', { state: { idx: 1 } })) }, url); await page.waitForTimeout(2500) }
{ const { ctx, page } = await open(); await nav(page, '/wellness?journey=tonight'); await page.screenshot({ path: `${OUT}/progress-path.png` }); await ctx.close() }
{ const { ctx, page } = await open(); await nav(page, '/profile'); await page.evaluate(() => scrollTo(0, 330)); await page.waitForTimeout(600); await page.screenshot({ path: `${OUT}/me-sources.png` }); await ctx.close() }
{ const { ctx, page } = await open(846); await nav(page, '/play/night-rain-sleep'); await page.getByRole('button', { name: 'Play' }).first().click(); await page.waitForTimeout(6200); await page.getByRole('button', { name: 'Pause' }).first().click(); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/player.png` }); await ctx.close() }
await browser.close()
