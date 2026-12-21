import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S=process.argv[2]
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
const go=async(q)=>{await p.goto('http://localhost:5191/admin/simulation'+q); const pw=p.locator('#site-password'); if(await pw.count()){await pw.fill('tmpshot123');await pw.press('Enter')} ; await p.waitForTimeout(6000)}
await go('?tab=results')
await p.screenshot({path:`${S}/u306-tab1-results.png`,fullPage:true})
await p.getByRole('tab',{name:/Data used/}).click(); await p.waitForTimeout(1500)
console.log('url',p.url())
await p.screenshot({path:`${S}/u306-tab3-data.png`,fullPage:true})
await go('?tab=simulation')
await p.screenshot({path:`${S}/u306-tab2-simulation.png`,fullPage:true})
await p.waitForTimeout(6000)
const log=p.locator('[data-sim-log]'); await log.scrollIntoViewIfNeeded(); await p.waitForTimeout(500)
await p.screenshot({path:`${S}/u306-log-autoplay.png`})
console.log('logcount', await p.locator('[data-sim-log-count]').innerText())
console.log('errors',errs, await p.evaluate(()=>document.documentElement.scrollWidth))
await b.close()
