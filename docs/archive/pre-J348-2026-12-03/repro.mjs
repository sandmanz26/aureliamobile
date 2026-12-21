import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const w = +(process.argv[2]||1280), q = process.argv[3]||''
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: w, height: 900 } })
const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push('console: '+m.text().slice(0,200)) })
await p.goto('http://localhost:5173/__demo'); await p.evaluate(async()=>{ const m = await import('/src/demo/siteLock.ts'); m.rememberUnlock() })
await p.goto('http://localhost:5173/admin/akps'+q); await p.waitForSelector('[data-akp-graph] svg[role], [data-akp-graph] svg >> nth=1', {timeout:20000}).catch(()=>{})
const svg = p.locator('[data-akp-graph] svg').filter({ has: p.locator('[data-graph-view]') }).first()
await svg.scrollIntoViewIfNeeded(); const bb = await svg.boundingBox()
for (let i=0;i<40;i++){ // fast pans: down, move many, up immediately
  await p.mouse.move(bb.x+20, bb.y+20); await p.mouse.down()
  for (let j=0;j<5;j++) await p.mouse.move(bb.x+20+j*15, bb.y+20+j*7)
  await p.mouse.up()
}
// drag nodes
const nodes = p.locator('[data-node-id]'); const n = await nodes.count()
for (let i=0;i<Math.min(n,8);i++){ const nb = await nodes.nth(i).boundingBox().catch(()=>null); if(!nb) continue; await p.mouse.move(nb.x+nb.width/2, nb.y+nb.height/2); await p.mouse.down(); for(let j=0;j<6;j++) await p.mouse.move(nb.x+j*20, nb.y+j*10); await p.mouse.up(); await p.keyboard.press('Escape') }
const boom = await p.getByText('Something went wrong').count()
console.log(JSON.stringify({w,q,nodes:n,boom,errs:errs.slice(0,5)}))
await b.close()
