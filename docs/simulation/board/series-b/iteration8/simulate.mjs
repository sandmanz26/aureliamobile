// Simulation board, Iteration 8th (J440): one attempt's run, as its pre-registration says (../prereg/J440-iteration8-
// attempt<n>.{md,json}, pushed before it ran): the attempt against the current best product (the 7th's attempt 1) on fresh
// DISCOVERY seeds, then on fresh CONFIRMATION seeds of the same size (N from the attempt's own power check, ./power.mjs).
// Rule v3.1 under A-resp (O84, decided J440: the primary reading); our rules reported beside it as the null check, and the
// attempt's registered assumption at zero effect (its sensitivity reading) on the discovery seeds, reported, never judged.
// "Good" = Better on both sets. Deterministic. From the repo root:
//   node docs/simulation/board/series-b/iteration8/simulate.mjs --attempt 1           (writes sim-a1.json and the src copy)
//   node docs/simulation/board/series-b/iteration8/simulate.mjs --attempt 1 --check   (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('../iteration5/wayback.mjs')
const { ATTEMPTS, makeArms } = await import('./attempts.mjs')
const { personMeasures } = await import('../measures.mjs')
const { makeChain } = await import('../chain.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const n = Number(process.argv[process.argv.indexOf('--attempt') + 1])
const AT = ATTEMPTS[n]
if (!AT) throw new Error('usage: simulate.mjs --attempt <n>')
const PRE = JSON.parse(readFileSync(resolve(here, `../prereg/${AT.prereg}.json`), 'utf8'))
const target = resolve(root, `src/admin/data/simulation/seriesB-iteration${AT.key}.json`)
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const PL3 = await server.ssrLoadModule('/src/admin/data/simulation/personLearner3.ts')
const LL = await server.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
const FN = await server.ssrLoadModule('/src/admin/data/simulation/featureNeeds.ts')
const UN = await server.ssrLoadModule('/src/admin/data/simulation/uiNeeds.ts')
const { assertNoDiagnosis } = await server.ssrLoadModule('/src/admin/data/signalRules.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const M = makeArms({ E, A, PL, PL3, LL })
const r3 = (x) => Math.round(x * 1000) / 1000

// The pre-registered constants must be the ones the code uses.
if (PRE.rule.careGuard !== V.RULE3_1.careGuard || PRE.rule.alpha !== V.RULE3_1.p || PRE.rule.moodMargin !== V.RULE3_1.moodMargin) throw new Error('rule v3.1 differs from the pre-registration')
if (AT.learner === 'v3' && PRE.treatment.learner?.OPTIMISM !== PL3.OPTIMISM) throw new Error('L-v3 differs from the pre-registration')
if ((AT.cohorts ?? 0) !== (PRE.treatment.cohorts ?? 0)) throw new Error('the earlier cohorts differ from the pre-registration')
const POWER = JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-power${AT.key}.json`), 'utf8'))
const N = POWER.adopted
const seedsOf = (pre) => Array.from({ length: N }, (_, i) => `${pre}-${String(i + 1).padStart(3, '0')}`)
const DISC = seedsOf(/^(\S+?)-001/.exec(PRE.seeds.discovery)[1]), CONF = seedsOf(/^(\S+?)-001/.exec(PRE.seeds.confirmation)[1])
// Fresh: never in any committed iteration or power file.
{
  const used = new Set()
  for (const f of ['1', '2', '3', '4', '5', '6', '5b', '7a1']) { const p = resolve(root, `src/admin/data/simulation/seriesB-iteration${f}.json`); if (existsSync(p)) { const it = JSON.parse(readFileSync(p, 'utf8')).iteration; for (const s of [...(it?.seeds?.seeds ?? []), ...(it?.confirmation?.seeds ?? [])]) used.add(s) } }
  for (const f of ['7a1']) for (const r of JSON.parse(readFileSync(resolve(root, `src/admin/data/simulation/seriesB-power${f}.json`), 'utf8')).rows) used.add(r.seed)
  for (const r of JSON.parse(readFileSync(resolve(here, '../power/aa-null.json'), 'utf8')).rows) used.add(r.seed)
  for (const s of E.SEEDS) used.add(s)
  if ([...DISC, ...CONF].some((s) => used.has(s) || POWER.rows.some((r) => r.seed === s))) throw new Error('seeds must be fresh')
}
const judged = PRE.reality.judged // 'assumed' (A-resp) or 'asIs'
const other = judged === 'assumed' ? 'asIs' : 'assumed'

/** What the 5th's way back and attempt 2 add to the measures (as 5th attempt 2's generator), and the pause rate. */
const extra = (ps) => {
  let way = 0, wayOk = 0, moved = 0
  for (const p of ps) { for (const c of p.chapters) if (c.wayBack) { way++; if (c.wayBack.played) wayOk++ } moved += p.chapters.filter((c) => c.oneADay).length }
  return { wayBacks: way, wayBackPlayed: wayOk, movedDays: moved, pauseRate: null }
}
const measure = (ps) => { const m = C.measure(ps, extra); m.pauseRate = m.played ? r3(m.care / m.played) : 0; return m }
/** As our rules are, an attempt that only changes which practice leads must end exactly as the baseline. */
const OUTCOME = (ps) => JSON.stringify(ps.map((p) => [p.end, p.chapters.map((c) => [c.n, c.play.ok, c.play.attempts.map((x) => x.day), c.log.filter((e) => e.checkin).map((e) => e.checkin.felt ?? [e.checkin.before, e.checkin.after])])]))

function runSet(seeds, withNeeds) {
  const rows = [], needs = { feature: [], ui: [] }, zero = []
  let nullOk = 0
  for (const seed of seeds) {
    E.setSeed(seed)
    const b0 = M.base(false), t0 = M.attempt(n, false), bA = M.base(true), tA = M.attempt(n, true)
    C.assertPaired(b0, t0, seed); C.assertPaired(bA, tA, seed)
    if (PRE.reality.asIs?.startsWith('reported beside it as the null check')) { if (OUTCOME(b0) !== OUTCOME(t0)) throw new Error(`null check failed at ${seed}: as our rules are the attempt changed an outcome`); nullOk++ }
    rows.push({ seed, asIs: { first: measure(b0), second: measure(t0) }, assumed: { first: measure(bA), second: measure(tA) } })
    // The registered assumption at zero effect (A-cohort: what earlier people taught carries nothing here), discovery only.
    if (withNeeds && AT.cohorts) zero.push({ seed, first: rows.at(-1).assumed.first, second: measure(M.attempt(n, true, { transfer: false })) })
    if (withNeeds) { const x = C.needsOf(FN, UN, third3, t0); needs.feature.push(x.feature); needs.ui.push(x.ui) }
  }
  return { rows, needs, nullOk, zero }
}
const third3 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration3.json'), 'utf8'))
const disc = runSet(DISC, true)
const conf = runSet(CONF, false)
const J = V.judge31(disc.rows.map((r) => r[judged])), JO = V.judge31(disc.rows.map((r) => r[other]))
const JC = V.judge31(conf.rows.map((r) => r[judged])), JCO = V.judge31(conf.rows.map((r) => r[other]))
const line = (j) => `${j.verdict} · ${j.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ''}`).join(' | ')}`
console.log(`discovery (${N} seeds, ${judged}):`, line(J), `· ${other}:`, JO.verdict)
console.log(`confirmation (${N} seeds, ${judged}):`, line(JC), `· ${other}:`, JCO.verdict)
const JZ = disc.zero.length ? V.judge31(disc.zero) : null
if (JZ) console.log('sensitivity (A-cohort at zero, discovery, A-resp; reported, never judged):', line(JZ))
const good = J.improved && JC.improved
console.log('good (Better on discovery AND confirmation):', good)

/* ---------- seed iter1: the run the board shows (the attempt as our rules are, the board's convention) ---------- */
E.setSeed('iter1')
const run = { base: M.base(false), attempt: M.attempt(n, false), baseA: M.base(true), attemptA: M.attempt(n, true) }
let guarded = 0
for (const p of run.attempt) for (const c of p.chapters) for (const x of c.reminders) { assertNoDiagnosis(x.text); guarded++ }
const main = run.attempt
const sum = (rows, k, f) => rows.reduce((t, r) => t + (r[k][f] ?? 0), 0)
const totals = (rows, k) => Object.fromEntries(['first', 'second'].map((a) => [a, Object.fromEntries(['played', 'flip', 'care', 'drop', 'usd'].map((f) => [f, r3(rows.reduce((t, r) => t + r[k][a][f], 0))]))]))
const verdictOf = (j) => ({ verdict: j.verdict, improved: j.improved, checks: j.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, worse: !!c.worse, held: c.held, t: C.tl(c.t), pAdj: c.pAdj })) })
void sum
const out = {
  ...third3,
  generated: `${AT.label} (${AT.change}) against the 7th’s attempt 1, seed "iter1", deterministic`,
  coverage: E.out.coverage.map((c) => ({ ...c, reached: main.filter((p) => p.chapters.some((ch) => ch.log.some((e) => E.reaches(e, c.id)))).map((p) => p.id) })),
  byUi: E.tally(main),
  personas: main,
  iteration: {
    n: 8,
    attempt: n,
    rule: { version: 3, careGuard: 'rate', attempt: n },
    baseline: 'series-b-iteration-7a1',
    change: AT.change,
    realityLabels: { asIs: 'Our rules (3rd’s reality)', assumed: '+ assumption A-resp' },
    defaultReality: judged,
    assumption: { id: 'A-resp', set: '18 Dec 2026 for U308; not tuned (registry: docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json)', note: judged === 'assumed' ? 'Judged under A-resp (O84, decided J440: the primary reading from the 8th, an assumption the real pilot must verify); as our rules are, reported beside it as the null check.' : 'Reported beside the verdict, not judged.' },
    assumptions: [{ id: 'A-life', set: 'Iteration 3rd', note: 'Life events, unchanged.' }, { id: 'A-voice', set: 'Iteration 3rd', note: 'How people answer, unchanged.' }, { id: 'A-resp', set: 'U308', note: 'Each person reacts to each practice; unchanged.' }, ...(AT.cohorts ? [{ id: 'A-cohort', set: 'J440 (pre-registered)', note: `The ${AT.cohorts * 10} earlier people are like these ten (the same needs and profiles, their own responses re-rolled) and live in the same world (a practice’s shared part of A-resp). Sensitivity: at zero (nothing they taught carries here), reported.` }] : [])],
    asIs: { first: measure(run.base), second: measure(run.attempt), people: C.people(run.base, run.attempt), note: 'Our rules: no rule reads which practice leads a chapter, so the attempt ends exactly as the 7th’s attempt 1 (checked on every seed).' },
    assumed: { first: measure(run.baseA), second: measure(run.attemptA), people: C.people(run.baseA, run.attemptA), note: 'Under A-resp: the 7th’s attempt 1 against the attempt, the same seeds, keys and hooks.' },
    seeds: { seeds: DISC, note: `${N} fresh discovery seeds (N adopted by the attempt’s own power check${POWER.underpowered ? ', labelled underpowered: its A/A bar was not met at any N' : ''}). Every arm paired. The 10 people are the same in every seed, so a verdict is about these personas under these rules, never about people.`, rows: disc.rows },
    improvement: { rule: V.RULE3_1.text, written: V.RULE3_1.written, reality: judged, improved: J.improved, checks: J.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, detail: `${C.fmt(c.t)}${c.pAdj !== undefined ? `, Holm p ${c.pAdj}` : ''}` })) },
    discovery: { seeds: N, reality: judged, ...verdictOf(J), other: { reality: other, verdict: JO.verdict }, totals: totals(disc.rows, judged), nullChecked: disc.nullOk },
    confirmation: { label: 'Confirmation: the same comparison on fresh seeds, run after discovery (pre-registered)', seeds: CONF, reality: judged, ...verdictOf(JC), other: { reality: other, verdict: JCO.verdict }, totals: totals(conf.rows, judged), nullChecked: conf.nullOk, rows: conf.rows },
    good: { good, rule: 'Better under rule v3.1 on the discovery seeds AND on the confirmation seeds (pre-registered, J440)' },
    ...(JZ ? { sensitivity: { assumption: 'A-cohort', at: 'zero: earlier people share nothing with this world', reality: 'assumed', seeds: N, judged: false, ...verdictOf(JZ), rows: disc.zero, totals: { first: totals(disc.zero.map((r) => ({ x: r })), 'x').first, second: totals(disc.zero.map((r) => ({ x: r })), 'x').second } } } : {}),
    power: { file: `src/admin/data/simulation/seriesB-power${AT.key}.json`, adopted: N, underpowered: POWER.underpowered, at: POWER.table[N], effect: POWER.effect },
    preregistered: `docs/simulation/board/series-b/prereg/${AT.prereg}.md`,
    learner: { id: 'L-v3', file: 'src/admin/data/simulation/personLearner3.ts', preregistered: 'docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.json', optimism: PL3.OPTIMISM },
    ...(AT.cohorts ? { prior: { id: 'population prior', cohorts: AT.cohorts, earlierPeople: AT.cohorts * 10, seeds: '<seed>~w1 … ~w' + AT.cohorts, file: 'docs/simulation/board/series-b/iteration8/attempts.mjs' } } : {}),
    needsAcross: { seeds: N, arm: `${AT.label} as our rules are (discovery seeds)`, feature: C.across(disc.needs.feature), ui: C.across(disc.needs.ui) },
    wayBack: { minutes: W.WAY_MIN, fromAttempt: W.FROM_ATTEMPT, rows: main.flatMap((p) => p.chapters.filter((c) => c.wayBack).map((c) => ({ id: p.id, name: p.name, ch: c.n, ...c.wayBack, text: c.reminders.find((x) => x.kind === 'wayback')?.text ?? '' }))), rule: 'As in 5th attempt 2.' },
    safety: { guarded, note: 'Every reminder line passed the brain’s diagnosis guard; every referral still pauses the plan.' },
    life: third3.iteration.life,
    variant: { same: false, note: 'No learned-weights variant for this iteration.' },
  },
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? `check: identical to ${target.split('/').at(-1)}` : `check: DIFFERS from ${target.split('/').at(-1)}`)
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, `sim-a${n}.json`), json)
writeFileSync(target, json)
const show = (m) => `${m.flip}/${m.care}/${m.drop} played ${m.played} mood/p ${m.moodPerPerson} pause rate ${m.pauseRate} leadResp ${m.leadResp} $${m.usd}`
for (const k of ['asIs', 'assumed']) for (const a of ['first', 'second']) console.log(k.padEnd(8), a.padEnd(7), show(out.iteration[k][a]))
console.log('totals discovery', JSON.stringify(out.iteration.discovery.totals), 'confirmation', JSON.stringify(out.iteration.confirmation.totals))
console.log('bytes', json.length)
