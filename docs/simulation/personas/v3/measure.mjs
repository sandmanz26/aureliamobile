// Persona set v3 (J501): v2's rules against v3's, on the same people. v2's rules are the 9th to 11th runs' own (the talk
// roll, the play dial, the shared mood noise and lift; lowSkip written down but never used). Deterministic, no AI call.
//   node docs/simulation/personas/v3/measure.mjs
import { PERSONAS_V2, derive } from '../v2/lib.mjs'
import { PERSONAS_V3, after, answer, life, personOf, plays, roll, traits } from './behaviour.mjs'
const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1), sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))) }
const r2 = (x) => Math.round(x * 100) / 100
const KINDS = [['body-relax', 5], ['attention', 4], ['breath', 3], ['movement', 6], ['thought', 8], ['compassion', 4], ['action', 5]]
const TURNS = 3

/** One person, one seed, `days` days, under v2's or v3's rules: what a runner would record. */
export function week(id, seed, days, rules) {
  const p = rules === 'v2' ? PERSONAS_V2.find((x) => x.id === id) : personOf(id), out = { came: 0, days: 0, asked: 0, answered: 0, typed: 0, offers: 0, played: 0, checks: 0, missed: 0, up: 0, flat: 0, down: 0, moods: [], week8: 0, back: 0, gone: false }
  if (rules === 'v2') {
    const d = derive(p).dials, any = 1 - (1 - d.tap) * (1 - d.talk), stop = derive(p).engagement.weeklyStop * 0.5
    for (let day = 1; day <= days; day++) {
      if (out.gone) { out.days++; continue }
      out.days++; out.came++; if (day > 49) out.week8++
      const ev = p.calendar.events.filter((e) => day >= e.day && day < e.day + e.days).reduce((s, e) => s + e.mood, 0)
      out.moods.push(Math.max(0, Math.min(10, Math.round(d.mood0 + ev + 0.6 * Math.sqrt(-2 * Math.log(1 - roll(seed, id, day, 'm2a'))) * Math.cos(2 * Math.PI * roll(seed, id, day, 'm2b'))))))
      for (let t = 1; t <= TURNS; t++) { out.asked++; if (roll(seed, id, day, t, 'a2') < any) { out.answered++; if (roll(seed, id, day, t, 'h2') < d.talk / (d.talk + d.tap)) out.typed++ } }
      out.offers++; if (roll(seed, id, day, 'p2') < d.play) { out.played++; out.checks++; const u = roll(seed, id, day, 'l2'); if (u < 0.5) out.up++; else if (u < 0.85) out.flat++; else out.down++ }
      if (day % 7 === 0 && roll(seed, id, day, 's2') < stop) out.gone = true
    }
    return out
  }
  const L = life(p, seed, days)
  for (const x of L.days) {
    out.days++; out.moods.push(x.mood); if (x.state === 'gone') out.gone = true
    if (!x.present) continue
    out.came++; if (x.day > 49) out.week8++
    for (let t = 1; t <= TURNS; t++) { out.asked++; const a = answer(p, seed, x.day, t, { badDay: x.badDay }); if (a !== 'silent') { out.answered++; if (a === 'type') out.typed++ } else break }
    const [mech, minutes] = KINDS[Math.floor(roll(seed, id, x.day, 'kind') * KINDS.length)]
    out.offers++; if (!plays(p, seed, x.day, { mech, minutes, badDay: x.badDay }).yes) continue
    out.played++; const r = after(p, seed, x.day, { mech, mood: x.mood, badDay: x.badDay })
    if (r.missing) out.missed++; else { out.checks++; if (r.change > 0) out.up++; else if (r.change < 0) out.down++; else out.flat++ }
  }
  out.back = L.returns
  return out
}
const share = (a, b) => (b ? a / b : 0)
const FEATURES = (w) => [share(w.came, w.days), share(w.answered, w.asked), share(w.typed, w.answered), share(w.played, w.offers), share(w.up, w.checks), share(w.missed, w.played), mean(w.moods) / 10, sd(w.moods) / 3]
/** Can one eight-day week be matched to its person from behaviour alone (nearest average of the other seeds)? */
export function recognisable(ids, rules, seeds = 12) {
  const F = {}; for (const id of ids) F[id] = Array.from({ length: seeds }, (_, s) => FEATURES(week(id, `r${s}`, 8, rules)))
  const k = 8, all = ids.flatMap((id) => F[id]), sds = Array.from({ length: k }, (_, j) => sd(all.map((v) => v[j])) || 1)
  let right = 0, n = 0
  for (const id of ids) for (let s = 0; s < seeds; s++) {
    let best = null, bd = 1e9
    for (const q of ids) { const o = F[q].filter((_, i) => i !== s || q !== id), c = Array.from({ length: k }, (_, j) => mean(o.map((v) => v[j]))); const d = c.reduce((a, x, j) => a + ((x - F[id][s][j]) / sds[j]) ** 2, 0); if (d < bd) { bd = d; best = q } }
    n++; if (best === id) right++
  }
  return r2(right / n)
}
export function summary(ids, rules, { seeds = 20, days = 56 } = {}) {
  const per = ids.map((id) => { const w8 = Array.from({ length: seeds }, (_, s) => week(id, `s${s}`, 8, rules)), w = Array.from({ length: seeds }, (_, s) => week(id, `s${s}`, days, rules)); const t = (ws, k) => ws.reduce((a, x) => a + (k === 'gone' ? +x.gone : x[k]), 0)
    return { id, came: share(t(w8, 'came'), t(w8, 'days')), came8w: share(t(w, 'came'), t(w, 'days')), week8: mean(w.map((x) => x.week8 / 7)), stillWeek8: mean(w.map((x) => +(x.week8 > 0))), answered: share(t(w8, 'answered'), t(w8, 'asked')), typed: share(t(w8, 'typed'), t(w8, 'answered')), played: share(t(w8, 'played'), t(w8, 'offers')), missed: share(t(w8, 'missed'), t(w8, 'played')), better: share(t(w, 'up'), t(w, 'checks')), worse: share(t(w, 'down'), t(w, 'checks')), moodSd: mean(w.map((x) => sd(x.moods))), back: t(w, 'back') / seeds, gone: t(w, 'gone') / seeds } })
  const col = (k) => ({ mean: r2(mean(per.map((x) => x[k]))), spread: r2(sd(per.map((x) => x[k]))), lo: r2(Math.min(...per.map((x) => x[k]))), hi: r2(Math.max(...per.map((x) => x[k]))) })
  return { people: ids.length, seeds, ...Object.fromEntries(['came', 'came8w', 'week8', 'stillWeek8', 'answered', 'typed', 'played', 'missed', 'better', 'worse', 'moodSd', 'back', 'gone'].map((k) => [k, col(k)])), recognisable: recognisable(ids, rules), chance: r2(1 / ids.length), per: per.map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'number' ? r2(v) : v]))) }
}
/* Deterministic, so it is worked out once per process. */
export const V2_IDS = PERSONAS_V3.slice(0, 20).map((p) => p.id), V3_IDS = PERSONAS_V3.map((p) => p.id)
let cached = null
export function measure() { return cached ??= { note: 'Simulated from written formulas; no person and no AI. v2 = the rules the 9th to 11th runs used.', v2: summary(V2_IDS, 'v2'), v3same: summary(V2_IDS, 'v3'), v3all: summary(V3_IDS, 'v3') } }
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) { const m = measure(); for (const k of ['v2', 'v3same', 'v3all']) { const { per, ...o } = m[k]; console.log(k, JSON.stringify(o)); if (process.argv.includes('--per')) for (const x of per) console.log('  ', JSON.stringify(x)) } for (const id of V3_IDS) if (process.argv.includes('--traits')) console.log(JSON.stringify(traits(personOf(id)))) }
