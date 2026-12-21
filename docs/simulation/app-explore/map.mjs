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
function record(auth, shot) {
  const pattern = toPattern(shot.path)
  const key = `${auth}:${pattern}`
  const els = shot.elements.map((e) => ({ role: e.role, name: normName(e.name), href: e.href && e.href !== 'external' ? toPattern(e.href.split('?')[0]) : e.href, section: e.section }))
  const prev = screens.get(key)
  // A signed-out visitor typing a signed-in address gets the 404 page (U049): kept, flagged.
  if (!prev) screens.set(key, { id: key, auth, pattern, title: shot.title, notFound: /not found/i.test(shot.title) || undefined, elements: dedupe(els) })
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
// Pass 3 — signed in and onboarded: every route reached in-app, then every button on it tapped once.
{
  const { ctx, page } = await app.newPage({ 'aurelia.onboarding': ONBOARDED })
  await signIn(page, app.url)
  for (const r of ROUTES.filter((x) => !x.public)) {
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
  console.log(`wrote app-map.json ${JSON.stringify(map.counts)}`)
}
