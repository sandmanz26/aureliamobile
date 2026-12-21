import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const FREEZE='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'
const b = await chromium.launch()
for (const ui of [13,14]) for (const [k,r] of [['create','/home'],['discover','/explore'],['progress','/wellness'],['me','/profile']]) {
  const p = await b.newPage({ viewport:{width:402,height:874} })
  await p.goto(`http://localhost:4892/app/index.html?ui=${ui}#${r}`); await p.waitForTimeout(2500)
  await p.addStyleTag({content:FREEZE}); await p.waitForTimeout(500)
  await p.screenshot({path:`${S}/pg2-solo-v${ui}-${k}.png`}); await p.screenshot({path:`${S}/pg2-solofull-v${ui}-${k}.png`, fullPage:true}); await p.close()
}
await b.close()
