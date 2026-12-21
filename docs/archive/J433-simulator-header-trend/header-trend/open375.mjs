import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const [w, scheme] of [[375, 'light'], [1440, 'dark']]) {
const p = await b.newPage({ viewport: { width: w, height: 900 }, colorScheme: scheme })
await p.goto('http://localhost:5871/__demo'); await p.waitForTimeout(1500)
await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock(); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) })
await p.goto('http://localhost:5871/admin/simulation'); await p.waitForTimeout(2500)
if (w < 500) await p.click('[aria-controls="sim-trend-more"]')
// click the 4th column, check URL
await p.click('[data-sim-trend-step="4"]'); await p.waitForTimeout(1500)
console.log(p.url(), await p.$eval('#sim-iteration', (e) => e.value), await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]))
await p.screenshot({ path: `after-${w}-${scheme}-clicked-4th${w < 500 ? '-more-open' : ''}.png`, clip: { x: 0, y: 0, width: w, height: w < 500 ? 900 : 620 } })
await p.close()
}
await b.close()
