// Screenshots of a run's Why, Coverage and Headroom on Results, at 1440 and 375 (J444), for the request file. J447: the
// pipeline writes them into the repo, docs/reports/simulation-iterations/shots/ (no backend: every record is a file).
//   node lib/shots.mjs <url> <site-lock value> <out dir> [iteration id ...]
// The lock value is passed by run.mjs and never printed.
import { spawnSync } from 'node:child_process'
import { mkdirSync, unlinkSync } from 'node:fs'
import { resolve } from 'node:path'

const [url, lockArg, out, ...ids] = process.argv.slice(2)
// '-' = read the site-lock value from src/demo/siteLock.ts (through vite); never printed.
const lock = lockArg !== '-' ? lockArg : await (async () => {
  const { createServer } = await import('vite')
  const root = new URL('../../../../../', import.meta.url).pathname
  const server = await createServer({ root, configFile: `${root}vite.config.ts`, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  const m = await server.ssrLoadModule('/src/demo/siteLock.ts')
  await server.close()
  return m.SITE_PASSWORD
})()
const { chromium } = await import('/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
mkdirSync(out, { recursive: true })
const shots = []
for (const id of ids.length ? ids : ['series-b-iteration-8a1']) {
  for (const width of [1440, 375]) {
    const page = await b.newPage({ viewport: { width, height: 900 } })
    await page.addInitScript((l) => { localStorage.setItem('aurelia.site.unlocked', l); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ clickInsights: false, annotations: false })) }, lock)
    await page.goto(`${url}/admin/simulation?it=${id}&tab=results`)
    await page.waitForSelector('[data-sim-group="library"]', { timeout: 60000 })
    await page.waitForTimeout(600)
    // Fixed and sticky bars (the staging bar, the build badge, the page header) would cover the panel: put them in flow.
    await page.evaluate(() => { for (const e of document.querySelectorAll('*')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.position = 'static' } })
    await page.waitForTimeout(200)
    const box = await (await page.$('[data-sim-group="library"]')).boundingBox()
    const top = await page.evaluate(() => window.scrollY)
    const f = resolve(out, `${id.replace('series-b-iteration-', 'it')}-library-${width}.png`)
    await page.screenshot({ path: f, fullPage: true, clip: { x: box.x, y: box.y + top, width: box.width, height: box.height } })
    // J447: kept in the repo (docs/reports/simulation-iterations/shots/), so modest: webp when ImageMagick is there.
    const conv = spawnSync('convert', [f, '-quality', '80', f.replace(/\.png$/, '.webp')])
    if (conv.status === 0) unlinkSync(f)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    shots.push(`${conv.status === 0 ? f.replace(/\.png$/, '.webp') : f}${over > 0 ? ` (horizontal overflow ${over}px)` : ''}`)
    await page.close()
  }
}
await b.close()
console.log(shots.join('\n'))
