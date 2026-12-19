// Simulation board, Iteration 3rd (J418 / U311). The product owner's plan for Iteration 3rd, all at once (approved):
//   a) real exchanges: people answer like people (non-answers, something else going on, late, a rare typo, an
//      unprompted message when life gets in the way), and the coach asks the check-in in rotating formats (a face, a
//      word, now and then a number) instead of "Mood 0–10, before and after" every chapter;
//   b) AI replies as varied as the app's chat: a plan card, a weekly data card (example readings), "what helps you most"
//      ranking bars from the person's own check-ins, titled insight cards, Apply / Review changes on the change message;
//   c) life events per person (the business owner's idea), seeded, effects set before looking (assumption A-life);
//   d) an insight shows once, and again only when it changed (Iteration 2nd's lesson);
//   e) an Insight agent that owns turning insights and known life events into actions (card or hold, a shorter chapter,
//      a reminder shift), scored like the other agents.
// Control: Iteration 2nd (every new insight on a card) under the SAME reality as Iteration 3rd: the same people, life
// events, ways of answering, seeds, plans, rules, scoring, cost model and learning loop. Only the product differs.
// Per-change ablations: each product change alone on top of the control, same reality and seeds.
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/iteration3/simulate.mjs           (writes sim.json, variant.json and the src copies)
//   node docs/simulation/board/series-b/iteration3/simulate.mjs --check   (reruns and compares byte for byte; writes nothing)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E, CARD_NEW, CARD_REPEAT, CHANGED_BY, INSIGHT_TITLE } = await import('../iteration1/simulate.mjs')
const { EFFECT, EVENTS, START_FROM, START_SPAN, TELL_EXTRA, TELL_MAX, lifeOf } = await import('./life.mjs')
const { STYLE, FORMATS, READING } = await import('./voices3.mjs')
const { personMeasures } = await import('../measures.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-iteration3.json')
const vtarget = resolve(root, 'src/admin/data/simulation/seriesB-iteration3-variant.json')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const { predictSequence } = await server.ssrLoadModule('/src/brain/analysis.ts')
const { momentScore } = await server.ssrLoadModule('/src/brain/goalScore.ts')
const { engagementsOf } = await server.ssrLoadModule('/src/admin/data/simulation/predictionLoop.ts')
const { assertNoDiagnosis } = await server.ssrLoadModule('/src/admin/data/signalRules.ts')
await server.close()

const r3 = (x) => Math.round(x * 1000) / 1000
const r2 = (x) => Math.round(x * 100) / 100
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
// The reality both arms live in (A-life + how people answer); `assumed` adds A-card (Iteration 2nd's assumption).
const REAL = { life: true, real: true }
const PRODUCT = {
  control: { every: true },
  third: { every: true, formats: true, variety: true, once: true, agent: true },
  formats: { every: true, formats: true },
  variety: { every: true, variety: true },
  once: { every: true, once: true },
  agent: { every: true, agent: true },
}
const ABLATIONS = ['formats', 'variety', 'once', 'agent']
const modeOf = (product, assumed) => ({ ...OFF, ...REAL, ...PRODUCT[product], cardEffect: assumed })
const runAll = (mode) => { E.setMode(mode); const ps = E.PERSONAS.map((P) => E.persona(P, true)); E.setMode(OFF); return ps }

/* ---------- the Insight agent's score: each action is credited with what follows it ----------
 * Like an AKP lead under lead-only credit: the engagement part of the goal score of the next chapter's play moment
 * (did the person come back, against the brain's forecast). Minus × 2, plus × 1 as everywhere (goalScore.ts). */
function agentScore(ps) {
  const by = {}
  for (const p of ps) {
    const preds = predictSequence(engagementsOf(p))
    for (const c of p.chapters) for (const a of c.agent ?? []) {
      const nextPlay = preds.find((x) => x.kind === 'play' && x.chapter === c.n + (a.action === 'plan' || a.action === 'reminder' ? 0 : 1))
      const pts = nextPlay ? momentScore(nextPlay).parts.engagement : 0
      const row = (by[a.action] ??= { action: a.action, n: 0, points: 0, plus: 0, minus: 0 })
      row.n++; row.points = r2(row.points + pts); if (pts > 0) row.plus++; if (pts < 0) row.minus++
    }
  }
  const rows = Object.values(by).sort((a, b) => b.n - a.n)
  return { rows, total: r2(rows.reduce((s, r) => s + r.points, 0)), n: rows.reduce((s, r) => s + r.n, 0) }
}

