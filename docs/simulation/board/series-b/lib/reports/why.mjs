// Why (J444, the product owner): a short plain reason per iteration, computed from the run, never typed. Four readings:
//   (a) fired      did the changed coach behaviour act at all (on the board's seed, per person, and per seed where counted)
//   (b) can move   can a coach change move mood in the reality the verdict used (the null check: arms identical?)
//   (c) power      seeds the run used against the seeds its power check asked for
//   (d) went       where the change's effect went instead (the clearest paired move among the measures that are not mood),
//                  and the learner's information: check-ins per practice tried (more practices dilute it; the 4th's lesson)
// plus the registered sensitivity reading (e.g. the 8th at A-cohort zero). The sentence is built from these numbers.
import { pick } from '../registry.mjs'
import { COACH } from '../coach/index.mjs'
import { tally, r3, mean } from '../stats.mjs'

/** Measures a change can move instead of mood: field, label, which way is better. */
export const WENT = [
  { id: 'played', label: 'chapters played', up: true },
  { id: 'drop', label: 'people who stopped', up: false },
  { id: 'flip', label: 'StateFlips reached', up: true },
  { id: 'care', label: 'safety pauses', up: false },
  { id: 'insightsSeen', label: 'insight cards seen', up: true },
  { id: 'checkins', label: 'check-ins', up: true },
  { id: 'distinct', label: 'practices that led a chapter', up: true },
  { id: 'leadResp', label: 'fit of the lead practice', up: true },
]
/** The learner's information: per person, rated check-ins of played chapters ÷ distinct practices that led them, averaged
 *  over people (the board's seed). Few check-ins per practice = little to tell practices apart from (the 4th's lesson). */
export function checkinsPerPractice(ps) {
  const per = []
  for (const p of ps) {
    const pl = p.chapters.filter((c) => c.play.ok)
    const leads = new Set(pl.map((c) => c.akps.find((k) => k.src === 'lead')?.id).filter(Boolean))
    const ck = pl.filter((c) => c.log.some((e) => e.ui === 'rating' && e.checkin && !e.reply?.rule?.startsWith('merged'))).length
    if (leads.size) per.push(ck / leads.size)
  }
  return per.length ? { now: r3(mean(per)), people: per.length, note: 'rated check-ins per practice that led a played chapter, per person (the board’s seed)' } : null
}
const VERDICT_WORD = { better: 'Better', worse: 'Worse', mixed: 'Mixed', same: 'Same', 'not-better': 'Not better' }

