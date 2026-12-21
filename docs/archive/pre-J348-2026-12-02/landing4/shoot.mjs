// usage: node shoot.mjs <route> <prefix> [widths] [reduce]
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/landing4/'
const lock = JSON.parse(readFileSync(dir + '../lockinfo2.json', 'utf8'))
const [route, prefix, widthsArg = '1440,402', rm = ''] = process.argv.slice(2)
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const report = []
for (const w of widthsArg.split(',').map(Number)) {
  for (const reduce of rm ? [false, true] : [false]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 600 ? 900 : 874 }, serviceWorkers: 'block', reducedMotion: reduce ? 'reduce' : 'no-preference' })
    const p = await ctx.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    for (const c of lock.cands) {
      await p.goto('http://localhost:4660/')
      await p.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c])
      await p.goto('http://localhost:4660' + route)
      await p.waitForTimeout(900)
      if (await p.locator('.lp').count()) break
    }
    const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    for (const pct of [0, 20, 40, 60, 80, 100]) {
      await p.evaluate((y) => window.scrollTo(0, y), Math.round((max * pct) / 100))
      await p.waitForTimeout(1100)
      await p.screenshot({ path: `${dir}${prefix}-${w}${reduce ? '-rm' : ''}-${pct}.png` })
    }
    // scroll through to trigger lazy images
    for (let y = 0; y <= max; y += 600) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(60) }
    await p.waitForTimeout(800)
    const info = await p.evaluate(() => ({
      sw: document.documentElement.scrollWidth, vw: innerWidth,
      broken: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
      n: document.images.length,
    }))
    for (const sel of ['.l4-justine', '.l4-app', '#apply']) {
      const el = p.locator(sel).first()
      if (await el.count()) { await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(900); await p.screenshot({ path: `${dir}${prefix}-${w}${reduce ? '-rm' : ''}-${sel.replace(/[^a-z0-9]/g, '')}.png` }) }
    }
    report.push({ w, reduce, ...info, errors })
    await ctx.close()
  }
}
console.log(JSON.stringify(report, null, 1))
await b.close()
