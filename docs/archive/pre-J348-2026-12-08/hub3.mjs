import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const dir = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const b = await chromium.launch()
for (const w of [402, 1280]) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: w, height: w === 402 ? 874 : 800 }, colorScheme: scheme })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto('http://localhost:5391/__demo')
  await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
  await p.goto('http://localhost:5391/admin/api-hub', { waitUntil: 'networkidle' })
  await p.waitForTimeout(500)
  await p.screenshot({ path: `${dir}/apihub3-api-hub-${w}-${scheme}.png` })
  await p.screenshot({ path: `${dir}/apihub3-api-hub-${w}-${scheme}-full.png`, fullPage: true })
  if (scheme === 'light') {
    const r = await p.evaluate(() => {
      const t = document.querySelector('[data-task-tile="script"]').getBoundingClientRect()
      const vh = innerHeight
      const main = document.querySelector('main') ?? document.body
      let words = 0
      const tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
      while (tw.nextNode()) {
        const n = tw.currentNode
        const el = n.parentElement
        if (!el || !n.textContent.trim()) continue
        const rr = el.getBoundingClientRect()
        if (rr.top < vh && rr.bottom > 0 && rr.width > 0 && getComputedStyle(el).visibility !== 'hidden') words += n.textContent.trim().split(/\s+/).length
      }
      return { tileW: Math.round(t.width), tileH: Math.round(t.height), words }
    })
    console.log(w, JSON.stringify(r))
    await p.click('[data-supplier-row="eleven-flash"]'); await p.waitForTimeout(300)
    await p.screenshot({ path: `${dir}/apihub3-drawer-supplier-${w}-${scheme}.png` })
  }
  await ctx.close()
}
await b.close()
