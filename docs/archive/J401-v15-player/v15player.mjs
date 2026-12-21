import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const S = process.argv[2]
const out = `${S}/shots`
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
async function open(base, v, slug, w, h = 874) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  await ctx.addInitScript((v) => { localStorage.setItem('aurelia.site.unlocked', 'shot-pw'); localStorage.setItem('aurelia.ui.version', String(v)) }, v)
  const p = await ctx.newPage()
  p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`${base}/login`); await p.waitForTimeout(2000)
  await p.locator('button', { hasText: /continue with/i }).first().click(); await p.waitForTimeout(1500)
  await p.evaluate(() => localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now(), skipped: true })))
  await p.evaluate((path) => { history.pushState({}, '', path); dispatchEvent(new PopStateEvent('popstate')) }, `/play/${slug}`)
  await p.waitForTimeout(5000)
  return { p, ctx }
}
// v14 identical before/after
for (const w of [402, 1440]) {
  const shots = []
  for (const base of ['http://localhost:5682', 'http://localhost:5681']) {
    const { p, ctx } = await open(base, 14, 'dolphins-frequency', w)
    await p.addStyleTag({ content: '[class*="staging"],[data-staging-bar]{visibility:hidden}' })
    shots.push(await p.screenshot()); await ctx.close()
  }
  console.log('v14', w, 'identical:', Buffer.compare(shots[0], shots[1]) === 0)
}
const base = 'http://localhost:5681'
{
  const { p, ctx } = await open(base, 15, 'dolphins-frequency', 402)
  await p.getByRole('button', { name: 'Play' }).click(); await p.waitForTimeout(2500)
  console.log('tone', await p.locator('[data-v15-player]').getAttribute('data-tone'))
  await p.screenshot({ path: `${out}/v15-player-playing.png` })
  await p.locator('input[aria-label=Seek]').evaluate((el) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(Number(el.max) * 0.55)); el.dispatchEvent(new Event('input', { bubbles: true })) })
  await p.waitForTimeout(1500)
  await p.screenshot({ path: `${out}/v15-player-transcript.png` })
  await p.getByRole('button', { name: 'Pause' }).click(); await p.waitForTimeout(800)
  await p.screenshot({ path: `${out}/v15-player-paused-finish.png` })
  await p.getByLabel('Ask Aurelia about this chapter').click(); await p.waitForTimeout(800)
  await p.screenshot({ path: `${out}/v15-player-ask-sheet.png` })
  await ctx.close()
}
for (const slug of ['raise-your-vibration', 'mind-dance']) {
  const { p, ctx } = await open(base, 15, slug, 402)
  console.log(slug, 'tone', await p.locator('[data-v15-player]').getAttribute('data-tone'))
  await p.screenshot({ path: `${out}/v15-player-cover-${slug}.png` }); await ctx.close()
}
{
  const { p, ctx } = await open(base, 15, 'dolphins-frequency', 1440, 900)
  await p.screenshot({ path: `${out}/v15-player-1440.png` }); await ctx.close()
}
await b.close()
