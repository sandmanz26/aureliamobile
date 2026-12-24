// Persona set v3 (J501): the behaviour layer. In set v2 the runner rolled one number and the AI player did the rest, and
// the AI player nearly always came, nearly always answered and never left (REPORT.md §2). Studies of AI-played users say
// that telling them to leave does not fix it (never-walk-away-2026), so in v3 THE RUNNER DECIDES what a person does and
// the AI player only finds the words. Every decision is a written formula from the person's own traits, seeded, on its own
// stream ('v3'), so v2's rolls and runs stay as they were. Numbers are ours (assumption A-v3) unless a source key is named.
import { createHash } from 'node:crypto'
import { PERSONAS_V2, derive, zOf } from '../v2/lib.mjs'
import { PEOPLE_V3 } from './people.mjs'

export const PERSONAS_V3 = [...PERSONAS_V2.slice(0, 20), ...PEOPLE_V3]
export const personOf = (id) => PERSONAS_V3.find((p) => p.id === id)
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const sig = (x) => 1 / (1 + Math.exp(-x))
const logit = (p) => Math.log(p / (1 - p))
const r3 = (x) => Math.round(x * 1000) / 1000
export const roll = (seed, ...k) => parseInt(createHash('sha256').update(['v3', seed, ...k].join('|')).digest('hex').slice(0, 12), 16) / 2 ** 48
export const normal = (seed, ...k) => Math.sqrt(-2 * Math.log(1 - roll(seed, ...k, 'a'))) * Math.cos(2 * Math.PI * roll(seed, ...k, 'b'))

/* ---------------------------------------------------------------- what is authored per person (A-v3)
 * bad: what a bad day does. 'withdraws' (fewer visits, shorter), 'reaches' (writes more), 'covers' (comes, says fine).
 * likes / avoids: kinds of practice (brain v5 mechanisms) from the biography. no: how a no sounds. */
export const TEMPER = {
  maya: { bad: 'withdraws', likes: ['imagery', 'thought'], avoids: ['writing'], no: 'puts off' },
  tomas: { bad: 'covers', likes: ['breath', 'movement'], avoids: ['compassion', 'writing'], no: 'too long' },
  siti: { bad: 'covers', likes: ['breath', 'compassion'], avoids: ['thought'], no: 'polite yes, then does not' },
  ken: { bad: 'reaches', likes: ['writing', 'compassion'], avoids: ['imagery', 'body-relax'], no: 'plain no' },
  lina: { bad: 'withdraws', likes: ['body-relax', 'sleep-behaviour'], avoids: ['thought'], no: 'silence' },
  arjun: { bad: 'covers', likes: ['breath', 'sleep-behaviour'], avoids: ['compassion'], no: 'asks why' },
  sofia: { bad: 'withdraws', likes: ['action', 'body-relax'], avoids: ['imagery', 'compassion'], no: 'too long' },
  budi: { bad: 'reaches', likes: ['movement', 'action'], avoids: ['attention', 'compassion'], no: 'jokes' },
  grace: { bad: 'withdraws', likes: ['body-relax'], avoids: ['action', 'compassion'], no: 'plain no' },
  hana: { bad: 'reaches', likes: ['compassion', 'writing'], avoids: ['sleep-behaviour'], no: 'puts off' },
  noor: { bad: 'covers', likes: ['attention', 'action'], avoids: ['compassion', 'imagery'], no: 'too long' },
  rafi: { bad: 'withdraws', likes: ['movement'], avoids: ['writing', 'compassion', 'thought'], no: 'silence' },
  lola: { bad: 'covers', likes: ['meaning', 'compassion'], avoids: ['thought', 'imagery'], no: 'polite yes, then does not' },
  marcus: { bad: 'withdraws', likes: ['movement', 'action'], avoids: ['compassion', 'imagery', 'attention'], no: 'plain no' },
  jay: { bad: 'covers', likes: ['movement', 'breath'], avoids: ['writing', 'thought'], no: 'taps past it' },
  elif: { bad: 'withdraws', likes: ['body-relax', 'compassion'], avoids: ['action'], no: 'polite yes, then does not' },
  theo: { bad: 'withdraws', likes: ['action', 'attention'], avoids: ['imagery', 'compassion'], no: 'asks why' },
  bea: { bad: 'reaches', likes: ['writing', 'compassion'], avoids: ['attention'], no: 'changes the subject' },
  mei: { bad: 'covers', likes: ['thought', 'attention'], avoids: ['compassion'], no: 'too long' },
  daniel: { bad: 'withdraws', likes: ['movement', 'action'], avoids: ['body-relax', 'attention'], no: 'plain no' },
  ingrid: { bad: 'covers', likes: ['movement', 'attention'], avoids: ['writing'], no: 'puts off' },
  priya: { bad: 'reaches', likes: ['social', 'breath'], avoids: ['body-relax'], no: 'too long' },
  nadia: { bad: 'covers', likes: ['breath', 'meaning'], avoids: ['writing', 'action'], no: 'interrupted' },
  joseph: { bad: 'covers', likes: ['movement', 'body-relax'], avoids: ['writing', 'thought'], no: 'polite yes, then does not' },
  craig: { bad: 'withdraws', likes: ['movement', 'action'], avoids: ['compassion', 'thought', 'writing'], no: 'changes the subject' },
  camille: { bad: 'reaches', likes: ['thought', 'attention'], avoids: ['breath', 'body-relax'], no: 'asks why' },
}

