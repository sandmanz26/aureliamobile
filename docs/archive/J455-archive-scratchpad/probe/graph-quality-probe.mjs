const { createServer } = await import(process.argv[2] + '/node_modules/vite/dist/node/index.js')
const root = process.argv[2]
const server = await createServer({ root, configFile: `${root}/vite.config.ts`, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const lock = (await server.ssrLoadModule('/src/demo/siteLock.ts')).SITE_PASSWORD
await server.close()
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const w of [1440, 402]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  await p.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) }, lock)
  await p.goto('http://localhost:5191/admin/simulation', { waitUntil: 'networkidle' })
  await p.getByRole('tab', { name: /Data used/ }).first().click().catch(async () => { await p.getByText('Data used').first().click() })
  const el = p.locator('[data-sim-graph-quality]').first()
  await el.waitFor({ timeout: 20000 })
  console.log(w, (await el.innerText()).replace(/\s+/g, ' '))
  const sw = await p.evaluate(() => document.documentElement.scrollWidth)
  console.log('scrollWidth', sw)
  await el.screenshot({ path: `${process.argv[3]}/graph-quality-${w}.png` })
}
await b.close()