/** The measures the board compares (Iteration 2nd's, plus what Iteration 3rd adds). */
function measure(ps, withAgent = false) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  let fired = 0, seen = 0, held = 0, tAsk = 0, tOk = 0, checks = 0, better = 0, felt = 0, late = 0, deflect = 0, aside = 0, typos = 0, told = 0, evDays = 0, known = 0, minutesCut = 0
  const cards = { insight: 0, ranking: 0, weekly: 0, plan: 0, apply: 0 }
  const formats = { number: 0, face: 0, word: 0 }
  const actions = { card: 0, hold: 0, plan: 0, reminder: 0 }
  for (const p of ps) for (const c of p.chapters) {
    for (const x of c.data?.decisions ?? []) if (x.type === 'insight') { fired++; if (x.shown) seen++; if (x.held) held++ }
    if (c.life) evDays++
    for (const a of c.agent ?? []) actions[a.action]++
    for (const e of c.log) {
      if (e.ui === 'typed' && e.reply && e.reply.kind !== 'n/a') { tAsk++; if (e.reply.kind !== 'none') tOk++ }
      if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged')) {
        // "Feels better" from what the person felt (a face or a word is read as a band, which would hide small rises).
        const f = e.checkin.felt ?? e.checkin
        checks++; if (f.after > f.before) better++
        if (c.play.ok) felt += f.after - f.before
        formats[e.checkin.format ?? 'number']++
      }
      if (e.reply?.late) late++
      if (e.reply?.style === 'deflect') deflect++
      if (e.reply?.style === 'aside') aside++
      if (e.reply?.base) typos++
      if (e.said && e.event) told++ // J429: life events told (a message the person writes first about something else is not one)
      if (e.event) known++
      if (e.card && (c.play.ok || e.window === 'Before')) { const k = e.card.kind; if (k in cards) cards[k]++ }
      if (e.apply && e.reply?.kind !== 'none' && e.reply?.kind !== 'n/a') cards.apply++
    }
  }
  for (const p of ps) for (const c of p.chapters) for (const a of c.agent ?? []) if (a.action === 'plan') { const m = /(\d+) → (\d+) min/.exec(a.effect); if (m) minutesCut += Number(m[1]) - Number(m[2]) }
  return {
    flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played,
    insightsFired: fired, insightsSeen: seen, insightsHeld: held, typedAsked: tAsk, typedAnswered: tOk, checkins: checks, felt: checks ? r3(better / checks) : null,
    goal: s.goal, uplift: s.uplift, feltUplift: felt, usd: s.usd, perDollar: s.density.perDollar === null ? null : r3(s.density.perDollar), brier: s.brier, velocity: s.velocity.goal,
    replies: { late, deflect, aside, typos, told }, eventChapters: evDays, known, cards, formats, actions, minutesCut,
    ...(withAgent ? { agentPoints: agentScore(ps).total } : {}),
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

/* ---------- seed iter1 ---------- */
E.setSeed('iter1')
const runs = {}
for (const k of Object.keys(PRODUCT)) { runs[k] = runAll(modeOf(k, false)); runs[`${k}A`] = runAll(modeOf(k, true)) }
// Null check for the persona side of (a): how people answer is content and timing only. The control with and without
// it must end the same for every person, every play the same (an unprompted message changes nothing the control reads).
const controlNoReal = runAll({ ...modeOf('control', false), real: false })
if (!sameEnds(runs.control, controlNoReal)) throw new Error('how people answer moved an outcome in the control, but it is content and timing only')
console.log('null check: how people answer is content only (control with and without it: every play and end the same)')
// Iteration 2nd as committed (no life events, no new ways of answering), for reference only.
const second = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-iteration2.json'), 'utf8'))

/* ---------- safety: every new card text passes the brain's diagnosis guard; crisis routing (referral) intact ---------- */
let guarded = 0
for (const p of runs.third) for (const c of p.chapters) for (const e of c.log) {
  for (const t of [e.text, ...(e.card?.lines ?? []), e.card?.title ?? '', ...(e.card?.metrics ?? []).map((m) => `${m.label} ${m.value} ${m.change}`)]) { assertNoDiagnosis(t); guarded++ }
}
const referralsKept = runs.third.every((p) => p.chapters.every((c) => c.steer?.change !== 'referral' || p.end.outcome === 'care'))
if (!referralsKept) throw new Error('a referral did not end the plan for safety')
console.log(`safety: ${guarded} texts passed the diagnosis guard; every referral still pauses the plan`)

/* ---------- 20 seeds: control, Iteration 3rd and each change alone, in both realities ---------- */
const rows = []
for (const seed of E.SEEDS) {
  E.setSeed(seed)
  const row = { seed, asIs: {}, assumed: {}, ablation: { asIs: {}, assumed: {} } }
  for (const [rk, assumed] of [['asIs', false], ['assumed', true]]) {
    const ctl = runAll(modeOf('control', assumed)), thd = runAll(modeOf('third', assumed))
    assertPaired(ctl, thd, seed)
    row[rk] = { first: measure(ctl), second: measure(thd, true) }
    for (const k of ABLATIONS) row.ablation[rk][k] = measure(runAll(modeOf(k, assumed)))
  }
  if (seed !== 'iter1') { // the persona-side null check under every seed
    const a = runAll(modeOf('control', false)), b = runAll({ ...modeOf('control', false), real: false })
    if (!sameEnds(a, b)) throw new Error(`answer-style null check failed under seed ${seed}`)
  }
  rows.push(row)
}
E.setSeed('iter1')

/* ---------- the learned-weights variant re-run under Iteration 3rd (its own file: it now differs) ---------- */
E.setMode(modeOf('third', false))
const variant = E.buildVariant(runs.third, { extra: true })
E.setMode(OFF)
variant.generated = 'Iteration 3rd · learned-weights variant (U311), seed "iter1", deterministic'
const vjson = JSON.stringify(variant)

/* ---------- the file the board reads ---------- */
const main = runs.third
const lifeTable = Object.fromEntries(E.PERSONAS.map((P) => [P.id, lifeOf(P.id, (k) => E.roll(k)).map((e) => ({ type: e.type, what: e.what, label: e.label, from: e.from, to: e.to, play: e.play, mood: e.mood, talk: e.talk, cal: e.cal }))]))
const CHANGE = 'Five changes at once (the product owner’s plan): real exchanges (people answer like people; the check-in in rotating formats), AI replies as varied as the app’s chat, life events, an insight once and again only when it changes, and an Insight agent that owns insights.'
const out = {
  ...E.out,
  generated: 'Iteration 3rd (five changes: real exchanges, AI reply variety, life events, insight once, Insight agent), seed "iter1", deterministic',
  coverage: E.out.coverage.map((c) => ({ ...c, reached: main.filter((p) => p.chapters.some((ch) => ch.log.some((e) => E.reaches(e, c.id)))).map((p) => p.id) })),
  byUi: E.tally(main),
  personas: main,
  iteration: {
    n: 3,
    baseline: 'series-b-iteration-2',
    change: CHANGE,
    realityLabels: { asIs: 'Our rules + life events', assumed: '+ assumption A-card' },
    assumption: {
      id: 'A-card', CARD_NEW, CARD_REPEAT,
      set: '18 Dec 2026, before Iteration 2nd was first run; not tuned after',
      note: 'ASSUMPTION, hidden from the brain (from Iteration 2nd, unchanged): after a played chapter whose cards showed an insight the person had not seen before, the next chapter’s play chance is +0.04; if every insight shown had been seen before, −0.02. Control and Iteration 3rd both get it.',
    },
    assumptions: [
      { id: 'A-life', set: '18 Dec 2026, before Iteration 3rd was first run; not tuned after', note: 'ASSUMPTION, hidden from the brain: each person has 2 or 3 life events from their story (a deadline week, travel, a sick child, a cold, a rota change, bad news, a good day), placed by the seed between day 3 and 37. On an event day the play chance, the mood before and the typed-answer chance move by the event’s fixed effect. The control lives through the same events.', effects: EFFECT, events: EVENTS, startFrom: START_FROM, startSpan: START_SPAN, tell: { extra: TELL_EXTRA, max: TELL_MAX } },
      { id: 'A-voice', set: '18 Dec 2026, before Iteration 3rd was first run', note: 'How people answer (content and timing only, own roll keys): non-answers, answering a different thing on event days, rare typos, late replies, an unprompted message when an event starts. Proven content only: the control ends the same with and without it, under all 20 seeds.', style: STYLE },
    ],
    rules: { changedBy: CHANGED_BY, formats: FORMATS, reading: READING, titles: INSIGHT_TITLE },
    asIs: { first: measure(runs.control), second: measure(runs.third, true), people: people(runs.control, runs.third), note: 'Our persona rules plus life events (A-life), for both: the control is Iteration 2nd’s product, Iteration 3rd adds the five changes. The check-in formats (the brain reads a band) and the Insight agent’s shorter chapters reach rules that already exist.' },
    assumed: { first: measure(runs.controlA), second: measure(runs.thirdA, true), people: people(runs.controlA, runs.thirdA), note: 'The same, plus assumption A-card for both (a new insight nudges the next play up, a repeat down).' },
    seeds: { seeds: E.SEEDS, note: 'Each seed re-draws every roll, the life events’ days included; people, plans, playbook, data sources, rules and the assumptions are the same. The answer-style null check passed under every seed.', rows },
    ablations: { ids: ABLATIONS, note: 'Each change alone on top of the control (Iteration 2nd), same reality and seeds. Life events and how people answer are reality, in every arm. The five together can differ from the sum of the parts.', asIs: Object.fromEntries(ABLATIONS.map((k) => [k, measure(runs[k])])), assumed: Object.fromEntries(ABLATIONS.map((k) => [k, measure(runs[`${k}A`])])) },
    insightAgent: { rule: 'Each action is credited with the engagement part of the goal score of the play moment that follows it (a card or hold: the next chapter; a shorter chapter or a reminder shift: the chapter it changed). Minus × 2, plus × 1.', asIs: agentScore(runs.third), assumed: agentScore(runs.thirdA) },
    life: lifeTable,
    secondCommitted: { flip: second.iteration.asIs.second.flip, care: second.iteration.asIs.second.care, drop: second.iteration.asIs.second.drop, played: second.iteration.asIs.second.played, goal: second.iteration.asIs.second.goal, uplift: second.iteration.asIs.second.uplift, note: 'Iteration 2nd as committed (no life events): for reference; the control is Iteration 2nd under Iteration 3rd’s reality.' },
    safety: { guarded, referralsKept, note: 'Every coach text and card line of the run passed the brain’s diagnosis guard (assertNoDiagnosis); every referral still pauses the plan; example readings are labelled.' },
    variant: { same: false, note: 'The learned-weights variant re-run under Iteration 3rd (null check, control, variant, 20 seeds) differs from Iteration 2nd’s (life events, check-in formats and the Insight agent reach its people), so it has its own file.' },
  },
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  const vsame = readFileSync(vtarget, 'utf8') === vjson
  console.log(same ? 'check: identical to seriesB-iteration3.json' : 'check: DIFFERS from seriesB-iteration3.json')
  console.log(vsame ? 'check: identical to seriesB-iteration3-variant.json' : 'check: DIFFERS from seriesB-iteration3-variant.json')
  process.exit(same && vsame ? 0 : 1)
}
writeFileSync(resolve(here, 'sim.json'), json)
writeFileSync(target, json)
writeFileSync(resolve(here, 'variant.json'), vjson)
writeFileSync(vtarget, vjson)
const show = (m) => `${m.flip}/${m.care}/${m.drop} played ${m.played} seen ${m.insightsSeen}/${m.insightsFired} held ${m.insightsHeld} typed ${m.typedAnswered}/${m.typedAsked} goal ${m.goal} uplift ${m.uplift} felt ${m.feltUplift} $${m.usd} per$ ${m.perDollar} brier ${m.brier}`
for (const k of ['asIs', 'assumed']) for (const a of ['first', 'second']) console.log(k.padEnd(8), a.padEnd(7), show(out.iteration[k][a]))
for (const k of ABLATIONS) console.log('ablation', k.padEnd(8), show(out.iteration.ablations.asIs[k]))
console.log('agent', JSON.stringify(out.iteration.insightAgent.asIs))
console.log('bytes', json.length, 'variant bytes', vjson.length)
