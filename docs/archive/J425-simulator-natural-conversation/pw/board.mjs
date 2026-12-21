import { createRequire } from 'module'
const require = createRequire('/usr/local/lib/node_modules/')
const { chromium } = require(process.env.PW)
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/admin-sim3-'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const errs = []
async function open(w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript(() => { localStorage.setItem('aurelia.site.unlocked', 'simpw') })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errs.push(String(e)))
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
  await p.goto('http://localhost:5173/admin/simulation', { waitUntil: 'networkidle' })
  await p.waitForSelector('iframe[data-sim-frame]')
  await p.waitForTimeout(1500)
  return p
}
const phone = (p) => p.locator('iframe[data-sim-frame]').first()
const frame = (p) => p.frameLocator('iframe[data-sim-frame]').first()
async function shotPhoneArea(p, name) {
  const box = await phone(p).boundingBox()
  await p.screenshot({ path: S + name + '.png', clip: { x: Math.max(0, box.x - 30), y: Math.max(0, box.y - 60), width: Math.min(1100, p.viewportSize().width - Math.max(0, box.x - 30)), height: Math.min(900, box.height + 90) } })
}
const persona = (p, n) => p.getByRole('list', { name: 'Personas' }).getByText(n, { exact: true }).click()
const chapter = async (p, n) => { await p.getByRole('button', { name: new RegExp(`^Chapter ${n}: `) }).click(); await p.waitForTimeout(500) }

// 1440
let p = await open(1440, 1000)
await p.screenshot({ path: S + '1440-full.png', fullPage: false })
await p.waitForTimeout(3500)
await phone(p).scrollIntoViewIfNeeded()
await shotPhoneArea(p, 'autoplay-mid')
// chip reply: Maya ch1 show all, jump to a chips message
await persona(p, 'Tomás'); await p.waitForTimeout(800)
await chapter(p, 2)
await shotPhoneArea(p, 'chip-reply')
// player card: show all of a chapter, scroll iframe to the played notice
await chapter(p, 3)
await frame(p).locator('text=/^Played /').first().scrollIntoViewIfNeeded().catch(() => {})
await shotPhoneArea(p, 'player-card')
// safety: Lina ch5
await persona(p, 'Lina'); await p.waitForTimeout(800)
await chapter(p, 5)
await frame(p).getByRole('button', { name: 'Get help now' }).scrollIntoViewIfNeeded().catch(() => {})
await shotPhoneArea(p, 'safety')
// reminder banner during autoplay: Siti ch2
await persona(p, 'Siti'); await p.waitForTimeout(800)
await chapter(p, 2)
await p.getByRole('button', { name: 'Replay this chapter' }).click()
await p.getByRole('button', { name: 'Play' }).click().catch(() => {})
let got = false
for (let i = 0; i < 150 && !got; i++) {
  if (await frame(p).locator('[data-sim-banner]').count()) { got = true; await p.waitForTimeout(450); await shotPhoneArea(p, 'reminder') }
  else await p.waitForTimeout(100)
}
console.log('banner', got)
// building state
await persona(p, 'Maya'); await p.waitForTimeout(400)
let built = false
for (let i = 0; i < 300 && !built; i++) {
  if (await frame(p).locator('text=/Here it is|Creating|Building|Making|Gathering/').count() || await frame(p).locator('.u-bloom').count() === -1) {}
  const gen = await frame(p).locator('[class*="rounded-24"]').count()
  if (gen) { built = true; await shotPhoneArea(p, 'building') }
  else await p.waitForTimeout(100)
}
console.log('building', built)
// all chapters
await p.getByRole('radio', { name: /All chapters/ }).click()
await p.waitForTimeout(1500)
await shotPhoneArea(p, 'all-chapters')
// side by side source
await p.getByRole('radio', { name: /Per chapter/ }).click()
await chapter(p, 1)
await phone(p).screenshot({ path: S + 'sim-phone-only.png' })
await p.context().close()

// 402
p = await open(402, 874)
await p.waitForTimeout(3000)
await p.screenshot({ path: S + '402-board.png', fullPage: false })
await phone(p).scrollIntoViewIfNeeded()
await p.screenshot({ path: S + '402-phone.png' })
const sw = await p.evaluate(() => document.documentElement.scrollWidth)
console.log('402 scrollWidth', sw)
await p.context().close()
await b.close()
console.log('errors', errs.slice(0, 10))