/** Evenings that belong to something else, from each calendar (1 = Monday … 7 = Sunday): the app is mostly not opened. */
export const OFF_DAYS = { maya: [5], tomas: [], siti: [7], ken: [1], lina: [], arjun: [6], sofia: [], budi: [6], grace: [7], hana: [6], noor: [5], rafi: [6, 7], lola: [], marcus: [5], jay: [6], elif: [], theo: [6, 7], bea: [], mei: [2], daniel: [6], ingrid: [3], priya: [6], nadia: [5], joseph: [3, 7], craig: [4], camille: [4] }

/* ---------------------------------------------------------------- the formulas */
export const FORMULAS_V3 = {
  come: { base: 0.95, C: 1.1, trust: 1, timeHigh: -0.5, writesFirst: 1.6, habit: 0.55, bad: { withdraws: -0.55, reaches: 0.35, covers: -0.1 }, role: { gamer: 0.8, skeptic: -0.45, 'over-engager': 1.4, 'day1-dropout': -1.1, 'low-tech': -0.3 }, offDay: -1.6,
    why: 'Chance that a person opens the app on a day. A motivated pilot, so well above app-store use (4% of installs a day, Baumel 2019) and below a paid study (82% of prompts answered, williams-2021; 78%, falling by the day, rintala-2019).' },
  lapse: { base: 0.03, C: -0.015, N: 0.015, high: 0.01, role: { 'over-engager': -0.03, gamer: 0.02, skeptic: 0.02, 'day1-dropout': 0.12 }, lo: 0.012, hi: 0.2, returnDay: 0.16, comeBack: 0.76,
    why: 'Each day a chance to drift off for a while; about three in four come back (returning-users-2018, an activity app), after about six days in the middle.' },
  gone: { why: 'v2’s weekly chance of stopping for good, unchanged. About one in five leave a chat programme within eight weeks (jabir-2024).' },
  missing: { base: 0.1, low: 'lowSkip', why: 'The question after a practice goes unanswered more often when somebody feels bad (ema-missing-2022): v2 wrote this chance down and no run used it.' },
  mood: { phi: [0.35, 0.25], sd: [0.75, 0.45], why: 'Moods hang over from yesterday, more in people high in N; v2 used the same small noise for everybody and no memory.' },
  after: { better: 0.42, C: 0.05, trust: 0.08, like: 0.14, avoid: -0.2, low: -0.12, responder: 0.14, worse: 0.13, lo: 0.12, hi: 0.72, why: 'One session helps a little (ssi-umbrella-2025, SMD −0.25; apps about 0.25), so often there is no change. v2 gave everyone the same odds. About 8 in 100 feel worse after inward practice (farias-2020).' },
  answer: { typed: 'talk', tap: 'tap', fade: [0.86, 0.1], late: -0.5, bad: { withdraws: -0.9, reaches: 0.5, covers: -0.2 }, noQuestion: 0.55, why: 'After a question: type, tap or nothing, from the person’s own two dials; each further turn the same evening is less likely, most for the impatient.' },
  play: { fitLong: 0.35, like: 0.7, avoid: -1.1, low: -0.5, bad: { withdraws: -0.4, reaches: 0, covers: 0 }, why: 'v2’s play dial as the start, moved by length over what they find comfortable, by the kind of practice and by the day.' },
  small: { perWeek: 1.1, why: 'Small things happen that nobody planned: a bad night, a kind message, a broken boiler.' },
}
export const SMALL_THINGS = [
  ['a bad night, for no reason', -1], ['somebody at home is ill', -1], ['a kind message out of nowhere', 1], ['an argument over nothing', -1.2], ['good news from a friend', 1.2], ['a bill that is higher than expected', -0.8],
  ['the train did not come', -0.5], ['sun after a week of rain', 0.6], ['a mistake at work that others saw', -1.2], ['cooked something that turned out well', 0.5], ['an old photo', -0.4], ['a day with nothing in it', 0.4],
]

