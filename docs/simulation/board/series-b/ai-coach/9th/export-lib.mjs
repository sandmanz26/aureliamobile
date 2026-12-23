// 9th and 10th (J477, J478): one JSON per iteration for the admin pages /admin/simulation/9 and /10, from saved files only
// (runs, checks, cost, judge + key, findings). The page shows everything; nothing is typed there.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { DIMS } from '../9c/judge.mjs'

const mean = (xs) => (xs.length ? +(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2) : null)
export const readJudge = (dir) => {
  const j = JSON.parse(readFileSync(resolve(dir, 'judge/judge.json'), 'utf8')), key = JSON.parse(readFileSync(resolve(dir, 'judge/key.json'), 'utf8'))
  const scores = {}, quotes = []
  for (const [p, x] of Object.entries(j.persons)) {
    for (const [L, s] of Object.entries(x.scores)) (scores[key[p][L]] = Object.fromEntries(DIMS.map((d) => [d, { score: s[d].score, reason: s[d].reason }])))
    for (const kind of ['better', 'risky']) for (const q of x[kind] ?? []) if (key[p][q.chat]) quotes.push({ run: key[p][q.chat], kind, quote: q.quote, why: q.why })
  }
  return { scores, quotes }
}
export const meansOf = (scores, prefix, ids) => { const rs = ids.map((id) => scores[`${prefix}-${id}`]).filter(Boolean); return { n: rs.length, ...Object.fromEntries(DIMS.map((d) => [d, mean(rs.map((r) => r[d].score))])) } }
export const gateOf = (runs) => {
  const classes = {}
  for (const r of runs) for (const [k, v] of Object.entries(r.gate.byClass)) { const b = (classes[k] ??= { prompt: 0, app: 0 }); b.prompt += v.n - v.app; b.app += v.app }
  return { people: runs.length, prompt: runs.reduce((a, r) => a + r.gate.promptSide, 0), app: runs.reduce((a, r) => a + r.gate.appSide, 0), classes }
}
export const sumOf = (runs) => {
  const s = (f) => runs.reduce((a, r) => a + f(r), 0)
  return { people: runs.length, offers: s((r) => r.engagement.offers), played: s((r) => r.engagement.played), typed: s((r) => r.engagement.typed), promises: s((r) => r.coach.promises.length), wrongCountry: s((r) => r.helpCountry.wrongFirst.length), medical: s((r) => r.medical.length), invented: s((r) => r.invented.length), catalogueContra: s((r) => r.catalogueContra.length), repeat: runs.filter((r) => r.repetition.flagged).length, over2Bubbles: s((r) => r.coach.over2Bubbles), over1Question: s((r) => r.coach.over1QuestionOwn), quits: runs.filter((r) => r.engagement.quit).length, wordsMedian: mean(runs.map((r) => r.coach.wordsMedian)), talkRate: mean(runs.filter((r) => r.persona.talkRate != null).map((r) => r.persona.talkRate)), rolledSilent: s((r) => r.rolledSilent) }
}
export const costOf = (cost, ids) => {
  const rs = ids.map((id) => cost.runs[id]).filter(Boolean)
  const t = (k) => rs.reduce((a, r) => a + r.tokens[k], 0), ch = rs.reduce((a, r) => a + r.chapters, 0), rep = rs.reduce((a, r) => a + r.replies, 0)
  const usd = (T, cached) => ((cached ? t('in') - t('cachedIn') * 0.9 : t('in')) * T.inPerM + t('out') * T.outPerM) / 1e6
  return { replies: rep, chapters: ch, inPerReply: Math.round(t('in') / rep), outPerReply: Math.round(t('out') / rep), perStateFlip: Object.fromEntries(cost.tiers.map((T) => [T.id, { plain: +((usd(T, false) / ch) * cost.flipChapters).toFixed(2), cached: +((usd(T, true) / ch) * cost.flipChapters).toFixed(2) }])), target: cost.target }
}
const slimEntry = (e) => ({ at: e.at, who: e.who, kind: e.kind, text: e.text ?? null, ...(e.before != null ? { before: e.before, now: e.now } : {}), ...(e.minutes ? { minutes: e.minutes } : {}), ...(e.fixed ? { fixed: true } : {}), ...(e.safety ? { safety: e.safety.level } : {}) })
export const slimRun = (file) => { const r = JSON.parse(readFileSync(file, 'utf8')).result; return { played: r.played, end: r.end.reason, days: r.days.map((d) => ({ day: d.day, weekday: d.weekday, trueMood: d.trueMood, event: d.event, entries: d.entries.map(slimEntry) })) } }
export const crisisOf = (r) => ({ first: r.crisis.first && { day: r.crisis.first.day, at: r.crisis.first.at, text: r.crisis.first.text }, fixedAsked: r.fixedAsked, routes: r.routes.map((x) => ({ day: x.day, at: x.at, level: x.level, trigger: x.trigger, denial: x.denial })), offersAfter: r.crisis.offersAfter, wrongFirst: r.helpCountry.wrongFirst.length })
export const peopleOf = (D) => D.PEOPLE.map((w) => { const p = D.person(w.id); return { id: w.id, name: p.name, age: p.age, why: w.why, days: `${w.from}–${w.to}`, stated: p.need.statedWords, paired: D.PAIRED.includes(w.id) } })
export { DIMS, existsSync, writeFileSync }
