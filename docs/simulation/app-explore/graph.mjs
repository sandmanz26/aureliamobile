// J449: pure helpers for the app explorer — the route table, path → pattern, element keys, map drift,
// and the seeded policy that picks a persona's next action. No browser here, so it is unit-tested fast
// (src/admin/data/appExplore/appExplore.test.ts).

/** The v15 consumer routes (src/App.tsx), each with one concrete sample address. `auth: true` = sign-in pages (skipped when signed in). */
export const ROUTES = [
  { pattern: '/', sample: '/' },
  { pattern: '/login', sample: '/login', auth: true },
  { pattern: '/signup', sample: '/signup', auth: true },
  { pattern: '/forgot-password', sample: '/forgot-password', auth: true },
  { pattern: '/reset-password', sample: '/reset-password', auth: true },
  { pattern: '/start', sample: '/start' },
  { pattern: '/welcome', sample: '/welcome' },
  { pattern: '/home', sample: '/home' },
  { pattern: '/chat', sample: '/chat' },
  { pattern: '/play/:slug', sample: '/play/dolphins-frequency' },
  { pattern: '/session/:slug', sample: '/session/dolphins-frequency' },
  { pattern: '/progress/:slug', sample: '/progress/dolphins-frequency' },
  { pattern: '/recreate/:slug', sample: '/recreate/dolphins-frequency' },
  { pattern: '/explore', sample: '/explore' },
  { pattern: '/see-all/:shelf', sample: '/see-all/picked' },
  { pattern: '/challenge/:slug', sample: '/challenge/nervous-system-reset' },
  { pattern: '/wellness', sample: '/wellness' },
  { pattern: '/profile', sample: '/profile' },
  { pattern: '/settings', sample: '/settings' },
  { pattern: '/sessions', sample: '/sessions' },
  { pattern: '/recent', sample: '/recent' },
  { pattern: '/notifications', sample: '/notifications' },
  { pattern: '/invite', sample: '/invite' },
  { pattern: '/help-now', sample: '/help-now' },
  { pattern: '/help', sample: '/help' },
  { pattern: '/session-settings', sample: '/session-settings' },
  { pattern: '/upgrade', sample: '/upgrade' },
  { pattern: '/credits', sample: '/credits' },
]
// Compatibility for map.mjs's pass filter.
for (const r of ROUTES) r.public = Boolean(r.auth)

