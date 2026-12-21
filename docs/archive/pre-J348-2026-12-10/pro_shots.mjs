import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
mkdirSync(out, { recursive: true })
const B = 'http://localhost:5651'
const pw = process.env.PW
const b = await chromium.launch()
const audit = (p) => p.evaluate(() => {
  const small = [...document.querySelectorAll('main *, [role="dialog"] *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13 && e.offsetParent && !e.closest('svg')).map((e) => e.textContent.slice(0, 30))
  return { overflow: document.documentElement.scrollWidth - innerWidth, small: small.slice(0, 5) }
})
for (const w of [1280, 402]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w > 1000 ? 2200 : 900 }, colorScheme: 'light' })
  await ctx.addInitScript((pw) => { localStorage.setItem('aurelia.site.unlocked', pw) }, pw)
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  // Timeline
  await p.goto(B + '/admin/roadmap?view=timeline')
  await p.waitForSelector('[data-view="timeline"]', { timeout: 60000 })
  await p.addStyleTag({ content: '[data-roadmap-switcher]{position:static !important}' })
  await p.waitForTimeout(800)
  const tl = w > 1000 ? '[data-roadmap-timeline]' : '[data-roadmap-vertical]'
  await p.locator(tl).scrollIntoViewIfNeeded()
  console.log(w, 'timeline', JSON.stringify(await audit(p)))
  if (w > 1000) await p.locator(tl).screenshot({ path: `${out}/pro-timeline-${w}.png` })
  else await p.screenshot({ path: `${out}/pro-timeline-${w}.png`, fullPage: false, clip: undefined }).then(() => p.locator('[data-vt-phase="p1"]').screenshot({ path: `${out}/pro-timeline-${w}.png` }))
  // Pro phase detail
  await p.goto(B + '/admin/roadmap?view=phases')
  await p.waitForSelector('[data-pro-track]')
  await p.locator('[data-pro-track]').scrollIntoViewIfNeeded()
  await p.waitForTimeout(400)
  await p.screenshot({ path: `${out}/pro-track-${w}.png` })
  await p.locator('[data-pro-phase="p1"]').click()
  await p.waitForTimeout(700)
  console.log(w, 'drawer', JSON.stringify(await audit(p)))
  await p.screenshot({ path: `${out}/pro-phase-detail-${w}.png` })
  await p.keyboard.press('Escape')
  await p.waitForTimeout(400)
  await p.locator('[data-pro-wireframe-open]').click()
  await p.waitForTimeout(700)
  console.log(w, 'wire', JSON.stringify(await audit(p)))
  await p.screenshot({ path: `${out}/pro-hr-dashboard-${w}.png` })
  // Marketing B2B
  await p.goto(B + '/admin/roadmap?view=marketing')
  await p.waitForSelector('[data-gtm-b2b]')
  await p.addStyleTag({ content: '[data-roadmap-switcher]{position:static !important}' })
  await p.locator('#gtm-b2b').scrollIntoViewIfNeeded()
  await p.waitForTimeout(400)
  console.log(w, 'marketing', JSON.stringify(await audit(p)))
  await p.locator('#gtm-b2b').screenshot({ path: `${out}/pro-marketing-b2b-${w}.png` })
  for (const v of ['risks', 'metrics', 'milestones']) {
    await p.goto(B + `/admin/roadmap?view=${v}`)
    await p.waitForSelector(`[data-view="${v}"]`)
    console.log(w, v, JSON.stringify(await audit(p)))
  }
  console.log('errors', errs)
  await ctx.close()
}
await b.close()
