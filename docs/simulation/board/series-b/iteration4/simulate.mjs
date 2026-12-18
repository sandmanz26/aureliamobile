// Simulation board, Iteration 4th (J419 / U312). ONE change against Iteration 3rd: a far larger AKP pool. The lead
// practice of each chapter is chosen by the learning loop (Thompson sampling, lead-only credit, minus × 2, plus × 1)
// from every Wellness practice of the 4,058-AKP catalogue that serves the person's StateFlip area and the chapter's
// stage (POOL below), instead of from the plan's own two to four leads for that stage (Iteration 3rd's choosing arm).
// Control: Iteration 3rd's choosing arm (the plan's own leads), same reality (Iteration 3rd's: life events, how people
// answer, the five changes), same 20 seeds. Hidden responsiveness per person and AKP: the same seeded rule as before
// (A-resp, learningLoop.ts `responsiveness`, U308), defined for every AKP id before this pool was looked at.
// The improvement test was written down on Iteration 3rd's Next tab before this file existed (IMPROVEMENT_4 in
// src/admin/data/simulation/nextIteration.ts) and is applied here unchanged.
// If 4th does not improve: ONE principled fix, justified by the diagnosis (FIX below), and the run is repeated.
// U313 (J420, the product owner: "Iteration 4th should be one iteration, not two"): both attempts are ONE iteration.
// This file runs attempt 1 (the wide pool) and attempt 2 (the wide pool with the fix, the final one) and writes one
// file: attempt 2 is the run the board shows; attempt 1's test, diagnosis and headline numbers sit in
// `iteration.attempts` (shown behind a disclosure in Changes). Until U313 they were two files and two picker entries
// ("Iteration 4th" and "Iteration 4th (rerun)").
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/iteration4/simulate.mjs [--check] [--pools [--fix]]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
// FIXED is a let: the run below does attempt 1 (false) and then attempt 2 (true). `--pools --fix` prints the shortlist.
let FIXED = process.argv.includes('--pools') && process.argv.includes('--fix')
const outDir = here
const target = resolve(root, 'src/admin/data/simulation/seriesB-iteration4.json')
const vtarget = resolve(root, 'src/admin/data/simulation/seriesB-iteration4-variant.json')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
const { IMPROVEMENT_4 } = await server.ssrLoadModule('/src/admin/data/simulation/nextIteration.ts')
const { signTest, median } = await server.ssrLoadModule('/src/admin/data/simulation/learning.ts')
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
await server.close()

const r3 = (x) => Math.round(x * 1000) / 1000
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
// Iteration 3rd's product and reality (its "our rules + life events"), unchanged.
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }

/* ---------- the pool (defined before any 4th result was looked at) ----------
 * A candidate for a chapter: a Wellness practice (family script, function Wellness) of the catalogue, not dormant in
 * AKP 3.0, not marked unfit for the StateFlip (flipPlans.ts UNFIT), that serves the person's StateFlip AREA (any
 * StateFlip with the same prefix: SF-PHY for sleep, SF-EMO for stress, anxiety and low mood; the catalogue tags too few
 * AKPs with the exact StateFlip to choose from) and whose layer fits the chapter's STAGE (STAGE_LAYERS: the practice
 * layers; the writing-guidance layers are left out). The plan's own leads for that stage are always in it. */
