import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const w = +(process.argv[2]||1280), q = process.argv[3]||''
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: 900 } })
const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error' && !m.text().includes('404')) errs.push(m.text().slice(0,300)) })
await p.goto('http://localhost:5173/__demo'); await p.evaluate(async()=>{ const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
await p.goto('http://localhost:5173/admin/akps'+q); await p.waitForSelector('[data-graph-view]',{timeout:20000})
await p.evaluate(() => {
  const svg = document.querySelector('[data-graph-view]').closest('svg'); const r = svg.getBoundingClientRect()
  const ev = (t, x, y) => svg.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1, clientX: r.x + x, clientY: r.y + y, isPrimary: true }))
  for (let i = 0; i < 5; i++) { ev('pointerdown', 10, 10); ev('pointermove', 30, 20); ev('pointermove', 50, 30); ev('pointerup', 50, 30) }
})
await p.waitForTimeout(500)
console.log(JSON.stringify({w,q,boom: await p.getByText('Something went wrong').count(), errs:errs.slice(0,3)}))
await b.close()