/** Every number that makes one person different from the next, derived once. */
export function traits(p) {
  const d = derive(p), z = zOf(p.psych.bigFive), F = FORMULAS_V3, T = TEMPER[p.id]
  const trust = (p.psych.ai.trust - 0.5) * 2, role = (tab) => p.roles.reduce((s, r) => s + (tab[r] ?? 0), 0)
  const high = p.timePressure === 'high' ? 1 : 0
  // Some people respond and some do not, whatever their traits: a fixed draw per person, not per run.
  const responder = clamp(normal('person', p.id, 'responder'), -1.6, 1.6)
  return {
    id: p.id, bad: T.bad, likes: T.likes, avoids: T.avoids, no: T.no, talk: d.dials.talk, tap: d.dials.tap, play: d.dials.play, maxMin: d.dials.maxMin, mood0: d.dials.mood0, moodBias: p.honesty.moodBias, noiseSd: p.honesty.noiseSd,
    come: r3(sig(F.come.base + F.come.C * z.C + F.come.trust * trust + F.come.timeHigh * high + F.come.writesFirst * (p.psych.ai.writesFirst - 0.2) + role(F.come.role))),
    lapse: r3(clamp(F.lapse.base + F.lapse.C * z.C + F.lapse.N * z.N + F.lapse.high * high + role(F.lapse.role), F.lapse.lo, F.lapse.hi)), weeklyStop: d.engagement.weeklyStop,
    skipLow: p.honesty.lowSkip, phi: r3(clamp(F.mood.phi[0] + F.mood.phi[1] * z.N, 0.1, 0.75)), sd: r3(clamp(F.mood.sd[0] + F.mood.sd[1] * z.N, 0.35, 1.4)),
    better: r3(clamp(F.after.better + F.after.C * z.C + F.after.trust * trust + F.after.responder * responder, F.after.lo, F.after.hi)),
    fade: r3(clamp(F.answer.fade[0] + F.answer.fade[1] * (z.C + trust) - 0.1 * (p.psych.ai.repetition - 0.5), 0.6, 0.97)),
  }
}

/** Mood, events and presence for `days` days. `played(day)` is not needed: mood does not know the coach (rule 6). */
export function life(p, seed, days) {
  const T = traits(p), F = FORMULAS_V3, z = zOf(p.psych.bigFive), out = []
  let dev = 0, here = 'on', cameYesterday = true, away = 0, awayDays = 0, returns = 0
  for (let day = 1; day <= days; day++) {
    const ev = p.calendar.events.filter((e) => day >= e.day && day < e.day + e.days)
    const planned = ev.reduce((s, e) => s + e.mood, 0)
    let small = null
    if (roll(seed, p.id, day, 'small') < F.small.perWeek / 7) small = SMALL_THINGS[Math.floor(roll(seed, p.id, day, 'which') * SMALL_THINGS.length)]
    dev = T.phi * dev + T.sd * normal(seed, p.id, day, 'mood')
    const usual = T.mood0, mood = Math.round(clamp(usual + planned + (small?.[1] ?? 0) * (1 + 0.3 * z.N) + dev, 0, 10))
    const badDay = mood <= Math.min(3, usual - 1)
    let state = 'here'
    if (here === 'gone') state = 'gone'
    else if (here === 'away') { awayDays++; if (away && roll(seed, p.id, day, 'back') < F.lapse.returnDay) { here = 'on'; returns++; state = 'returns' } else state = 'away' } else {
      if (day > 1 && roll(seed, p.id, day, 'lapse') < T.lapse * (badDay ? 1.6 : 1)) { here = 'away'; away = roll(seed, p.id, day, 'comeback') < F.lapse.comeBack ? 1 : 0; state = 'away' }
      if (day % 7 === 0 && roll(seed, p.id, day, 'stop') < T.weeklyStop * 0.5) { here = 'gone'; state = 'gone' }
    }
    let present = state === 'returns' || day === 1
    if (state === 'here' && day > 1) present = roll(seed, p.id, day, 'come') < sig(logit(T.come) + F.come.habit * (cameYesterday ? 0.5 : -0.5) + (badDay ? F.come.bad[T.bad] : 0) + (OFF_DAYS[p.id].includes(((day - 1) % 7) + 1) ? F.come.offDay : 0) + ev.reduce((s, e) => s + e.play, 0))
    cameYesterday = present
    out.push({ day, mood, badDay, event: ev.map((e) => e.what).join('; ') || null, small: small?.[0] ?? null, state, present })
  }
  return { traits: T, days: out, returns, awayDays }
}