const STAGE_LAYERS = {
  mood: ['Concepts', 'Techniques', 'Moods', 'Elements'],
  habit: ['Methods (habits)', 'Frameworks', 'PathAtlas methods'],
  skill: ['Skills', 'States', 'PathAtlas frameworks'],
}
const FAM = { script: 'Script' }
const EVIDENCE_RANK = { 'evidence-backed': 0, 'practice-based': 1, draft: 2 }
const TIER_RANK = { core: 0, extended: 1 }
const catalogue = akps().filter((a) => a.family === 'script' && a.uFunction === 'Wellness')
const meta = (a) => { const r = akp3ByLegacy(a.id); return { id: a.id, name: a.name, family: a.family, dim: 'Script', tier: r?.tier ?? 'extended', evidence: r?.evidence ?? 'draft', chapters: r?.chapters ?? 0, flips: a.flips.length } }
const poolCache = new Map()
function poolFor(plan, layer) {
  const key = `${plan.key}|${layer}`
  if (poolCache.has(key)) return poolCache.get(key)
  const area = plan.flip.split('-').slice(0, 2).join('-')
  const own = [...new Set(plan.chapters.filter((c) => c.layer === layer).map((c) => c.lead))].map((l) => plan.leadAkps[l]).filter(Boolean)
  const wide = catalogue.filter((a) => STAGE_LAYERS[layer].includes(a.layer) && a.flips.some((f) => f.startsWith(area)) && !UNFIT[plan.flip]?.[a.id] && (akp3ByLegacy(a.id)?.tier ?? 'extended') !== 'dormant')
  const seen = new Set()
  const out = [...own.map((x) => ({ ...meta(catalogue.find((a) => a.id === x.id) ?? { id: x.id, name: x.name, family: 'script', flips: [] }), own: true })), ...wide.map((a) => ({ ...meta(a), own: false }))].filter((x) => !seen.has(x.id) && seen.add(x.id))
  poolCache.set(key, out)
  return out
}
/* ---------- the fix (only with --fix; chosen after the diagnosis of the first run, see the README) ----------
 * Shortlist before the bandit, by a prior that reads no outcome: the plan's own leads, then the rest ranked by AKP 3.0
 * evidence (evidence-backed, practice-based, draft), tier (core, extended), planned chapters (more first) and
 * specialism (fewer StateFlips first), id on a tie; cut to SHORTLIST. SHORTLIST comes from the exploration budget: a
 * stage has on average CHAPTERS_PER_STAGE chapters per person and 10 people share the weights, so each candidate can be
 * tried TRIES_EACH times only if the list has at most 10 × CHAPTERS_PER_STAGE ÷ TRIES_EACH ÷ (pools sharing the area)
 * entries (computed below from the plans, not from any result). */
const TRIES_EACH = 3
const byPrior = (a, b) => (b.own - a.own) || (EVIDENCE_RANK[a.evidence] - EVIDENCE_RANK[b.evidence]) || (TIER_RANK[a.tier] - TIER_RANK[b.tier]) || (b.chapters - a.chapters) || (a.flips - b.flips) || a.id.localeCompare(b.id)
const stageChapters = (() => { const xs = E.PERSONAS.flatMap((P) => { const pl = E.PLANS[E.shapeKey(E.BAD_STATES[P.id])]; return Object.keys(STAGE_LAYERS).map((l) => pl.chapters.filter((c) => c.layer === l).length).filter((n) => n > 0) }); return xs.reduce((a, b) => a + b, 0) / xs.length })()
const areaPeople = (() => { const t = {}; for (const P of E.PERSONAS) { const a = E.PLANS[E.shapeKey(E.BAD_STATES[P.id])].flip.split('-').slice(0, 2).join('-'); t[a] = (t[a] ?? 0) + 1 } return t })()
const SHORTLIST = Math.max(3, Math.floor((Math.min(...Object.values(areaPeople)) * stageChapters) / TRIES_EACH))
const pool = (P, plan, c) => { const all = poolFor(plan, c.layer); return FIXED ? [...all].sort(byPrior).slice(0, SHORTLIST) : all }
const setLabel = () => { pool.label = FIXED ? `shortlist of ${SHORTLIST} by evidence prior, from the wide pool` : 'every Wellness practice serving the StateFlip area and the stage' }
setLabel()

