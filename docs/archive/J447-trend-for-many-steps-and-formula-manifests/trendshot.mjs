// node trendshot.mjs <url> <outdir> <tag> [query]  — screenshots [data-sim-trend] at 1440 and 375, prints heights
import { createServer } from '/home/user/aureliamobile/node_modules/vite/dist/node/index.js'
const [url, out, tag, q = '', drawer = ''] = process.argv.slice(2)
const root = process.cwd()
const server = await createServer({ root, configFile: `${root}/vite.config.ts`, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
const lock = (await server.ssrLoadModule('/src/demo/siteLock.ts')).SITE_PASSWORD
await server.close()
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
for (const width of [1440, 375]) {
  const page = await b.newPage({ viewport: { width, height: 900 } })
  await page.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) }, lock)
  await page.goto(`${url}/admin/simulation${q}`)
  await page.waitForSelector('[data-sim-trend]', { timeout: 60000 })
  await page.waitForTimeout(1200)
  const el = await page.$('[data-sim-trend]')
  const box = await el.boundingBox()
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  await el.screenshot({ path: `${out}/${tag}-${width}.png` })
  console.log(tag, width, 'height', Math.round(box.height), 'overflow', over)
  if (drawer) {
    await page.click('[data-sim-formula-open]')
    await page.waitForSelector('[data-sim-formula]', { timeout: 10000 })
    await page.waitForTimeout(500)
    await (await page.$('[role=dialog]')).screenshot({ path: `${out}/${tag}-formula-${width}.png` })
    console.log('drawer shot')
  }
  await page.close()
}
await b.close()
