import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const ctx = await b.newContext({ viewport: { width: 375, height: 900 } })
await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'j420-throwaway') })
const page = await ctx.newPage()
await page.goto('http://localhost:5743/admin/simulation?tab=data', { waitUntil: 'networkidle' }); await page.waitForTimeout(800)
console.log(await page.evaluate(() => { const vw = document.documentElement.clientWidth; const out = []; for (const el of document.querySelectorAll('main span.text-adm-muted')) { const r = el.getBoundingClientRect(); if (r.right > vw + 1) { let p = el.parentElement, chain = []; for (let i = 0; i < 12 && p; i++) { chain.push(p.tagName + '.' + String(p.className).slice(0, 50) + ' ox=' + getComputedStyle(p).overflowX); p = p.parentElement } out.push(el.textContent.slice(0, 40) + ' :: ' + chain.join(' < ')) } } return out.slice(0, 1).join('\n') }))
await b.close()
