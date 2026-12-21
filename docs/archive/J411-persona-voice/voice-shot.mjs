import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S=process.argv[2]
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.goto('http://localhost:5194/admin/simulation')
const pw=p.locator('#site-password'); if(await pw.count()){await pw.fill('voicetmp');await pw.press('Enter')}
await p.waitForTimeout(8000)
for (const name of ['Maya','Hana']) {
  await p.locator('ul[aria-label="Personas"] button', { hasText: name }).first().click()
  await p.waitForTimeout(1500)
  const all = p.getByRole('button', { name: /show all/i }).first()
  if (await all.count()) { await all.click(); await p.waitForTimeout(2500) }
  const v = p.getByText('Voice', { exact: true }).first()
  await v.scrollIntoViewIfNeeded(); await p.locator('button[aria-label="What “voice” means"]').first().click()
  await p.waitForTimeout(500)
  await p.screenshot({path:`${S}/voice-${name.toLowerCase()}-board.png`})
  const fr = p.frameLocator('iframe').first()
  const ph = p.locator('iframe').first(); await ph.scrollIntoViewIfNeeded(); await p.waitForTimeout(2000)
  await p.screenshot({path:`${S}/voice-${name.toLowerCase()}-phone.png`})
  console.log(name, (await fr.locator('body').innerText()).slice(0,1500).replace(/\n+/g,' | '))
}
console.log('errors',errs, await p.evaluate(()=>document.documentElement.scrollWidth))
await b.close()
