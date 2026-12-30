// Brain v6 (J504, the product owner: improve the AKP, the naturalness and the StateFlip). A NEW overlay on brain v5, which
// is re-run in memory and left byte-identical (as are v2 to v4). The practice catalogue and the need map are brain v5's,
// unchanged. Brain v6 adds: a health reader with a third round, 29 more timed scripts (58 of 74 practice types can now
// be done from a screen), the StateFlip arc (tonight's chapter, why, and when the state has flipped), and a small pack
// the app can read. Writes graph/brain-v6/* only.
//   node docs/simulation/board/series-b/lib/world/brain-v6.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ROOT } from './brain-v4.mjs'
import { build as buildV5, loadInputs as loadInputsV5 } from './brain-v5.mjs'
import { profileOf } from './brain-v3-harness.mjs'
import { brainV4 } from './brain-v4-select.mjs'
import { brainV5 } from './brain-v5-select.mjs'
import { CLOSE, OPEN, OPEN_MOVING, MOVING, ONCE } from './brain-v5-timed.mjs'
import { STOP } from './brain-v5-research.mjs'
import { HEALTH_FINAL6, HEALTH_VERSION6, MORE_WORDS, scoreHealth6 } from './brain-v6-health.mjs'
import { MOVING_V6, ONCE_V6, TIMED6, TIMED_NOT6, TIMED_V6, timeline6 } from './brain-v6-timed.mjs'
import { ARC } from './brain-v6-arc.mjs'
import { brainV6 } from './brain-v6-select.mjs'
import { PERSONAS_V3 } from '../../../../personas/v3/behaviour.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const DIR = resolve(HERE, '../../graph/brain-v6')
export const FILES = { timed: resolve(DIR, 'timed-practices.json'), arc: resolve(DIR, 'arc.json'), changes: resolve(DIR, 'changes.json'), harness: resolve(DIR, 'harness.json'), pack: resolve(DIR, 'app-pack.json') }
export const SCHEMA = 'aurelia.brain-v6/2'
export const SHAPE = { chapters: 42, x: 9, y: 22 }
/** The app's four plans and the need each one is. */
export const APP_PLANS = { sleep: 'sleep', stress: 'stress', worry: 'anxiety', mood: 'low-mood' }
/** The health notes the app can ask for, and the brain's condition for each. */
export const APP_HEALTH = { breathing: 'asthma', heart: 'heart', pregnancy: 'pregnancy', pain: 'pain', mobility: 'mobility', panic: 'panic', hearing: 'hearing', 'low-vision': 'low-vision' }
const sha = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)
export function loadInputs() { return { v5: loadInputsV5(), bank5: JSON.parse(readFileSync(resolve(DIR, 'health-bank-5.json'), 'utf8')) } }

/** What a person answers after a chapter, by a fixed pattern: no dice, so the plan can be read line by line. */
export const SCENARIOS = {
  steady: (i) => (i % 3 === 2 ? 4 : 3),
  'gets lighter': (i) => (i < 4 ? 3 : i % 5 === 4 ? 3 : 4),
  'hard start': (i) => (i === 1 || i === 2 ? 1 : i % 4 === 3 ? 3 : 4),
  'one kind hurts': (i, type, seen) => (seen[1] === type ? 2 : 4),
  'never answers': () => null,
}
export function walk(sel, p, scenario, chapters = SHAPE.chapters) {
  const history = [], rows = [], seen = []
  for (let i = 0; i < chapters; i++) {
    const c = sel.chapterFor({ ...p, shape: SHAPE, history })
    if (!c) { rows.push(null); break }
    if (!seen.includes(c.type)) seen.push(c.type)
    const mood = SCENARIOS[scenario](i, c.type, seen)
    rows.push({ n: i + 1, ...c, mood })
    history.push({ type: c.type, mood })
  }
  return { rows, history, state: sel.flipState(history, SHAPE) }
}

