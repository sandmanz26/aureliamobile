import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const ROUTES=[['create','/home'],['discover','/explore'],['progress','/wellness'],['me','/profile']]
const FREEZE='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'
const b = await chromium.launch()
// 1) staging build (dist), signed in through /login, client-side navigation
for (const ui of [13,14]) {
  const p = await b.newPage({ viewport:{width:402,height:874} })
  await p.addInitScript((ui) => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded','1')
    localStorage.setItem('aurelia.site.unlocked','tmp-local-xyz'); localStorage.setItem('aurelia.ui.version', String(ui))
    localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal:'sleep', feelings:[], length:10, voice:'female', sounds:['nature'], doneAt: Date.now() })) }, ui)
  await p.goto('http://localhost:4891/login'); await p.getByText('Continue with Google').click(); await p.mouse.move(0,0); await p.waitForTimeout(1500)
  for (const [k,r] of ROUTES) {
    await p.evaluate((r)=>{history.pushState({},'',r);dispatchEvent(new PopStateEvent('popstate'))}, r); await p.waitForTimeout(2500)
    await p.addStyleTag({content:FREEZE}); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(500)
    await p.screenshot({path:`${S}/pg2-stagingbar-v${ui}-${k}.png`})
    // Same build without its 28px staging bar, which the playground leaves out by design.
    await p.evaluate(()=>{ document.documentElement.removeAttribute('data-staging-bar'); for (const el of document.querySelectorAll('div.fixed.top-0')) if (el.className.includes('z-[90]')) el.style.display='none' }); await p.waitForTimeout(400)
    await p.screenshot({path:`${S}/pg2-staging-v${ui}-${k}.png`})
    await p.screenshot({path:`${S}/pg2-stagingfull-v${ui}-${k}.png`, fullPage:true})
  }
  await p.close()
}
// 2) the playground shell with the app in the phone
for (const ui of [13,14]) {
  const p = await b.newPage({ viewport:{width:1280,height:1000} })
  await p.addInitScript((ui)=>{ if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s','1'); localStorage.setItem('aup.draft3', JSON.stringify({ui, ov:{}, route:'/home'})) } }, ui)
  await p.goto('http://localhost:4892/index.html'); await p.waitForTimeout(3000)
  for (const [k,r] of ROUTES) {
    await p.getByRole('button',{name:k[0].toUpperCase()+k.slice(1),exact:true}).first().click(); await p.waitForTimeout(2500)
    const f = p.frame({name:'main'}); await f.addStyleTag({content:FREEZE}); await f.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(500)
    await p.locator('#mainPhone').screenshot({path:`${S}/pg2-inphone-v${ui}-${k}.png`})
    if (ui===14 && k==='progress') await p.screenshot({path:`${S}/pg2-shell-v14-progress.png`})
    // For the pixel check: the bezel's rounded corners off, the frame at whole pixels.
    const st = await p.addStyleTag({content:'.phone{border-radius:0!important}'})
    const bx = await p.locator('#mainPhone iframe').boundingBox()
    await p.screenshot({path:`${S}/pg2-phone-v${ui}-${k}.png`, clip:{x:Math.round(bx.x), y:Math.round(bx.y), width:402, height:874}})
    await st.evaluate(n=>n.remove())
  }
  await p.close()
}
await b.close()
