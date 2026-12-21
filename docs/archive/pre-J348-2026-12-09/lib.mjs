import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
export const SHOTS = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
export const BASE = 'http://localhost:5551'
export async function open(version, width = 402, extra = {}) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width, height: 874 } })
  await page.addInitScript(([v, extra]) => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('aurelia.site.unlocked', 'throwaway123')
    localStorage.setItem('aurelia.ui.version', String(v))
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
    for (const [k, val] of Object.entries(extra)) localStorage.setItem(k, val)
  }, [version, extra])
  return { browser, page }
}
export async function signIn(page) {
  await page.goto(BASE + '/login')
  await page.getByText('Continue with Google').click()
  await page.waitForTimeout(1200)
}
export async function hscroll(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}