function arcHarness(sel, cat, sel4) {
  const blocked = (type, conds) => (TIMED_NOT6[type] || []).some((c) => conds.includes(c))
  const out = { people: [], totals: {} }
  let chapters = 0, none = 0, untimed = 0, contra = 0, longRun = 0, gentleDue = 0, gentleOk = 0, restBreaks = 0, kinds = [], flips = {}
  for (const P of PERSONAS_V3) {
    const prof = profileOf(P, sel4), p = { need: prof.need, conditions: prof.conditions, healthAsked: true, minutes: prof.minutes ?? 10 }
    const row = { name: P.name, need: prof.need, conditions: prof.conditions, minutes: p.minutes, scenarios: {} }
    for (const s of Object.keys(SCENARIOS)) {
      const w = walk(sel, p, s)
      const R = w.rows.filter(Boolean)
      chapters += R.length; none += w.rows.length - R.length + (SHAPE.chapters - w.rows.length)
      let run = 0, maxRun = 0
      R.forEach((c, i) => {
        if (!c.timed) untimed++
        if (cat.practices[c.id].c.some((x) => p.conditions.includes(x)) || blocked(c.type, p.conditions)) contra++
        run = i && R[i - 1].type === c.type ? run + 1 : 1; maxRun = Math.max(maxRun, run)
        const prev = R.slice(Math.max(0, i - 2), i).filter((x) => x.mood != null)
        if (i >= 2 && prev.length === 2 && prev.every((x) => x.mood <= ARC.hard)) { gentleDue++; if (c.minutes <= Math.max(ARC.gentleMinutes, sel.scriptOf(c.type).minutes[0]) && c.kind === 'gentle') gentleOk++ }
        const hardBefore = R.slice(0, i).map((x, j) => [x, j]).filter(([x]) => x.type === c.type && x.mood != null && x.mood <= ARC.hard)
        const goodBefore = R.slice(0, i).filter((x) => x.type === c.type && x.mood != null && x.mood >= ARC.good).length
        if (hardBefore.length >= ARC.restAfterHard && hardBefore.length > goodBefore && i - hardBefore.at(-1)[1] <= ARC.restChapters && c.kind !== 'gentle') restBreaks++
      })
      if (maxRun > ARC.repeat) longRun++
      const k = new Set(R.map((c) => c.type)).size
      kinds.push(k)
      const at = R.findIndex((_, i) => sel.flipState(w.history.slice(0, i + 1), SHAPE).flipped)
      flips[s] = flips[s] || { flipped: 0, of: 0, chapters: [] }
      flips[s].of++; if (at >= 0) { flips[s].flipped++; flips[s].chapters.push(at + 1) }
      row.scenarios[s] = { kinds: k, longestRun: maxRun, flippedAt: at >= 0 ? at + 1 : null, firstWeek: R.slice(0, 7).map((c) => `${c.name} (${c.minutes} min, ${c.kind})`) }
    }
    out.people.push(row)
  }
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] }
  out.totals = {
    plans: PERSONAS_V3.length * Object.keys(SCENARIOS).length, chapters, nightsWithNoChapter: none, withoutTimedScript: untimed, contraindicated: contra, plansWithARunOver3: longRun,
    kindsPerPlan: { mean: Math.round((kinds.reduce((a, b) => a + b, 0) / kinds.length) * 10) / 10, min: Math.min(...kinds), max: Math.max(...kinds) },
    afterTwoHard: `${gentleOk}/${gentleDue} short and gentle`, restRuleBroken: restBreaks,
    flipped: Object.fromEntries(Object.entries(flips).map(([s, f]) => [s, { plans: `${f.flipped}/${f.of}`, medianChapter: f.chapters.length ? med(f.chapters) : null }])),
  }
  return out
}

/** Every need × every condition × three lengths: is there a chapter, and can it be done from the screen? */
function coverage(sel, cat) {
  const conds = [null, ...cat.conditions.map((c) => c.id)], fams = Object.keys(cat.needMap), r = {}
  for (const [name, timedOf] of [['v5', (x, c) => sel.base5(x, c)], ['v6', (x) => x.timed]]) {
    let lists = 0, first = 0, any = 0, kinds = 0
    for (const fam of fams) for (const c of conds) for (const minutes of [3, 5, 10]) for (const stage of [1, 2, 3]) {
      const l = sel.practicesFor({ need: fam, stage, conditions: c ? [c] : [], healthAsked: true, minutes, n: 60 }).list
      if (!l.length) continue
      lists++
      const t = l.filter((x) => timedOf(x, c ? [c] : []))
      if (timedOf(l[0], c ? [c] : [])) first++
      if (t.length) any++
      kinds += new Set(t.map((x) => x.type)).size
    }
    r[name] = { lists, firstCanBeDone: first, anyCanBeDone: any, meanKindsToDo: Math.round((kinds / lists) * 100) / 100 }
  }
  return r
}

