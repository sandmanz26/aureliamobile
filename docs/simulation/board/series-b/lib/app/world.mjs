// J457 / U350 (READINESS item 1): the app world, read from the generated app map (docs/simulation/app-explore/app-map.json,
// never hand-edited; `map.mjs --check` stops a run when the UI has drifted from it). Indexed once: screens by route
// pattern (signed in), out-edges by `role:name`, and the shortest number of taps from any screen to any other (BFS), so a
// goal-directed step is one Map get. Pure, no browser, no engine.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROUTES } from '../../../../app-explore/graph.mjs'

const here = dirname(fileURLToPath(import.meta.url))
export const MAP_FILE = resolve(here, '../../../../app-explore/app-map.json')

/** One concrete address per route pattern (the replay drives the real app with it). */
export const SAMPLE = Object.fromEntries(ROUTES.map((r) => [r.pattern, r.sample]))
// J458 (READINESS item 8): the real-state steps map.mjs records as their own screens are the same address in the app.
Object.assign(SAMPLE, { '/home#new': '/home', '/start#time': '/start', '/start#plan': '/start' })

/** The features the business owner asked about (feature discovery reads these, in this order). */
export const FEATURES = [
  { id: 'chat', title: 'The chat (coach)', screens: ['/chat'] },
  { id: 'player', title: 'The player', screens: ['/play/:slug'] },
  { id: 'start', title: 'Start your first StateFlip', screens: ['/start', '/start#time', '/start#plan'] },
  { id: 'progress', title: 'Progress', screens: ['/wellness'] },
  { id: 'discover', title: 'Discover', screens: ['/explore', '/see-all/:shelf', '/challenge/:slug'] },
  { id: 'me', title: 'Me', screens: ['/profile'] },
  { id: 'library', title: 'Library (sessions)', screens: ['/sessions', '/recent', '/session/:slug'] },
  { id: 'settings', title: 'Settings', screens: ['/settings', '/session-settings'] },
  { id: 'help', title: 'Get help now', screens: ['/help-now', '/help'] },
  { id: 'notifications', title: 'Notifications', screens: ['/notifications'] },
]
export const featureOf = (pattern) => FEATURES.find((f) => f.screens.includes(pattern))?.id ?? null

export function loadAppWorld(file = MAP_FILE) {
  const raw = readFileSync(file, 'utf8')
  const map = JSON.parse(raw)
  const version = createHash('sha256').update(raw).digest('hex').slice(0, 16)
  const screens = new Map()
  for (const s of map.screens) if (s.auth === 'in') screens.set(s.pattern, s)
  const edges = new Map() // pattern -> Map(via -> to)
  for (const e of map.edges) {
    if (e.auth !== 'in' || e.to.endsWith('#sheet')) continue
    if (!edges.has(e.from)) edges.set(e.from, new Map())
    if (!edges.get(e.from).has(e.via)) edges.get(e.from).set(e.via, e.to)
  }
  const patterns = [...screens.keys()].sort()
  // dist.get(target).get(from) = fewest taps from `from` to `target` (reverse BFS from each target).
  const rev = new Map()
  for (const [from, m] of edges) for (const to of m.values()) { if (!rev.has(to)) rev.set(to, new Set()); rev.get(to).add(from) }
  const dist = new Map()
  for (const t of patterns) {
    const d = new Map([[t, 0]]), q = [t]
    while (q.length) { const x = q.shift(); for (const y of [...(rev.get(x) ?? [])].sort()) if (!d.has(y)) { d.set(y, d.get(x) + 1); q.push(y) } }
    dist.set(t, d)
  }
  const sheets = new Set(map.edges.filter((e) => e.auth === 'in' && e.to.endsWith('#sheet')).map((e) => `${e.from}|${e.via}`))
  setAdScreens(screens)
  return { map, version, screens, edges, dist, sheets, patterns, counts: map.counts, uiVersion: map.uiVersion }
}

/** Where a tap on `via` leads from `pattern`, or null (it changes something on the screen, or nothing). */
export const nextOf = (W, pattern, via) => W.edges.get(pattern)?.get(via) ?? null
/** Fewest taps from `from` to `to` (Infinity when the map has no path). */
export const taps = (W, from, to) => W.dist.get(to)?.get(from) ?? Infinity

// J459 / U352 (natural-app-use skill §3.3): how ambiguous a label on the map is, read from the map alone. 1 for an
// unnamed control (an icon with no name) or a name that leads to two different places on one screen; 0.5 for a single
// word that is not one of the app's conventions (tabs, Back, Close, …): a word without its object has weak
// information scent; else 0. Deterministic, no rolls.
export const CONVENTIONS = new Set(['back', 'close', 'send', 'skip', 'play', 'share', 'create', 'discover', 'progress', 'me', 'settings', 'help', 'edit', 'minimise'])
export const normName = (s) => (s ?? '').toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').trim()
const AMB = new Map()
export function ambiguityOf(W, page, el) {
  const key = `${page}|${el.role}:${el.name}`
  if (AMB.has(key)) return AMB.get(key)
  const n = normName(el.name)
  const s = W.screens.get(page)
  const to = nextOf(W, page, `${el.role}:${el.name}`)
  const twin = (s?.elements ?? []).some((x) => x !== el && x.role !== 'textbox' && normName(x.name) === n && nextOf(W, page, `${x.role}:${x.name}`) !== to)
  const a = !n || twin ? 1 : !n.includes(' ') && !CONVENTIONS.has(n) && !/^#/.test(n) ? 0.5 : 0
  AMB.set(key, a)
  return a
}
/** The mean label ambiguity of a screen's tappable elements (the held notes list the screens above 0). */
export function screenAmbiguity(W, page) {
  const els = (W.screens.get(page)?.elements ?? []).filter((e) => e.role !== 'textbox')
  return els.length ? els.reduce((a, e) => a + ambiguityOf(W, page, e), 0) / els.length : 0
}

