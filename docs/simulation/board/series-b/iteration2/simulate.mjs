// Simulation board, Iteration 2nd (J416 / U310). ONE change against Iteration 1st (../iteration1/): when the brain has
// insights in a chapter and no playbook card carries them, that chapter's After window opens with an insight card that
// does (`MODE.every` in the shared engine). Everything else is Iteration 1st's: the same 10 personas, voices, sources,
// signals, plans, playbook, rules, scoring, cost model, learning loop and variant, and the same seeds (iter1 + 19).
//
// No persona rule reads a card, so the honest expectation is that outcomes cannot move. This generator reports two arms:
//   as-is     the committed reality. It must end exactly like Iteration 1st for every person under every seed (it throws
//             otherwise): the card is seen, nothing else changes.
//   assumed   ASSUMPTION A-card (CARD_NEW / CARD_REPEAT in ../iteration1/simulate.mjs, set on 18 Dec 2026 before this
//             file was first run, hidden from the brain, never tuned): after a played chapter whose cards showed an
//             insight the person had not seen, the next chapter's play chance is +0.04; if every insight shown was one
//             already seen, −0.02. Iteration 1st under the same assumption is the control (same reality, only the change
//             differs), so the difference is the attribution of the change under our assumption, nothing more.
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/iteration2/simulate.mjs           (writes sim.json and the src copy)
//   node docs/simulation/board/series-b/iteration2/simulate.mjs --check   (reruns and compares byte for byte; writes nothing)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E, CARD_NEW, CARD_REPEAT } = await import('../iteration1/simulate.mjs')
const { personMeasures } = await import('../measures.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-iteration2.json')

const r3 = (x) => Math.round(x * 1000) / 1000
const ARMS = {
  first: { every: false, cardEffect: false },
  second: { every: true, cardEffect: false },
  firstA: { every: false, cardEffect: true },
  secondA: { every: true, cardEffect: true },
}
const runAll = (mode) => { E.setMode(mode); const ps = E.PERSONAS.map((P) => E.persona(P, true)); E.setMode({ every: false, cardEffect: false }); return ps }

/** The measures the board compares, from a run's full chapters (the same selectors the board uses). */
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  let fired = 0, seen = 0, tAsk = 0, tOk = 0, checks = 0, better = 0
  for (const p of ps) for (const c of p.chapters) {
    for (const x of c.data?.decisions ?? []) if (x.type === 'insight') { fired++; if (x.shown) seen++ }
    for (const e of c.log) {
      if (e.ui === 'typed' && e.reply && e.reply.kind !== 'n/a') { tAsk++; if (e.reply.kind !== 'none') tOk++ }
      if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged')) { checks++; if (e.checkin.after > e.checkin.before) better++ }
    }
  }
  return {
    flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played,
    insightsFired: fired, insightsSeen: seen, typedAsked: tAsk, typedAnswered: tOk, checkins: checks, felt: checks ? r3(better / checks) : null,
    goal: s.goal, uplift: s.uplift, usd: s.usd, perDollar: s.density.perDollar === null ? null : r3(s.density.perDollar), brier: s.brier, velocity: s.velocity.goal,
    ...personMeasures(ps), // J430: verdict rule version 2
  }
}
const people = (a, b) => a.map((p, i) => {
  const q = b[i]
  const one = (x) => ({ outcome: x.end.outcome, ch: x.end.ch, played: x.chapters.filter((c) => c.play.ok).length, seen: x.chapters.reduce((t, c) => t + (c.data?.decisions ?? []).filter((d) => d.type === 'insight' && d.shown).length, 0), fired: x.chapters.reduce((t, c) => t + (c.data?.decisions ?? []).filter((d) => d.type === 'insight').length, 0) })
  return { id: p.id, name: p.name, first: one(p), second: one(q) }
})
// U313 (J420): paired = the same people on the same days with the same life events, data-source signals and rolls. The
// first chapter comes before the change can act, so its life events and the signals the brain used must match person by
// person (checked under every seed).
const firstKey = (p) => JSON.stringify([p.chapters[0]?.n, p.chapters[0]?.life ?? null, p.chapters[0]?.data?.used ?? null, p.chapters[0]?.data?.day ?? null])
const assertPaired = (a, b, where) => a.forEach((p, i) => { if (firstKey(p) !== firstKey(b[i])) throw new Error(`not paired: ${where} ${p.id}`) })
const sameEnds = (a, b) => a.every((p, i) => JSON.stringify(p.end) === JSON.stringify(b[i].end) && JSON.stringify(p.chapters.map((c) => [c.play.ok, c.play.attempts.length])) === JSON.stringify(b[i].chapters.map((c) => [c.play.ok, c.play.attempts.length])))

