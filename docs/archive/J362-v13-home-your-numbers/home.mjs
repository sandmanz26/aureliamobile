import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const [name, mode] = process.argv.slice(2) // mode: data | empty
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage({ viewport: { width: 402, height: 874 } })
const base = 'http://localhost:5741'
await p.goto(base + '/__demo')
await p.evaluate((mode) => {
  localStorage.setItem('aurelia.site.unlocked', 'throwaway-xyz')
  localStorage.setItem('aurelia.ui.version', '13')
  localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
  const d = Date.now()
  if (mode === 'data') {
    localStorage.setItem('aurelia.journey', JSON.stringify({ goal: 'sleep', name: 'Sleep better', slug: 'deep-sleep', href: '/session/deep-sleep', checkIns: [{ at: d - 6 * 864e5, mood: 3 }, { at: d - 2 * 864e5, mood: 4 }] }))
    localStorage.setItem('aurelia.v10.checkins', JSON.stringify([{ chapter: 1, before: 6, after: 8, lead: 'x', at: d - 6 * 864e5 }, { chapter: 2, before: 9, after: 8, lead: 'x', at: d - 1000 }]))
  }
}, mode)
await p.goto(base + '/login')
await p.getByText('Continue with Google').click()
await p.waitForTimeout(1500)
await p.evaluate(() => history.pushState({}, '', '/home')); await p.evaluate(() => dispatchEvent(new PopStateEvent('popstate')))
await p.waitForTimeout(2500)
for (const n of [/^Close$/i, /Not now/i, /Skip/i, /Later/i]) {
  const btn = p.getByRole('button', { name: n }).first()
  if (await btn.isVisible().catch(() => false)) { await btn.click(); await p.waitForTimeout(600) }
}
console.log(p.url(), 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth))
const sec = p.locator('[data-v13-numbers]')
if (await sec.count()) { await p.evaluate(() => { const r = document.querySelector('[data-v13-numbers]').getBoundingClientRect(); scrollBy(0, r.top - 60) }); await p.waitForTimeout(400) }
else { await p.evaluate(() => scrollTo(0, 1e5)); await p.waitForTimeout(500) }
await p.screenshot({ path: `${S}/v13home-${name}.png` })
await p.screenshot({ path: `${S}/v13home-${name}-full.png`, fullPage: true })
await b.close()
