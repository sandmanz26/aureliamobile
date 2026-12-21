import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const b = await chromium.launch()
for (const ui of [13,14]) for (const r of ['/home','/explore','/wellness','/profile']) {
  const p = await b.newPage({ viewport:{width:402,height:874} })
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('requestfailed',q=>errs.push('fail '+q.url())); p.on('response',q=>{if(q.status()>=400)errs.push(q.status()+' '+q.url())})
  await p.goto(`http://localhost:4890/index.html?ui=${ui}#${r}`); await p.waitForTimeout(2500)
  await p.screenshot({path:`${S}/pgtest-${ui}-${r.slice(1)}.png`})
  console.log(ui,r,p.url(),errs.slice(0,4))
  await p.close()
}
await b.close()
