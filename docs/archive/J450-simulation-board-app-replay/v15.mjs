const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const page = await b.newPage({ viewport: { width: 402, height: 874 } })
await page.addInitScript(() => { localStorage.setItem('aurelia.demo.flags', JSON.stringify({ siteLock: false, clickInsights: false, annotations: false })); localStorage.setItem('aurelia.ui.version', '15') })
for (const [p, n] of [['/home', 'home'], ['/login', 'login']]) {
  await page.goto(process.argv[2] + p); await page.waitForTimeout(4000)
  for (const o of process.argv.slice(3)) await page.screenshot({ path: `${o}/v15-${n}-402-flag-absent.png` })
}
console.log(await page.evaluate(() => [document.documentElement.getAttribute('data-ui-version'), localStorage.length]))
await b.close()
