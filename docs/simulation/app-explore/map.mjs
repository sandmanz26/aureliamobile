// J449: regenerates app-map.json — every v15 consumer screen, its interactive elements (what a persona
// can see and tap) and the edges between screens, read from the real app on a local dev server.
//   node docs/simulation/app-explore/map.mjs            write app-map.json
//   node docs/simulation/app-explore/map.mjs --check    exit 1 and list the drift if the app no longer matches
// Read-only on the app. Takes a few minutes (it taps every button on every signed-in screen once).
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { here, startApp, go, softGo, settle, signIn, readScreen, tap, VIEWPORT, UI_VERSION, CLOCK } from './browser.mjs'
import { ROUTES, toPattern, normName, elementKey, diffMaps } from './graph.mjs'

const check = process.argv.includes('--check')
const OUT = resolve(here, 'app-map.json')
const MAX_TAPS = Number(process.env.AE_MAX_TAPS || 30)
const ONBOARDED = JSON.stringify({ goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'], doneAt: Date.parse(CLOCK) })

// Taps the mapper never makes: they end the signed-in state or erase what the next screen reads. Recorded as elements, not tapped.
const UNSAFE = /sign out|log out|delete|erase|reset|clear|replay onboarding/i

const app = await startApp()
const screens = new Map()
const edges = new Map()
const addEdge = (from, to, via, kind, auth) => {
  if (!to || from === to) return
  const k = `${from}→${to}→${kind}→${via}`
  if (!edges.has(k)) edges.set(k, { from, to, via, kind, auth })
}
function record(auth, shot, as) {
  const pattern = as ?? toPattern(shot.path)
  const key = `${auth}:${pattern}`
  // J461: each element keeps its centre (x, y on the document) and size (w, h) at the 402 px frame, for target sizes,
  // thumb zones and scrolling (natural-app-use skill §3.7–3.11). `--check` compares role, name and link only, so a
  // layout shift of a few pixels is not drift.
  const els = shot.elements.map((e) => ({ role: e.role, name: normName(e.name), href: e.href && e.href !== 'external' ? toPattern(e.href.split('?')[0]) : e.href, section: e.section, x: e.x, y: e.y, w: e.w, h: e.h }))
  const prev = screens.get(key)
  // A signed-out visitor typing a signed-in address gets the 404 page (U049): kept, flagged.
  if (!prev) screens.set(key, { id: key, auth, pattern, title: shot.title, notFound: /not found/i.test(shot.title) || undefined, docH: shot.docH, elements: dedupe(els) })
  for (const e of els) if (e.role === 'link' && e.href && e.href !== 'external' && ROUTES.some((r) => r.pattern === e.href)) addEdge(pattern, e.href, `${e.role}:${e.name}`, 'link', auth)
  return pattern
}
function dedupe(els) {
  const seen = new Set(), out = []
  for (const e of els) { const k = elementKey(e); if (!seen.has(k)) { seen.add(k); out.push(e) } }
  return out.sort((a, b) => elementKey(a).localeCompare(elementKey(b)))
}

// Pass 1 — signed out, each route typed as an address (what a first visitor or a shared link gets).
{
  const { ctx, page } = await app.newPage()
  for (const r of ROUTES) {
    await go(page, app.url + r.sample)
    const shot = await readScreen(page)
    const landed = record('out', shot)
    if (landed !== r.pattern) addEdge(r.pattern, landed, 'typed address', 'redirect', 'out')
  }
  await ctx.close()
}
// Pass 2 — signed in, onboarding not done: where a first sign-in lands.
{
  const { ctx, page } = await app.newPage()
  await signIn(page, app.url)
  const shot = await readScreen(page)
  addEdge('/login', record('in-new', shot), 'button:Continue with Google', 'tap', 'in-new')
  await ctx.close()
}
// Pass 2b (J458, READINESS item 8) — the real state a simulated person sees, not the demo's: a fresh sign-in, the
// welcome skipped, Home before a plan (`/home#new`), /start's two questions as their own steps (`/start#time`,
// `/start#plan`), Begin, and then the next evening (the clock a day on) with Home's coach card and the person's own
// /chat. Screens read here are skipped by pass 3, so their elements and edges are the real state's only.
const REAL = ['/welcome', '/home', '/start', '/chat']
{
  const { ctx, page } = await app.newPage()
  await signIn(page, app.url)
  const find = async (re) => (await readScreen(page)).elements.find((x) => re.test(x.name))
  let restore = null
  const tapAll = async (sample, as, skip = []) => {
    if (restore) await restore()
    await softGo(page, sample)
    const shot = await readScreen(page)
    record('in', shot, as)
    const taps = dedupe(shot.elements.filter((e) => e.role !== 'link' && e.role !== 'textbox' && !UNSAFE.test(e.name) && !skip.some((r) => r.test(e.name))).map((e) => ({ role: e.role, name: e.name }))).slice(0, MAX_TAPS)
    for (const t of taps) {
      if (restore) await restore()
      await softGo(page, sample)
      const here = (await readScreen(page)).elements.find((x) => x.role === t.role && x.name === t.name)
      if (!here || !(await tap(page, here.i)).ok) continue
      await settle(page, 400)
      const now = toPattern(new URL(page.url()).pathname)
      if (now !== toPattern(sample)) addEdge(as, now === '/home' && as === '/home#new' ? '/home#new' : now, `${t.role}:${normName(t.name)}`, 'tap', 'in')
      else if (await page.locator('[role="dialog"]').count()) addEdge(as, `${as}#sheet`, `${t.role}:${normName(t.name)}`, 'sheet', 'in')
      await page.keyboard.press('Escape').catch(() => {})
    }
  }
  // /welcome as a first sign-in shows it; Skip leads to Home before a plan.
  record('in', await readScreen(page))
  const skip = await find(/^Skip$/)
  if (skip) { await tap(page, skip.i); await settle(page, 600); addEdge('/welcome', '/home#new', 'button:Skip', 'tap', 'in') }
  // Home before a plan: everything but the way into /start is tapped as usual (the plan is begun below, once).
  await tapAll('/home', '/home#new', [/two questions/i])
  addEdge('/home#new', '/start', 'button:New here? Start with two questions', 'tap', 'in')
  // /start, step by step (the four goals lead to the same time step, the three lengths to the same plan step).
  await softGo(page, '/start')
  const goal = await readScreen(page)
  record('in', goal)
  for (const e of goal.elements) if (/^(Sleep better|Feel less stressed|Worry less|Lift a low mood)/.test(e.name)) addEdge('/start', '/start#time', `${e.role}:${normName(e.name)}`, 'step', 'in')
  for (const e of goal.elements) if (/^(Close|Not now)$/.test(e.name)) addEdge('/start', '/home#new', `${e.role}:${normName(e.name)}`, 'tap', 'in')
  const other = goal.elements.find((e) => /Something else/.test(e.name))
  if (other) addEdge('/start', '/chat', `${other.role}:${normName(other.name)}`, 'tap', 'in')
  await tap(page, (await find(/^Sleep better/)).i); await settle(page, 500)
  const time = await readScreen(page)
  record('in', time, '/start#time')
  for (const e of time.elements) if (/^\d+ min$/.test(e.name)) addEdge('/start#time', '/start#plan', `${e.role}:${normName(e.name)}`, 'step', 'in')
  addEdge('/start#time', '/start', 'button:Back', 'step', 'in'); addEdge('/start#time', '/home#new', 'button:Not now', 'tap', 'in')
  await tap(page, (await find(/^5 min$/)).i); await settle(page, 500)
  const plan = await readScreen(page)
  record('in', plan, '/start#plan')
  addEdge('/start#plan', '/start#time', 'button:Back', 'step', 'in'); addEdge('/start#plan', '/start', 'button:Choose another', 'step', 'in'); addEdge('/start#plan', '/home#new', 'button:Not now', 'tap', 'in')
  await tap(page, (await find(/^Begin chapter/)).i); await settle(page, 600)
  addEdge('/start#plan', toPattern(new URL(page.url()).pathname), 'button:Begin chapter #', 'tap', 'in')
  // The next evening: chapter 2 is due, Home's coach card offers it, /chat is the person's own.
  await page.clock.setSystemTime(new Date(Date.parse(CLOCK) + 86400000))
  // Every tap from here starts from this one state (the next evening, nothing else done): the app's storage put back
  // and a fresh sign-in, so a chip tapped in the chat or Home's Play tonight does not change what the next tap sees.
  const snap = await page.evaluate(() => Object.entries(localStorage))
  restore = async () => {
    await page.evaluate((kv) => { localStorage.clear(); for (const [k, v] of kv) localStorage.setItem(k, v) }, snap)
    await signIn(page, app.url)
  }
  await tapAll('/chat', '/chat')
  await tapAll('/home', '/home')
  await ctx.close()
}
// Pass 3 — signed in and onboarded: every route reached in-app, then every button on it tapped once.
{
  const { ctx, page } = await app.newPage({ 'aurelia.onboarding': ONBOARDED })
  await signIn(page, app.url)
  for (const r of ROUTES.filter((x) => !x.public && !REAL.includes(x.pattern))) {
    await softGo(page, r.sample)
    const shot = await readScreen(page)
    const pattern = record('in', shot)
    if (pattern !== r.pattern) { addEdge(r.pattern, pattern, 'in-app address', 'redirect', 'in'); continue }
    const taps = dedupe(shot.elements.filter((e) => e.role !== 'link' && e.role !== 'textbox' && !UNSAFE.test(e.name)).map((e) => ({ role: e.role, name: e.name }))).slice(0, MAX_TAPS)
    for (const t of taps) {
      await softGo(page, r.sample)
      const here = (await readScreen(page)).elements.find((x) => x.role === t.role && x.name === t.name)
      if (!here || !(await tap(page, here.i)).ok) continue
      await settle(page, 400)
      const now = toPattern(new URL(page.url()).pathname)
      if (now === '/login' || now === '/welcome') { addEdge(r.pattern, now, `${t.role}:${normName(t.name)}`, 'tap', 'in'); await signIn(page, app.url); continue }
      if (now !== r.pattern) addEdge(r.pattern, now, `${t.role}:${normName(t.name)}`, 'tap', 'in')
      else if (await page.locator('[role="dialog"]').count()) addEdge(r.pattern, `${r.pattern}#sheet`, `${t.role}:${normName(t.name)}`, 'sheet', 'in')
      await page.keyboard.press('Escape').catch(() => {})
    }
  }
  await ctx.close()
}
await app.close()

const map = {
  about: 'Aurelia v15 consumer app as a persona sees it: screens (route pattern × sign-in state), their interactive elements (role, accessible name, link target), and edges (link, tap, sheet, redirect). Generated by map.mjs; do not edit by hand.',
  generatedBy: 'docs/simulation/app-explore/map.mjs',
  viewport: VIEWPORT, uiVersion: UI_VERSION, clock: CLOCK, maxTapsPerScreen: MAX_TAPS,
  counts: null,
  screens: [...screens.values()].sort((a, b) => a.id.localeCompare(b.id)),
  edges: [...edges.values()].sort((a, b) => `${a.auth}${a.from}${a.to}${a.kind}${a.via}`.localeCompare(`${b.auth}${b.from}${b.to}${b.kind}${b.via}`)),
}
map.counts = { screens: map.screens.length, routes: new Set(map.screens.map((s) => s.pattern)).size, elements: map.screens.reduce((n, s) => n + s.elements.length, 0), edges: map.edges.length }
if (check) {
  if (!existsSync(OUT)) { console.error('app-map.json missing: run map.mjs'); process.exit(1) }
  const drift = diffMaps(JSON.parse(readFileSync(OUT, 'utf8')), map)
  if (drift.length) { console.error(`app map drift (${drift.length}):\n` + drift.slice(0, 80).join('\n')); process.exit(1) }
  console.log(`app map matches: ${JSON.stringify(map.counts)}`)
} else {
  writeFileSync(OUT, JSON.stringify(map, null, 1) + '\n')
  // J463: the consumer UI hash this map was read from, so run.mjs's mapcheck can skip while the UI is unchanged.
  const { storeUiHash } = await import('../board/series-b/lib/uihash.mjs')
  console.log(`wrote app-map.json ${JSON.stringify(map.counts)}; UI hash ${storeUiHash('map.mjs wrote the map').hash}`)
}