/** The hour the app's plans are read for: sleep in the evening, the others at any time. */
export const APP_HOUR = { sleep: 22 }
/** The lengths the app offers: the short one, and the three a plan can have. */
export const APP_MINUTES = [3, 5, 10, 15]
const GRADES = ['strong', 'moderate', 'emerging']
function appPack(sel, cat, head) {
  const plans = {}
  const types = new Set()
  // The sleep plan's chapters are played in the evening, so its lists are the brain's lists for that hour.
  const row = (fam, stage, minutes, p) => { const seen = new Set(); return sel.practicesFor({ need: fam, stage, n: 60, minutes, hour: APP_HOUR[fam], ...p }).list.filter((x) => sel.isTimed(x.type, p.conditions, minutes) && !seen.has(x.type) && seen.add(x.type)).map((x) => x.type) }
  for (const [plan, fam] of Object.entries(APP_PLANS)) {
    plans[plan] = { need: fam, stages: {} }
    const mine = new Set()
    for (const stage of [1, 2, 3]) {
      plans[plan].stages[stage] = {}
      for (const minutes of APP_MINUTES) {
        // What each health note takes away or brings in comes from the brain itself: the app filters, it does not decide.
        const asked = row(fam, stage, minutes, { healthAsked: true, conditions: [] }), before = row(fam, stage, minutes, { healthAsked: false, conditions: [] })
        const by = Object.fromEntries(Object.entries(APP_HEALTH).map(([note, c]) => [note, row(fam, stage, minutes, { healthAsked: true, conditions: [c] })]))
        plans[plan].stages[stage][minutes] = { asked, before, by }
        for (const t of [...asked, ...before, ...Object.values(by).flat()]) { types.add(t); mine.add(t) }
      }
    }
    // J532: the evidence grade of each kind of practice for this need, the best of its rows in the catalogue's map.
    // A kind the map has no row for under this need is 'emerging', the lowest: never a grade the catalogue does not give.
    const best = {}
    for (const [id, , grade] of cat.needMap[fam] || []) { const t = cat.practices[id]?.a; if (t && (!best[t] || GRADES.indexOf(grade) < GRADES.indexOf(best[t]))) best[t] = grade }
    plans[plan].evidence = Object.fromEntries([...mine].sort().map((t) => [t, best[t] || 'emerging']))
  }
  const practices = {}
  for (const t of [...types].sort()) {
    const T = TIMED6[t], A = cat.arch[t]
    // Not with these notes: the script's own list, or every practice of this kind is ruled out for the condition.
    const rows = Object.values(cat.practices).filter((P) => P.a === t && !P.pr && !P.o)
    const not = Object.entries(APP_HEALTH).filter(([, c]) => (TIMED_NOT6[t] || []).includes(c) || (rows.length > 0 && rows.every((P) => P.c.includes(c)))).map(([note]) => note)
    practices[t] = { name: T.name, what: A.wt, kind: A.m, minutes: T.minutes, steps: T.steps, once: ONCE.has(t) || ONCE_V6.has(t), moving: MOVING.has(t) || MOVING_V6.has(t), paced: !!T.paced, not, stop: STOP[A.m] || STOP.meaning }
  }
  return { ...head, note: 'For the app (design v19): the four plans, per stage and length, as ordered kinds of practice; scripts with their lines for each health note. Generated by brain-v6.mjs; do not edit.', shape: SHAPE, arc: ARC, health: APP_HEALTH, minutes: APP_MINUTES, open: OPEN, openMoving: OPEN_MOVING, close: CLOSE, plans, practices }
}

