import type { CheckIn } from '../lib/journey'
import type { KickId } from '../v15/kickstart'
import { dayIndex, type JourneyProgress, type Milestone } from '../v15/milestones'
import { ARC, scriptOf, type Health19, type Note19 } from '../v19/brain'

/**
 * Design v20 (J506): the rules behind its six additions. Pure. Words are read at any hour, so none names a time of day
 * unless the screen that shows it is only shown then; none promises an outcome; nothing counts against the person.
 */

/* ------------------------------------------------------------------ C1 · the reminder */
/** Four times that fit the plan: sleep in the evening, the others across the day. */
export const REMINDER_TIMES: Record<KickId, string[]> = {
  sleep: ['21:00', '21:30', '22:00', '22:30'],
  stress: ['07:30', '12:30', '18:00', '21:00'],
  worry: ['07:30', '12:30', '18:00', '21:00'],
  mood: ['08:00', '12:30', '17:30', '20:30'],
}
/** "21:30" as people say it: "9:30 pm". */
export const sayTime = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}` }

/* ------------------------------------------------------------------ C2 · right now */
export type NowId = 'awake' | 'tense' | 'racing' | 'low'
export interface NowHelp { id: NowId; label: string; types: string[] }
/** What to reach for, in the brain's order of preference; the first one the person's notes allow is played. */
export const NOW: NowHelp[] = [
  { id: 'awake', label: 'Cannot sleep', types: ['cognitive-shuffle', 'paradoxical', 'body-scan', 'relaxation'] },
  { id: 'tense', label: 'Tense', types: ['cyclic-sigh', 'pmr', 'grounding', 'relaxation'] },
  { id: 'racing', label: 'Thoughts racing', types: ['grounding', 'worry-postponement', 'defusion', 'mindfulness'] },
  { id: 'low', label: 'Feeling low', types: ['self-compassion', 'three-good-things', 'savouring'] },
]
/** Three per plan, the nearest first. */
export const NOW_FOR: Record<KickId, NowId[]> = { sleep: ['awake', 'racing', 'tense'], stress: ['tense', 'racing', 'awake'], worry: ['racing', 'tense', 'awake'], mood: ['low', 'racing', 'tense'] }
export const NOW_MINUTES = 3
/** Fine for everyone, before the health question is answered (the brain's own "before" lists). */
const FOR_ALL = new Set(['relaxation', 'worry-postponement', 'mindfulness', 'defusion', 'grounding', 'self-compassion', 'three-good-things', 'savouring'])
/** The practice for a "right now", inside the health notes; null when nothing is allowed (the help is then not shown). */
export function nowPractice(id: NowId, health: Health19): string | null {
  const help = NOW.find((n) => n.id === id)!
  return help.types.find((t) => { const s = scriptOf(t); return !!s && s.minutes[0] <= NOW_MINUTES && (health === null ? FOR_ALL.has(t) : !s.not.some((n: Note19) => health.includes(n))) }) ?? null
}

/* ------------------------------------------------------------------ C3 · a word after the scale */
/** Six words that fit the answer on the scale (1 heavy to 5 at ease). Plain feeling words, none a diagnosis. */
export function feelingWords(mood: number): string[] {
  if (mood <= 2) return ['Tense', 'Sad', 'Restless', 'Tired', 'Worried', 'Numb']
  if (mood === 3) return ['Tired', 'Flat', 'Unsure', 'Restless', 'Quiet', 'Okay']
  return ['Calm', 'Lighter', 'Sleepy', 'Steady', 'Hopeful', 'Tired']
}

/* ------------------------------------------------------------------ C4 · how was the night */
export const NIGHT_WORDS = ['Rough', 'Okay', 'Good'] as const
/** Ask in the morning (5 to 12) after a chapter played the evening or night before, once, for the sleep plan only. */
export function askNight(o: { kick: KickId; hour: number; now: number; played: number[]; answered: number[] }): boolean {
  if (o.kick !== 'sleep' || o.hour < 5 || o.hour >= 12) return false
  const today = dayIndex(o.now)
  if (o.answered.includes(today)) return false
  // Played yesterday, or after midnight today: either way it was last night's chapter.
  return o.played.some((at) => { const d = dayIndex(at); return d === today - 1 || (d === today && new Date(at).getHours() < 5) })
}

/* ------------------------------------------------------------------ C5 · three nights in a week */
export const WEEK_NIGHTS = 3
const DAYS = 7
/** The most days with a chapter in any seven days, and how many in the seven ending today. */
export function nightsInAWeek(played: number[], now: number) {
  const days = [...new Set(played.map(dayIndex))].sort((a, b) => a - b)
  let best = 0
  for (let i = 0; i < days.length; i++) best = Math.max(best, days.filter((d) => d >= days[i] && d < days[i] + DAYS).length)
  const today = dayIndex(now)
  return { best, thisWeek: days.filter((d) => d > today - DAYS && d <= today).length }
}
export const v20Milestones = (ms: Milestone[]): Milestone[] => ms.map((m) => (m.id === 'm2' ? { ...m, name: 'Three nights in a week', line: 'Any three. A rhythm starting.', changed: 'Three in a week. That is a rhythm starting.' } : m))
/** v15's progress with the second light counted in a week: a missed night never resets it. */
export function v20Progress(p: JourneyProgress, milestones: Milestone[], played: number[], now = Date.now()): JourneyProgress {
  const w = nightsInAWeek(played, now)
  const has = (m: Milestone) => (m.id === 'm2' ? w.best >= WEEK_NIGHTS : m.streak ? p.longestStreak >= m.streak : p.done >= (m.chapter ?? Infinity))
  const next = milestones.find((m) => !has(m)) ?? null
  const left = WEEK_NIGHTS - Math.min(w.thisWeek, WEEK_NIGHTS - 1)
  const remaining = !next ? '' : next.id === 'm2' ? `${left} more ${left === 1 ? 'night' : 'nights'} this week` : `${(next.chapter ?? 0) - p.done} more ${(next.chapter ?? 0) - p.done === 1 ? 'chapter' : 'chapters'}`
  return { ...p, reached: milestones.filter(has).map((m) => m.id), next: next ? { milestone: next, remaining } : null }
}

/* ------------------------------------------------------------------ C6 · this week */
export interface Week { chapters: number; lighter: number; answered: number; words: string[]; nights: { good: number; okay: number; rough: number }; helped: string | null; lines: string[] }
/** The last seven days, in words. Nothing is compared with anybody, and a quiet week is said plainly. */
export function thisWeek(o: { now: number; checkIns: CheckIn[]; unanswered: number[]; words: { at: number; word: string }[]; nights: { day: number; night: number }[]; kinds: { at: number; type: string }[] }): Week {
  const from = o.now - DAYS * 86_400_000
  const ins = o.checkIns.filter((c) => c.at > from)
  const chapters = ins.length + o.unanswered.filter((at) => at > from).length
  const lighter = ins.filter((c) => c.mood >= ARC.good).length
  const count = (xs: string[]) => [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
  const words = count(o.words.filter((w) => w.at > from).map((w) => w.word)).slice(0, 3).map(([w]) => w)
  const today = dayIndex(o.now)
  const ns = o.nights.filter((n) => n.day > today - DAYS && n.night > 0)
  const nights = { good: ns.filter((n) => n.night === 3).length, okay: ns.filter((n) => n.night === 2).length, rough: ns.filter((n) => n.night === 1).length }
  const good = count(o.kinds.filter((k) => ins.some((c) => c.at === k.at && c.mood >= ARC.good)).map((k) => k.type))
  const helped = good[0] && good[0][1] >= 2 ? (scriptOf(good[0][0])?.name ?? null) : null
  const lines: string[] = []
  if (!chapters) lines.push('A quiet week. The plan is where you left it.')
  else lines.push(`${chapters} ${chapters === 1 ? 'chapter' : 'chapters'} in the last seven days${ins.length ? `, ${lighter} of ${ins.length} left you lighter` : ''}.`)
  if (ns.length) lines.push(`Nights: ${[nights.good && `${nights.good} good`, nights.okay && `${nights.okay} okay`, nights.rough && `${nights.rough} rough`].filter(Boolean).join(', ')}.`)
  if (words.length) lines.push(`Your words: ${words.join(', ').toLowerCase()}.`)
  if (helped) lines.push(`${helped} left you lighter more than once.`)
  return { chapters, lighter, answered: ins.length, words, nights, helped, lines }
}
