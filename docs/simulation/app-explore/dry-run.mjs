// J449: the thin dry run — one persona, one seed, one short evening, driving the real v15 app headless.
// Each step has a goal (what this person came to do); on every screen the seeded policy (graph.mjs
// chooseAction) picks the next tap from what is on screen, so a step that cannot find its goal wanders
// the way the persona's traits make it wander, and gives up after `max` taps (a dead end, logged).
//   node docs/simulation/app-explore/dry-run.mjs           write docs/reports/app-explore/dry-run/{events.json,*.png}
//   node docs/simulation/app-explore/dry-run.mjs --check   rerun and compare the event log (exit 1 on any difference)
// Not part of npm run check (about a minute and a browser); its pure code is tested in src/admin/data/appExplore/.
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { root, startApp, go, settle, readScreen, tap, VIEWPORT, UI_VERSION, CLOCK } from './browser.mjs'
import { chooseAction, dwellMs, rng, seedOf, toPattern } from './graph.mjs'
import { PERSONA, DAY } from './dry-run.config.mjs'

const check = process.argv.includes('--check')
const OUT = resolve(root, 'docs/reports/app-explore/dry-run')
const SEED = seedOf('J449', PERSONA.id, 'day-1')
const rand = rng(SEED)
const sid = `ae-${PERSONA.id}-${SEED.toString(36)}`
let clock = Date.parse(CLOCK)
const events = [], decisions = []
const visited = new Set()
let shotN = 0
const WAIT_STEP = 4000
const shots = []

const app = await startApp()
const { ctx, page } = await app.newPage()

// Words on screen, in steps of 50: reading time should not move because a streamed reply had three more words on one run.
async function words() { return 50 * Math.round((await page.evaluate(() => (document.querySelector('#root')?.innerText || '').split(/\s+/).filter(Boolean).length)) / 50) }
/** What the person would notice changing: the text on screen and which options are on. */
async function signature() {
  return page.evaluate(() => `${(document.querySelector('#root')?.innerText || '').length}|${[...document.querySelectorAll('[aria-checked="true"],[aria-pressed="true"],[aria-expanded="true"],[role="dialog"]')].length}`)
}
async function view(from) {
  const s = await readScreen(page)
  const n = await words()
  const p = toPattern(s.path)
  visited.add(p)
  events.push({ type: 'view', t: new Date(clock).toISOString(), sid, page: s.path, ui: UI_VERSION, vw: VIEWPORT.width, vh: VIEWPORT.height, docH: s.docH, ...(from ? { from } : {}) })
  clock += dwellMs(n, PERSONA, rand)
  return { ...s, words: n, sig: await signature() }
}
async function shot(name) {
  const file = `${String(++shotN).padStart(2, '0')}-${name}.png`
  // Same steps with or without --check (only the file write differs), and the scroll is put back, so a picture never changes the run.
  const y = await page.evaluate(() => { const y = window.scrollY; window.scrollTo(0, 0); return y })
  await page.waitForTimeout(200)
  if (!check) await page.screenshot({ path: resolve(OUT, file) })
  await page.evaluate((v) => window.scrollTo(0, v), y)
  await page.waitForTimeout(200)
  shots.push(file)
}

