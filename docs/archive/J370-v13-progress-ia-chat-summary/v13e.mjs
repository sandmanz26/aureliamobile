import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
const [mode, w = '402'] = process.argv.slice(2)
const base = mode === 'before' ? 'http://localhost:5782' : 'http://localhost:5781'
const W = Number(w)
const tag = `v13e-${mode}${W === 402 ? '' : '-' + W}`
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' })
const p = await b.newPage({ viewport: { width: W, height: 874 } })
p.on('pageerror', (e) => console.log('pageerror', e.message))
const now = Date.now()
await p.goto(base + '/__demo')
await p.evaluate((now) => {
  localStorage.clear()
  localStorage.setItem('aurelia.site.unlocked', 'tmp-throwaway-9')
  localStorage.setItem('aurelia.ui.version', '13')
  localStorage.setItem('aurelia.onboarding', JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: now }))
  localStorage.setItem('aurelia.v13.recentChats', JSON.stringify([
    { id: 't' + (now - 3 * 3600e3), title: 'I can’t switch off after work. Something for the evenings, with rain if possible.', at: now - 2 * 3600e3, made: 'a 12-min sleep session', slug: 'night-rain-sleep', messages: [{ from: 'user', text: 'I can’t switch off after work. Something for the evenings, with rain if possible.', at: now - 3 * 3600e3 }, { from: 'aurelia', text: 'Here is a 12-minute evening session with soft rain.', at: now - 2 * 3600e3 }] },
    { id: 't' + (now - 26 * 3600e3), title: 'Help me focus in the mornings', at: now - 26 * 3600e3, messages: [{ from: 'user', text: 'Help me focus in the mornings', at: now - 26 * 3600e3 }] },
  ]))
}, now)
await p.goto(base + '/login'); await p.getByText('Continue with Google').click(); await p.waitForTimeout(1200)
const go = async (url) => { await p.evaluate((u) => { history.pushState({}, '', u); dispatchEvent(new PopStateEvent('popstate')) }, url); await p.waitForTimeout(1800) }
const hideDev = () => p.addStyleTag({ content: '.tsqd-open-btn-container,.tsqd-parent-container{display:none!important}' }).catch(() => {})
const dismiss = async () => { for (const n of [/Not now/i, /Skip/i, /Later/i]) { const x = p.getByRole('button', { name: n }).first(); if (await x.isVisible().catch(() => false)) { await x.click(); await p.waitForTimeout(400) } } }
const shot = async (name, full = false) => { await hideDev(); const sw = await p.evaluate(() => document.documentElement.scrollWidth); console.log(name, 'scrollWidth', sw); await p.screenshot({ path: `${S}/${tag}-${name}.png`, fullPage: full }) }
await go('/home'); await dismiss()
for (const st of ['first_time', 'active', 'rough']) {
  await go('/home'); await go('/wellness?demo=' + st); await dismiss(); await p.evaluate(() => scrollTo(0, 0))
  await shot(`progress-${st}`)
  if (st === 'active') {
    const words = await p.evaluate(() => { const r = innerHeight; let t = ''; const w = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const e = n.parentElement; const bb = e.getBoundingClientRect(); if (bb.top < r && bb.bottom > 0 && e.offsetParent) t += ' ' + n.nodeValue } return t.trim().split(/\s+/).length })
    console.log('words above fold', words)
    await shot('progress-active-full', true)
  }
}
await go('/home'); await go('/wellness?demo=active'); await dismiss()
const tabName = mode === 'before' ? 'Journey' : 'Journeys'
await p.getByRole('tab', { name: tabName, exact: true }).click(); await p.waitForTimeout(900)
await shot('journeys')
if (mode === 'before') { await p.getByRole('tab', { name: 'Plan', exact: true }).click(); await p.waitForTimeout(900); await shot('plan') ; await p.getByRole('tab', { name: 'Journey', exact: true }).click(); await p.waitForTimeout(600) }
const card = mode === 'before' ? p.locator('[data-journey-session] button').first() : p.locator('[data-v13-journey-card] button[aria-haspopup]').first()
await card.click(); await p.waitForTimeout(900); await shot('journey-popup')
await p.keyboard.press('Escape'); await p.waitForTimeout(300)
await go('/home'); await go('/chat?thread=t' + (now - 3 * 3600e3)); await p.waitForTimeout(1500); await dismiss()
await shot('chat-header')
const sum = p.locator('[data-chat-summary-open]')
if (await sum.count()) { await sum.click(); await p.waitForTimeout(900); await shot('chat-summary'); await p.keyboard.press('Escape') }
await go('/home'); await p.waitForTimeout(1500); await dismiss()
const recent = p.locator('[data-v13-recent-chats]')
if (await recent.count()) { await recent.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 120)); await p.waitForTimeout(500); await shot('recent') }
const rs = p.locator('[data-v13-recent-summary]').first()
if (await rs.count()) { await rs.click(); await p.waitForTimeout(900); await shot('recent-summary') }
await b.close()
