import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S = process.argv[2]
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, reducedMotion: 'reduce' })
await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'shot-pw'); localStorage.setItem('aurelia.ui.version', '14') })
const p = await ctx.newPage()
await p.goto('http://localhost:5682/login'); await p.waitForTimeout(2000)
await p.locator('button', { hasText: /continue with/i }).first().click(); await p.waitForTimeout(1500)
await p.evaluate(() => localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now(), skipped: true })))
await p.evaluate(() => { history.pushState({}, '', '/play/dolphins-frequency'); dispatchEvent(new PopStateEvent('popstate')) })
await p.waitForTimeout(5000)
await p.screenshot({ path: `${S}/shots/v14-player-before.png` })
await b.close()
