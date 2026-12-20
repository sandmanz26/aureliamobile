// Simulation board, Iteration 6th (J432): ONE change against Iteration 5th: a known life event stays in view.
// Pre-registered in ../prereg/J432-iteration6.md (J432.json) before any run; its mechanism's power check (./power.mjs)
// ran first and adopted the seed count. When a person has told the coach about a life event, every later chapter offered
// while it is still on adapts like the told day (shorter, a morning reminder after a miss), with one line that it is
// still on and no question; the first chapter after its last day asks how it went, once; the natural layer no longer
// brings a told event up on its own (./lifeview.mjs). Our rules read it through the existing play and typed-question
// rules; no assumption is added.
// Control: Iteration 5th as committed (3rd's product + the way back, learner L-v2 among the plan's own leads). Both arms:
// same learner, keys, stay rule, seeds and reality; only the hooks differ. The control must reproduce 5th's committed row
// at seed it5-001 (checked below). Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/iteration6/simulate.mjs           (writes sim.json and the src copy)
//   node docs/simulation/board/series-b/iteration6/simulate.mjs --check   (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('../iteration5/wayback.mjs')
const LV = await import('./lifeview.mjs')
const { personMeasures } = await import('../measures.mjs')
const { makeChain } = await import('../chain.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-iteration6.json')
const PRE = JSON.parse(readFileSync(resolve(here, '../prereg/J432.json'), 'utf8'))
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
if (PRE.change.minMinutes !== LV.MIN_MIN || PRE.rule.version !== V.RULE.version || PRE.rule.alpha !== V.RULE.p) throw new Error('the code differs from the pre-registration (J432.json)')
const POWER = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-power6.json'), 'utf8'))
const N = POWER.adopted
const SEEDS = Array.from({ length: N }, (_, i) => `it6-${String(i + 1).padStart(3, '0')}`)
const FOURTH = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration4.json'), 'utf8'))
const FIFTHF = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration5.json'), 'utf8'))
if (SEEDS.some((x) => E.SEEDS.includes(x) || FOURTH.iteration.seeds.seeds.includes(x) || FIFTHF.iteration.seeds.seeds.includes(x))) throw new Error('seeds must be fresh')

/* ---------- arms: the same L-v2 arm; only the hooks differ ---------- */
const CONTROL = () => LV.combine(W.hooks({ wayback: true }))
const SIXTH = () => LV.combine(W.hooks({ wayback: true }), LV.hooks({ lifeView: true }))
const arm = (which, reality) => C.arm(which(), reality).ps
/** 5th's measures, then what 6th adds: told events, chapters adapted while one is on, end-of-event questions. */
const extra = (ps) => {
  let third = 0, thirdOk = 0, way = 0, wayOk = 0, built = 0, told = 0, onCh = 0, onOk = 0, asked = 0, answered = 0
  for (const p of ps) for (const c of p.chapters) {
    if (c.play.attempts.length > W.FROM_ATTEMPT) { third++; if (c.play.ok) thirdOk++ }
    if (c.wayBack) { way++; if (c.wayBack.played) wayOk++ }
    if (c.play.built) built++
    for (const e of c.log) {
      if (e.id === 'EV' && e.said) told++
      if (e.id === 'LV-ask') { asked++; if (e.reply?.kind !== 'none') answered++ }
    }
    if ((c.agent ?? []).some((a) => a.why?.startsWith('still on'))) { onCh++; if (c.play.ok) onOk++ }
  }
  return { thirdDays: third, thirdPlayed: thirdOk, wayBacks: way, wayBackPlayed: wayOk, extraBuilds: built, toldEvents: told, keptChapters: onCh, keptPlayed: onOk, endAsked: asked, endAnswered: answered }
}
const measure = (ps) => C.measure(ps, extra)

/* ---------- inert: the control (5th through the combined hooks) reproduces 5th's committed row ---------- */
{
  const row = FIFTHF.iteration.seeds.rows[0]
  const x5 = (ps) => { const m = C.measure(ps, extra); return Object.fromEntries(Object.keys(row.asIs.second).map((k) => [k, m[k]])) }
  E.setSeed(row.seed)
  const got = x5(arm(CONTROL, false)), gotA = x5(arm(CONTROL, true))
  for (const [k, v] of Object.entries(row.asIs.second)) if (JSON.stringify(got[k]) !== JSON.stringify(v)) throw new Error(`inert check failed: ${k} ${JSON.stringify(got[k])} vs committed ${JSON.stringify(v)}`)
  for (const [k, v] of Object.entries(row.assumed.second)) if (JSON.stringify(gotA[k]) !== JSON.stringify(v)) throw new Error(`inert check failed (A-resp): ${k}`)
  console.log(`inert: the control reproduces Iteration 5th’s committed row at seed ${row.seed} (both realities, every field)`)
}