/* ---------- seed iter1: the committed run (as-is) and the assumed arms ---------- */
E.setSeed('iter1')
const runs = Object.fromEntries(Object.entries(ARMS).map(([k, m]) => [k, runAll(m)]))
if (JSON.stringify(runs.first) !== JSON.stringify(E.main)) throw new Error('Iteration 1st arm differs from the committed Iteration 1st')
if (!sameEnds(runs.first, runs.second)) throw new Error('as-is: Iteration 2nd moved an outcome or a play, but no persona rule reads a card')
console.log('as-is: Iteration 2nd ends exactly like Iteration 1st for all 10 people (every play the same)')

/* ---------- 20 seeds: the same four arms; the as-is null check must hold under every seed ---------- */
const rows = []
for (const seed of E.SEEDS) {
  E.setSeed(seed)
  const r = Object.fromEntries(Object.entries(ARMS).map(([k, m]) => [k, runAll(m)]))
  if (!sameEnds(r.first, r.second)) throw new Error(`as-is null check failed under seed ${seed}`)
  assertPaired(r.firstA, r.secondA, seed)
  rows.push({ seed, asIs: { first: measure(r.first), second: measure(r.second) }, assumed: { first: measure(r.firstA), second: measure(r.secondA) } })
}
E.setSeed('iter1')

/* ---------- the learned-weights variant under Iteration 2nd's MODE: must equal Iteration 1st's ---------- */
E.setMode(ARMS.second)
const v2 = E.buildVariant(runs.second)
E.setMode(ARMS.first)
const variantSame = JSON.stringify(v2) === JSON.stringify(E.variantOut)
if (!variantSame) throw new Error('the learned-weights variant differs under Iteration 2nd, but it reads no card')
console.log('variant: re-run under Iteration 2nd, identical to Iteration 1st’s (null check, control, variant, 20 seeds)')

/* ---------- the file the board reads ---------- */
const main = runs.second
const CHANGE = 'When the brain has a new insight, the chapter’s After window shows it on an insight card, in every chapter it fires, instead of only in the playbook’s few insight-card chapters.'
const out = {
  ...E.out,
  generated: 'Series B · Iteration 2 (one change: every new insight on a card), seed "iter1", deterministic',
  coverage: E.out.coverage.map((c) => ({ ...c, reached: main.filter((p) => p.chapters.some((ch) => ch.log.some((e) => E.reaches(e, c.id)))).map((p) => p.id) })),
  byUi: E.tally(main),
  personas: main,
  iteration: {
    n: 2,
    baseline: 'series-b-iteration-1',
    change: CHANGE,
    assumption: {
      id: 'A-card', CARD_NEW, CARD_REPEAT,
      set: '18 Dec 2026, before Iteration 2nd was first run; not tuned after',
      note: 'ASSUMPTION, hidden from the brain: no persona rule reads a card, so this is the only way a card can matter here. After a played chapter whose cards showed an insight the person had not seen before, the next chapter’s play chance is +0.04; if every insight shown had been seen before, −0.02 (repetition). No effect on mood: a card is not a practice. Iteration 1st under the same assumption is the control.',
    },
    asIs: { first: measure(runs.first), second: measure(runs.second), people: people(runs.first, runs.second), note: 'The committed reality: no persona rule reads a card, so every outcome and every play is the same as Iteration 1st (checked under all 20 seeds).' },
    assumed: { first: measure(runs.firstA), second: measure(runs.secondA), people: people(runs.firstA, runs.secondA), note: 'Under ASSUMPTION A-card for both: Iteration 1st (control) and Iteration 2nd differ only in where insights are shown.' },
    seeds: { seeds: E.SEEDS, note: 'Each seed re-draws every roll; people, plans, playbook, data sources, rules and the assumption are the same. The as-is null check passed under every seed.', rows },
    variant: { same: variantSame, note: 'The learned-weights variant (null check, control, variant, 20 seeds) re-run under Iteration 2nd is identical to Iteration 1st’s: it reads no card. The board shows that file for both.' },
  },
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-iteration2.json' : 'check: DIFFERS from seriesB-iteration2.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'sim.json'), json)
writeFileSync(target, json)
const show = (m) => `${m.flip}/${m.care}/${m.drop} played ${m.played} seen ${m.insightsSeen}/${m.insightsFired} typed ${m.typedAnswered}/${m.typedAsked} goal ${m.goal} uplift ${m.uplift} $${m.usd} per$ ${m.perDollar} brier ${m.brier}`
for (const k of ['asIs', 'assumed']) for (const a of ['first', 'second']) console.log(k.padEnd(8), a.padEnd(7), show(out.iteration[k][a]))
console.log('bytes', json.length)
