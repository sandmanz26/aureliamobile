// Template "attempt-vs-best" (J444): one attempt against the current best product, on fresh DISCOVERY seeds and then on
// fresh CONFIRMATION seeds (N from the attempt's own power check), judged by its pre-registered rule in its pre-registered
// reality; the other reality reported beside it as the null check; a registered assumption's sensitivity reading on the
// discovery seeds when the config names one. "Good" = Better on both sets. This is the 7th's and the 8th's generator
// (../../iteration7/simulate.mjs, ../../iteration8/simulate.mjs) made config-driven: both regenerate byte for byte from
// ../configs/7a1.mjs and ../configs/8a1.mjs. A new iteration of this shape is a config, not a new generator.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT, SERIES } from '../engine.mjs'
import { resolveProduct } from '../products.mjs'
import { makeArms } from '../arms.mjs'
import { mapSeeds } from '../parallel.mjs'
import { pick } from '../registry.mjs'
import { COACH } from '../coach/index.mjs'

const r3 = (x) => Math.round(x * 1000) / 1000
const SIM = resolve(ROOT, 'src/admin/data/simulation')
export const targetOf = (cfg) => resolve(SIM, `seriesB-iteration${cfg.key}.json`)
export const docTargetOf = (cfg) => resolve(SERIES, cfg.folder, `sim-a${cfg.attempt}.json`)
const psychOf = (cfg) => (cfg.psych ? [{ psych: cfg.psych }] : [])
const productsOf = (cfg, configs) => ({ base: resolveProduct(configs[cfg.baseline].product, cfg.world, ...psychOf(cfg)), attempt: resolveProduct(cfg.product, cfg.world, ...psychOf(cfg)) })

/* ---------- per seed (runs on a worker) ---------- */
let armsCache = null
function armsFor(L, args) {
  const key = JSON.stringify(args.products)
  if (armsCache?.key !== key) armsCache = { key, M: makeArms(L, { base: resolveProduct(...args.products.base), attempt: resolveProduct(...args.products.attempt) }) }
  return armsCache.M
}
/** What the 5th's way back and attempt 2 add to the measures (as 5th attempt 2's generator), and the pause rate. */
const extra = (ps) => {
  let way = 0, wayOk = 0, moved = 0
  for (const p of ps) { for (const c of p.chapters) if (c.wayBack) { way++; if (c.wayBack.played) wayOk++ } moved += p.chapters.filter((c) => c.oneADay).length }
  return { wayBacks: way, wayBackPlayed: wayOk, movedDays: moved, pauseRate: null }
}
const measureWith = (C) => (ps) => { const m = C.measure(ps, extra); m.pauseRate = m.played ? r3(m.care / m.played) : 0; return m }
/** As our rules are, an attempt that only changes which practice leads must end exactly as the baseline. */
const OUTCOME = (ps) => JSON.stringify(ps.map((p) => [p.end, p.chapters.map((c) => [c.n, c.play.ok, c.play.attempts.map((x) => x.day), c.log.filter((e) => e.checkin).map((e) => e.checkin.felt ?? [e.checkin.before, e.checkin.after])])]))
let third3 = null
export function seedTask(L, { seed, withNeeds }, args) {
  const { E, C, FN, UN } = L
  const M = armsFor(L, args)
  const measure = measureWith(C)
  E.setSeed(seed)
  const b0 = M.base(false), t0 = M.attempt(false), bA = M.base(true), tA = M.attempt(true)
  C.assertPaired(b0, t0, seed); C.assertPaired(bA, tA, seed)
  let nullOk = 0
  if (args.nullCheck) { if (OUTCOME(b0) !== OUTCOME(t0)) throw new Error(`null check failed at ${seed}: as our rules are the attempt changed an outcome`); nullOk = 1 }
  const row = { seed, asIs: { first: measure(b0), second: measure(t0) }, assumed: { first: measure(bA), second: measure(tA) } }
  const out = { row, nullOk }
  if (withNeeds && args.sensitivity) out.zero = { seed, first: row.assumed.first, second: measure(M.attempt(true, args.sensitivity.options)) }
  if (withNeeds) { third3 ??= JSON.parse(readFileSync(resolve(SIM, 'seriesB-iteration3.json'), 'utf8')); out.needs = C.needsOf(FN, UN, third3, t0) }
  return out
}

