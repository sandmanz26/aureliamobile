import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const b = await chromium.launch()
const rects = async (p) => { await p.addStyleTag({content:"*,*::before,*::after{animation:none!important;transition:none!important}"}); await p.waitForTimeout(600); return p.evaluate(() => [...document.querySelector("nav[aria-label=\"Your account\"]").children].map(a => { const r = a.getBoundingClientRect(); return a.textContent.slice(0,12) + " " + r.top + " " + r.height + " " + getComputedStyle(a).marginTop + " " + a.className.slice(0,10) + " tf=" + getComputedStyle(a).transform + " " + getComputedStyle(a).translate })) }
let p = await b.newPage({ viewport:{width:402,height:874} })
await p.goto('http://localhost:4892/app/index.html?ui=13#/profile'); await p.waitForTimeout(2500); console.log('pg', await rects(p))
p = await b.newPage({ viewport:{width:402,height:874} })
await p.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded','1'); localStorage.setItem('aurelia.site.unlocked','tmp-local-xyz'); localStorage.setItem('aurelia.ui.version','13'); localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal:'sleep', feelings:[], length:10, voice:'female', sounds:['nature'], doneAt: Date.now() })) })
await p.goto('http://localhost:4891/login'); await p.getByText('Continue with Google').click(); await p.waitForTimeout(1500)
await p.evaluate(()=>{history.pushState({},'','/profile');dispatchEvent(new PopStateEvent('popstate'))}); await p.waitForTimeout(2500); console.log('st', await rects(p))
await b.close()
