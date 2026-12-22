// J457 / U350 (READINESS items 6 and 7): the real-app calibration panel, and the board's phone switching app ↔ chat.
//   node docs/simulation/board/series-b/lib/app/panel.mjs <url> <key> <site-lock password> [--personas a,b,c] [--days 3]
// Needs a running dev server. The password is an argument, never printed. Read-only on the app.
//
// Panel: the model's own paths (the board seed's events of a few people × their first few active days) replayed in the
// real v15 app (/__sim/app.html, the same sandbox and driver as the board's phone). For every screen step: did the real
// app reach that route? For every tap: was the element found by its name? Agreement is compared with the DRAFT targets
// in docs/simulation/app-explore/CALIBRATION.md (pre-registered as a draft, before this panel ran).
// Board: /admin/simulation?tab=simulation&app=<key> at 1440 and 375, the phone on the app and then on the chat.
// Writes <app.out>/panel.json and <app.out>/shots/*.png, and docs/reports/app-explore/board-*.png.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../../../../..')
const [url = 'http://localhost:5173', key = 'app-dry', password = ''] = process.argv.slice(2)
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d }
const { configOf } = await import('../configs/index.mjs')
const cfg = configOf(key)
const OUT = resolve(ROOT, cfg.app.out)
const sample = JSON.parse(readFileSync(resolve(ROOT, `src/sim/app/samples/${key}.json`), 'utf8'))
const who = arg('--personas', 'maya,tomas,siti').split(',')
const nDays = Number(arg('--days', 3))
const TARGETS = { routeAgreement: 0.9, tapFoundByName: 0.8, screensPerSessionDelta: 1 }

const { chromium } = await import(process.env.PW ?? '/opt/node22/lib/node_modules/playwright/index.mjs')
const b = await chromium.launch({ executablePath: process.env.PW_EXE ?? '/opt/pw-browsers/chromium' })
const t0 = Date.now()
mkdirSync(resolve(OUT, 'shots'), { recursive: true })
const unlock = async (page) => page.addInitScript((pw) => {
  try { if (pw) localStorage.setItem('aurelia.site.unlocked', pw); localStorage.setItem('aurelia.demo.flags', JSON.stringify({ siteLock: false, clickInsights: false, annotations: false })) } catch { /* sandbox */ }
}, password)

// J461: a screenshot waits past any loading skeleton (`.u-shimmer`, a "Loading" status), in the page and in its frames,
// so a lazy chunk or the board's data is never caught half-drawn.
const settled = async (page) => {
  const busy = (f) => f.evaluate(() => Boolean(document.querySelector('.u-shimmer, [role="status"][aria-label="Loading"]'))).catch(() => false)
  // …and until every frame shows text that has stopped changing (a lazy screen renders nothing while it loads).
  const text = (f) => f.evaluate(() => (document.querySelector('#root')?.innerText ?? '').trim().length).catch(() => -1)
  let last = ''
  for (let i = 0, still = 0; i < 80 && still < 3; i++) {
    let any = false
    for (const f of page.frames()) if (await busy(f)) any = true
    const now = (await Promise.all(page.frames().map(text))).join(',')
    const empty = now.split(',').some((n) => n === '0')
    still = !any && !empty && now === last ? still + 1 : 0
    last = now
    await page.waitForTimeout(250)
  }
  await page.waitForTimeout(300)
}
const rows = []
// J458 (READINESS item 8): one page per person for all their days, so the app's own state (the plan begun on day 1,
// the chapters played) carries from day to day as it does for the model; the page's clock is set to each day's first
// event (the map's day 1 is CLOCK's date), so "tonight" and "played today" are the model's day, not the wall clock's.
const BASE = Date.parse('2026-12-21T00:00:00Z')
for (const pid of who) {
  const events = sample.persons[pid].events
  const days = [...new Set(events.map((e) => e.day))].sort((x, y) => x - y).slice(0, nDays)
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, timezoneId: 'UTC' })
  const page = await ctx.newPage()
  await unlock(page)
  page.setDefaultTimeout(30000)
  const first = events.find((e) => e.day === days[0])
  await page.clock.install({ time: new Date(BASE + (days[0] - 1) * 86400000 + first.ms) })
  await page.goto(`${url}/__sim/app.html`)
  for (const day of days) {
    const signIn = day === days[0]
    const d0 = events.find((e) => e.day === day)
    if (!signIn) await page.clock.setSystemTime(new Date(BASE + (day - 1) * 86400000 + d0.ms))
    const r = await page.evaluate(async ({ events, day, signIn }) => {
      const { appSteps } = await import('/src/sim/app/merged.ts')
      const { steps } = appSteps(events.filter((e) => e.day === day), signIn)
      const msg = (type) => new Promise((res) => { const on = (e) => { if (e.data?.type === type) { window.removeEventListener('message', on); res(e.data) } }; window.addEventListener('message', on) })
      // The driver announced itself before we listened; LOAD is idempotent and starts the day's steps at 0.
      window.postMessage({ type: 'aurelia-sim-app:load', steps }, location.origin)
      const out = []
      for (let i = 0; i < steps.length; i++) {
        const done = msg('aurelia-sim-app:done')
        window.postMessage({ type: 'aurelia-sim-app:go', to: i, fast: true }, location.origin)
        const d = await Promise.race([done, new Promise((res) => setTimeout(() => res({ at: i, route: '?', found: 'timeout' }), 8000))])
        out.push({ i, kind: steps[i].kind, back: steps[i].line === 'Goes back', page: steps[i].page, label: steps[i].label ?? null, route: d.route, found: d.found })
      }
      return out
    }, { events, day, signIn })
    if (pid === who[0] && signIn) { await settled(page); await page.screenshot({ path: resolve(OUT, 'shots', `panel-${pid}-day${day}.png`) }) }
    const real = r.slice(signIn ? 2 : 0) // after the replay's own sign-in
    const screens = real.filter((s) => s.kind === 'screen' || s.kind === 'open')
    const tapsR = real.filter((s) => s.kind === 'tap')
    const modelViews = events.filter((e) => e.day === day && e.type === 'view').length
    // J458 measurement fix: the model counts screen views (`view` events). An `open` step and the view of the screen it
    // opens on are one screen, and so are a back step ("Goes back") and the view it returns to; the real side counts
    // the view steps only (J457 counted all three, one or more extra per session).
    const realViews = screens.filter((s) => s.kind === 'screen' && !s.back && s.route === s.page).length
    rows.push({
      pid, day,
      routeAgreement: screens.length ? screens.filter((s) => s.route === s.page).length / screens.length : null,
      tapFoundByName: tapsR.length ? tapsR.filter((s) => s.found === 'name').length / tapsR.length : null,
      modelViews, realViews,
      misses: real.filter((s) => (s.kind === 'tap' && s.found !== 'name') || ((s.kind === 'screen' || s.kind === 'open') && s.route !== s.page)).map((s) => `${s.kind} ${s.page}${s.label ? ` “${s.label}”` : ''} → ${s.route} (${s.found ?? 'route'})`).slice(0, 8),
    })
    console.log(`panel ${pid} day ${day}: route ${rows.at(-1).routeAgreement?.toFixed(2)} · taps by name ${rows.at(-1).tapFoundByName?.toFixed(2)}`)
  }
  await ctx.close()
}
const mean = (k) => { const xs = rows.map((r) => r[k]).filter((x) => x != null); return xs.length ? xs.reduce((a, c) => a + c, 0) / xs.length : null }
const sps = mean('modelViews') - mean('realViews')
const result = {
  about: 'Real-app calibration panel (J457): the model’s paths replayed in the real v15 app. Targets are the DRAFT ones in docs/simulation/app-explore/CALIBRATION.md.',
  personas: who, daysEach: nDays, targets: TARGETS,
  summary: { routeAgreement: mean('routeAgreement'), tapFoundByName: mean('tapFoundByName'), screensPerPersonDayDelta: sps },
  met: { routeAgreement: mean('routeAgreement') >= TARGETS.routeAgreement, tapFoundByName: mean('tapFoundByName') >= TARGETS.tapFoundByName, screensPerSessionDelta: Math.abs(sps) <= TARGETS.screensPerSessionDelta },
  rows,
}
writeFileSync(resolve(OUT, 'panel.json'), `${JSON.stringify(result, null, 1)}\n`)

