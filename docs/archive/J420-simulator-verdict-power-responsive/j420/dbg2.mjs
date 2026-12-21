import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: 375, height: 900 } })
await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'j420-throwaway') })
const page = await ctx.newPage()
await page.goto('http://localhost:5743/admin/simulation?tab=data', { waitUntil: 'networkidle' }); await page.waitForTimeout(800)
console.log(await page.evaluate(() => { const t = document.querySelector('table.min-w-\\[820px\\]'); let p = t; const o = []; while (p && p !== document.documentElement) { const r = p.getBoundingClientRect(); o.push(`${p.tagName} ${Math.round(r.left)}-${Math.round(r.right)} ox=${getComputedStyle(p).overflowX}`); p = p.parentElement } return o.join('\n') + '\nsw ' + document.documentElement.scrollWidth + ' ' + document.body.scrollWidth }))
await b.close()
