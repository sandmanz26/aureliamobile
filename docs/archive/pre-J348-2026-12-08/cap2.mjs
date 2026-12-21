import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const tag = process.argv[2]
const only = process.argv[3]
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
fs.mkdirSync(dir, { recursive: true })
const pages = only ? [only] : ['api-hub', 'dictionary', 'personas']
const b = await chromium.launch()
const out = {}
for (const scheme of ['light', 'dark']) for (const w of [402, 1280]) {
  const ctx = await b.newContext({ viewport: { width: w, height: w === 402 ? 874 : 800 }, colorScheme: scheme })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto('http://localhost:5371/__demo')
  await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  for (const pg of pages) {
    await p.goto(`http://localhost:5371/admin/${pg}`, { waitUntil: 'networkidle' })
    await p.waitForTimeout(pg === "personas" ? 4000 : 800)
    await p.screenshot({ path: `${dir}/${tag}-${pg}-${w}-${scheme}.png` })
    await p.screenshot({ path: `${dir}/${tag}-${pg}-${w}-${scheme}-full.png`, fullPage: true })
    if (scheme === 'light') {
      const fold = await p.evaluate(() => {
        const main = document.querySelector('main') || document.body
        const H = innerHeight; let n = 0
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) { const t = walker.currentNode; const el = t.parentElement; if (!el) continue
          const r = el.getBoundingClientRect(); const cs = getComputedStyle(el)
          if (r.top < H && r.bottom > 0 && r.width > 0 && cs.visibility !== 'hidden') n += t.textContent.trim().split(/\s+/).filter(Boolean).length }
        return n })
      const total = await p.evaluate(() => (document.querySelector('main') || document.body).innerText.split(/\s+/).filter(Boolean).length)
      const height = await p.evaluate(() => document.documentElement.scrollHeight)
      out[`${pg}-${w}`] = { fold, total, height }
    }
  }
  await ctx.close()
}
fs.writeFileSync(`${dir}/${tag}-density.json`, JSON.stringify(out, null, 1))
console.log(out)
await b.close()
