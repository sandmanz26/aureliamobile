import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const D = process.argv[2]
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 402, height: 760 } })
await p.goto('http://localhost:5191/__demo'); await p.waitForTimeout(1500)
await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
await p.goto('http://localhost:5191/admin/akps'); await p.waitForTimeout(3000)
await p.screenshot({ path: D + '/h1.png' })
await p.getByRole('button', { name: /^Help:/ }).click(); await p.waitForTimeout(500)
await p.screenshot({ path: D + '/h2.png' }); await b.close()
