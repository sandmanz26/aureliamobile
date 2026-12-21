import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 402, height: 800 } })
const errs = []; p.on('pageerror', e => errs.push(e.message))
await p.goto('http://localhost:5199/__demo'); await p.waitForTimeout(2000)
await p.goto('http://localhost:5199/admin'); await p.waitForTimeout(1500); await p.locator('input[type=password]').fill('localcheck123'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500)
const ids = ['/admin/akp-proposal-2-1','/admin/big-picture','/admin/command-center','/admin/api-hub','/admin/reports/competitors','/admin/reports/buyer-agent','/admin/chapters','/admin/personas','/admin/akps?view=tree','/admin/akp-proposal-2','/admin/akp-proposal']
for (const u of ids) { await p.goto('http://localhost:5199' + u); await p.waitForTimeout(2500)
  const t = await p.evaluate(() => document.body.innerText.slice(60, 220).replace(/\n/g,' | '))
  const w = await p.evaluate(() => document.documentElement.scrollWidth)
  console.log(u, 'w=' + w, t) }
console.log('errors', errs.length, errs.slice(0,3).join(' ; ')); await b.close()
