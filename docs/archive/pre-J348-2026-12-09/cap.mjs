import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const out = process.argv[2]
mkdirSync(out, { recursive: true })
const B = 'http://localhost:5571'
const b = await chromium.launch()
for (const v of [7, 8, 9]) {
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 1 })
  await ctx.addInitScript(([v]) => {
    localStorage.setItem('aurelia.site.unlocked', 'local-shot-pw')
    localStorage.setItem('aurelia.ui.version', String(v))
  }, [v])
  const p = await ctx.newPage()
  await p.goto(B + '/login'); await p.waitForTimeout(2000)
  await p.locator('button', { hasText: /continue with/i }).first().click()
  await p.waitForTimeout(2000)
  console.log(v, p.url())
  await p.screenshot({ path: `${out}/v${v}-onboarding.png` })
  await p.evaluate(() => localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now(), skipped: true })))
  for (const [name, path] of [['create', '/home'], ['progress', '/wellness'], ['me', '/profile']]) {
    await p.evaluate((path) => { history.pushState({}, '', path); dispatchEvent(new PopStateEvent('popstate')) }, path)
    await p.waitForTimeout(2500)
    console.log(v, name, p.url())
    await p.screenshot({ path: `${out}/v${v}-${name}.png` })
  }
  await ctx.close()
}
await b.close()
