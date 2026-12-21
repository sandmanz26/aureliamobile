import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S=process.argv[2]
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
const go=async(q)=>{await p.goto('http://localhost:5191/admin/simulation'+q); const pw=p.locator('#site-password'); if(await pw.count()){await pw.fill('throwaway-pw');await pw.press('Enter')} ; await p.waitForTimeout(7000)}
await go('?tab=simulation')
await p.locator('aside').getByText('Tomás').first().click(); await p.waitForTimeout(12000)
const log=p.locator('[data-sim-log]'); await log.scrollIntoViewIfNeeded()
await log.screenshot({path:`${S}/u307-twoway-log-autoplay.png`})
console.log('active', await p.locator('[data-sim-desk-agent="active"]').count(), await p.locator('[data-sim-goal-now]').innerText())
await p.getByRole('button',{name:'All moments'}).click(); await p.waitForTimeout(800)
const mk=p.locator('[data-sim-mark]').nth(3); await mk.hover(); await p.waitForTimeout(600)
await log.screenshot({path:`${S}/u307-twoway-log-dot-linked.png`})
const w=p.locator('[data-sim-wellmap]'); await w.scrollIntoViewIfNeeded(); await w.screenshot({path:`${S}/u307-wellness-map-tomas.png`})
await p.locator('aside').getByText('Maya').first().click(); await p.waitForTimeout(2500)
const id=p.locator('[data-sim-ideas]'); await id.scrollIntoViewIfNeeded(); await id.screenshot({path:`${S}/u307-ai-ideas-maya.png`})
await go('?tab=next'); await p.screenshot({path:`${S}/u307-tab4-next.png`,fullPage:true})
console.log('errors',errs, await p.evaluate(()=>document.documentElement.scrollWidth))
await b.close()
