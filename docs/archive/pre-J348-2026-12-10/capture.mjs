// Fresh screenshots for the weekly delivery report. Local vite on :5671.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs'
import { readFileSync, mkdirSync } from 'node:fs'
const S = '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
const RAW = S + '/raw'
mkdirSync(RAW, { recursive: true })
const pw = readFileSync(S + '/pw.txt', 'utf8').trim()
const BASE = 'http://localhost:5671'
const only = process.argv[2]
const b = await chromium.launch()

async function closeCheckIn(p) {
  const c = p.locator('[aria-label="Daily check-in"] button[aria-label="Close"]')
  if (await c.count()) { await c.first().click().catch(() => {}); await p.waitForTimeout(500) }
}
async function scrollToText(p, text, offset = 80) {
  const h = p.getByRole('heading', { name: text }).first()
  const el = (await h.count()) ? h : p.getByText(text, { exact: false }).first()
  await el.waitFor({ timeout: 15000 })
  await el.evaluate((e, off) => { const y = e.getBoundingClientRect().top + window.scrollY - off; window.scrollTo(0, y); const m = document.querySelector('main'); if (m && m.scrollHeight > m.clientHeight + 10) m.scrollTop += e.getBoundingClientRect().top - off }, offset)
  await p.waitForTimeout(700)
}

/* ---------------------------------------------------------------- admin */
async function admin() {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1.5 })
  await ctx.addInitScript(([pw]) => { localStorage.setItem('aurelia.site.unlocked', pw) }, [pw])
  const p = await ctx.newPage()
  const shots = [
    ['akp3-hero', '/admin/akp-3', null],
    ['akp3-better', '/admin/akp-3', 'What is better than before'],
    ['akp3-concerns', '/admin/akp-3', 'Your concerns, and what 3.0 changes'],
    ['akp3-redteam', '/admin/akp-3', 'Red team: 14 findings'],
    ['v9-words', '/admin/versions/v9', null],
    ['roadmap-timeline', '/admin/roadmap', 'Timeline, gates and worst-case branches'],
    ['roadmap-phases', '/admin/roadmap?view=phases', null],
    ['goals-northstar', '/admin/product-goals', null],
    ['goals-tree', '/admin/product-goals', 'What moves the North Star'],
    ['whatsnext', '/admin/whats-next', 'Seven features, in order'],
    ['predictions', '/admin/predictions', null],
    ['feature-review', '/admin/feature-review', null],
    ['sim-criteria', '/admin/wellness-simulator', null],
    ['sim-akps', '/admin/wellness-simulator', 'The building blocks Aurelia would use'],
    ['sim-plan', '/admin/wellness-simulator', 'The plan, day by day'],
    ['sim-media', '/admin/wellness-simulator', 'What each session would sound and look like'],
    ['repetition', '/admin/chapters', 'Repetition: the dose of practice'],
    ['dashboard', '/admin/brain-dashboard', null],
    ['dashboard-akp', '/admin/brain-dashboard', 'AKP readiness'],
  ]
  for (const [name, path, text] of shots) {
    if (only && only !== 'admin' && !name.startsWith(only)) continue
    try {
      await p.goto(BASE + path, { waitUntil: 'networkidle' })
      await p.waitForTimeout(2500)
      if (text) await scrollToText(p, text)
      await p.addStyleTag({ content: '.tsqd-open-btn-container,.tsqd-parent-container{display:none!important}' })
      await p.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (/Werner/.test(n.nodeValue)) n.nodeValue = 'Admin' } })
      await p.screenshot({ path: `${RAW}/${name}.png` })
      console.log('ok', name)
    } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]) }
  }
  await ctx.close()
}

/* ------------------------------------------------------------------ app */
async function app(v) {
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2 })
  await ctx.addInitScript(([pw, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('aurelia.site.unlocked', pw); localStorage.setItem('aurelia.ui.version', v); sessionStorage.setItem('seeded', '1') } }, [pw, v])
  const p = await ctx.newPage()
  await p.goto(BASE + '/login', { waitUntil: 'networkidle' })
  // The design version picker in the staging bar shows the version in use.
  console.log('picker shows', await p.locator('select').first().inputValue().catch(() => '?'))
  await p.getByText('Continue with Google').click()
  await p.waitForTimeout(2000)
  const hideDev = () => p.addStyleTag({ content: '.tsqd-open-btn-container,.tsqd-parent-container{display:none!important}' }).catch(() => {})
  const shot = async (name) => { await closeCheckIn(p); await hideDev(); await p.screenshot({ path: `${RAW}/${name}.png` }); console.log('ok', name) }
  const tab = async (label) => { await p.locator('nav[aria-label="Main"]').getByText(label, { exact: true }).click(); await p.waitForTimeout(2200); await closeCheckIn(p) }
  if (v === '9') {
    await p.getByText('Let’s begin').click(); await p.waitForTimeout(1200)
    await shot('v9-onboarding')
    await p.getByText('Skip', { exact: true }).click(); await p.waitForTimeout(2200)
    await shot('v9-create')
    await tab('Progress')
    await shot('v9-progress')
    await scrollToText(p, 'Your shifts', 130); await shot('v9-shifts')
    const bar = p.locator('ol[aria-label="Chapters"] button').nth(3)
    if (await bar.count()) { await bar.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await shot('v9-chapters'); await bar.click(); await p.waitForTimeout(900); await shot('v9-sheet') }
    await p.keyboard.press('Escape'); await p.waitForTimeout(400)
    await p.evaluate(() => { history.pushState({ usr: null, key: 'chat1', idx: 2 }, '', '/chat'); dispatchEvent(new PopStateEvent('popstate', { state: history.state })) })
    await p.waitForTimeout(2500)
    await shot('v9-chat')
  } else {
    await p.getByText('Skip', { exact: true }).click().catch(() => {}); await p.waitForTimeout(2000)
    await tab('Progress')
    await shot('v8-progress')
    await p.mouse.wheel(0, 360); await p.waitForTimeout(900); await shot('v8-deck')
  }
  await ctx.close()
}

if (!only || only === 'admin' || !['v8', 'v9'].includes(only)) await admin()
if (!only || only === 'v9') await app('9')
if (!only || only === 'v8') await app('8')
await b.close()
