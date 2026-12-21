import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
mkdirSync(out, { recursive: true })
const B = 'http://localhost:5591'
const pw = process.env.PW
const b = await chromium.launch()
for (const w of [1280, 402]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light' })
  await ctx.addInitScript((pw) => { localStorage.setItem('aurelia.site.unlocked', pw) }, pw)
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  for (const [name, path, sel] of [['product-goals', '/admin/product-goals', '[data-north-star]'], ['whats-next-report', '/admin/whats-next#loop', '#loop'], ['dashboard', '/admin/brain-dashboard', '[data-goals-strip]']]) {
    await p.goto(B + path)
    await p.waitForSelector(sel, { timeout: 30000 })
    await p.waitForTimeout(800)
    const m = await p.evaluate((sel) => {
      const el = document.querySelector(sel)
      el.scrollIntoView()
      const small = [...document.querySelectorAll('main *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13 && e.offsetParent).length
      return { overflow: document.documentElement.scrollWidth - innerWidth, small }
    }, sel)
    console.log(w, name, JSON.stringify(m))
    await p.screenshot({ path: `${out}/goals-${name}-${w}.png`, fullPage: name === 'product-goals' })
    if (name === 'product-goals') {
      await p.locator('[data-goal="d7"]').click()
      await p.waitForTimeout(600)
      await p.screenshot({ path: `${out}/goals-drawer-${w}.png` })
    }
  }
  console.log('errors', errs)
  await ctx.close()
}
await b.close()
