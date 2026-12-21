import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = 'http://localhost:5621'
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const w of [1280, 402]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light' })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(base + '/admin'); await page.waitForTimeout(3000)
  await page.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock(); localStorage.setItem('aurelia.admin.theme', 'light') })
  await page.goto(base + '/admin/chapters'); await page.waitForSelector('[data-rep-section]', { timeout: 60000 }); await page.waitForTimeout(1500)
  const sec = page.locator('#ch-repetition')
  await sec.screenshot({ path: `${out}/rep-chapters-${w}.png` })
  const m = await page.evaluate(() => {
    const root = document.querySelector('#ch-repetition')
    let small = []
    for (const el of root.querySelectorAll('*')) {
      if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
      const fs = parseFloat(getComputedStyle(el).fontSize)
      if (fs < 13) small.push(`${el.tagName}:${fs}:${el.textContent.slice(0, 30)}`)
    }
    return { overflow: document.documentElement.scrollWidth - window.innerWidth, small: small.slice(0, 10), nsmall: small.length }
  })
  console.log(w, JSON.stringify(m), errors)
  await page.locator('[data-plan-repetition]').screenshot({ path: `${out}/rep-planner-${w}.png` })
  // Wellness simulator chapter plan
  await page.goto(base + '/admin/wellness-simulator'); await page.waitForTimeout(4000)
  const plan = page.getByText('The plan, day by day').first()
  if (await plan.count()) {
    await plan.scrollIntoViewIfNeeded()
    const box = page.locator('section', { has: plan }).first()
    await box.screenshot({ path: `${out}/rep-wellnesssim-${w}.png` })
  } else console.log('no wellness plan section', page.url())
  await ctx.close()
}
await browser.close()