/* ---------- the whole run (main process) ---------- */
/** Every seed a committed iteration, power file or the A/A null study used (a new run's seeds must be none of them). */
export function usedSeeds(E, exceptKey) {
  const used = new Set()
  for (const f of readdirSync(SIM)) {
    const m = /^seriesB-iteration(\w+)\.json$/.exec(f)
    if (m && m[1] !== exceptKey) { const it = JSON.parse(readFileSync(resolve(SIM, f), 'utf8')).iteration; for (const s of [...(it?.seeds?.seeds ?? []), ...(it?.confirmation?.seeds ?? [])]) used.add(s) }
    const q = /^seriesB-power(\w+)\.json$/.exec(f)
    if (q && q[1] !== exceptKey) for (const r of JSON.parse(readFileSync(resolve(SIM, f), 'utf8')).rows ?? []) if (r.seed) used.add(r.seed)
  }
  for (const r of JSON.parse(readFileSync(resolve(SERIES, 'power/aa-null.json'), 'utf8')).rows) used.add(r.seed)
  for (const s of E.SEEDS) used.add(s)
  return used
}

export async function run(cfg, configs, Lp, { workers, log = console.log } = {}) {
  // A dry run (configs/dry-run.mjs) has no pre-registration, power check or verdict to keep: its seeds are named in it.
  const dry = !!cfg.dry
  const PRE = dry
    ? { reality: { judged: 'assumed', asIs: 'reported beside it as the null check' }, seeds: { discovery: `${cfg.seeds.discovery}-001`, confirmation: `${cfg.seeds.confirmation}-001` }, treatment: {}, rule: {} }
    : JSON.parse(readFileSync(resolve(SERIES, `prereg/${cfg.prereg}.json`), 'utf8'))
  const products = productsOf(cfg, configs)
  const P = products.attempt
  if (cfg.rule !== 'v3.1') throw new Error('the attempt template judges by rule v3.1')
  const POWER = dry ? { adopted: cfg.seeds.n, rows: [], table: {}, underpowered: false, effect: null } : JSON.parse(readFileSync(resolve(SIM, `seriesB-power${cfg.key}.json`), 'utf8'))
  const N = POWER.adopted
  const seedsOf = (pre) => Array.from({ length: N }, (_, i) => `${pre}-${String(i + 1).padStart(3, '0')}`)
  const DISC = seedsOf(/^(\S+?)-001/.exec(PRE.seeds.discovery)[1]), CONF = seedsOf(/^(\S+?)-001/.exec(PRE.seeds.confirmation)[1])
  const judged = PRE.reality.judged
  const other = judged === 'assumed' ? 'asIs' : 'assumed'
  const args = {
    products: { base: [configs[cfg.baseline].product, cfg.world, ...psychOf(cfg)], attempt: [cfg.product, cfg.world, ...psychOf(cfg)] },
    nullCheck: !!PRE.reality.asIs?.startsWith('reported beside it as the null check'),
    sensitivity: cfg.sensitivity ?? null,
  }
  const items = [...DISC.map((seed) => ({ seed, withNeeds: true })), ...CONF.map((seed) => ({ seed, withNeeds: false }))]
  // The seeds start on the workers while this process loads its own engine (for the checks and the board's seed).
  const t0 = Date.now()
  const pending = mapSeeds({ task: 'templates/attempt-vs-best.mjs', fn: 'seedTask', items, args, workers })
  const L = await Lp
  const { E, C, V, PL3, W, assertNoDiagnosis } = L
  // The pre-registered constants must be the ones the code uses.
  if (!dry && (PRE.rule.careGuard !== V.RULE3_1.careGuard || PRE.rule.alpha !== V.RULE3_1.p || PRE.rule.moodMargin !== V.RULE3_1.moodMargin)) throw new Error('rule v3.1 differs from the pre-registration')
  if (!dry && P.learner === 'L-v3' && PRE.treatment.learner?.OPTIMISM !== PL3.OPTIMISM) throw new Error('L-v3 differs from the pre-registration')
  if (!dry && P.cohorts !== (PRE.treatment.cohorts ?? 0)) throw new Error('the earlier cohorts differ from the pre-registration')
  if (!dry) { const used = usedSeeds(E, cfg.key); if ([...DISC, ...CONF].some((s) => used.has(s) || POWER.rows.some((r) => r.seed === s))) throw new Error('seeds must be fresh') }
  const res = await pending
  log(`seeds: ${items.length} in ${((Date.now() - t0) / 1000).toFixed(1)} s on ${workers} worker(s)`)
  const setOf = (xs) => ({ rows: xs.map((x) => x.row), nullOk: xs.reduce((t, x) => t + x.nullOk, 0), zero: xs.filter((x) => x.zero).map((x) => x.zero), needs: { feature: xs.filter((x) => x.needs).map((x) => x.needs.feature), ui: xs.filter((x) => x.needs).map((x) => x.needs.ui) } })
  const disc = setOf(res.slice(0, DISC.length)), conf = setOf(res.slice(DISC.length))
  const J = V.judge31(disc.rows.map((r) => r[judged])), JO = V.judge31(disc.rows.map((r) => r[other]))
  const JC = V.judge31(conf.rows.map((r) => r[judged])), JCO = V.judge31(conf.rows.map((r) => r[other]))
  const line = (j) => `${j.verdict} · ${j.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ''}`).join(' | ')}`
  log(`discovery (${N} seeds, ${judged}): ${line(J)} · ${other}: ${JO.verdict}`)
  log(`confirmation (${N} seeds, ${judged}): ${line(JC)} · ${other}: ${JCO.verdict}`)
  const JZ = disc.zero.length ? V.judge31(disc.zero) : null
  if (JZ) log(`sensitivity (${cfg.sensitivity.assumption} at zero, discovery, A-resp; reported, never judged): ${line(JZ)}`)
  const good = J.improved && JC.improved
  log(`good (Better on discovery AND confirmation): ${good}`)

  /* seed iter1: the run the board shows (the attempt as our rules are, the board's convention) */
  const M = makeArms(L, products)
  const measure = measureWith(C)
  E.setSeed('iter1')
  const run1 = { base: M.base(false), attempt: M.attempt(false), baseA: M.base(true), attemptA: M.attempt(true) }
  let guarded = 0
  for (const p of run1.attempt) for (const c of p.chapters) for (const x of c.reminders) { assertNoDiagnosis(x.text); guarded++ }
  const main = run1.attempt
  const third = JSON.parse(readFileSync(resolve(SIM, 'seriesB-iteration3.json'), 'utf8'))
  const totals = (rows, k) => Object.fromEntries(['first', 'second'].map((a) => [a, Object.fromEntries(['played', 'flip', 'care', 'drop', 'usd'].map((f) => [f, r3(rows.reduce((t, r) => t + r[k][a][f], 0))]))]))
  const verdictOf = (j) => ({ verdict: j.verdict, improved: j.improved, checks: j.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, worse: !!c.worse, held: c.held, t: C.tl(c.t), pAdj: c.pAdj })) })
  const T = cfg.text
  const learner = pick(COACH, P.mods.find((m) => m.coachKind === 'learner').id).record
  const out = {
    ...third,
    generated: `${cfg.label} (${cfg.change}) against ${T.against}, seed "iter1", deterministic`,
    coverage: E.out.coverage.map((c) => ({ ...c, reached: main.filter((p) => p.chapters.some((ch) => ch.log.some((e) => E.reaches(e, c.id)))).map((p) => p.id) })),
    byUi: E.tally(main),
    personas: main,
    iteration: {
      n: cfg.n,
      attempt: cfg.attempt,
      rule: { version: 3, careGuard: 'rate', attempt: cfg.attempt },
      baseline: configs[cfg.baseline].id,
      change: cfg.change,
      realityLabels: { asIs: 'Our rules (3rd’s reality)', assumed: '+ assumption A-resp' },
      defaultReality: judged,
      assumption: { id: 'A-resp', set: '18 Dec 2026 for U308; not tuned (registry: docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json)', note: judged === 'assumed' ? T.judgedNote : 'Reported beside the verdict, not judged.' },
      assumptions: T.assumptions,
      asIs: { first: measure(run1.base), second: measure(run1.attempt), people: C.people(run1.base, run1.attempt), note: T.asIsNote },
      assumed: { first: measure(run1.baseA), second: measure(run1.attemptA), people: C.people(run1.baseA, run1.attemptA), note: T.assumedNote },
      seeds: { seeds: DISC, note: `${N} fresh discovery seeds (N adopted by the attempt’s own power check${POWER.underpowered ? ', labelled underpowered: its A/A bar was not met at any N' : ''}). Every arm paired. The 10 people are the same in every seed, so a verdict is about these personas under these rules, never about people.`, rows: disc.rows },
      improvement: { rule: V.RULE3_1.text, written: V.RULE3_1.written, reality: judged, improved: J.improved, checks: J.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, detail: `${C.fmt(c.t)}${c.pAdj !== undefined ? `, Holm p ${c.pAdj}` : ''}` })) },
      discovery: { seeds: N, reality: judged, ...verdictOf(J), other: { reality: other, verdict: JO.verdict }, totals: totals(disc.rows, judged), nullChecked: disc.nullOk },
      confirmation: { label: 'Confirmation: the same comparison on fresh seeds, run after discovery (pre-registered)', seeds: CONF, reality: judged, ...verdictOf(JC), other: { reality: other, verdict: JCO.verdict }, totals: totals(conf.rows, judged), nullChecked: conf.nullOk, rows: conf.rows },
      good: { good, rule: `Better under rule v3.1 on the discovery seeds AND on the confirmation seeds (pre-registered, ${cfg.request})` },
      ...(JZ ? { sensitivity: { assumption: cfg.sensitivity.assumption, at: cfg.sensitivity.at, reality: 'assumed', seeds: N, judged: false, ...verdictOf(JZ), rows: disc.zero, totals: { first: totals(disc.zero.map((r) => ({ x: r })), 'x').first, second: totals(disc.zero.map((r) => ({ x: r })), 'x').second } } } : {}),
      power: { file: `src/admin/data/simulation/seriesB-power${cfg.key}.json`, adopted: N, underpowered: POWER.underpowered, at: POWER.table[N], effect: POWER.effect },
      preregistered: `docs/simulation/board/series-b/prereg/${cfg.prereg}.md`,
      learner: { ...learner, ...(learner.optimism ? { optimism: PL3.OPTIMISM } : {}) },
      ...(P.cohorts ? { prior: { id: 'population prior', cohorts: P.cohorts, earlierPeople: P.cohorts * 10, seeds: '<seed>~w1 … ~w' + P.cohorts, file: 'docs/simulation/board/series-b/iteration8/attempts.mjs' } } : {}),
      needsAcross: { seeds: N, arm: `${cfg.label} as our rules are (discovery seeds)`, feature: C.across(disc.needs.feature), ui: C.across(disc.needs.ui) },
      ...(P.has('way-back') ? { wayBack: { minutes: W.WAY_MIN, fromAttempt: W.FROM_ATTEMPT, rows: main.flatMap((p) => p.chapters.filter((c) => c.wayBack).map((c) => ({ id: p.id, name: p.name, ch: c.n, ...c.wayBack, text: c.reminders.find((x) => x.kind === 'wayback')?.text ?? '' }))), rule: 'As in 5th attempt 2.' } } : {}),
      safety: { guarded, note: 'Every reminder line passed the brain’s diagnosis guard; every referral still pauses the plan.' },
      life: third.iteration.life,
      variant: { same: false, note: 'No learned-weights variant for this iteration.' },
    },
  }
  return { json: JSON.stringify(out), good, verdict: J.verdict, confirmation: JC.verdict }
}
export const exists = (cfg) => existsSync(targetOf(cfg))
