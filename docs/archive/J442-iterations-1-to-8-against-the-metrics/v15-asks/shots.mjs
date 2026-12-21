// v15 asks (screenshots 2-4): before/after shots. node shots.mjs <label> [only]
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/v15-asks'
const BASE = 'http://localhost:5631'
const [label = 'before', only = ''] = process.argv.slice(2)
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })

async function open(version, width, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 812 }, deviceScaleFactor: width > 1000 ? 1 : 2 })
  const page = await ctx.newPage()
  await page.addInitScript(([v, extra]) => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('aurelia.site.unlocked', 'throwaway123')
    localStorage.setItem('aurelia.ui.version', String(v))
    localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false }))
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
    for (const [k, val] of Object.entries(extra)) localStorage.setItem(k, val)
  }, [version, extra])
  await page.goto(BASE + '/login')
  await page.getByText('Continue with Google').click()
  await page.waitForTimeout(1200)
  return { ctx, page }
}
const nav = async (page, url) => {
  await page.evaluate((u) => { history.pushState({ idx: 1 }, '', u); dispatchEvent(new PopStateEvent('popstate', { state: { idx: 1 } })) }, url)
  await page.waitForTimeout(1500)
}
const shot = (page, name, full = true) => page.screenshot({ path: `${OUT}/${label}-${name}.png`, fullPage: full })
const want = (k) => !only || only.split(',').includes(k)

async function progress(v, w, sample, name) {
  const { ctx, page } = await open(v, w)
  await nav(page, `/wellness${sample ? `?journey=${sample}` : ''}`)
  await page.waitForTimeout(800)
  const moment = page.locator('[aria-labelledby="v15-moment-title"]')
  if (await moment.count()) {
    await shot(page, `${name}-moment`, false)
    await moment.locator('button').last().click()
    await page.waitForTimeout(600)
  }
  await shot(page, name)
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  if (over > 0) console.log(`${name}: horizontal overflow ${over}px`)
  await ctx.close()
}
async function player(v, w, name) {
  const { ctx, page } = await open(v, w)
  await nav(page, '/play/night-rain-sleep')
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: 'Play' }).first().click().catch(() => {})
  await page.waitForTimeout(4200)
  await page.getByRole('button', { name: 'Pause' }).first().click().catch(() => {})
  await page.waitForTimeout(400)
  await shot(page, name, false)
  const s = await page.$$eval('input[type=range], [role=slider]', (xs) => xs.map((x) => `${x.getAttribute('aria-label')} ${x.getAttribute('aria-valuetext')} ${x.className}`))
  console.log(name, s)
  await ctx.close()
}

for (const w of [375]) {
  if (want('player')) await player(15, w, `v15-player-${w}`)
  if (want('me')) {
    const { ctx, page } = await open(15, w)
    await nav(page, '/profile')
    await shot(page, `v15-me-${w}`)
    const row = page.locator('[data-v15-me-sources]')
    if (await row.count()) {
      await row.click(); await page.waitForTimeout(1200)
      await shot(page, `v15-me-sources-${w}`, false)
      await page.getByRole('button', { name: 'Back to Me' }).click(); await page.waitForTimeout(1000)
      console.log('after back:', await page.evaluate(() => location.pathname))
      await shot(page, `v15-me-back-${w}`, false)
    }
    await ctx.close()
  }
  if (want('progress')) for (const s of ['new', 'first', 'tonight', 'streak', 'missed', 'stall', 'easier', 'halfway']) await progress(15, w, s, `v15-progress-${s}-${w}`)
}
if (want('progress402')) for (const s of ['first', 'tonight']) await progress(15, 402, s, `v15-progress-${s}-402`)
if (want('desk')) {
  await progress(15, 1440, 'first', 'v15-progress-first-1440')
  await progress(15, 1440, 'tonight', 'v15-progress-tonight-1440')
  await player(15, 1440, 'v15-player-1440')
}
if (want('others')) {
  await progress(14, 375, '', 'v14-progress-375')
  await progress(14, 1440, '', 'v14-progress-1440')
  const { ctx, page } = await open(14, 375)
  await nav(page, '/profile'); await shot(page, 'v14-me-375'); await ctx.close()
  await player(5, 375, 'v5-player-375')
  await player(14, 375, 'v14-player-375')
}
await browser.close()