// J461 (natural-app-use skill §3.7–3.11): what the map's geometry says about an element. The map keeps each element's
// centre (x, y on the document) and size (w, h) at the 402 × 874 frame since J461; an element without them (an
// `edgeOnly` one, or a map read before J461) is treated as a normal 44 px target in the natural zone, so nothing is
// invented from a missing number.
export const FRAME = { W: 402, H: 874, tabBar: 90 }
const TABS = new Set(['create', 'discover', 'progress', 'me'])
export const isTab = (el) => el.role === 'tab' || TABS.has(normName(el.name))
/** Smallest side of the target in px (null when the map has no size). */
export const sizeOf = (el) => (typeof el.w === 'number' && typeof el.h === 'number' ? Math.min(el.w, el.h) : null)
/** Banner blindness: how ad-like an element looks, 0–1, from the map alone. A card spanning the frame (≥ 80% wide and
 * ≥ 72 px tall) 0.5; promotional words 0.3; a floating ask bar or "more" block 0.2. Tabs, the app's conventions and
 * the step screens (/welcome, /start, the player) are never ad-like. */
export const PROMO = /\b(invite|credits|plan\b|upgrade|premium|free|offer|new|try|join|challenge|see your impact|explore other|ask aurelia|discover more)\b/i
const AD = new Map()
let W_SCREENS = new Map()
/** Gives adLikeOf the screens it compares an element with (loadAppWorld calls it). */
export const setAdScreens = (screens) => { W_SCREENS = screens; AD.clear() }
export function adLikeOf(page, el) {
  const key = `${page}|${el.role}:${el.name}`
  if (AD.has(key)) return AD.get(key)
  let a = 0
  if (!(isTab(el) || CONVENTIONS.has(normName(el.name)) || /^\/(welcome|start|play)/.test(page))) {
    // A card spanning the frame looks like a banner only when it is the one such card on its screen; a list of
    // same-shaped cards (questions, help lines) is the screen's content, not an advert.
    const card = (e) => typeof e.w === 'number' && e.w >= 0.8 * FRAME.W && e.h >= 72
    if (card(el) && (W_SCREENS.get(page)?.elements ?? []).filter(card).length === 1) a += 0.5
    if (PROMO.test(el.name ?? '')) a += 0.3
    if (/askfab|\.more$|banner|promo/.test(el.section ?? '')) a += 0.2
  }
  a = Math.min(1, Math.round(a * 100) / 100)
  AD.set(key, a)
  return a
}
/** Where the element sits on the glass when tapped: a fixed tab stays at the bottom; anything else at its document y,
 * stretched by the text size; below the fold it is scrolled up to about 0.6 of the height first (assumption). Returns
 * { y (on the glass), scrolls (swipes needed), below }. */
export function placeOf(el, stretch = 1) {
  if (typeof el.y !== 'number') return { y: 0.6 * FRAME.H, scrolls: 0, below: false }
  if (isTab(el) && el.y > FRAME.H - FRAME.tabBar - 20) return { y: el.y, scrolls: 0, below: false }
  const y = el.y * stretch, fold = FRAME.H - FRAME.tabBar
  if (y <= fold) return { y, scrolls: 0, below: false }
  return { y: 0.6 * FRAME.H, scrolls: Math.ceil((y - fold) / (0.75 * FRAME.H)), below: true }
}
/** The thumb zone of a point for one-handed use (Hoober 2013; Bergstrom-Lehtovirta & Oulasvirta 2014): the distance
 * from the thumb's base at (0.95 W, 1.05 H), mirrored for the left hand, over the frame's height. */
export function zoneOf(x, y, right = true, R = { pivot: [0.95, 1.05], natural: 0.6, stretch: 0.8, awkward: 0.08 }) {
  const px = (right ? R.pivot[0] : 1 - R.pivot[0]) * FRAME.W, py = R.pivot[1] * FRAME.H
  const d = Math.hypot((x ?? FRAME.W / 2) - px, y - py) / FRAME.H
  return d < R.awkward ? 'stretch' : d <= R.natural ? 'natural' : d <= R.stretch ? 'stretch' : 'hard'
}
/** The element a slipping finger lands on: the nearest other element whose centre is within 48 px, else nothing. */
export function neighbourOf(W, page, el) {
  if (typeof el.x !== 'number') return null
  let best = null, bd = 48
  for (const e of W.screens.get(page)?.elements ?? []) {
    if (e === el || e.role === 'textbox' || e.state === 'disabled' || typeof e.x !== 'number') continue
    const d = Math.hypot(e.x - el.x, e.y - el.y)
    if (d < bd) { bd = d; best = e }
  }
  return best
}