export function build(akps, safety, inputs) {
  const r5 = buildV5(akps, safety, inputs.v5)
  const cat = r5.cat
  const sel5 = brainV5(cat), sel = brainV6(cat), sel4 = brainV4(r5.r4.artifact)
  const head = { schema: SCHEMA, ref: 'J504', brainV5: r5.head.version, health: HEALTH_VERSION6, version: '' }
  // J532: the version is a hash of the pack's own content (with the version left empty), so a change to the selector's
  // logic that changes any list gives a new version, not only a change to the constants above.
  const pack = appPack(sel, cat, head)
  head.version = pack.version = sha(JSON.stringify(pack))
  const timedTypes = Object.keys(TIMED6).length
  // How often the first practice of a list can be done from the screen, v5's scripts against v6's.
  const cov = coverage({ ...sel, base5: (x, c) => sel5.practicesFor({ conditions: c }) && !!r5.timed.practices[x.type] && !(TIMED_NOT6[x.type] || []).some((k) => c.includes(k)) && r5.timed.practices[x.type].minutes[0] <= x.minutes }, cat)
  const arc = arcHarness(sel, cat, sel4)
  const s5 = scoreHealth6(inputs.bank5)
  const harness = { ...head, note: 'Brain v6 against brain v5 on the same catalogue. Check-in answers in the arc walks follow fixed patterns (SCENARIOS), not people.', timedTypes: { v5: Object.keys(r5.timed.practices).length, v6: timedTypes, of: Object.keys(cat.arch).length }, coverage: cov, arc: arc.totals, health: { ...HEALTH_FINAL6, bank5now: { right: s5.right, found: s5.conditionsFound, falseAnswers: s5.falseAnswers } } }
  const timed = { ...head, note: 'The 29 scripts brain v6 adds (brain-v6-timed.mjs). Brain v5’s 29 stay in graph/brain-v5/timed-practices.json.', not: TIMED_NOT6, once: [...ONCE_V6], moving: [...MOVING_V6], practices: TIMED_V6 }
  const sample = Object.fromEntries(Object.keys(cat.needMap).map((fam) => [fam, walk(sel, { need: fam, conditions: [], healthAsked: true, minutes: 10 }, 'gets lighter', 9).rows.filter(Boolean).map((c) => ({ n: c.n, name: c.name, minutes: c.minutes, kind: c.kind, why: c.why }))]))
  const arcFile = { ...head, note: 'The StateFlip arc (brain-v6-arc.mjs). Every size is ours and awaits the clinical lead. `firstNine` = the first nine chapters for each need, no health notes, ten minutes, answers getting lighter.', arc: ARC, shape: SHAPE, scenarios: Object.keys(SCENARIOS), people: arc.people, firstNine: sample }
  const changes = { ...head, health: HEALTH_FINAL6, timedAdded: Object.keys(TIMED_V6), notTimed: Object.keys(cat.arch).filter((a) => !TIMED6[a]), arc: ARC, appPlans: APP_PLANS, appHealth: APP_HEALTH }
  return { head, r5, cat, sel, timed, arcFile, changes, harness, pack }
}
const j = (x) => `${JSON.stringify(x, null, 1)}\n`
export const serialize = (r) => ({ timed: j(r.timed), arc: j(r.arcFile), changes: j(r.changes), harness: j(r.harness), pack: `${JSON.stringify(r.pack)}\n` })
export { timeline6 }

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const { createServer } = await import('vite')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom' })
  let akps, safety
  try { akps = (await server.ssrLoadModule('/src/admin/data/akps.ts')).akps(); safety = await server.ssrLoadModule('/src/admin/data/safetyScreen.ts') } finally { await server.close() }
  const r = build(akps, safety, loadInputs()), out = serialize(r)
  console.log(`brain v6 ${r.head.version}`)
  console.log(JSON.stringify({ timedTypes: r.harness.timedTypes, coverage: r.harness.coverage, arc: r.harness.arc, bank5: r.harness.health.bank5now }, null, 1))
  if (process.argv.includes('--check')) { const bad = Object.keys(out).filter((k) => !existsSync(FILES[k]) || readFileSync(FILES[k], 'utf8') !== out[k]); console.log(bad.length ? `brain v6: DIFFERS (${bad})` : 'brain v6: files are current'); if (bad.length) process.exit(1) }
  if (process.argv.includes('--write')) { mkdirSync(DIR, { recursive: true }); for (const k in out) writeFileSync(FILES[k], out[k]) }
}