if (!check) { rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true }) }
await go(page, app.url + DAY.open)
let screen = await view(null)
await shot('open')
for (const step of DAY.steps) {
  const tried = new Map()
  let waited = 0
  const waitBudget = Math.round(60000 * (PERSONA.traits.patience ?? 0.5))
  let taps = 0, reached = step.until(toPattern(screen.path), screen)
  while (!reached && taps < step.max) {
    const elements = screen.elements.filter((e) => e.y < screen.docH && !step.avoid?.test(`${e.role}:${e.name}`))
    const pick = chooseAction(elements, { goal: step.goal, persona: PERSONA, rand, visited, tried })
    const before = screen.path
    // Nothing to tap yet (a build running, a screen still arriving): a person waits as long as their patience allows.
    if (!pick && waited < waitBudget) {
      await page.waitForTimeout(WAIT_STEP); await settle(page, 300); clock += WAIT_STEP; waited += WAIT_STEP
      decisions.push({ step: step.id, screen: toPattern(screen.path), action: 'wait', ms: WAIT_STEP })
      screen = { ...(await readScreen(page)), sig: await signature() }
      reached = step.until(toPattern(screen.path), screen)
      continue
    }
    if (!pick) { if (process.env.AE_DEBUG) console.error('BACK from', step.id, JSON.stringify(screen.elements.map((x) => `${x.role}:${x.name}`)).slice(0, 800)); decisions.push({ step: step.id, screen: toPattern(before), action: 'back', why: 'nothing here for me' }); await page.goBack().catch(() => {}); await settle(page); screen = await view(before); taps++; continue }
    const e = pick.element
    const thinkMs = Math.round(600 + rand() * 1400 * (1.5 - (PERSONA.traits.patience ?? 0.5)))
    clock += thinkMs
    // A finger lands where the element is drawn: if something covers it (a mini player, a sheet), the tap hits that instead.
    const { ok, covered } = await tap(page, e.i)
    await settle(page, 500)
    // Some taps navigate after a short animation: give the address 1.5 s to change before calling it a change in place.
    try { await page.waitForURL((u) => u.pathname !== before, { timeout: 1500, waitUntil: 'commit' }); await settle(page, 300) } catch { /* stayed */ }
    const after = new URL(page.url()).pathname
    const sheet = ok && after === before && (await page.locator('[role="dialog"]').count()) > 0
    const changedDom = ok && after === before && (await signature()) !== screen.sig
    const fx = !ok ? 'nothing' : after !== before ? 'navigated' : changedDom || sheet ? 'changed' : 'nothing'
    events.push({ type: 'click', t: new Date(clock).toISOString(), sid, page: before, ui: UI_VERSION, vw: VIEWPORT.width, vh: VIEWPORT.height, x: e.x, y: e.y, label: e.name, tag: e.role, ...(e.state || covered ? { state: [e.state, covered && 'covered'].filter(Boolean).join(' ') } : {}), kind: e.role === 'link' ? 'link' : e.role === 'tab' ? 'tab' : 'button', ...(e.section ? { section: e.section } : {}), ...(e.href && e.href !== 'external' ? { href: e.href } : {}), ms: thinkMs, fx, ...(fx === 'nothing' ? { dead: true } : {}), ...(fx === 'navigated' ? { to: after } : {}) })
    if (process.env.AE_DEBUG) console.error(step.id, toPattern(before), JSON.stringify(screen.elements.map((x) => `${x.role}:${x.name}${x.state ? '[' + x.state + ']' : ''}`)).slice(0, 1500))
    decisions.push({ step: step.id, screen: toPattern(before), tapped: `${e.role}:${e.name}`, why: pick.why, score: pick.score, result: sheet ? 'sheet' : fx })
    if (fx === 'nothing') tried.set(`${e.role}:${e.name}`, (tried.get(`${e.role}:${e.name}`) || 0) + 1); else tried.clear()
    taps++
    if (step.shotAfterTap === taps) await shot(`${step.id}-question`)
    screen = await view(fx === 'navigated' ? before : null)
    reached = step.until(toPattern(screen.path), screen)
  }
  if (step.listenMin && reached) clock += step.listenMin * 60000
  decisions.push({ step: step.id, outcome: reached ? 'reached' : 'gave up', taps })
  if (step.shot) await shot(step.id)
  if (!reached && step.required) break
}
await ctx.close()
await app.close()

// Metrics in the business owner's vocabulary (see DESIGN.md §7), computed from the event log alone.
const firstPlay = events.find((e) => e.type === 'view' && e.page.startsWith('/play/'))
const views = events.filter((e) => e.type === 'view')
const clicks = events.filter((e) => e.type === 'click')
const outcome = decisions.filter((d) => d.outcome)
const metrics = {
  timeToFirstPlaySec: firstPlay ? Math.round((Date.parse(firstPlay.t) - Date.parse(events[0].t)) / 1000) : null,
  screens: new Set(views.map((e) => toPattern(e.page))).size,
  views: views.length,
  taps: clicks.length,
  deadTaps: clicks.filter((e) => e.dead).length,
  stepsReached: outcome.filter((d) => d.outcome === 'reached').length,
  stepsGivenUp: outcome.filter((d) => d.outcome === 'gave up').map((d) => d.step),
  featuresSeen: [...new Set(views.map((e) => toPattern(e.page)))].sort(),
  sessionMin: Math.round((clock - Date.parse(events[0].t)) / 60000),
}
const log = { about: 'J449 dry run: one persona, one evening, the real v15 app headless. events[] follow the click-insights schema (src/api/clicks.ts); decisions[] say why each tap was chosen. Virtual clock: reading and thinking time are modelled, not waited.', persona: PERSONA, seed: SEED, clock: CLOCK, uiVersion: UI_VERSION, viewport: VIEWPORT, metrics, shots, decisions, events }
const file = resolve(OUT, 'events.json')
if (check) {
  const prev = existsSync(file) ? readFileSync(file, 'utf8') : ''
  const now = JSON.stringify(log, null, 1) + '\n'
  if (prev !== now) { console.error('dry run differs from the committed log'); writeFileSync(resolve(OUT, '..', 'dry-run.check.json'), now); process.exit(1) }
  console.log('dry run identical:', JSON.stringify(metrics))
} else {
  writeFileSync(file, JSON.stringify(log, null, 1) + '\n')
  console.log(JSON.stringify(metrics, null, 1))
  for (const d of decisions) console.log(JSON.stringify(d))
}
