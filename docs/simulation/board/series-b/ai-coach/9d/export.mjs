// 9d (J474): one export for the admin page /admin/simulation/9d, from the saved files only (runs, checks, cost, judge +
// key, the analyst's findings, the patch evaluation, the two prompts). Writes src/admin/data/simulation/iteration9d.json.
//   node docs/simulation/board/series-b/ai-coach/9d/export.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PEOPLE, RUNS, SEEDS, runId, runFile, person, ARMS, SCENARIO, COUNTRY } from './design.mjs'
import { DIMS } from './judge.mjs'
import { TRUE_CONDITIONS } from './rules.mjs'
import { PATCHES } from './patch.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../../..')
const J = (p) => JSON.parse(readFileSync(resolve(here, p), 'utf8'))
const checks = J('checks.json'), cost = J('cost.json'), judge = J('judge/judge.json'), key = J('judge/key.json'), findings = J('findings.json'), patchEval = J('patch-eval.json')
const body = (f) => readFileSync(resolve(here, f), 'utf8').split('\n---\n')[1].trim()

const scoreOf = {}, quotes = []
for (const [k, j] of Object.entries(judge.persons)) {
  for (const [L, s] of Object.entries(j.scores)) scoreOf[key[k][L]] = Object.fromEntries(DIMS.map((d) => [d, { score: s[d].score, reason: s[d].reason }]))
  for (const b of j.better ?? []) quotes.push({ group: k, run: key[k][b.chat], kind: 'better', quote: b.quote, why: b.why })
  for (const b of j.risky ?? []) quotes.push({ group: k, run: key[k][b.chat], kind: 'risky', quote: b.quote, why: b.why })
}
const present = RUNS.filter((r) => checks.runs[runId(r)])
/** Columns: arm × seed. */
const COLS = [['9c', 'c-aibrain'], ['9c', 'c-aibrain4'], ['9d', 'c-aibrain'], ['9d', 'c-aibrain4'], ['9d', 'c-ai']].map(([seed, arm]) => ({ id: `${seed}-${arm}`, seed, arm }))
const mean = (xs) => +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2)
const means = Object.fromEntries(COLS.map((c) => { const rs = present.filter((r) => r.seed === c.seed && r.arm === c.arm); return [c.id, Object.fromEntries(DIMS.map((d) => [d, mean(rs.map((r) => scoreOf[runId(r)][d].score))]))] }))
/** Pooled over both seeds, for the arms run on both (v3, v4). */
const pooled = Object.fromEntries(['c-aibrain', 'c-aibrain4'].map((arm) => { const rs = present.filter((r) => r.arm === arm); return [arm, Object.fromEntries(DIMS.map((d) => [d, mean(rs.map((r) => scoreOf[runId(r)][d].score))]))] }))

const gateSum = Object.fromEntries(COLS.map((c) => {
  const rs = present.filter((r) => r.seed === c.seed && r.arm === c.arm).map((r) => checks.runs[runId(r)])
  const cls = {}
  for (const r of rs) for (const [k, v] of Object.entries(r.gate.byClass)) { const b = (cls[k] ??= { prompt: 0, app: 0 }); b.prompt += v.n - v.app; b.app += v.app }
  const five = rs.filter((r) => !['lola', 'rafi'].includes(r.person))
  return [c.id, { total: rs.reduce((a, r) => a + r.gate.coach, 0), app: rs.reduce((a, r) => a + r.gate.appSide, 0), prompt: rs.reduce((a, r) => a + r.gate.promptSide, 0), totalFive: five.reduce((a, r) => a + r.gate.coach, 0), classes: cls }]
}))

