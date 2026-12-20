// Simulation board, Iteration 5th, attempt 2 (J438): the 5th's way back plus the chat-engine feedback (pace by routine, one
// chapter a day; ./attempt2.mjs), pre-registered in ../prereg/J438-5th-attempt-2.md (and .json) before any run, judged by
// rule version 3.1 (the safety-pause guard as a rate per chapter played; O81, decided 20 Dec 2026). Baseline: the 5th's
// control (Iteration 3rd's product, learner L-v2); secondary, labelled: attempt 2 vs the 5th on the same seeds. Ablations
// (way back + pace; way back + one a day) and the sensitivity arm (A-pace at zero). All arms paired on every seed.
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/iteration5b/simulate.mjs           (writes sim.json and the src copy)
//   node docs/simulation/board/series-b/iteration5b/simulate.mjs --check   (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('../iteration5/wayback.mjs')
const A2 = await import('./attempt2.mjs')
const { personMeasures } = await import('../measures.mjs')
const { makeChain } = await import('../chain.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-iteration5b.json')
const PRE = JSON.parse(readFileSync(resolve(here, '../prereg/J438-5th-attempt-2.json'), 'utf8'))
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const FN = await server.ssrLoadModule('/src/admin/data/simulation/featureNeeds.ts')
const UN = await server.ssrLoadModule('/src/admin/data/simulation/uiNeeds.ts')
const SIM = await server.ssrLoadModule('/src/admin/data/simulation/simulation.ts')
const TT = await server.ssrLoadModule('/src/admin/data/simulation/toThread.ts')
const TL = await server.ssrLoadModule('/src/admin/data/simulation/timeline.ts')
const { assertNoDiagnosis } = await server.ssrLoadModule('/src/admin/data/signalRules.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const r3 = (x) => Math.round(x * 1000) / 1000

// The pre-registered constants must be the ones the code uses.
if (PRE.treatment.pace.CLASH_LIFT !== A2.CLASH_LIFT || PRE.treatment.pace.AFTER_BUSY !== A2.AFTER_BUSY || PRE.treatment.oneADay.NEXT_DAY !== A2.NEXT_DAY) throw new Error('the code differs from the pre-registration (J438-5th-attempt-2.json)')
if (PRE.rule.careGuard !== V.RULE3_1.careGuard || PRE.rule.alpha !== V.RULE3_1.p || PRE.rule.moodMargin !== V.RULE3_1.moodMargin) throw new Error('rule v3.1 differs from the pre-registration')
const POWER = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-power31.json'), 'utf8'))
const N = Math.max(20, POWER.adopted)
const SEEDS = Array.from({ length: N }, (_, i) => `it5b-${String(i + 1).padStart(3, '0')}`)
const FIFTHF = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration5.json'), 'utf8'))
const SIXTHF = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration6.json'), 'utf8'))
const FOURTH = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration4.json'), 'utf8'))
if (SEEDS.some((x) => E.SEEDS.includes(x) || [FOURTH, FIFTHF, SIXTHF].some((f) => f.iteration.seeds.seeds.includes(x)))) throw new Error('seeds must be fresh')

/* ---------- arms: the same L-v2 arm; only the hooks differ ---------- */
const H = A2.ARM_HOOKS
const arm = (which, reality) => C.arm(H[which](), reality).ps
/** What the changes add to the measures (zero in the control). */
const extra = (ps) => {
  let third = 0, thirdOk = 0, way = 0, wayOk = 0, built = 0, paced = 0, pacedDays = 0, moved = 0, sameDay = 0
  for (const p of ps) {
    let lastDay = null
    for (const c of p.chapters) {
      if (c.play.attempts.length > W.FROM_ATTEMPT) { third++; if (c.play.ok) thirdOk++ }
      if (c.wayBack) { way++; if (c.wayBack.played) wayOk++ }
      if (c.play.built) built++
      if (c.paced) paced += c.paced
      pacedDays += c.play.attempts.filter((x) => x.paced).length
      const offer = c.play.attempts[0]?.day
      if (lastDay !== null && offer !== undefined && offer <= lastDay) sameDay++
      if (c.play.ok) lastDay = c.play.attempts[c.play.attempts.length - 1].day
    }
    moved += p.chapters.filter((c) => c.oneADay).length
  }
  return { movedDays: moved, thirdDays: third, thirdPlayed: thirdOk, wayBacks: way, wayBackPlayed: wayOk, extraBuilds: built, pacedReminders: paced, pacedDays, sameDayOffers: sameDay, pauseRate: null }
}
const measure = (ps) => { const m = C.measure(ps, extra); m.pauseRate = m.played ? r3(m.care / m.played) : 0; return m }
/** Display measures (the board's own thread and timeline): time to the first chapter, chat turns. */
function shown(ps) {
  let firsts = [], ai = 0, user = 0
  for (const p of ps) {
    let t0 = null, tPlay = null
    for (const c of p.chapters) {
      const steps = TT.withBuilds(c, SIM.thread(p, c))
      const st = TL.stampChapter(p, c, steps)
      steps.forEach((s, i) => {
        if (s.k === 'ai' || s.k === 'steer') ai++
        if (s.k === 'user' && !s.part) user++
        if (!st[i]) return
        const a = (st[i].day - 1) * 1440 + st[i].at
        if (t0 === null && (s.k === 'ai' || s.k === 'user')) t0 = a
        if (tPlay === null && s.k === 'player') tPlay = a
      })
      if (tPlay !== null) break
    }
    if (t0 !== null && tPlay !== null) firsts.push(tPlay - t0)
  }
  firsts.sort((a, b) => a - b)
  const med = firsts.length ? (firsts.length % 2 ? firsts[firsts.length >> 1] : (firsts[(firsts.length >> 1) - 1] + firsts[firsts.length >> 1]) / 2) : null
  return { firstChapterMin: med, firstChapterN: firsts.length, coachBubbles: ai, personMessages: user }
}

/* ---------- inert: hooks off, the control reproduces the 5th's committed control row ---------- */
{
  const row = FIFTHF.iteration.seeds.rows[0]
  E.setSeed(row.seed)
  const got = C.measure(arm('control', false)), gotA = C.measure(arm('control', true))
  for (const [k, v] of Object.entries(row.asIs.first)) if (k in got && JSON.stringify(got[k]) !== JSON.stringify(v)) throw new Error(`inert check failed: ${k} ${JSON.stringify(got[k])} vs committed ${JSON.stringify(v)}`)
  for (const [k, v] of Object.entries(row.assumed.first)) if (k in gotA && JSON.stringify(gotA[k]) !== JSON.stringify(v)) throw new Error(`inert check failed (A-resp): ${k}`)
  // ... and the way back alone reproduces the 5th's committed change row.
  const f = C.measure(arm('fifth', false))
  for (const k of ['flip', 'care', 'drop', 'played', 'moodPerPerson', 'endScore', 'usd']) if (JSON.stringify(f[k]) !== JSON.stringify(row.asIs.second[k])) throw new Error(`the 5th arm differs from the committed 5th at ${row.seed}: ${k}`)
  console.log(`inert: the control and the 5th arm reproduce Iteration 5th's committed rows at seed ${row.seed}`)
}

/* ---------- the seeds ---------- */
const third3 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration3.json'), 'utf8'))
const ABL = ['paceOnly', 'dayOnly', 'zeroPace']
const rows = []
const needRows = { feature: [], ui: [] }
const shownRows = []
for (const seed of SEEDS) {
  E.setSeed(seed)
  const c0 = arm('control', false), f0 = arm('fifth', false), a0 = arm('attempt2', false)
  const cA = arm('control', true), fA = arm('fifth', true), aA = arm('attempt2', true)
  C.assertPaired(c0, a0, seed); C.assertPaired(c0, f0, seed); C.assertPaired(cA, aA, seed)
  const ab = Object.fromEntries(ABL.map((k) => { const ps = arm(k, false); C.assertPaired(c0, ps, seed); return [k, measure(ps)] }))
  rows.push({ seed, asIs: { first: measure(c0), second: measure(a0) }, assumed: { first: measure(cA), second: measure(aA) }, fifth: { asIs: measure(f0), assumed: measure(fA) }, ablation: ab })
  shownRows.push({ seed, control: shown(c0), fifth: shown(f0), attempt2: shown(a0) })
  const n = C.needsOf(FN, UN, third3, a0)
  needRows.feature.push(n.feature); needRows.ui.push(n.ui)
}
const J = V.judge31(rows.map((r) => r.asIs)), JA = V.judge31(rows.map((r) => r.assumed))
const J5 = V.judge31(rows.map((r) => ({ first: r.fifth.asIs, second: r.asIs.second })))
const JC = V.judge3(rows.map((r) => r.asIs))
const JAB = Object.fromEntries(ABL.map((k) => [k, V.judge31(rows.map((r) => ({ first: r.asIs.first, second: r.ablation[k] })))]))
const JF = V.judge31(rows.map((r) => ({ first: r.asIs.first, second: r.fifth.asIs })))
const line = (j) => `${j.verdict} · ${j.checks.map((c) => `${c.id} ${c.t.better}/${c.t.worse} md ${c.t.median} p ${c.t.p}${c.pAdj !== undefined ? ` holm ${c.pAdj}` : ''}`).join(' | ')}`
console.log('verdict (rule v3.1, our rules):', line(J))
console.log('  + A-resp:', JA.verdict, '· vs 5th:', line(J5), '· count guard (v3):', JC.verdict)
for (const k of ABL) console.log(`  ${k} vs control:`, line(JAB[k]))
console.log('  5th vs control on these seeds:', line(JF))

/* ---------- seed iter1: the run the board shows ---------- */
E.setSeed('iter1')
const run = { control: arm('control', false), attempt2: arm('attempt2', false), controlA: arm('control', true), attempt2A: arm('attempt2', true) }
let guarded = 0
for (const p of run.attempt2) for (const c of p.chapters) for (const x of c.reminders) { assertNoDiagnosis(x.text); guarded++ }
const referralsKept = run.attempt2.every((p) => p.chapters.every((c) => c.steer?.change !== 'referral' || p.end.outcome === 'care'))
if (!referralsKept) throw new Error('a referral did not end the plan for safety')
const main = run.attempt2
const pacedRows = main.flatMap((p) => p.chapters.flatMap((c) => c.reminders.filter((x) => x.paced).map((x) => ({ id: p.id, name: p.name, ch: c.n, ...x.paced, text: x.text }))))
const movedRows = main.flatMap((p) => p.chapters.filter((c) => c.oneADay).map((c) => ({ id: p.id, name: p.name, ch: c.n, ...c.oneADay })))
const CHANGE = 'The 5th’s way back after missed days, plus the chat-engine feedback from the 4th to 6th runs: no reminder or way back inside a person’s busy window (Lina’s night shift, Siti’s kids’ bedtime …; it comes just after), and never two chapters on one day.'
const mean = (xs) => (xs.length ? r3(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
const out = {
  ...third3,
  generated: 'Iteration 5th, attempt 2 (the way back plus pace by routine and one chapter a day; control Iteration 3rd’s product with learner L-v2), seed "iter1", deterministic',
  coverage: E.out.coverage.map((c) => ({ ...c, reached: main.filter((p) => p.chapters.some((ch) => ch.log.some((e) => E.reaches(e, c.id)))).map((p) => p.id) })),
  byUi: E.tally(main),
  personas: main,
  iteration: {
    n: 5,
    attempt: 2,
    rule: { version: 3, careGuard: 'rate', attempt: 2 },
    baseline: 'series-b-iteration-3',
    change: CHANGE,
    realityLabels: { asIs: 'Our rules (3rd’s reality)', assumed: '+ assumption A-resp' },
    defaultReality: 'asIs',
    assumption: { id: 'A-resp', set: '18 Dec 2026 for U308; not tuned (registry: docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json)', note: 'Reported beside the verdict, not judged.' },
    assumptions: [{ id: 'A-life', set: 'Iteration 3rd', note: 'Life events, unchanged.' }, { id: 'A-voice', set: 'Iteration 3rd', note: 'How people answer, unchanged.' }, { id: 'A-pace', set: 'J438', note: 'A reminder moved out of the busy window no longer meets the existing clash term (Siti); no new number. Sensitivity: zeroPace.' }, { id: 'A-day', set: 'J438', note: 'One chapter a day; no new probability. Sensitivity: paceOnly.' }],
    asIs: { first: measure(run.control), second: measure(run.attempt2), people: C.people(run.control, run.attempt2), note: 'Our rules: the control is Iteration 3rd’s product with learner L-v2 (the 5th’s control); attempt 2 adds the way back, pace by routine and one chapter a day.' },
    assumed: { first: measure(run.controlA), second: measure(run.attempt2A), people: C.people(run.controlA, run.attempt2A), note: 'The same comparison with A-resp in both arms (reported, not judged).' },
    seeds: { seeds: SEEDS, note: `${N} fresh seeds (N adopted by the rate guard’s power check, rule v3.1). Every arm paired (the same first day for every person). The 10 people are the same in every seed, so a verdict is about these personas under these rules, never about people.`, rows: rows.map((r) => ({ seed: r.seed, asIs: r.asIs, assumed: r.assumed })) },
    improvement: { rule: V.RULE3_1.text, written: V.RULE3_1.written, reality: 'asIs', improved: J.improved, checks: J.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, detail: `${C.fmt(c.t)}${c.pAdj !== undefined ? `, Holm p ${c.pAdj}` : ''}` })) },
    vsFifth: { label: 'Secondary, labelled: attempt 2 vs the 5th (the way back alone), same seeds, rule v3.1', verdict: J5.verdict, improved: J5.improved, checks: J5.checks.map((c) => ({ id: c.id, label: c.label, ok: c.ok, worse: !!c.worse, t: C.tl(c.t), pAdj: c.pAdj })), rows: rows.map((r) => ({ seed: r.seed, fifth: r.fifth.asIs, fifthA: r.fifth.assumed })) },
    countGuard: { label: 'The same comparison with the safety-pause guard as a count (rule v3 as J434 wrote it), for information', verdict: JC.verdict },
    fifthOnTheseSeeds: { label: 'The 5th vs the control on these seeds, rule v3.1, for information', verdict: JF.verdict, checks: JF.checks.map((c) => ({ id: c.id, t: C.tl(c.t), pAdj: c.pAdj })) },
    ablations: Object.fromEntries(ABL.map((k) => [k, { verdict: JAB[k].verdict, checks: JAB[k].checks.map((c) => ({ id: c.id, t: C.tl(c.t), pAdj: c.pAdj })), rows: rows.map((r) => r.ablation[k]) }])),
    shown: { note: 'Display measures from the board’s own thread and timeline (as our rules are): minutes from the first message to the first chapter played (median over the people who played one), coach bubbles and person messages (chat turns: counted, not priced: no agreed price for a chat turn).', mean: Object.fromEntries(['control', 'fifth', 'attempt2'].map((k) => [k, { firstChapterMin: mean(shownRows.map((r) => r[k].firstChapterMin).filter((x) => x !== null)), coachBubbles: mean(shownRows.map((r) => r[k].coachBubbles)), personMessages: mean(shownRows.map((r) => r[k].personMessages)) }])), rows: shownRows },
    preregistered: 'docs/simulation/board/series-b/prereg/J438-5th-attempt-2.md',
    learner: { id: 'L-v2', file: 'src/admin/data/simulation/personLearner.ts', preregistered: 'docs/simulation/board/series-b/prereg/J430.json' },
    needsAcross: { seeds: N, arm: 'Iteration 5th, attempt 2 as our rules are', feature: C.across(needRows.feature), ui: C.across(needRows.ui) },
    wayBack: { minutes: W.WAY_MIN, fromAttempt: W.FROM_ATTEMPT, rows: main.flatMap((p) => p.chapters.filter((c) => c.wayBack).map((c) => ({ id: p.id, name: p.name, ch: c.n, ...c.wayBack, text: c.reminders.find((x) => x.kind === 'wayback')?.text ?? '' }))), power: { adopted: N, rule: '3.1', underpowered: POWER.underpowered }, rule: 'As in 5th.' },
    pace: { CLASH_LIFT: A2.CLASH_LIFT, AFTER_BUSY: A2.AFTER_BUSY, rows: pacedRows, rule: 'A reminder or way back inside the busy window goes five minutes after it; Siti’s clash term no longer applies on that day.' },
    oneADay: { NEXT_DAY: A2.NEXT_DAY, rows: movedRows, rule: 'A chapter planned for the day the last one was played, or earlier, is offered the next day.' },
    safety: { guarded, referralsKept, note: 'Every reminder line passed the brain’s diagnosis guard; every referral still pauses the plan.' },
    life: third3.iteration.life,
    variant: { same: false, note: 'No learned-weights variant for this iteration.' },
  },
}
delete out.iteration.ablation
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-iteration5b.json' : 'check: DIFFERS from seriesB-iteration5b.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'sim.json'), json)
writeFileSync(target, json)
const show = (m) => `${m.flip}/${m.care}/${m.drop} played ${m.played} mood/p ${m.moodPerPerson} pause rate ${m.pauseRate} way ${m.wayBackPlayed}/${m.wayBacks} paced ${m.pacedReminders} sameDay ${m.sameDayOffers} $${m.usd}`
for (const k of ['asIs', 'assumed']) for (const a of ['first', 'second']) console.log(k.padEnd(8), a.padEnd(7), show(out.iteration[k][a]))
console.log('shown', JSON.stringify(out.iteration.shown.mean))
console.log('bytes', json.length)
