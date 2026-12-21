import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const SHOTS = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const BASE = 'http://localhost:5731'
const tag = process.argv[2] || 'after'
const browser = await chromium.launch()
for (const demo of ['first_time', 'active', 'rough']) {
  const page = await browser.newPage({ viewport: { width: 402, height: 874 } })
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('aurelia.site.unlocked', 'tmp-local-xyz')
    localStorage.setItem('aurelia.ui.version', '13')
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
  })
  await page.goto(BASE + '/login')
  await page.getByText('Continue with Google').click()
  await page.waitForTimeout(1200)
  await page.evaluate((d) => { history.pushState({}, '', '/wellness?demo=' + d); dispatchEvent(new PopStateEvent('popstate')) }, demo)
  await page.waitForTimeout(2500)
  for (const name of [/^Close$/i, /Not now/i, /Skip/i]) {
    const b = page.getByRole('button', { name }).first()
    if (await b.isVisible().catch(() => false)) await b.click().catch(() => {})
  }
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' })
  await page.waitForTimeout(400)
  const hs = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  const words = await page.evaluate(() => {
    const root = document.querySelector('[data-v13-overview]'); if (!root) return -1
    let n = 0; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (w.nextNode()) { const t = w.currentNode; const el = t.parentElement; const r = el.getBoundingClientRect()
      if (!t.textContent.trim() || r.width === 0 || getComputedStyle(el).visibility === 'hidden') continue
      n += t.textContent.trim().split(/\s+/).length }
    return n
  })
  console.log(tag, demo, 'hscroll', hs, 'words', words)
  await page.screenshot({ path: `${SHOTS}/v13prog-${tag}-${demo}-top.png` })
  await page.evaluate(() => scrollTo(0, 700)); await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOTS}/v13prog-${tag}-${demo}-scrolled.png` })
  await page.evaluate(() => scrollTo(0, 0))
  await page.screenshot({ path: `${SHOTS}/v13prog-${tag}-${demo}-full.png`, fullPage: true })
  await page.close()
}
await browser.close()
