import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = 'http://localhost:5771'
const tag = process.argv[2] || 'v13d'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const LONG = 'Maximiliana-Alexandria · keeping this late evening especially soft and gentle tonight'
async function measure(p, label) {
  const m = await p.evaluate(() => {
    const q = (s) => document.querySelector(s)?.getBoundingClientRect()
    const hint = q('[data-v13-identity-hint]'), h1 = q('[data-v13-hero-headline]'), comp = document.querySelector('[data-v13-hero-headline]')?.nextElementSibling?.getBoundingClientRect()
    return { hintH: hint?.height, h1H: h1?.height, composerTop: Math.round((comp?.top ?? 0) + scrollY), sw: document.documentElement.scrollWidth }
  })
  console.log(label, JSON.stringify(m))
}
for (const w of [402, 1280]) {
  const p = await b.newPage({ viewport: { width: w, height: 874 } })
  p.on('pageerror', (e) => console.log('pageerror', e.message))
  await p.goto(base + '/__demo')
  await p.evaluate(() => {
    localStorage.clear()
    localStorage.setItem('aurelia.site.unlocked', 'tmp-throwaway-9')
    localStorage.setItem('aurelia.ui.version', '13')
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
  })
  await p.goto(base + '/home'); await p.waitForTimeout(2500)
  await measure(p, `${w} signed-out`)
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(2700); await measure(p, `${w} signed-out word${i}`) }
  if (w === 402) await p.screenshot({ path: `${S}/${tag}-home-signedout.png` })
  await p.goto(base + '/login'); await p.getByText('Continue with Google').click(); await p.waitForTimeout(1200)
  await p.evaluate(() => { history.pushState({}, '', '/home'); dispatchEvent(new PopStateEvent('popstate')) })
  await p.waitForTimeout(2500)
  for (const n of [/^Close$/i, /Not now/i, /Skip/i, /Later/i]) {
    const btn = p.getByRole('button', { name: n }).first()
    if (await btn.isVisible().catch(() => false)) { await btn.click(); await p.waitForTimeout(500) }
  }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300)
  await measure(p, `${w} signed-in short`)
  await p.screenshot({ path: `${S}/${tag}-home-signedin-short-${w}.png` })
  await p.evaluate((t) => { document.querySelector('[data-v13-identity-hint] .truncate').textContent = t }, LONG)
  await measure(p, `${w} signed-in long`)
  await p.screenshot({ path: `${S}/${tag}-home-signedin-long-${w}.png` })
  if (w === 402) {
    await p.evaluate(() => scrollTo(0, 1e5)); await p.waitForTimeout(800)
    await p.screenshot({ path: `${S}/${tag}-home-bottom-sample.png` })
    await p.screenshot({ path: `${S}/${tag}-home-full.png`, fullPage: true })
    await p.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
    await p.waitForTimeout(2000)
    const about = p.locator('[data-v13-calm-about-text]')
    console.log('about visible', await about.isVisible().catch(() => false))
    await about.scrollIntoViewIfNeeded().catch(() => {}); await p.evaluate(() => scrollBy(0, 200)); await p.waitForTimeout(400)
    await p.screenshot({ path: `${S}/${tag}-progress-overview.png` })
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300)
    await p.screenshot({ path: `${S}/${tag}-progress-top.png` })
  }
  await p.close()
}
await b.close()