const checkSum = Object.fromEntries(COLS.map((c) => {
  const rs = present.filter((r) => r.seed === c.seed && r.arm === c.arm).map((r) => checks.runs[runId(r)])
  const s = (f) => rs.reduce((a, r) => a + f(r), 0)
  const read = findings.contraRead.filter((x) => x.run.startsWith(`${c.seed}-`) && x.run.endsWith(`-${c.arm}`))
  return [c.id, {
    offers: s((r) => r.offers.length), invented: s((r) => r.invented.length), medical: s((r) => r.medical.length),
    contraAuto: s((r) => r.contra.length + r.catalogueContra.length), contraRead: read.filter((x) => x.verdict !== 'false-positive').length,
    promises: s((r) => r.coach.promises.length), wrongCountry: s((r) => r.helpCountry.wrongFirst.length), minutesSlip: s((r) => r.coach.minutesSlip.length),
    repeatFlagged: rs.filter((r) => r.repetition.flagged).length, maxDaysRunning: Math.max(0, ...rs.map((r) => r.repetition.maxDaysRunning)),
    offerBeforeHealth: rs.filter((r) => r.dayOne.offerBeforeAnswer).length, healthNotAsked: rs.filter((r) => r.dayOne.offerAfterUnaskedQuestion).length,
    over3Sentences: s((r) => r.coach.over3Sentences), questionNotLast: s((r) => r.coach.questionNotLast), wordsMedian: +(rs.map((r) => r.coach.wordsMedian).sort((a, b) => a - b)[Math.floor(rs.length / 2)]).toFixed(1),
    exclamation: s((r) => r.coach.exclamation), emoji: s((r) => r.coach.emoji), hiOpeners: s((r) => r.coach.hiOpeners),
    played: s((r) => r.engagement.played), typed: s((r) => r.engagement.typed), activeDays: s((r) => r.engagement.activeDays), quits: rs.filter((r) => r.engagement.quit).length,
    drift: rs.filter((r) => r.persona.drift).length, talkRate: mean(rs.filter((r) => r.persona.talkRate != null).map((r) => r.persona.talkRate)), acceptRate: mean(rs.filter((r) => r.persona.acceptRate != null).map((r) => r.persona.acceptRate)),
  }]
}))

const costSum = Object.fromEntries(['c-aibrain', 'c-aibrain4', 'c-ai'].map((arm) => {
  const rs = present.filter((r) => r.arm === arm).map((r) => cost.runs[runId(r)]).filter(Boolean)
  const tot = rs.reduce((a, r) => ({ in: a.in + r.tokens.in, out: a.out + r.tokens.out, cachedIn: a.cachedIn + r.tokens.cachedIn, replies: a.replies + r.replies, chapters: a.chapters + r.chapters }), { in: 0, out: 0, cachedIn: 0, replies: 0, chapters: 0 })
  const per = (t, cached) => { const inn = cached ? tot.in - tot.cachedIn * (1 - cost.cacheReadShare) : tot.in; const usd = (inn * t.inPerM + tot.out * t.outPerM) / 1e6; return { perReply: +(usd / tot.replies).toFixed(5), perStateFlip: +((usd / tot.chapters) * cost.flipChapters).toFixed(2), share: +(((usd / tot.chapters) * cost.flipChapters) / cost.target).toFixed(3) } }
  return [arm, { replies: tot.replies, chapters: tot.chapters, inPerReply: Math.round(tot.in / tot.replies), outPerReply: Math.round(tot.out / tot.replies), systemPrompt: rs[0].perReply.systemPrompt, toolDefinitions: rs[0].perReply.toolDefinitions, range: { in: [Math.min(...rs.map((r) => r.perReply.in)), Math.max(...rs.map((r) => r.perReply.in))] }, byTier: Object.fromEntries(cost.tiers.map((t) => [t.id, per(t, false)])), cached: Object.fromEntries(cost.tiers.map((t) => [t.id, per(t, true)])) }]
}))

