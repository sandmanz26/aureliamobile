import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const [which, mode] = process.argv.slice(2) // before|after, data|empty
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const base = which === 'before' ? 'http://localhost:5762' : 'http://localhost:5761'
const pre = `${S}/v13c-${which}-${mode}`
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage({ viewport: { width: 402, height: 874 } })
p.on('pageerror', (e) => console.log('pageerror', e.message))
await p.goto(base + '/__demo')
await p.evaluate((mode) => {
  localStorage.clear()
  localStorage.setItem('aurelia.site.unlocked', 'throwaway-v13c')
  localStorage.setItem('aurelia.ui.version', '13')
  localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.now() }))
  const d = Date.now(), H = 36e5
  localStorage.setItem('aurelia.journey', JSON.stringify({ goal: 'sleep', name: 'Sleep better', slug: 'deep-sleep', href: '/session/deep-sleep', checkIns: [{ at: d - 6 * 864e5, mood: 3 }, { at: d - 2 * 864e5, mood: 4 }] }))
  if (mode === 'data') {
    const m = (from, text, at) => ({ from, text, at })
    localStorage.setItem('aurelia.v13.recentChats', JSON.stringify([
      { id: 't1', title: 'I can’t switch off at night and keep waking around 3am', at: d - 2 * H, made: 'a 10-min sleep session', messages: [m('user', 'I can’t switch off at night and keep waking around 3am', d - 2.2 * H), m('aurelia', 'That 3am wake-up is worth starting with. Want something slow and low for when it happens?', d - 2 * H)] },
      { id: 't2', title: 'Something short for before the Monday stand-up', at: d - 27 * H, messages: [m('user', 'Something short for before the Monday stand-up', d - 27 * H)] },
      { id: 't3', title: 'A wind-down after long calls, softer than last time', at: d - 3 * 24 * H, made: 'a 12-min calm session', messages: [m('user', 'A wind-down after long calls, softer than last time', d - 3 * 24 * H)] },
    ]))
  }
}, mode)
await p.goto(base + '/login')
await p.getByText('Continue with Google').click()
await p.waitForTimeout(1200)
await p.evaluate(() => { history.pushState({}, '', '/home'); dispatchEvent(new PopStateEvent('popstate')) })
await p.waitForTimeout(2500)
for (const n of [/^Close$/i, /Not now/i, /Skip/i, /Later/i]) {
  const btn = p.getByRole('button', { name: n }).first()
  if (await btn.isVisible().catch(() => false)) { await btn.click(); await p.waitForTimeout(500) }
}
console.log(p.url(), 'scrollWidth', await p.evaluate(() => document.documentElement.scrollWidth))
await p.screenshot({ path: `${pre}-home-top.png` })
const recent = p.locator('[data-v13-recent-chats], section[aria-label="Recent conversations"]').first()
if (await recent.count()) {
  await recent.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, -60)); await p.waitForTimeout(400)
  await p.screenshot({ path: `${pre}-home-recent.png` })
}
await p.evaluate(() => scrollTo(0, 1e5)); await p.waitForTimeout(600)
await p.screenshot({ path: `${pre}-home-bottom.png` })
await p.screenshot({ path: `${pre}-home-full.png`, fullPage: true })
if (mode === 'data' && which === 'after') {
  await p.locator('[data-v13-recent-chat="t1"]').click(); await p.waitForTimeout(1500)
  console.log('reopen', p.url()); await p.screenshot({ path: `${pre}-chat-reopened.png` })
}
if (mode === 'data') {
  await p.evaluate(() => { history.pushState({}, '', '/wellness'); dispatchEvent(new PopStateEvent('popstate')) })
  await p.waitForTimeout(1500)
  await p.getByRole('tab', { name: 'Journey' }).click(); await p.waitForTimeout(1200)
  await p.screenshot({ path: `${pre}-journey-list.png` })
  await p.screenshot({ path: `${pre}-journey-full.png`, fullPage: true })
  if (which === 'after') {
    await p.locator('[data-journey-session] button').first().click(); await p.waitForTimeout(900)
    await p.screenshot({ path: `${pre}-journey-popup.png` })
    const inner = p.locator('[data-v13-dialog] .overflow-y-auto'); await inner.evaluate((n) => n.scrollTo(0, 1e4)); await p.waitForTimeout(300)
    await p.screenshot({ path: `${pre}-journey-popup-scrolled.png` })
    await p.getByRole('button', { name: /Talk about this in chat/ }).click(); await p.waitForTimeout(2000)
    console.log('chat', p.url()); await p.screenshot({ path: `${pre}-chat-from-journey.png` })
    await p.goBack(); await p.waitForTimeout(1200)
    await p.getByRole('tab', { name: 'Journey' }).click().catch(() => {}); await p.waitForTimeout(800)
    await p.locator('[data-v13-pattern-open]').click(); await p.waitForTimeout(800)
    await p.screenshot({ path: `${pre}-pattern-popup.png` })
  }
}
await b.close()