const poolStats = () => {
  const rows = []
  for (const k of [...new Set(E.PERSONAS.map((P) => E.shapeKey(E.BAD_STATES[P.id])))]) {
    const plan = E.PLANS[k]
    for (const l of Object.keys(STAGE_LAYERS)) {
      if (!plan.chapters.some((c) => c.layer === l)) continue
      const all = poolFor(plan, l)
      const used = FIXED ? [...all].sort(byPrior).slice(0, SHORTLIST) : all
      const tally = (f) => used.reduce((t, x) => ((t[x[f]] = (t[x[f]] ?? 0) + 1), t), {})
      rows.push({ plan: k, stage: l, size: used.length, own: used.filter((x) => x.own).length, tiers: tally('tier'), evidence: tally('evidence') })
    }
  }
  const ids = new Set(rows.flatMap((r) => { const plan = E.PLANS[r.plan]; const all = poolFor(plan, r.stage); return (FIXED ? [...all].sort(byPrior).slice(0, SHORTLIST) : all).map((x) => x.id) }))
  return { rows, distinct: ids.size, catalogue: 4058, wellnessScript: catalogue.length, stageLayers: STAGE_LAYERS, rule: pool.label, ...(FIXED ? { shortlist: SHORTLIST, triesEach: TRIES_EACH, stageChapters: r3(stageChapters), areaPeople } : {}) }
}
if (process.argv.includes('--pools')) { console.log(JSON.stringify(poolStats(), null, 1)); process.exit(0) }

/* ---------- arms ---------- */
// One arm = 10 people in list order, one shared learner (as the variant always did), choosing the lead by Thompson
// sampling. `wide` = this iteration's pool; otherwise the plan's own leads (Iteration 3rd's choosing arm).
function arm(wide, reality) {
  E.setMode(THIRD)
  const { L, run1 } = E.lab({ choose: true, reality, pool: wide ? pool : null })
  const ps = E.PERSONAS.map((P) => {
    const b = E.BAD_STATES[P.id]
    const plan = E.PLANS[E.shapeKey(b)]
    const base = E.persona(P, true)
    const r = run1(P, plan, E.dataOf(P, b))
    return { ...base, ...r }
  })
  E.setMode(OFF)
  return { ps, L }
}
const pickStats = (ps) => {
  let n = 0, chosen = 0, random = 0, top = 0, rtop = 0, explored = 0, first = 0, size = 0
  const tried = new Map()
  for (const p of ps) for (const c of p.chapters) {
    const x = c.choice
    if (!x || !x.pick) continue
    const ids = x.pool ?? x.cands.map((k) => k.id)
    if (ids.length < 2) continue
    const rs = ids.map((id) => E.respOf(p, id))
    const r = E.respOf(p, x.pick)
    n++; size += ids.length
    chosen += r; random += rs.reduce((a, b) => a + b, 0) / rs.length
    if (r === Math.max(...rs)) top++
    rtop += 1 / rs.length
    if (x.explored) explored++
    if (!tried.has(x.pick)) first++
    tried.set(x.pick, (tried.get(x.pick) ?? 0) + 1)
  }
  const m = (v) => (n ? r3(v / n) : 0)
  return { choices: n, chosen: m(chosen), random: m(random), topShare: m(top), randomTopShare: m(rtop), explored: m(explored), firstTries: m(first), poolMean: m(size), tried: tried.size }
}
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  let checks = 0, better = 0, felt = 0, tAsk = 0, tOk = 0, fired = 0, seen = 0
  for (const p of ps) for (const c of p.chapters) {
    for (const x of c.data?.decisions ?? []) if (x.type === 'insight') { fired++; if (x.shown) seen++ }
    for (const e of c.log) {
      if (e.ui === 'typed' && e.reply && e.reply.kind !== 'n/a') { tAsk++; if (e.reply.kind !== 'none') tOk++ }
      if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged')) { const f = e.checkin.felt ?? e.checkin; checks++; if (f.after > f.before) better++; if (c.play.ok) felt += f.after - f.before }
    }
  }
  const distinct = new Set(ps.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id).filter(Boolean))).size
  const leadResp = (() => { const xs = ps.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => E.respOf(p, c.akps.find((k) => k.src === 'lead')?.id ?? ''))); return xs.length ? r3(xs.reduce((a, b) => a + b, 0) / xs.length) : 0 })()
  return {
    flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played,
    insightsFired: fired, insightsSeen: seen, typedAsked: tAsk, typedAnswered: tOk, checkins: checks, felt: checks ? r3(better / checks) : null,
    goal: s.goal, uplift: s.uplift, feltUplift: felt, usd: s.usd, perDollar: s.density.perDollar === null ? null : r3(s.density.perDollar), brier: s.brier, velocity: s.velocity.goal,
    distinct, leadResp, ...pickStats(ps),
  }
}
const people = (a, b) => a.map((p, i) => {
  const q = b[i]
  const one = (x) => ({ outcome: x.end.outcome, ch: x.end.ch, played: x.chapters.filter((c) => c.play.ok).length, seen: x.chapters.reduce((t, c) => t + (c.data?.decisions ?? []).filter((d) => d.type === 'insight' && d.shown).length, 0), fired: x.chapters.reduce((t, c) => t + (c.data?.decisions ?? []).filter((d) => d.type === 'insight').length, 0), distinct: new Set(x.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id)).size })
  return { id: p.id, name: p.name, first: one(p), second: one(q) }
})
const sameEnds = (a, b) => a.every((p, i) => JSON.stringify(p.end) === JSON.stringify(b[i].end) && JSON.stringify(p.chapters.map((c) => [c.play.ok, c.play.attempts.length])) === JSON.stringify(b[i].chapters.map((c) => [c.play.ok, c.play.attempts.length])))

