import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
export const SHOTS = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
export const BASE = 'http://localhost:5791'
fs.mkdirSync(SHOTS, { recursive: true })
export async function open(version, width = 402, extra = {}, height = 874) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width, height } })
  await page.addInitScript(([v, extra]) => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('aurelia.site.unlocked', 'tw5791x')
    localStorage.setItem('aurelia.ui.version', String(v))
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
    for (const [k, val] of Object.entries(extra)) localStorage.setItem(k, val)
  }, [version, extra])
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
  return { browser, page }
}
export async function signIn(page) {
  await page.goto(BASE + '/login')
  await page.getByText('Continue with Google').click()
  await page.waitForTimeout(1500)
}
export async function go(page, path) {
  await page.evaluate((p) => { window.history.pushState({}, '', p); window.dispatchEvent(new PopStateEvent('popstate')) }, path)
  await page.waitForTimeout(1200)
}
export const shot = (page, name, opts = {}) => page.screenshot({ path: `${SHOTS}/${name}.png`, ...opts })
