import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: 768, height: 900 } })
await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'j420-throwaway') })
const page = await ctx.newPage()
await page.goto('http://localhost:5743/admin/simulation?it=series-b-iteration-1&tab=learning', { waitUntil: 'networkidle' }); await page.waitForTimeout(1500)
console.log(await page.evaluate(() => { const vw = document.documentElement.clientWidth; for (const el of document.querySelectorAll('main path.stroke-adm-s1')) { const r = el.getBoundingClientRect(); if (r.right > vw + 1) { const svg = el.closest('svg'); const sr = svg.getBoundingClientRect(); return `path r=${r.right} svg ${sr.left}-${sr.right} overflow=${getComputedStyle(svg).overflow} label=${svg.getAttribute('aria-label')?.slice(0, 60)}` } } return 'none' }))
await b.close()
