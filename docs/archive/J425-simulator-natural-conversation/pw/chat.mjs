import { createRequire } from 'module'
const require = createRequire('/usr/local/lib/node_modules/')
const { chromium } = require(process.env.PW)
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
for (const [port, tag] of [[5174, 'before'], [5173, 'after']]) {
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, reducedMotion: 'reduce' })
  await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'simpw'); localStorage.setItem('aurelia.ui.version', '14') })
  const p = await ctx.newPage()
  await p.goto(`http://localhost:${port}/login`, { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: /Continue with Google/ }).click()
  await p.waitForTimeout(800)
  await p.evaluate(() => { history.pushState({}, '', '/chat'); dispatchEvent(new PopStateEvent('popstate')) })
  await p.waitForTimeout(2500)
  await p.screenshot({ path: `${S}admin-sim3-consumer-chat-v14-${tag}.png` })
  await ctx.close()
}
await b.close()
