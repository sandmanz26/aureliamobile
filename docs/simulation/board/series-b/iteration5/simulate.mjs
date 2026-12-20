// Simulation board, Iteration 5th (J431): ONE change against Iteration 3rd's product: a way back after missed days.
// Pre-registered in ../prereg/J431-iteration5.md (J431.json) before any run; its mechanism's power check (./power.mjs)
// ran first and adopted the seed count. After two missed days in a row the coach sends no second reminder: one warm,
// non-guilting line that refers to where the person left off, no question, one tap to the 3-minute version
// (./wayback.mjs). Our rules read it through the existing play rule only (no question before it, a length within
// maxMin), on that day; no assumption is added.
// Control: Iteration 3rd's product on the frozen engine, learner L-v2 among the plan's own leads (the J430 re-run's
// control arm; 4th was not adopted). Both arms: same learner, keys, stay rule, seeds and reality; only the hooks differ.
// The frozen engine is loaded with named hook points (../hooks/), its file and hash unchanged; the control, hooks off,
// must reproduce the J430 re-run's committed control row at seed it4r-001 (checked below).
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/iteration5/simulate.mjs           (writes sim.json and the src copy)
//   node docs/simulation/board/series-b/iteration5/simulate.mjs --check   (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('./wayback.mjs')
const { personMeasures } = await import('../measures.mjs')
const { makeChain } = await import('../chain.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-iteration5.json')
const PRE = JSON.parse(readFileSync(resolve(here, '../prereg/J431.json'), 'utf8'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const FN = await server.ssrLoadModule('/src/admin/data/simulation/featureNeeds.ts')
const UN = await server.ssrLoadModule('/src/admin/data/simulation/uiNeeds.ts')
const { assertNoDiagnosis } = await server.ssrLoadModule('/src/admin/data/signalRules.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const r3 = (x) => Math.round(x * 1000) / 1000

// The pre-registered constants must be the ones the code uses.
if (PRE.change.minutes !== W.WAY_MIN || PRE.rule.version !== V.RULE.version || PRE.rule.alpha !== V.RULE.p) throw new Error('the code differs from the pre-registration (J431.json)')
const POWER = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-power5.json'), 'utf8'))
const N = POWER.adopted
const SEEDS = Array.from({ length: N }, (_, i) => `it5-${String(i + 1).padStart(3, '0')}`)
const FOURTH = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration4.json'), 'utf8'))
if (SEEDS.some((x) => E.SEEDS.includes(x) || FOURTH.iteration.seeds.seeds.includes(x))) throw new Error('seeds must be fresh')

/* ---------- arms: the same L-v2 arm; only the hooks differ ---------- */
const CONTROL = () => null
const FIFTH = () => W.hooks({ wayback: true })
const arm = (which, reality) => C.arm(which(), reality).ps
/** What the change adds to the measures (zero in the control, which has no way back). */
const extra = (ps) => {
  let third = 0, thirdOk = 0, way = 0, wayOk = 0, built = 0
  for (const p of ps) for (const c of p.chapters) {
    if (c.play.attempts.length > W.FROM_ATTEMPT) { third++; if (c.play.ok) thirdOk++ }
    if (c.wayBack) { way++; if (c.wayBack.played) wayOk++ }
    if (c.play.built) built++
  }
  return { thirdDays: third, thirdPlayed: thirdOk, wayBacks: way, wayBackPlayed: wayOk, extraBuilds: built }
}
const measure = (ps) => C.measure(ps, extra)

/* ---------- inert: hooks off, the control reproduces the J430 re-run's committed control row ---------- */
{
  const row = FOURTH.iteration.seeds.rows[0]
  E.setSeed(row.seed)
  const got = C.measure(arm(CONTROL, false)), gotA = C.measure(arm(CONTROL, true))
  for (const [k, v] of Object.entries(row.asIs.first)) if (JSON.stringify(got[k]) !== JSON.stringify(v)) throw new Error(`inert check failed: ${k} ${JSON.stringify(got[k])} vs committed ${JSON.stringify(v)}`)
  for (const [k, v] of Object.entries(row.assumed.first)) if (JSON.stringify(gotA[k]) !== JSON.stringify(v)) throw new Error(`inert check failed (A-resp): ${k}`)
  console.log(`inert: hooks off, the control reproduces the J430 re-run control at seed ${row.seed} (both realities, every field)`)
}

/* ---------- the seeds ---------- */
const third3 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration3.json'), 'utf8'))
const rows = []
const needRows = { feature: [], ui: [] }
for (const seed of SEEDS) {
  E.setSeed(seed)
  const c0 = arm(CONTROL, false), f0 = arm(FIFTH, false), cA = arm(CONTROL, true), fA = arm(FIFTH, true)
  C.assertPaired(c0, f0, seed); C.assertPaired(cA, fA, seed)
  rows.push({ seed, asIs: { first: measure(c0), second: measure(f0) }, assumed: { first: measure(cA), second: measure(fA) } })
  const n = C.needsOf(FN, UN, third3, f0)
  needRows.feature.push(n.feature); needRows.ui.push(n.ui)
}
const J = V.judge(rows.map((r) => r.asIs)), JA = V.judge(rows.map((r) => r.assumed))
console.log('verdict (our rules):', J.verdict, J.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ''}`).join(' | '), '· + A-resp:', JA.verdict)

/* ---------- seed iter1: the run the board shows ---------- */
E.setSeed('iter1')
const run = { control: arm(CONTROL, false), fifth: arm(FIFTH, false), controlA: arm(CONTROL, true), fifthA: arm(FIFTH, true) }
let guarded = 0
for (const p of run.fifth) for (const c of p.chapters) for (const x of c.reminders) { assertNoDiagnosis(x.text); guarded++ }
const referralsKept = run.fifth.every((p) => p.chapters.every((c) => c.steer?.change !== 'referral' || p.end.outcome === 'care'))
if (!referralsKept) throw new Error('a referral did not end the plan for safety')
const wayRows = run.fifth.flatMap((p) => p.chapters.filter((c) => c.wayBack).map((c) => ({ id: p.id, name: p.name, ch: c.n, ...c.wayBack, text: c.reminders.find((x) => x.kind === 'wayback')?.text ?? '' })))
const main = run.fifth
const CHANGE = 'One change against Iteration 3rd’s product: a way back after missed days. After two missed days in a row the coach sends no second reminder; it sends one warm line that refers to where the person left off, with no question, and one tap starts the 3-minute version of that chapter.'
const improvement = { rule: V.RULE.text, written: `${V.RULE.written}; applied unchanged to Iteration 5th, pre-registered in docs/simulation/board/series-b/prereg/J431.json`, reality: 'asIs', improved: J.improved, checks: J.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, detail: `${C.fmt(c.t)}${c.pAdj !== undefined ? `, Holm p ${c.pAdj}` : ''}` })) }
const out = {
  ...third3,
  generated: 'Iteration 5th (one change: a way back after missed days; control Iteration 3rd’s product with learner L-v2), seed "iter1", deterministic',
  coverage: E.out.coverage.map((c) => ({ ...c, reached: main.filter((p) => p.chapters.some((ch) => ch.log.some((e) => E.reaches(e, c.id)))).map((p) => p.id) })),
  byUi: E.tally(main),
  personas: main,
  iteration: {
    n: 5,
    baseline: 'series-b-iteration-3',
    change: CHANGE,
    realityLabels: { asIs: 'Our rules (3rd’s reality)', assumed: '+ assumption A-resp' },
    defaultReality: 'asIs',
    assumption: { id: 'A-resp', set: '18 Dec 2026 for U308; not tuned (registry: docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json)', note: 'Reported beside the verdict, not judged: each person’s hidden response to each lead practice (both arms carry it). The way back does not touch which practice leads, so it is not needed for this change.' },
    assumptions: [{ id: 'A-life', set: 'Iteration 3rd', note: 'Iteration 3rd’s life events, unchanged.' }, { id: 'A-voice', set: 'Iteration 3rd', note: 'How people answer, unchanged.' }],
    asIs: { first: measure(run.control), second: measure(run.fifth), people: C.people(run.control, run.fifth), note: 'Our rules (Iteration 3rd’s reality, no new assumption): the control is Iteration 3rd’s product with learner L-v2; Iteration 5th adds the way back. The way back acts through the play rule on its day only: no question before it and a length within the person’s limit.' },
    assumed: { first: measure(run.controlA), second: measure(run.fifthA), people: C.people(run.controlA, run.fifthA), note: 'The same comparison with A-resp in both arms (reported, not judged).' },
    seeds: { seeds: SEEDS, note: `${N} fresh seeds (never run before; N adopted by this mechanism’s own power check). Each seed re-draws every roll, the life events and the Thompson draws; people, plans and rules are the same; both arms are paired (the same first day for every person). The 10 people are the same in every seed, so a verdict is about these personas under these rules, never about people.`, rows },
    improvement,
    learner: { id: 'L-v2', file: 'src/admin/data/simulation/personLearner.ts', preregistered: 'docs/simulation/board/series-b/prereg/J430.json' },
    preregistered: 'docs/simulation/board/series-b/prereg/J431-iteration5.md',
    needsAcross: { seeds: N, arm: 'Iteration 5th as our rules are', feature: C.across(needRows.feature), ui: C.across(needRows.ui) },
    wayBack: {
      minutes: W.WAY_MIN, fromAttempt: W.FROM_ATTEMPT, rows: wayRows,
      power: { adopted: N, target: POWER.target, mechanism: POWER.mechanism, thirdDays: POWER.thirdDays },
      rule: 'After two missed days in a row: no second reminder; one line, no question; the chapter’s 3-minute version. Our rules on that day only: no −0.10 per unanswered question before the chapter and no −0.12 for a chapter longer than the person’s limit.',
    },
    safety: { guarded, referralsKept, note: 'Every way-back line passed the brain’s diagnosis guard; every referral still pauses the plan.' },
    life: third3.iteration.life,
    variant: { same: false, note: 'No learned-weights variant for this iteration: the change does not touch which practice leads.' },
  },
}
delete out.iteration.ablations
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-iteration5.json' : 'check: DIFFERS from seriesB-iteration5.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'sim.json'), json)
writeFileSync(target, json)
const show = (m) => `${m.flip}/${m.care}/${m.drop} played ${m.played} mood/p ${m.moodPerPerson} end ${m.endScore} third ${m.thirdPlayed}/${m.thirdDays} way ${m.wayBackPlayed}/${m.wayBacks} $${m.usd}`
for (const k of ['asIs', 'assumed']) for (const a of ['first', 'second']) console.log(k.padEnd(8), a.padEnd(7), show(out.iteration[k][a]))
console.log('bytes', json.length)
