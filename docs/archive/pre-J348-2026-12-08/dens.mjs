import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const pages = ['ai-brain', 'akps', 'stateflips', 'chapters', 'session-builder', 'therapeutic-funnel', 'reports/cost', 'reports/buyer-agent', 'reports/competitors', 'command-center', 'big-picture', 'akp-insights', 'akp-explorer', 'akp-proposal-2-1', 'business-funnel', 'user-journey', 'cockpit-rules']
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 402, height: 874 } })
const p = await ctx.newPage()
await p.goto('http://localhost:5361/__demo')
await p.evaluate(async () => { const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
for (const pg of pages) {
  try {
    await p.goto(`http://localhost:5361/admin/${pg}`, { waitUntil: 'networkidle', timeout: 30000 })
    await p.waitForTimeout(2500)
    const r = await p.evaluate(() => {
      const main = document.querySelector('main') || document.body
      const H = innerHeight; let n = 0
      const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
      while (w.nextNode()) { const t = w.currentNode; const el = t.parentElement; if (!el) continue
        const r = el.getBoundingClientRect(); if (r.top < H && r.bottom > 0 && r.width > 0) n += t.textContent.trim().split(/\s+/).filter(Boolean).length }
      return { fold: n, total: main.innerText.split(/\s+/).filter(Boolean).length }
    })
    console.log(pg, JSON.stringify(r))
  } catch (e) { console.log(pg, 'ERR', e.message.slice(0, 60)) }
}
await b.close()