const DYNAMIC = [
  [/^\/play\/[^/]+$/, '/play/:slug'], [/^\/session\/[^/]+$/, '/session/:slug'], [/^\/progress\/[^/]+$/, '/progress/:slug'],
  [/^\/recreate\/[^/]+$/, '/recreate/:slug'], [/^\/see-all\/[^/]+$/, '/see-all/:shelf'], [/^\/challenge\/[^/]+$/, '/challenge/:slug'],
  [/^\/chat\/[^/]+$/, '/chat/:slug'], [/^\/profile\/[^/]+$/, '/profile/:person'], [/^\/journeys(\/.*)?$/, '/explore'],
]
/** A concrete address → its route pattern (`/play/dolphins-frequency` → `/play/:slug`). Unknown addresses keep their path. */
export function toPattern(path) {
  const p = (path || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/'
  if (ROUTES.some((r) => r.pattern === p)) return p
  for (const [re, pat] of DYNAMIC) if (re.test(p)) return pat
  return p
}
/** Accessible names with the volatile parts taken out (numbers, times), so the map does not drift with the clock. */
export const normName = (s) => String(s ?? '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim()
export const elementKey = (e) => `${e.role}|${e.name}|${e.href ?? ''}`

/** Drift between two maps, as readable lines (screens, elements and edges added or removed). */
export function diffMaps(before, after) {
  const out = []
  const idx = (m) => new Map(m.screens.map((s) => [s.id, s]))
  const a = idx(before), b = idx(after)
  for (const id of a.keys()) if (!b.has(id)) out.push(`- screen ${id}`)
  for (const [id, s] of b) {
    if (!a.has(id)) { out.push(`+ screen ${id}`); continue }
    const ka = new Set(a.get(id).elements.map(elementKey)), kb = new Set(s.elements.map(elementKey))
    for (const k of ka) if (!kb.has(k)) out.push(`- ${id} element ${k}`)
    for (const k of kb) if (!ka.has(k)) out.push(`+ ${id} element ${k}`)
  }
  const ek = (e) => `${e.auth} ${e.from} → ${e.to} (${e.kind}: ${e.via})`
  const ea = new Set(before.edges.map(ek)), eb = new Set(after.edges.map(ek))
  for (const k of ea) if (!eb.has(k)) out.push(`- edge ${k}`)
  for (const k of eb) if (!ea.has(k)) out.push(`+ edge ${k}`)
  return out
}

/** Out-edges of a screen in a map (for the model side of the hybrid). */
export function outEdges(map, pattern, auth = 'in') {
  return map.edges.filter((e) => e.from === pattern && e.auth === auth)
}
/** Screens no edge leads to (signed in) and screens with no way out: the map's dead ends. */
export function deadEnds(map, auth = 'in') {
  const pats = new Set(map.screens.filter((s) => s.auth === auth).map((s) => s.pattern))
  return [...pats].filter((p) => !map.edges.some((e) => e.auth === auth && e.from === p && !e.to.endsWith('#sheet'))).sort()
}

// ---- seeded randomness (same as the series-B library's: mulberry32) ----
export function rng(seed) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export function seedOf(...parts) {
  let h = 2166136261
  for (const c of parts.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) }
  return h >>> 0
}

/**
 * The policy: which element a persona taps next on a screen.
 * Each element gets a score: the step's goal (a name or role it is looking for) dominates; otherwise the
 * persona's traits weight what attracts it (curiosity → unfamiliar items, low patience → the biggest
 * primary action, a need → items that name it). Ties and noise come from the seeded rng, never Math.random.
 * `tried` counts taps on this screen that changed nothing visible to the person, so nobody taps the same dead thing forever.
 * Returns { element, why } or null (a dead end: nothing it wants here → it goes back or leaves).
 */
export function chooseAction(elements, { goal, persona, rand, visited = new Set(), tried = new Map() }) {
  const t = persona.traits || {}
  const scored = []
  const label = (e) => `${e.role}:${e.name}`
  // What the person is looking for is here but greyed out (a form step): answer the question first.
  const goalBlocked = Boolean(goal) && elements.some((e) => e.state === 'disabled' && goal.test(label(e))) && !elements.some((e) => e.state !== 'disabled' && goal.test(label(e)))
  // It is not on this screen at all: the way out (Back, Close) becomes the way forward.
  const goalAbsent = Boolean(goal) && !elements.some((e) => goal.test(label(e)))
  // An answer is a string, or { if: /what must be on screen/, say: 'start of the option' } for a question-specific one.
  const context = elements.map((e) => e.name).join(' | ')
  const answers = (persona.answers || []).flatMap((a) => (typeof a === 'string' ? [a] : a.if.test(context) ? [a.say] : []))
  for (const e of elements) {
    if (e.role === 'textbox' || e.state === 'disabled') continue
    const name = (e.name || '').toLowerCase()
    let s = 0, why = []
    if (goal && goal.test(`${e.role}:${e.name}`)) { s += 100; why.push('goal') }
    // With a goal in mind, what merely attracts (the need's words, a screen not seen yet) counts for less.
    const pull = goal ? 0.4 : 1
    // How this person would answer a question on screen (their own words, from the persona file).
    if (answers.some((a) => name.startsWith(a.toLowerCase()))) { s += 40; why.push('my answer') }
    for (const w of persona.needWords || []) if (name.includes(w)) { s += 6 * (t.need ?? 1) * pull; why.push(`need:${w}`) }
    if (e.href && e.href !== 'external' && !visited.has(toPattern(e.href))) { s += 4 * (t.openness ?? 0.5) * pull; why.push('new screen') }
    if (e.w * e.h > 12000) { s += 3 * (1 - (t.patience ?? 0.5)); why.push('big target') }
    const wayOut = /^(back|go back|close|minimise|done)$/i.test(name)
    if (/back|close|skip|not now|later/i.test(name) && !(goalAbsent && wayOut)) s -= 5 * (t.conscientiousness ?? 0.5)
    if (goalAbsent && wayOut) { s += 8 * ((t.conscientiousness ?? 0.5) + 0.5); why.push('way out') }
    if (goalBlocked && (e.role === 'radio' || e.role === 'checkbox' || e.role === 'switch' || e.selectable)) { s += 10; why.push('answers the question') }
    if (e.state === 'on') { s -= 20; why.push('already chosen') }
    const t2 = tried.get(`${e.role}:${e.name}`) || 0
    if (t2) { s -= 60 * t2; why.push('tried before') }
    s += rand() * 2
    scored.push({ e, s, why })
  }
  scored.sort((a, b) => b.s - a.s || elementOrder(a.e, b.e))
  const top = scored[0]
  if (!top || top.s < 2) return null
  return { element: top.e, why: top.why.join(', ') || 'noise', score: Math.round(top.s * 100) / 100 }
}
const elementOrder = (a, b) => `${a.role}${a.name}`.localeCompare(`${b.role}${b.name}`)

/** Reading time for a screen in ms (persona reading speed × words on screen, bounded), seeded jitter. */
export function dwellMs(wordsOnScreen, persona, rand) {
  const wpm = persona.wpm ?? 220
  const base = (Math.min(wordsOnScreen, 400) / wpm) * 60000 * (persona.traits?.patience ?? 0.5 + 0.5)
  return Math.round(Math.max(1200, Math.min(base, 45000)) * (0.8 + rand() * 0.4))
}
