import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const D=process.argv[2]
const b=await chromium.launch()
for (const w of [402,1440]) {
  const p=await b.newPage({viewport:{width:w,height:900}})
  await p.goto('http://localhost:5179/__demo'); await p.waitForTimeout(1500)
  await p.evaluate(async()=>{const m=await import('/src/demo/siteLock.ts'); m.rememberUnlock()})
  await p.goto('http://localhost:5179/admin/big-picture'); await p.waitForTimeout(2500)
  console.log(w, await p.evaluate(()=>[document.documentElement.scrollWidth, document.body.innerText.includes('DOJO workbook')]))
  const el=await p.$('text=One StateFlip as a tree'); 
  await p.evaluate(()=>{const h=[...document.querySelectorAll('h2')].find(x=>x.textContent.includes('whole system'));h?.scrollIntoView()})
  await p.screenshot({path:`${D}/w${w}a.png`})
  await p.evaluate(()=>{const h=[...document.querySelectorAll('h2')].find(x=>x.textContent.includes('DOJO'));h?.scrollIntoView()})
  await p.screenshot({path:`${D}/w${w}b.png`})
}
await b.close()
