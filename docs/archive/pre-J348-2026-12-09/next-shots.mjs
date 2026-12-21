import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { mkdirSync } from 'node:fs'
const out = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
mkdirSync(out, { recursive: true })
const b = await chromium.launch()
for (const w of [1280, 402]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light' })
  await ctx.addInitScript(() => localStorage.setItem('aurelia.site.unlocked', 'throwaway-qa'))
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  await p.goto('http://localhost:5581/admin/whats-next')
  await p.waitForSelector('text=Seven features, in order', { timeout: 20000 })
  await p.waitForTimeout(800)
  const m = await p.evaluate(() => {
    const small = [...document.querySelectorAll('main *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13 && e.offsetParent).map((e) => e.textContent.trim().slice(0, 30))
    return { overflow: document.documentElement.scrollWidth - innerWidth, small: small.slice(0, 8) }
  })
  console.log(w, JSON.stringify(m), errs)
  await p.screenshot({ path: `${out}/next-${w}.png`, fullPage: true })
  await p.locator('button', { hasText: 'A real first chapter in three minutes' }).first().click()
  await p.waitForTimeout(600)
  await p.screenshot({ path: `${out}/next-${w}-drawer.png` })
  await ctx.close()
}
await b.close()
