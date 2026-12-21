import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const out = process.argv[2]; mkdirSync(out, { recursive: true })
const B = 'http://localhost:5581'
const b = await chromium.launch()
for (const w of [1440, 402]) {
  for (const v of [15, 14]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 1100 } })
    await ctx.addInitScript(([v]) => { localStorage.setItem('aurelia.site.unlocked', 'shot-pw-1'); localStorage.setItem('aurelia.ui.version', String(v)) }, [v])
    const p = await ctx.newPage()
    await p.goto(B + '/login'); await p.waitForTimeout(2000)
    await p.locator('button', { hasText: /continue with/i }).first().click(); await p.waitForTimeout(1500)
    await p.evaluate(() => localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now(), skipped: true })))
    await p.evaluate(() => { history.pushState({ usr: { tab: 'Connect' }, key: 'ds', idx: 1 }, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
    await p.waitForTimeout(3000)
    await p.screenshot({ path: `${out}/datasources-v${v}-app-${w}.png`, fullPage: true })
    console.log(w, v, await p.locator('[data-v15-sources]').count(), await p.locator('[data-v13-sources]').count())
    await ctx.close()
  }
  const ctx = await b.newContext({ viewport: { width: w, height: 1100 } })
  await ctx.addInitScript(() => localStorage.setItem('aurelia.site.unlocked', 'shot-pw-1'))
  const p = await ctx.newPage()
  await p.goto(B + '/admin/brain-data-sources'); await p.waitForTimeout(3500)
  await p.screenshot({ path: `${out}/datasources-admin-${w}.png`, fullPage: true })
  console.log('admin', w, await p.locator('table').count(), await p.evaluate(() => document.documentElement.scrollWidth))
  await ctx.close()
}
await b.close()
