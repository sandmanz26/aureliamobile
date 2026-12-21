import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
export const BASE = 'http://localhost:5237'
export const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
export async function open({ w = 402, h = 874, version = 15, ls = {} } = {}) {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }).catch(() => chromium.launch())
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 1024 })
  await ctx.addInitScript(([v, extra]) => {
    try {
      if (!sessionStorage.getItem('__init')) {
        localStorage.setItem('aurelia.ui.version', String(v))
        localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', done: true }))
        for (const [k, val] of Object.entries(extra)) localStorage.setItem(k, val)
        sessionStorage.setItem('__init', '1')
      }
    } catch {}
  }, [version, ls])
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
  await page.goto(BASE + '/home')
  await page.waitForTimeout(1500)
  const pw = page.locator('input[type="password"]')
  if (await pw.count()) { await pw.first().fill(process.env.GATE); await pw.first().press('Enter'); await page.waitForTimeout(800) }
  return { browser, ctx, page }
}
export async function signIn(page) {
  await go(page, '/login')
  await page.getByText('Continue with Google').click()
  await page.waitForTimeout(1200)
}
export async function go(page, url) {
  await page.evaluate((u) => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate')) }, url)
  await page.waitForTimeout(1500)
}
export const shot = (page, name, full = false) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full })