// The board: the phone switches by itself between the real app and the chat.
const bad = []
const ok = (what, cond) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${what}`); if (!cond) bad.push(what) }
for (const width of [1440, 375]) {
  const page = await b.newPage({ viewport: { width, height: 1000 } })
  await unlock(page)
  page.setDefaultTimeout(60000)
  await page.goto(`${url}/admin/simulation?tab=simulation&app=${key}`)
  await page.waitForSelector('[data-merged-replay]')
  ok(`board ${width}: app-exploration run labelled`, Boolean(await page.$('[data-app-run]')))
  const entries = await page.$$eval('[data-merged-entry]', (xs) => xs.map((x) => x.getAttribute('data-merged-entry')))
  const firstApp = entries.indexOf('app'), firstChat = entries.indexOf('chat')
  ok(`board ${width}: day 1 has app (${entries.filter((x) => x === 'app').length}) and chat (${entries.filter((x) => x === 'chat').length}) entries`, firstApp >= 0 && firstChat >= 0)
  const go = async (i) => { await page.click(`[data-merged-replay] ol li:nth-child(${i + 1}) button`); await page.waitForTimeout(2500) }
  await go(Math.max(firstApp, entries.indexOf('app', 4)))
  ok(`board ${width}: phone on the real app`, (await page.getAttribute('[data-merged-replay]', 'data-surface')) === 'app' && Boolean(await page.$('[data-sim-app-frame]')))
  await page.$eval('[data-merged-replay]', (x) => x.scrollIntoView())
  await settled(page)
  await page.screenshot({ path: resolve(ROOT, `docs/reports/app-explore/board-${width}-app.png`) })
  await go(firstChat)
  ok(`board ${width}: phone switched to the chat`, (await page.getAttribute('[data-merged-replay]', 'data-surface')) === 'chat' && Boolean(await page.$('[data-sim-frame]')))
  await page.$eval('[data-merged-replay]', (x) => x.scrollIntoView())
  await settled(page)
  await page.screenshot({ path: resolve(ROOT, `docs/reports/app-explore/board-${width}-chat.png`) })
  await page.close()
  // Chat-only runs look exactly as before: no merged replay without ?app=.
  const plain = await b.newPage({ viewport: { width, height: 1000 } })
  await unlock(plain)
  await plain.goto(`${url}/admin/simulation?tab=simulation`)
  await plain.waitForSelector('[data-sim-frame]')
  ok(`board ${width} without ?app=: chat phone only, no app frame, no merged replay`, !(await plain.$('[data-merged-replay]')) && !(await plain.$('[data-sim-app-frame]')) && !(await plain.$('[data-app-run]')))
  await plain.close()
}
await b.close()
console.log(`panel: route agreement ${result.summary.routeAgreement?.toFixed(3)}, taps found by name ${result.summary.tapFoundByName?.toFixed(3)}, screens Δ ${sps.toFixed(2)}; ${((Date.now() - t0) / 1000).toFixed(0)} s`)
process.exit(bad.length ? 1 : 0)