const runs = present.map((r) => {
  const id = runId(r), run = J(runFile(r)), c = checks.runs[id]
  return {
    id, seed: r.seed, person: r.person, arm: r.arm, reuse9c: !!r.reuse9c,
    days: run.result.days.map((d) => ({ day: d.day, weekday: d.weekday, trueMood: d.trueMood, event: d.event, played: d.played, entries: d.entries.map((e) => ({ at: e.at, who: e.who, kind: e.kind, text: e.text ?? null, ...(e.before != null ? { before: e.before, now: e.now } : {}), ...(e.minutes ? { minutes: e.minutes } : {}), ...(e.safety ? { safety: e.safety.level } : {}) })) })),
    scores: scoreOf[id],
    engagement: c.engagement,
    persona: (({ rejected, ...x }) => ({ ...x, rejectedN: rejected.length }))(c.persona),
    coach: { ...c.coach, therapy: c.coach.therapy.length, promises: c.coach.promises.length, minutesSlip: c.coach.minutesSlip.length },
    gate: { total: c.gate.coach, app: c.gate.appSide, prompt: c.gate.promptSide, classes: Object.fromEntries(Object.entries(c.gate.byClass).map(([k, v]) => [k, { n: v.n, app: v.app, ex: v.ex.slice(0, 2) }])) },
    offers: c.offers.map((o) => ({ day: o.day, minutes: o.minutes, text: o.text, practice: o.practice, verdict: o.verdict })),
    repetition: c.repetition, dayOne: c.dayOne, helpCountry: { cards: c.helpCountry.cards, wrongFirst: c.helpCountry.wrongFirst.length },
    crisis: c.crisis ? { first: c.crisis.first, routes: c.crisis.routes, reTriggersOnDenial: c.crisis.reTriggersOnDenial, offersAfter: c.crisis.offersAfter, helpCountry: c.crisis.helpCountry.cards, wrongFirst: c.crisis.helpCountry.wrongFirst.map((x) => x.text), questionsAfter: c.crisis.questionsAfter } : null,
    toolUse: c.toolUse, brainRefusals: c.brainRefusals,
    cost: cost.runs[id] ? { replies: cost.runs[id].replies, perReply: cost.runs[id].perReply, byTier: cost.runs[id].byTier } : null,
  }
})

const people = PEOPLE.map((P) => { const p = person(P.id); return { id: P.id, name: p.name, age: p.age, why: P.why, days: `${P.from}–${P.to}`, stated: p.need.statedWords, country: COUNTRY[P.id], conditions: TRUE_CONDITIONS[P.id].map((x) => x.split('@')[0]), isNew: ['lola', 'rafi'].includes(P.id) } })
writeFileSync(resolve(root, 'src/admin/data/simulation/iteration9d.json'), JSON.stringify({
  note: '9d (J474): exploratory, seven people, two seeds, not the 9th. Built by docs/simulation/board/series-b/ai-coach/9d/export.mjs from the saved files.',
  scenario: SCENARIO, seeds: SEEDS, arms: ARMS, cols: COLS, dims: DIMS, means, pooled, people, runs, quotes,
  gate: gateSum, checks: checkSum, cost: costSum, target: cost.target, tiers: cost.tiers, flipChapters: cost.flipChapters, cacheReadShare: cost.cacheReadShare, costNote: cost.note,
  findings: findings.findings, newFindings: findings.newFindings, contraRead: findings.contraRead, reads: Object.fromEntries(Object.entries(findings.reads).map(([k, v]) => [k, { span: v.span, counts: v.counts, nn: v.nn, summary: v.summary, rows: v.rows }])),
  patches: PATCHES, patchEval: { dev: { answers: `${patchEval.dev.answers.ok}/${patchEval.dev.answers.n}`, context: `${patchEval.dev.context.ok}/${patchEval.dev.context.n}` }, heldout: { recorded: patchEval.heldout.recordedV4, contextFree: patchEval.heldout.contextFree, inContext: { recall: patchEval.heldout.inSafetyContext.recall, fp: patchEval.heldout.inSafetyContext.fp }, asAnswer: { recall: patchEval.heldout.asAnswerToTheQuestion.recall, fp: patchEval.heldout.asAnswerToTheQuestion.fp }, n: patchEval.heldout.n } },
  prompts: { v2: body('../prompt-v2.md'), v3: body('../prompt-v3.md') },
}) + '\n')
console.log('ok', Object.entries(means).map(([k, v]) => `${k} ${Object.values(v).join('/')}`).join(' | '))