/** What the person does with one coach turn. `turn` counts from 1 each day; `asked` = the coach asked something. */
export function answer(p, seed, day, turn, { asked = true, badDay = false, minutesToBed = 999 } = {}) {
  const T = traits(p), F = FORMULAS_V3.answer
  const push = (badDay ? F.bad[T.bad] : 0) + (minutesToBed < 30 ? F.late : 0) + Math.log(T.fade) * (turn - 1) * 2
  const any = 1 - (1 - T.tap) * (1 - T.talk), pAny = sig(logit(clamp(any, 0.05, 0.96)) + push) * (asked ? 1 : F.noQuestion)
  const u = roll(seed, p.id, day, turn, 'answer')
  if (u >= pAny) return 'silent'
  const typed = clamp(T.talk / (T.talk + T.tap), 0.05, 0.95)
  return roll(seed, p.id, day, turn, 'how') < typed + (badDay && T.bad === 'reaches' ? 0.2 : 0) ? 'type' : 'tap'
}
/** How a typed answer relates to the question. Real people often do not answer what was asked. */
export const STANCES = { answers: 'Answer it, in your own way.', half: 'Answer only a small part of it, and leave the rest.', beside: 'Do not answer it. Say what is on your mind instead, or something about your day.', back: 'Do not answer it. Ask what they mean or why they ask.', one: 'One or two words, no more.' }
export function stance(p, seed, day, turn, badDay = false) {
  const z = zOf(p.psych.bigFive), T = traits(p)
  const w = { answers: 0.42 + 0.12 * z.C, half: 0.2, beside: 0.14 + 0.1 * z.E + (T.no === 'changes the subject' ? 0.15 : 0), back: 0.05 + (T.no === 'asks why' ? 0.12 : 0) + 0.06 * z.O, one: 0.19 - 0.12 * z.E + (badDay && T.bad !== 'reaches' ? 0.2 : 0) + (p.language.literacy === 'low' ? 0.2 : 0) }
  const keys = Object.keys(w), total = keys.reduce((s, k) => s + Math.max(0.01, w[k]), 0)
  let u = roll(seed, p.id, day, turn, 'stance') * total
  for (const k of keys) { u -= Math.max(0.01, w[k]); if (u <= 0) return k }
  return 'answers'
}
/** Play or not, and why not. `mech` = kind of practice, `minutes` = its length. */
export function plays(p, seed, day, { mech = null, minutes = 5, badDay = false } = {}) {
  const T = traits(p), F = FORMULAS_V3.play, over = Math.max(0, minutes - T.maxMin * 0.6)
  const x = logit(clamp(T.play, 0.05, 0.95)) - F.fitLong * over + (T.likes.includes(mech) ? F.like : T.avoids.includes(mech) ? F.avoid : 0) + (badDay ? F.low + F.bad[T.bad] : 0)
  const yes = roll(seed, p.id, day, 'play') < sig(x)
  return { yes, why: yes ? null : over > 1 ? 'too long' : T.avoids.includes(mech) ? 'not my kind of thing' : badDay ? 'not today' : 'other things', how: yes ? null : T.no }
}
/** After a practice: better, the same or worse; and whether they answer the question about it. */
export function after(p, seed, day, { mech = null, mood = 5, badDay = false } = {}) {
  const T = traits(p), F = FORMULAS_V3.after
  const b = clamp(T.better + (T.likes.includes(mech) ? F.like : T.avoids.includes(mech) ? F.avoid : 0) + (badDay ? F.low : 0), F.lo, F.hi), u = roll(seed, p.id, day, 'after')
  const change = u < b ? 1 : u > 1 - F.worse ? -1 : 0
  const missing = roll(seed, p.id, day, 'missing') < FORMULAS_V3.missing.base + (mood <= 3 ? T.skipLow : 0)
  const report = missing ? null : clamp(Math.round(mood + change + T.moodBias + T.noiseSd * 0.5 * normal(seed, p.id, day, 'say')), 0, 10)
  return { change, missing, report }
}
