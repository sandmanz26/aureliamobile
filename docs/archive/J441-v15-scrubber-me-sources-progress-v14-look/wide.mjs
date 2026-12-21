import { readFileSync } from 'node:fs'
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const S = process.argv[2], lock = readFileSync(`${S}/.lock`, 'utf8'), path = process.argv[3]
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await b.newPage({ viewport: { width: 375, height: 812 } })
await page.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l) }, lock)
await page.goto('http://localhost:5191' + path); await page.waitForSelector('[data-sim-group]', { timeout: 120000 }); await page.waitForTimeout(3000)
console.log(await page.evaluate(() => {
  const out = []; const vw = document.documentElement.clientWidth
  for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.right > vw + 1 && r.width > 0) out.push(`${el.tagName}.${(el.className?.baseVal ?? el.className ?? '').toString().slice(0, 60)} ${Math.round(r.right)} ${[...el.attributes].filter(a => a.name.startsWith('data-sim')).map(a => a.name).join(',')}`) }
  return [document.documentElement.scrollWidth, ...out.slice(0, 8)].join('\n')
}))
await b.close()
