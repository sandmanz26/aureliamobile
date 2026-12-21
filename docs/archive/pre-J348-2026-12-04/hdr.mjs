import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 402, height: 300 } })
await p.goto('http://localhost:5193/__demo'); await p.waitForTimeout(2000)
await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
await p.goto('http://localhost:5193/admin/akps'); await p.waitForTimeout(3000)
console.log(await p.evaluate(() => document.documentElement.scrollWidth))
await p.screenshot({ path: process.argv[2] }); await b.close()
