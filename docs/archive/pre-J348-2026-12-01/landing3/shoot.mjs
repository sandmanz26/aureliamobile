import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/landing3/'
const lock = JSON.parse(readFileSync(dir + '../lockinfo2.json', 'utf8'))
const base = 'http://localhost:4650'
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
const report = []
const only = process.argv[2]
for (const page of ['landing1', 'landing2', 'landing3']) {
  if (only && only !== page) continue
  for (const [w, h] of [[1440, 900], [402, 874]]) {
    for (const reduce of [false, true]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduce ? 'reduce' : 'no-preference', serviceWorkers: 'block' })
      const p = await ctx.newPage()
      const errs = []
      p.on('pageerror', (e) => errs.push(String(e.message).slice(0, 120)))
      let ok = false
      for (const c of lock.cands) {
        await p.goto(base + '/')
        await p.evaluate(([k, v]) => localStorage.setItem(k, v), [lock.key, c])
        await p.goto(base + '/' + page)
        await p.waitForTimeout(800)
        if (await p.locator('.lp').count()) { ok = true; break }
      }
      if (!ok) { report.push(`${page} ${w} LOCKED`); await ctx.close(); continue }
      const stops = reduce ? [0, 50] : [0, 25, 50, 75, 100]
      for (const s of stops) {
        await p.evaluate((s) => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * s / 100), s)
        await p.waitForTimeout(1800)
        await p.screenshot({ path: `${dir}${page}-${w}-${reduce ? 'rm-' : ''}${s}.png` })
      }
      // load every image: scroll through
      const H = await p.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < H; y += h / 2) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120) }
      await p.waitForTimeout(800)
      const info = await p.evaluate(() => ({
        sw: document.documentElement.scrollWidth, vw: innerWidth,
        imgs: [...document.querySelectorAll('.lp img')].map((i) => [i.getAttribute('src'), i.complete && i.naturalWidth > 0]),
      }))
      const note = await p.evaluate(() => { const n = document.querySelector('.lp-bar-note'); return n ? n.scrollWidth <= n.clientWidth + 1 : 'none' })
      if (!reduce) {
        const g = p.locator('.lp-guide'); await g.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500)
        await g.screenshot({ path: `${dir}${page}-${w}-guide.png` })
        const ap = p.locator('#apply'); await ap.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500)
        await p.screenshot({ path: `${dir}${page}-${w}-apply.png` })
      }
      const bad = info.imgs.filter((i) => !i[1]).map((i) => i[0])
      report.push(`${page} ${w}${reduce ? ' rm' : ''}: sw=${info.sw}/${info.vw} imgs=${info.imgs.length} note=${note} bad=${JSON.stringify(bad)} errs=${JSON.stringify(errs)}`)
      await ctx.close()
    }
  }
}
console.log(report.join('\n'))
await browser.close()
