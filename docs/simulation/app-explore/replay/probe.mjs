// J450 / U343 page probe: the Simulation Board's "Chat · App" toggle and the App replay.
// Needs a running dev server: node probe.mjs <url> [outDir...]. Read-only on the app; writes screenshots.
// Checks: Chat stays the default; App shows the real v15 app; each replay step reaches its route; the
// viewer's own localStorage is untouched by the replay; screenshots at 1440 (four moments) and 375.
import { mkdirSync } from 'node:fs'
const [url = 'http://localhost:5173', ...outs] = process.argv.slice(2)
const { chromium } = await import(process.env.PW ?? '/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: process.env.PW_EXE ?? '/opt/pw-browsers/chromium' })
const bad = []
const ok = (what, cond) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${what}`); if (!cond) bad.push(what) }
for (const o of outs) mkdirSync(o, { recursive: true })
const shot = async (page, name) => { await page.$eval('[data-app-replay]', (x) => x.scrollIntoView()).catch(() => {}); await page.waitForTimeout(300); for (const o of outs) await page.screenshot({ path: `${o}/${name}.png` }) }

async function open(width) {
  const page = await b.newPage({ viewport: { width, height: 1000 } })
  page.setDefaultTimeout(30000)
  await page.addInitScript(() => { if (!sessionStorage.getItem('probe')) { sessionStorage.setItem('probe', '1'); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ siteLock: false, clickInsights: false, annotations: false })); localStorage.setItem('probe.mine', 'kept') } })
  await page.goto(`${url}/admin/simulation?tab=simulation`)
  await page.waitForSelector('[data-surface-toggle]')
  return page
}
const frameOf = async (page) => (await page.$('[data-sim-app-frame]')).contentFrame()
const goStep = async (page, i) => {
  await page.click(`[data-app-replay] ol li:nth-child(${i + 1}) button`)
  await page.waitForFunction((n) => document.querySelector('[data-app-step]')?.getAttribute('data-app-step') === String(n) && !/Working/.test(document.querySelector('[data-app-step]').textContent), i, { timeout: 60000 })
  await page.waitForTimeout(900)
}

const page = await open(1440)
ok('Chat is the default surface', (await page.getAttribute('[data-surface-toggle] [aria-checked="true"]', 'role')) === 'radio' && (await page.textContent('[data-surface-toggle] [aria-checked="true"]')).trim() === 'Chat')
ok('Chat phone still rendered by default', !!(await page.$('[data-sim-frame]')) && !(await page.$('[data-sim-app-frame]')))
await page.click('[data-surface-toggle] button:has-text("App")')
await page.waitForSelector('[data-sim-app-frame]')
ok('label says preparation, not an iteration', (await page.textContent('[data-app-replay]')).includes('Preparation · dry run, not an iteration'))
await page.waitForFunction(() => /Ready|Create/.test(document.querySelector('[data-app-screen]')?.textContent ?? ''), null, { timeout: 60000 })
const rows = await page.$$eval('[data-app-replay] ol li', (xs) => xs.map((x) => x.textContent))
ok(`log lists ${rows.length} app events`, rows.length > 30)
// Step forward through the whole replay with the Step button; check the route the frame reports.
const steps = await page.evaluate(async () => (await import('/src/sim/app/replay.ts')).buildSteps((await import('/src/sim/app/samples/dry-run.json')).default))
const moments = { '/welcome': 'onboarding', '/play/night-rain-sleep': 'player', '/wellness': 'progress' }
let i = -1
for (const s of steps) {
  await page.click('[data-app-replay] button:has-text("Step")')
  i++
  await page.waitForFunction((n) => document.querySelector('[data-app-step]')?.getAttribute('data-app-step') === String(n) && !/Working/.test(document.querySelector('[data-app-step]').textContent), i, { timeout: 60000 })
  if (s.kind === 'open' || s.kind === 'screen') {
    const route = await page.getAttribute('[data-app-screen]', 'data-app-screen')
    ok(`step ${i} ${s.line}: route ${route}`, route === s.page)
  }
  if (s.kind === 'tap') ok(`step ${i} tap “${s.label}” found by name`, !(await page.$eval(`[data-app-replay] ol li:nth-child(${i + 1})`, (x) => /Tap found by/.test(x.textContent))))
  const m = moments[s.page]
  if (m && s.kind === 'screen' && !(await import('node:fs')).existsSync(`${outs[0]}/1440-${m}.png`)) { await page.waitForTimeout(1200); await shot(page, `1440-${m}`) }
  if (m === 'onboarding' && s.kind === 'screen' && i > 6 && i < 9) { await page.waitForTimeout(1000); await shot(page, '1440-onboarding') }
}
await page.waitForTimeout(1500)
await shot(page, '1440-data-sources')
const f = await frameOf(page)
ok('frame shows the real app (tab bar present at the end)', !!(await f.$('nav')))
ok('frame has no staging bar visible', await f.evaluate(() => { const el = document.querySelector('#root > .fixed.inset-x-0.top-0.h-28'); return !el || getComputedStyle(el).display === 'none' }))
ok('viewer storage untouched: no onboarding written by the replay', await page.evaluate(() => localStorage.getItem('aurelia.onboarding') === null && localStorage.getItem('probe.mine') === 'kept'))
// Going back reloads the frame and replays fast to the step.
await goStep(page, 8)
ok('jump back to an onboarding step lands on /welcome', (await page.getAttribute('[data-app-screen]', 'data-app-screen')) === '/welcome')
// Toggle back: the chat phone returns.
await page.click('[data-surface-toggle] button:has-text("Chat")')
ok('toggling back shows the chat phone again', !!(await page.waitForSelector('[data-sim-frame]')))
await page.close()

const small = await open(375)
await small.click('[data-surface-toggle] button:has-text("App")')
await small.waitForSelector('[data-sim-app-frame]')
await small.waitForFunction(() => /Ready|Create/.test(document.querySelector('[data-app-screen]')?.textContent ?? ''), null, { timeout: 60000 })
await small.click('[data-app-replay] ol li:nth-child(13) button')
await small.waitForFunction(() => document.querySelector('[data-app-step]')?.getAttribute('data-app-step') === '12' && !/Working/.test(document.querySelector('[data-app-step]').textContent), null, { timeout: 60000 })
await small.waitForTimeout(1200)
await small.$eval('[data-app-replay]', (x) => x.scrollIntoView())
await shot(small, '375-app-mode')
ok('375: no horizontal page scroll', await small.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
await b.close()
console.log(bad.length ? `\n${bad.length} failed` : '\nall passed')
process.exit(bad.length ? 1 : 0)
