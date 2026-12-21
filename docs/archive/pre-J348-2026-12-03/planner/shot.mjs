import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
// usage: node shot.mjs <port> <tag> [widths] [version]
const [port, tag, widthsArg, verArg] = process.argv.slice(2)
const ver = verArg ?? '7'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/planner/shots'
fs.mkdirSync(S, { recursive: true })
const lock = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/lockinfo2.json', 'utf8'))
const widths = (widthsArg ?? '402x874,360x740,1440x900').split(',').map((s) => s.split('x').map(Number))
const base = `http://localhost:${port}`
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const errors = []
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d) }

for (const [w, h] of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(`${w} ${e.message}`))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${w} console ${m.text()}`) })
  await p.goto(`${base}/__demo`)
  await p.evaluate(([v]) => {
    localStorage.setItem('aurelia.ui.version', v)
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: null, feelings: [], length: 10, voice: 'female', sounds: ['nature'], wearable: 'apple-watch', doneAt: 1 }))
    localStorage.setItem('aurelia.demo.clickInsights', 'false')
    localStorage.removeItem('aurelia.planner')
  }, [ver])
  let ok = false
  for (const c of lock.cands) {
    await p.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c])
    await p.goto(`${base}/login`)
    await p.waitForTimeout(700)
    if (await p.locator('button:has-text("Continue with")').count()) { ok = true; break }
  }
  if (!ok) { console.log('no login'); process.exit(1) }
  await p.locator('button:has-text("Continue with")').first().click()
  await p.waitForTimeout(800)
  const go = async () => {
    await p.evaluate(() => { history.pushState({}, '', '/home'); window.dispatchEvent(new PopStateEvent('popstate')) })
    await p.waitForTimeout(300)
    await p.evaluate(() => { history.pushState({}, '', '/wellness'); window.dispatchEvent(new PopStateEvent('popstate')) })
    await p.waitForTimeout(1500)
    for (let k = 0; k < 2; k++) if (await p.locator('[role=dialog].rounded-t-32').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(500) }
  }
  await go()
  const shoot = async (name, opts = {}) => {
    const f = `${S}/${tag}-${name}-${w}.png`
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (opts.el) await p.locator(opts.el).first().screenshot({ path: f })
    else if (opts.full) {
      const H = await p.evaluate(() => document.documentElement.scrollHeight)
      await p.setViewportSize({ width: w, height: Math.min(H, 7000) })
      await p.waitForTimeout(500)
      await p.screenshot({ path: f })
      await p.setViewportSize({ width: w, height: h })
    } else await p.screenshot({ path: f })
    console.log(f, 'overflow', ov)
  }
  if (ver !== '7') {
    await shoot('progress', { full: true })
    await ctx.close()
    continue
  }
  await shoot('empty')
  await p.locator('button:has-text("Pick up to 3")').click()
  await p.waitForTimeout(400)
  await shoot('picker')
  await p.locator('[role=dialog] li button').first().click()
  await p.waitForTimeout(800)
  for (const q of ['calm', 'racing']) {
    await p.locator('button:has-text("Add a need")').click()
    await p.waitForTimeout(300)
    await p.locator('[role=dialog] input').fill(q)
    await p.waitForTimeout(300)
    await p.locator('[role=dialog] li button').first().click()
    await p.waitForTimeout(800)
  }
  await shoot('plans', { full: true })
  await shoot('calendar', { el: 'section[aria-label="Calendar"]' })
  await p.locator('button:has-text("Check in")').first().click()
  await p.waitForTimeout(400)
  await p.locator('[role=dialog] button[aria-label="Unpleasant"]').click()
  const yes = p.locator('[role=dialog] fieldset')
  const n = await yes.count()
  for (let i = 1; i < n; i++) await yes.nth(i).locator(`button:has-text("${i === 2 ? 'Yes' : 'No'}")`).click()
  await p.locator('[role=dialog] textarea').fill('Late meeting, slept badly')
  await shoot('checkin')
  await p.locator('[role=dialog] button:has-text("Check in and update")').click()
  await p.waitForTimeout(800)
  await shoot('replanned', { full: true })
  // A week in: seeded history (4 check-ins), to show predicted vs actual over time.
  await p.evaluate(([a, c1, c2, c3, c4]) => {
    const helped = (x, y, z) => ({ 'SF-PHY-01': x, 'SF-EMO-12': y, 'SF-MEN-01': z })
    localStorage.setItem('aurelia.planner', JSON.stringify({
      plans: [{ flipId: 'SF-PHY-01', startedAt: a, minutesPerDay: 15 }, { flipId: 'SF-EMO-12', startedAt: a, minutesPerDay: 15 }, { flipId: 'SF-MEN-01', startedAt: a, minutesPerDay: 15 }],
      checkIns: [
        { date: c1, feeling: 3, helped: helped(true, true, false), note: '' },
        { date: c2, feeling: 2, helped: helped(false, true, false), note: '' },
        { date: c3, feeling: 4, helped: helped(true, true, true), note: '' },
        { date: c4, feeling: 5, helped: helped(true, true, true), note: '' },
      ],
    }))
  }, [ago(4), ago(4), ago(3), ago(2), ago(1)])
  await go()
  await shoot('week', { full: true })
  await shoot('weekcard', { el: '[data-game-plan]' })
  await ctx.close()
}
console.log('errors', JSON.stringify(errors))
await b.close()