// U313 (J420): paired = the same people on the same days with the same life events, data-source signals and rolls. The
// first chapter comes before the change can act, so its life events and the signals the brain used must match person by
// person (checked under every seed).
const firstKey = (p) => JSON.stringify([p.chapters[0]?.n, p.chapters[0]?.life ?? null, p.chapters[0]?.data?.used ?? null, p.chapters[0]?.data?.day ?? null])
const assertPaired = (a, b, where) => a.forEach((p, i) => { if (firstKey(p) !== firstKey(b[i])) throw new Error(`not paired: ${where} ${p.id}`) })
const fmt = (t, unit = '') => `better in ${t.better}, worse in ${t.worse}, median ${t.median > 0 ? '+' : ''}${t.median}${unit}, p ${t.p}`
const diag = (ps, L) => {
  const st = pickStats(ps)
  const ws = L.akps.all()
  return { ...st, weights: ws.length, settled: ws.filter((w) => w.n >= 3).length, onePick: ws.filter((w) => w.n <= 1).length }
}

/** One attempt: the wide pool (attempt 1) or the wide pool with the fix (attempt 2). */
function attempt(fixed) {
  FIXED = fixed
  setLabel()
  E.setSeed('iter1')
  const runs = { control: arm(false, false), fourth: arm(true, false), controlA: arm(false, true), fourthA: arm(true, true) }
  if (!sameEnds(third, runs.fourth.ps) || !sameEnds(third, runs.control.ps)) throw new Error('null check failed: under our rules no rule reads which AKP leads, so choosing must not move a play or an end')
  console.log(`attempt ${fixed ? 2 : 1}: null check: as our rules are, choosing from the ${fixed ? 'shortlist' : 'wide pool'} ends exactly like Iteration 3rd for all 10 people`)
  /* ---------- 20 seeds (the count the power check adopted, J420: ../power/) ---------- */
  const rows = []
  for (const seed of E.SEEDS) {
    E.setSeed(seed)
    const t = (() => { E.setMode(THIRD); const ps = E.PERSONAS.map((P) => E.persona(P, true)); E.setMode(OFF); return ps })()
    const c0 = arm(false, false).ps, f0 = arm(true, false).ps
    if (!sameEnds(t, f0)) throw new Error(`null check failed under seed ${seed}`)
    const cA = arm(false, true).ps, fA = arm(true, true).ps
    assertPaired(c0, f0, seed); assertPaired(cA, fA, seed)
    rows.push({ seed, asIs: { first: measure(c0), second: measure(f0) }, assumed: { first: measure(cA), second: measure(fA) } })
  }
  E.setSeed('iter1')
  /* ---------- the improvement test, exactly as written before the run ---------- */
  const diffs = (get) => rows.map((r) => r3(get(r.assumed.second) - get(r.assumed.first)))
  const tally = (ds, up = true) => { const b = ds.filter((d) => (up ? d > 0 : d < 0)).length, w = ds.filter((d) => (up ? d < 0 : d > 0)).length; return { better: b, worse: w, median: median(ds), p: signTest(b, w) } }
  const g = tally(diffs((m) => m.goal)), u = tally(diffs((m) => m.uplift)), fl = tally(diffs((m) => m.flip)), ca = tally(diffs((m) => m.care), false)
  const checks = [
    { id: 'goal', label: 'Goal score up', ok: g.better > g.worse && g.median > 0 && g.p < IMPROVEMENT_4.p, detail: fmt(g) },
    { id: 'uplift', label: 'Mood uplift up', ok: u.better > u.worse && u.median > 0 && u.p < IMPROVEMENT_4.p, detail: fmt(u, ' pts') },
    { id: 'flip', label: 'StateFlips not worse', ok: median(diffs((m) => m.flip)) >= 0, detail: `median Δ ${median(diffs((m) => m.flip))} (more in ${fl.better}, fewer in ${fl.worse})` },
    { id: 'care', label: 'Safety pauses not up', ok: median(diffs((m) => m.care)) <= 0, detail: `median Δ ${median(diffs((m) => m.care))} (fewer in ${ca.better}, more in ${ca.worse})` },
  ]
  const improvement = { rule: IMPROVEMENT_4.rule, written: IMPROVEMENT_4.written, checks, improved: checks.every((c) => c.ok), reality: 'assumed' }
  // U313: the same test with the pre-registered measurement correction (felt uplift), the board's verdict rule.
  const corrected = V.judge(rows.map((r) => r.assumed))
  console.log(`attempt ${fixed ? 2 : 1}: improvement`, improvement.improved, checks.map((c) => `${c.id}:${c.ok} (${c.detail})`).join(' | '), '| corrected', corrected.verdict)
  const diagnosis = { control: diag(runs.controlA.ps, runs.controlA.L), fourth: diag(runs.fourthA.ps, runs.fourthA.L) }
  return { runs, rows, improvement, corrected: { verdict: corrected.verdict, improved: corrected.improved }, diagnosis, pool: poolStats() }
}

