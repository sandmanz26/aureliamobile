import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
// usage: node shot.mjs <port> <version> <tag> [widths]
const [port, ver, tag, widthsArg] = process.argv.slice(2)
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/v6/shots'
fs.mkdirSync(S, { recursive: true })
const lock = JSON.parse(fs.readFileSync('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/lockinfo2.json', 'utf8'))
const widths = (widthsArg ?? '402x874,360x740,1440x900').split(',').map((s) => s.split('x').map(Number))
const base = `http://localhost:${port}`
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const errors = []
for (const [w, h] of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errors.push(`${w} ${e.message}`))
  await p.goto(`${base}/__demo`)
  await p.evaluate(([v]) => {
    localStorage.setItem('aurelia.ui.version', v)
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: null, feelings: [], length: 10, voice: 'female', sounds: ['nature'], wearable: 'apple-watch', doneAt: 1 }))
    localStorage.setItem('aurelia.demo.clickInsights', 'false')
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
  // In-app navigation keeps the session.
  await p.evaluate(() => { history.pushState({}, '', '/wellness'); window.dispatchEvent(new PopStateEvent('popstate')) })
  await p.waitForTimeout(1200)
  if (await p.locator('text=Daily check-in').count()) { await p.locator('[aria-label="Close"]').first().click().catch(() => {}); await p.keyboard.press('Escape'); await p.waitForTimeout(500) }
  const shoot = async (name) => {
    const f = `${S}/${tag}-${name}-${w}.png`
    const ov = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    const full = name !== 'connect' && name !== 'synced'
    if (full) {
      const H = await p.evaluate(() => document.documentElement.scrollHeight)
      await p.setViewportSize({ width: w, height: Math.min(H, 6000) })
      await p.waitForTimeout(600)
    }
    await p.screenshot({ path: f })
    if (full) await p.setViewportSize({ width: w, height: h })
    console.log(f, 'overflow', ov)
  }
  await shoot('progress')
  await p.locator('button:has-text("Data sources")').click()
  await p.waitForTimeout(500)
  await shoot('sources')
  if (Number(ver) >= 6) {
    await p.locator('button[aria-label="Connect Oura Ring"]').click()
    await p.waitForTimeout(500)
    await shoot('connect')
    await p.locator('[role=dialog] button:has-text("Next")').click()
    await p.waitForTimeout(500)
    await shoot('synced')
    await p.locator('[role=dialog] button:has-text("Always allow")').click()
    await p.locator('[role=dialog] button:has-text("Next")').click()
    await p.waitForTimeout(400)
    await shoot('sources-after')
  }
  await ctx.close()
}
console.log('errors', JSON.stringify(errors))
await b.close()