/* ---------- the seeds ---------- */
const third3 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration3.json'), 'utf8'))
const rows = []
const needRows = { feature: [], ui: [] }
for (const seed of SEEDS) {
  E.setSeed(seed)
  const c0 = arm(CONTROL, false), f0 = arm(SIXTH, false), cA = arm(CONTROL, true), fA = arm(SIXTH, true)
  C.assertPaired(c0, f0, seed); C.assertPaired(cA, fA, seed)
  rows.push({ seed, asIs: { first: measure(c0), second: measure(f0) }, assumed: { first: measure(cA), second: measure(fA) } })
  const n = C.needsOf(FN, UN, third3, f0)
  needRows.feature.push(n.feature); needRows.ui.push(n.ui)
}
const J = V.judge(rows.map((r) => r.asIs)), JA = V.judge(rows.map((r) => r.assumed))
console.log('verdict (our rules):', J.verdict, J.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ''}`).join(' | '), '· + A-resp:', JA.verdict)

/* ---------- seed iter1: the run the board shows ---------- */
E.setSeed('iter1')
const run = { control: arm(CONTROL, false), sixth: arm(SIXTH, false), controlA: arm(CONTROL, true), sixthA: arm(SIXTH, true) }
let guarded = 0
for (const p of run.sixth) for (const c of p.chapters) for (const e of c.log) if (e.id === 'LV-on' || e.id === 'LV-ask') { assertNoDiagnosis(e.text); guarded++ }
const referralsKept = run.sixth.every((p) => p.chapters.every((c) => c.steer?.change !== 'referral' || p.end.outcome === 'care'))
if (!referralsKept) throw new Error('a referral did not end the plan for safety')
// Every told event of the run shown: what happened to it while it was on and when it ended (both arms).
const lifeRows = (ps) => ps.flatMap((p) => {
  const out = []
  for (const c of p.chapters) for (const e of c.log) if (e.id === 'EV' && e.said && e.event) {
    const ev = e.event
    const on = p.chapters.filter((x) => x.n > c.n && (x.life ?? []).some((l) => l.type === ev.type && l.from === ev.from))
    const ask = p.chapters.flatMap((x) => x.log.filter((y) => y.id === 'LV-ask' && y.hook?.type === ev.type && y.hook?.from === ev.from).map((y) => ({ ch: x.n, q: y.text, a: y.reply?.t ?? null })))[0] ?? null
    out.push({ id: p.id, name: p.name, type: ev.type, label: ev.label, from: ev.from, to: ev.to, told: c.n, said: e.said, on: on.map((x) => ({ ch: x.n, kept: (x.agent ?? []).some((a) => a.why?.startsWith('still on')), minutes: x.play.minutes, played: x.play.ok, line: x.log.find((y) => y.id === 'LV-on')?.text ?? null })), ask })
  }
  return out
})
const main = run.sixth
const CHANGE = 'One change against Iteration 5th: a known life event stays in view. When a person has told the coach about something going on, every later chapter offered while it lasts is shorter (unless it is a good day), its reminder after a miss moves to the morning, and the coach says it knows; once it is due to end the coach asks how it went, once; it is never brought up again.'
const improvement = { rule: V.RULE.text, written: `${V.RULE.written}; applied unchanged to Iteration 6th, pre-registered in docs/simulation/board/series-b/prereg/J432.json`, reality: 'asIs', improved: J.improved, checks: J.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, detail: `${C.fmt(c.t)}${c.pAdj !== undefined ? `, Holm p ${c.pAdj}` : ''}` })) }
const out = {
  ...third3,
  generated: 'Iteration 6th (one change: a known life event stays in view; control Iteration 5th), seed "iter1", deterministic',
  coverage: E.out.coverage.map((c) => ({ ...c, reached: main.filter((p) => p.chapters.some((ch) => ch.log.some((e) => E.reaches(e, c.id)))).map((p) => p.id) })),
  byUi: E.tally(main),
  personas: main,
  iteration: {
    n: 6,
    baseline: 'series-b-iteration-5',
    change: CHANGE,
    realityLabels: { asIs: 'Our rules (3rd’s reality)', assumed: '+ assumption A-resp' },
    defaultReality: 'asIs',
    assumption: { id: 'A-resp', set: '18 Dec 2026 for U308; not tuned (registry: docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json)', note: 'Reported beside the verdict, not judged: each person’s hidden response to each lead practice (both arms carry it). Keeping an event in view does not touch which practice leads, so it is not needed for this change.' },
    assumptions: [{ id: 'A-life', set: 'Iteration 3rd', note: 'Iteration 3rd’s life events, unchanged.' }, { id: 'A-voice', set: 'Iteration 3rd', note: 'How people answer, unchanged.' }],
    asIs: { first: measure(run.control), second: measure(run.sixth), people: C.people(run.control, run.sixth), note: 'Our rules (Iteration 3rd’s reality, no new assumption): the control is Iteration 5th; Iteration 6th keeps a told life event in view. It acts through the play rule (a shorter chapter within the person’s limit, a reminder out of the kids’ bedtime) and the typed-question rule (the end-of-event question, which costs −0.10 when it goes unanswered).' },
    assumed: { first: measure(run.controlA), second: measure(run.sixthA), people: C.people(run.controlA, run.sixthA), note: 'The same comparison with A-resp in both arms (reported, not judged).' },
    seeds: { seeds: SEEDS, note: `${N} fresh seeds (never run before; N adopted by this mechanism’s own power check). Each seed re-draws every roll, the life events and the Thompson draws; people, plans and rules are the same; both arms are paired (the same first day for every person). The 10 people are the same in every seed, so a verdict is about these personas under these rules, never about people.`, rows },
    improvement,
    learner: { id: 'L-v2', file: 'src/admin/data/simulation/personLearner.ts', preregistered: 'docs/simulation/board/series-b/prereg/J430.json' },
    preregistered: 'docs/simulation/board/series-b/prereg/J432-iteration6.md',
    needsAcross: { seeds: N, arm: 'Iteration 6th as our rules are', feature: C.across(needRows.feature), ui: C.across(needRows.ui) },
    lifeView: {
      minMinutes: LV.MIN_MIN, rows: lifeRows(run.sixth), control: lifeRows(run.control),
      power: { adopted: N, target: POWER.target, mechanism: POWER.mechanism, onTold: POWER.onTold },
      rule: 'Told events only. While one is on: each later chapter shorter (half, at least 3 minutes) unless it is a good day, the reminder after a miss in the morning unless it is a deadline, one line that it is still on and no question. After it ends: one question, how it went, as the next chapter’s first question; never asked again. Our rules: the play rule (length, kids’ bedtime) and the typed-question rule (an unanswered question costs −0.10).',
    },
    safety: { guarded, referralsKept, note: 'Every line about a life event passed the brain’s diagnosis guard; every referral still pauses the plan.' },
    life: third3.iteration.life,
    variant: { same: false, note: 'No learned-weights variant for this iteration: the change does not touch which practice leads.' },
    wayBack: FIFTHF.iteration.wayBack ? { ...FIFTHF.iteration.wayBack, rows: main.flatMap((p) => p.chapters.filter((c) => c.wayBack).map((c) => ({ id: p.id, name: p.name, ch: c.n, ...c.wayBack, text: c.reminders.find((x) => x.kind === 'wayback')?.text ?? '' }))) } : undefined,
  },
}
delete out.iteration.ablations
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-iteration6.json' : 'check: DIFFERS from seriesB-iteration6.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'sim.json'), json)
writeFileSync(target, json)
const show = (m) => `${m.flip}/${m.care}/${m.drop} played ${m.played} mood/p ${m.moodPerPerson} end ${m.endScore} told ${m.toldEvents} kept ${m.keptPlayed}/${m.keptChapters} asked ${m.endAnswered}/${m.endAsked} way ${m.wayBackPlayed}/${m.wayBacks} $${m.usd}`
for (const k of ['asIs', 'assumed']) for (const a of ['first', 'second']) console.log(k.padEnd(8), a.padEnd(7), show(out.iteration[k][a]))
console.log('bytes', json.length)