E.setSeed('iter1')
const third = (() => { E.setMode(THIRD); const ps = E.PERSONAS.map((P) => E.persona(P, true)); E.setMode(OFF); return ps })()
const first = attempt(false)
const final = attempt(true)
const CHANGE1 = 'The lead practice of each chapter is chosen by the learning loop from every Wellness practice of the catalogue that serves the person’s StateFlip area and the chapter’s stage, instead of the plan’s own two to four leads for that stage.'
const CHANGE2 = `Iteration 4th’s one change (choose the lead from far more of the catalogue) with one fix after its first attempt’s diagnosis: the bandit chooses from a shortlist of ${SHORTLIST} per stage (the plan’s own leads first, then by AKP 3.0 evidence, tier, planned chapters and specialism), sized so each candidate can be tried about ${TRIES_EACH} times.`

/* ---------- the learned-weights variant file (Learning tab): playbook control vs the final pool, lead-only and equal split ---------- */
E.setMode(THIRD)
const variant = E.buildVariant(third, { pool, extra: true })
E.setMode(OFF)
variant.generated = 'Iteration 4th (attempt 2, final) · learned-weights variant over the shortlisted pool (U312, one file since U313), seed "iter1", deterministic'
const vjson = JSON.stringify(variant)

/* ---------- the file the board reads: the final attempt as our rules are (null check: same ends as 3rd) ---------- */
const third3 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration3.json'), 'utf8'))
const runs = final.runs
const main = runs.fourth.ps
const out = {
  ...third3,
  generated: 'Iteration 4th (one change: a far larger AKP pool; attempt 2 with the fix is the run shown, attempt 1 kept in iteration.attempts), seed "iter1", deterministic',
  byUi: E.tally(main),
  personas: main,
  iteration: {
    n: 4,
    baseline: 'series-b-iteration-3',
    change: CHANGE2,
    realityLabels: { asIs: 'Our rules (3rd’s reality)', assumed: '+ assumption A-resp' },
    defaultReality: 'assumed',
    assumption: { id: 'A-resp', set: '18 Dec 2026 for U308, the same rule for every AKP id; not tuned', note: 'Each person reacts to each lead AKP with a fixed r in −1…+1 (half shared by everyone, half their own, seeded): +1.5 × r to that chapter’s mood lift and +0.08 × r to the next play chance. Hidden from the brain. The only reality in which which AKP leads can matter.' },
    assumptions: [{ id: 'A-life', set: 'Iteration 3rd', note: 'Iteration 3rd’s life events, unchanged.' }, { id: 'A-voice', set: 'Iteration 3rd', note: 'How people answer, unchanged.' }],
    asIs: { first: measure(runs.control.ps), second: measure(runs.fourth.ps), people: people(runs.control.ps, runs.fourth.ps), note: 'As our rules are no rule reads which AKP leads a chapter: every play and end is the same as Iteration 3rd (checked under all 20 seeds); only the AKPs differ.' },
    assumed: { first: measure(runs.controlA.ps), second: measure(runs.fourthA.ps), people: people(runs.controlA.ps, runs.fourthA.ps), note: 'Under A-resp: control = Iteration 3rd’s choosing arm (the plan’s own leads), this iteration = the shortlisted wider pool; same learner, credit, seeds and reality.' },
    seeds: { seeds: E.SEEDS, note: 'Each seed re-draws every roll, the hidden responsiveness and the Thompson draws; people, plans, pools and rules are the same. The null check passed under every seed; control and iteration are paired (same first mood before for every person).', rows: final.rows },
    improvement: final.improvement,
    diagnosis: final.diagnosis,
    pool: final.pool,
    attempts: [
      { n: 1, label: 'Attempt 1', change: CHANGE1, improvement: first.improvement, corrected: first.corrected, diagnosis: first.diagnosis, pool: first.pool, assumed: { first: measure(first.runs.controlA.ps), second: measure(first.runs.fourthA.ps) }, fix: `Fix after its diagnosis: a shortlist of ${SHORTLIST} per stage before the bandit` },
      { n: 2, label: 'Attempt 2 (final)', change: CHANGE2, improvement: final.improvement, corrected: final.corrected, final: true },
    ],
    life: third3.iteration.life,
    variant: { same: false, note: 'The Learning tab’s variant here is the playbook control against the shortlisted wider pool (lead-only and equal split), under Iteration 3rd’s reality.' },
  },
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json, vsame = readFileSync(vtarget, 'utf8') === vjson
  console.log(same ? 'check: identical to seriesB-iteration4.json' : 'check: DIFFERS from seriesB-iteration4.json')
  console.log(vsame ? 'check: identical to seriesB-iteration4-variant.json' : 'check: DIFFERS from seriesB-iteration4-variant.json')
  process.exit(same && vsame ? 0 : 1)
}
mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'sim.json'), json)
writeFileSync(target, json)
writeFileSync(resolve(outDir, 'variant.json'), vjson)
writeFileSync(vtarget, vjson)
const show = (m) => `${m.flip}/${m.care}/${m.drop} played ${m.played} goal ${m.goal} uplift ${m.uplift} felt ${m.feltUplift} $${m.usd} per$ ${m.perDollar} distinct ${m.distinct} pool ${m.poolMean} picks ${m.chosen} vs ${m.random} top ${m.topShare}/${m.randomTopShare}`
for (const k of ['asIs', 'assumed']) for (const a of ['first', 'second']) console.log(k.padEnd(8), a.padEnd(7), show(out.iteration[k][a]))
console.log('attempt 1 assumed', show(out.iteration.attempts[0].assumed.second))
console.log('bytes', json.length, 'variant bytes', vjson.length)