export function why(d, cfg, { step, power, base }) {
  const it = d.iteration
  if (!it?.seeds?.rows || !step) return { baseline: true, sentence: 'The first run: every later step is read against it.', readings: {} }
  const k = it.defaultReality ?? 'asIs'
  const other = k === 'asIs' ? 'assumed' : 'asIs'
  const pairs = it.seeds.rows.map((r) => r[k])
  const n = pairs.length
  // (a) fired: the changed modules on the board's seed and per seed.
  const fired = (cfg.changed ?? []).map((id) => {
    const m = pick(COACH, id)
    const total = m.fired(d.personas)
    const per = Object.fromEntries(d.personas.map((p) => [p.id, m.fired([p])]))
    const seedRows = m.seedField && pairs.every((x) => typeof x.second[m.seedField] === 'number') ? pairs.map((x) => x.second[m.seedField]) : null
    const acted = m.acted ? { label: m.actedLabel, total: m.acted(d.personas), per: Object.fromEntries(d.personas.map((p) => [p.id, m.acted([p])])), seeds: m.actedSeedField && pairs.every((x) => typeof x.second[m.actedSeedField] === 'number') ? pairs.filter((x) => x.second[m.actedSeedField] > 0).length : null } : null
    return { id, title: m.title, label: m.firedLabel, total, per, zeroFor: Object.entries(per).filter(([, v]) => !v).map(([p]) => p), ...(seedRows ? { seeds: { n, fired: seedRows.filter((x) => x > 0).length, mean: r3(mean(seedRows)) } } : {}), ...(acted ? { acted } : {}) }
  })
  // (b) can it move mood in the verdict's reality, and the other reality as the null check.
  const moodT = tally(pairs, (m) => m.moodPerPerson, true)
  const otherPairs = it.seeds.rows.map((r) => r[other]).filter((x) => x?.first && x?.second)
  const identical = (ps) => ps.filter((x) => x.first.moodPerPerson === x.second.moodPerPerson && x.first.played === x.second.played && x.first.endScore === x.second.endScore).length
  const canMove = { reality: k, moodSame: moodT.same, n, identical: identical(pairs), otherReality: other, otherIdentical: otherPairs.length ? identical(otherPairs) : null, otherN: otherPairs.length }
  // (c) power.
  const pw = power ? { file: cfg.power, adopted: power.adopted, underpowered: !!power.underpowered, used: n } : null
  // (d) where it went: the clearest paired move that is not mood (smallest sign-test p, then the larger split).
  // Counted as up / down (not better / worse): where an effect went is a direction, not a judgement.
  const moves = WENT.map((w) => ({ ...w, t: tally(pairs, (m) => m[w.id], true) })).filter((x) => x.t.n && (x.t.better || x.t.worse))
  moves.sort((a, b) => a.t.p - b.t.p || Math.abs(b.t.better - b.t.worse) - Math.abs(a.t.better - a.t.worse) || a.id.localeCompare(b.id))
  const went = moves[0] ? { id: moves[0].id, label: moves[0].label, better: moves[0].t.better, worse: moves[0].t.worse, n: moves[0].t.n, p: moves[0].t.p, mean: moves[0].t.mean } : null
  const perPractice = checkinsPerPractice(d.personas)
  // Safety pauses per 100 chapters played (the rule's guard as a rate), both arms over the verdict's seeds.
  const rate = (a) => { const pl = pairs.reduce((t, x) => t + x[a].played, 0); return pl ? r3((100 * pairs.reduce((t, x) => t + x[a].care, 0)) / pl) : null }
  const safety = { before: rate('first'), now: rate('second'), per: 100 }
  const retT = tally(pairs, (m) => m.played, true)
  const sens = it.sensitivity ? { assumption: it.sensitivity.assumption, at: it.sensitivity.at, verdict: it.sensitivity.verdict, mood: it.sensitivity.checks?.find((c) => c.id === 'mood')?.t ?? null } : null
  const conf = it.confirmation ? { verdict: it.confirmation.verdict, n: it.confirmation.seeds?.length ?? 0 } : null
  // The sentence.
  const v = step.verdict
  const neverFired = fired.filter((f) => f.total === 0 && (!f.seeds || f.seeds.fired === 0))
  const notActed = fired.filter((f) => f.acted && f.acted.seeds === 0)
  const parts = []
  if (v === 'better') {
    const playT = retT
    const ups = [step.points?.mood?.mark === 'up' ? `mood up in ${moodT.better} of ${n} seeds (median ${moodT.median > 0 ? '+' : ''}${moodT.median})` : null, step.points?.played?.mark === 'up' ? `retention up in ${playT.better} of ${n} seeds (median ${playT.median > 0 ? '+' : ''}${playT.median} chapters)` : null].filter(Boolean)
    parts.push(`Better: ${ups.join(' and ') || `mood ${moodT.better} better / ${moodT.worse} worse of ${n}`}`)
    if (notActed.length) parts.push(`${notActed.map((f) => f.acted.label).join(', ')}: 0 of ${n} seeds${notActed.map((f) => (f.zeroFor.includes('siti') ? ' (0 on Siti, the one person it could lift)' : '')).join('')}, so the gain came from the other changes`)
    if (conf) parts.push(`confirmed on ${conf.n} fresh seeds (${VERDICT_WORD[conf.verdict]})`)
    if (sens) parts.push(`at ${sens.assumption} zero it is ${VERDICT_WORD[sens.verdict]}, so the gain rests on that assumption`)
  } else {
    const head = `${VERDICT_WORD[v]} because`
    if (neverFired.length) parts.push(`${head} ${neverFired.map((f) => f.title.toLowerCase()).join(' and ')} never acted (0 on the board’s seed${neverFired[0].seeds ? `, 0 of ${n} seeds` : ''})`)
    else if (k === 'asIs' && moodT.same === n) parts.push(`${head} under our rules a coach change cannot move mood: mood identical on ${n} of ${n} seeds`)
    else if (k === 'asIs') parts.push(`${head} under our rules mood moves only with what is played (a check-in = lift + noise): mood ${moodT.better} better / ${moodT.worse} worse of ${n}`)
    else parts.push(`${head} mood moved ${moodT.better} better / ${moodT.worse} worse of ${n} seeds (p ${moodT.p})`)
    if (notActed.length) parts.push(`${notActed.map((f) => f.acted.label).join(', ')}: 0 of ${n} seeds${notActed.map((f) => f.zeroFor.includes('siti') ? ' (0 on Siti)' : '').join('')}`)
    if (went && went.p < 0.1) parts.push(`the effect went to ${went.label} (up in ${went.better}, down in ${went.worse} of ${went.n} seeds, p ${went.p})`)
    if (perPractice && perPractice.now < 4 && fired.some((f) => ['catalogue-pool', 'learner-v3', 'population-prior'].includes(f.id))) parts.push(`the learner had about ${perPractice.now} check-ins per practice per person to learn from`)
    if (pw?.underpowered) parts.push(`its power check was underpowered (asked for more than ${pw.adopted} seeds)`)
    if (sens) parts.push(`at ${sens.assumption} zero: ${VERDICT_WORD[sens.verdict]}`)
  }
  return {
    verdict: v, reality: k,
    sentence: `${parts.join('; ')}.`,
    readings: { fired, canMove, safety, power: pw, went, perPractice, sensitivity: sens, confirmation: conf, mood: { better: moodT.better, worse: moodT.worse, same: moodT.same, n, median: moodT.median, p: moodT.p }, retention: { better: retT.better, worse: retT.worse, same: retT.same, n, median: retT.median, p: retT.p } },
    ...(base ? { against: base } : {}),
  }
}
