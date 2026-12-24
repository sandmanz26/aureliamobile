import type { HealthNote, PracticeId } from '../v18/practice'

/** Reading a sentence, by rule. No understanding is claimed: every function here is a word list, and says so in tests. */
export const plain = (t: string) => t.toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim()

const NUM: Record<string, number> = { three: 3, five: 5, ten: 10, fifteen: 15, twenty: 20 }
/** The minutes asked for: "15 minutes instead of 10" is 15; "ten minutes is too long" is not a wish for ten. */
export function minutesIn(text: string): number | null {
  const t = plain(text)
  if (/too (long|much)/.test(t)) return null
  const m = /\b(\d{1,2}|three|five|ten|fifteen|twenty)[ -]?(min|minutes?|mins)?\b/.exec(t)
  const n = m ? (NUM[m[1]] ?? Number(m[1])) : null
  return n === null ? null : Math.min(20, Math.max(3, n))
}

/** "at 9" is nine in the evening in an app for the evening; "7am" and "19:30" are what they say. Always shown before it is used. */
export function timeIn(text: string): string | null {
  const m = /\b(?:at |around |by )?(\d{1,2})(?:[:.](\d{2}))? ?(am|pm|a\.m\.|p\.m\.|o'?clock)?\b/.exec(plain(text))
  if (!m || (!m[2] && !m[3] && !/\b(at|around|by) \d/.test(plain(text)))) return null
  let h = Number(m[1])
  const min = Number(m[2] ?? 0)
  if (h > 23 || min > 59) return null
  if (m[3]?.startsWith('p') && h < 12) h += 12
  else if (m[3]?.startsWith('a') && h === 12) h = 0
  else if (!m[3]?.startsWith('a') && !m[2]?.length && h >= 5 && h <= 11) h += 12
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

const HEALTH: [HealthNote, RegExp][] = [
  ['breathing', /\b(asthma\w*|inhaler|copd|breathing (problem|condition)s?)\b/],
  ['heart', /\b(heart (condition|disease|problem|failure|attack)s?|high blood pressure|blood pressure|arrhythmia|pacemaker|angina)\b/],
  ['pregnancy', /\b(pregnant|pregnancy|expecting a baby)\b/],
  ['pain', /\b(bad (back|knees?|hips?|neck|shoulder)|(back|neck|knee|hip|shoulder|joint|chronic) pain|arthritis|injur(y|ed)|slipped disc|fibromyalgia|just had surgery)\b/],
]
export const healthIn = (text: string): HealthNote[] => {
  const t = plain(text)
  if (/\b(no|don't have|haven't got|not) (any )?(asthma|heart|pregnan|pain|injur)/.test(t)) return []
  return HEALTH.filter(([, re]) => re.test(t)).map(([id]) => id)
}

const PEOPLE = /\b(?:my |to )(mum|mom|mother|dad|father|sister|brother|husband|wife|partner|girlfriend|boyfriend|friend|best friend|son|daughter|boss|manager|colleague|neighbour)\b|\b(?:to |tell )(mum|mom|dad)\b/
export function personIn(text: string): string | null {
  const m = PEOPLE.exec(plain(text))
  return m ? (m[1] ?? m[2]) : /\ba friend\b/.test(plain(text)) ? 'friend' : null
}
export const atWork = (p: string | null) => p === 'boss' || p === 'manager' || p === 'colleague'

const YOU: [RegExp, string][] = [[/\bmy\b/g, 'your'], [/\bi[’']m\b/g, 'you are'], [/\bi am\b/g, 'you are'], [/\bi\b/g, 'you'], [/\bme\b/g, 'you'], [/\bmine\b/g, 'yours']]
/** What the worry is about, in their words, only when it is short enough to say back without getting it wrong. */
export function topicIn(text: string): string | null {
  const m = /(?:going over|thinking about|thinking of|worried about|worrying about|anxious about|stressed about|nervous about|full of|shut up about|overthinking|put (?:this|it) down for me:?|let go of) (.{3,60})$/.exec(plain(text).replace(/[.!?]+$/, ''))
  if (!m || m[1].split(' ').length > 7 || /\b(everything|it|this|that|things)\b/.test(m[1])) return null
  return m[1].replace(/'/g, '’')
}
export const saidToThem = (s: string) => YOU.reduce((t, [re, to]) => t.replace(re, to), s)
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The practice that fits the words, before health is looked at. */
export function practiceIn(text: string): PracticeId[] {
  const t = plain(text)
  if (/body scan/.test(t)) return ['body-scan', 'senses']
  if (/ground|five senses|panic|restless/.test(t)) return ['senses', 'kind']
  if (/tense|tension|tight|shoulder|jaw|neck|stiff|switch off|wound up/.test(t)) return ['tense', 'body-scan', 'senses']
  if (/low|sad|hard on myself|failure|hate myself|awful|guilt/.test(t)) return ['kind', 'three-good']
  if (/mind|brain|thought|head|racing|worr/.test(t)) return ['senses', 'park', 'noticing']
  if (/sleep|bed/.test(t)) return ['body-scan', 'noticing', 'three-good']
  if (/meditat|breath/.test(t)) return ['noticing', 'senses']
  return ['senses', 'body-scan', 'kind']
}
