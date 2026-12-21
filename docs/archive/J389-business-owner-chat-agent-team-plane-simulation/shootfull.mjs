import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
const [,, base, prefix] = process.argv
const OUT = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
const routes = [['home','/home'],['discover','/explore'],['progress','/wellness'],['me','/profile'],['chat','/chat'],['player','/play/dolphins-frequency'],['session','/session/dolphins-frequency'],['settings','/settings']]
const b = await chromium.launch()
for (const [w,h] of [[402,874],[1280,800]]) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, reducedMotion:'reduce' })
  await ctx.route(/unsplash|googleapis|gstatic/, r => r.abort())
  await ctx.addInitScript(() => { try { localStorage.setItem('aurelia.ui.version','14'); localStorage.setItem('aurelia.site.unlocked','PLAYPW'); localStorage.setItem('aurelia.onboarding', JSON.stringify({doneAt:1,skipped:true})); localStorage.setItem('aurelia.demo.flags.clickInsights','false') } catch {} })
  const p = await ctx.newPage()
  await p.clock.setFixedTime(new Date('2026-12-16T10:00:00'))
  await p.goto(base + '/home'); await p.waitForTimeout(2500)
  await p.screenshot({ path: `${OUT}${prefix}-signedout-home-${w}.png`, fullPage: true })
  const go = async (path) => { await p.evaluate((u) => { history.pushState({usr:null,key:'k'+Math.random().toString(36).slice(2,8),idx:1}, '', u); dispatchEvent(new PopStateEvent('popstate',{state:history.state})) }, path); await p.waitForTimeout(2500) }
  await go('/login'); await p.getByText('Continue with Google').first().click(); await p.waitForTimeout(1500)
  for (const [n, r] of routes) { await go(r); await p.evaluate(() => scrollTo(0,0)); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}${prefix}-${n}-${w}.png`, fullPage: true }) ; console.log(n, w, p.url()) }
  await ctx.close()
}
await b.close()
