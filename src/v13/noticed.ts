import type { DailyEntry } from '../lib/dailyCheckIn'
import { dayKey } from '../lib/dailyCheckIn'
import type { CheckIn } from '../lib/journey'
import { findSession } from '../lib/sessions'
import { buildChatStateUrl } from './chatParams'
import type { ProgressDemoState } from './progressSessions'
import type { RecentChat } from './recentChats'

/**
 * "What Aurelia noticed" (U282). An insight is here only if it helps someone
 * decide something tonight, so there are three questions and no more:
 *
 *   when  works  → set a reminder for that hour
 *   what  works  → play it again
 *   what gets in the way → plan for it before it comes
 *
 * Each is a conclusion, the evidence with its labels on it, and one action.
 * What cannot be worked out yet is left out, not shown as an empty card. Pure.
 */

export interface Bar {
  label: string
  /** Spoken name when the label is a letter. */
  name?: string
  /** 0–1; null = nothing recorded. */
  value: number | null
  on: boolean
}

export type Insight =
  | { id: 'when'; title: string; bars: Bar[]; time: string; action: string }
  | { id: 'what'; title: string; bars: Bar[]; playTo: string; action: string }
  | { id: 'hard'; title: string; bars: Bar[]; chatTo: string; action: string }

const PARTS = [
  { label: 'Morning', title: 'You settle best in the morning', time: '08:00', said: '8 am' },
  { label: 'Midday', title: 'You settle best around midday', time: '13:00', said: '1 pm' },
  { label: 'Evening', title: 'You settle best in the evening', time: '19:00', said: '7 pm' },
  { label: 'Night', title: 'You settle best after 9 pm', time: '21:00', said: '9 pm' },
] as const

/** Monday first, as the app's week strips draw it. */
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

export const MIN_CHECKINS = 5
const MIN_PER_GROUP = 2
const MIN_DAYS = 7
const DAY_GAP = 0.75

const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length

const partOf = (at: number) => {
  const h = new Date(at).getHours()
  return h < 5 || h >= 21 ? 3 : h < 12 ? 0 : h < 17 ? 1 : 2
}

function whenInsight(part: number, values: (number | null)[]): Insight {
  const p = PARTS[part]
  return {
    id: 'when',
    title: p.title,
    bars: PARTS.map((x, i) => ({ label: x.label, value: values[i], on: i === part })),
    time: p.time,
    action: `Remind me at ${p.said}`,
  }
}

/** The part of the day people leave a chapter feeling best. One part alone is not a comparison. */
export function whenItWorks(checkIns: readonly CheckIn[]): Insight | null {
  if (checkIns.length < MIN_CHECKINS) return null
  const means = PARTS.map((_, part) => {
    const moods = checkIns.filter((c) => partOf(c.at) === part).map((c) => c.mood)
    return moods.length >= MIN_PER_GROUP ? mean(moods) : null
  })
  const known = means.filter((m): m is number => m !== null)
  if (known.length < 2) return null
  return whenInsight(means.indexOf(Math.max(...known)), means.map((m) => (m === null ? null : m / 5)))
}

const KIND_WORDS: Record<string, string> = { Meditations: 'Meditation', Sleep: 'Sleep sessions', Calm: 'Calm sessions', Energy: 'Energy sessions', Music: 'Music' }

/**
 * The daily check-in asks whether yesterday's session helped; Recent knows what
 * was made yesterday. Joined, they say which kind helps.
 */
export function whatWorks(daily: readonly DailyEntry[], chats: readonly RecentChat[]): Insight | null {
  const kinds = new Map<string, { yes: number; all: number; play: string }>()
  for (const entry of daily) {
    if (entry.helped === null) continue
    const [y, m, d] = entry.date.split('-').map(Number)
    const before = dayKey(new Date(y, m - 1, d - 1, 12))
    const chat = [...chats].sort((a, b) => b.at - a.at).find((c) => c.play && dayKey(new Date(c.at)) === before)
    const session = chat?.play ? findSession(chat.play) : undefined
    if (!session) continue
    const got = kinds.get(session.category) ?? { yes: 0, all: 0, play: session.slug }
    kinds.set(session.category, { yes: got.yes + (entry.helped ? 1 : 0), all: got.all + 1, play: entry.helped ? session.slug : got.play })
  }
  const rows = [...kinds].filter(([, k]) => k.all >= MIN_PER_GROUP).map(([kind, k]) => ({ kind, rate: k.yes / k.all, play: k.play })).sort((a, b) => b.rate - a.rate)
  if (rows.length < 2 || rows[0].rate === rows[1].rate) return null
  const top = KIND_WORDS[rows[0].kind] ?? rows[0].kind
  return {
    id: 'what',
    title: `${top} ${top.endsWith('s') ? 'help' : 'helps'} you most`,
    bars: rows.slice(0, 3).map((r, i) => ({ label: KIND_WORDS[r.kind] ?? r.kind, value: r.rate, on: i === 0 })),
    playTo: `/play/${rows[0].play}`,
    action: 'Play one now',
  }
}

function hardInsight(title: string, days: string, values: (number | null)[], on: number[]): Insight {
  return {
    id: 'hard',
    title,
    bars: DAYS.map((name, i) => ({ label: name[0], name, value: values[i], on: on.includes(i) })),
    chatTo: buildChatStateUrl({ state: 'empty', from: 'insight', ask: `${days} are often harder for me. Can we plan something short for then?` }),
    action: 'Plan something short',
  }
}

/** The weekday that is clearly harder than the person's own usual. */
export function whatGetsInTheWay(moods: readonly { at: number; mood: number }[]): Insight | null {
  if (moods.length < MIN_DAYS) return null
  const means = DAYS.map((_, i) => {
    const list = moods.filter((m) => (new Date(m.at).getDay() + 6) % 7 === i).map((m) => m.mood)
    return list.length >= MIN_PER_GROUP ? mean(list) : null
  })
  const known = means.filter((m): m is number => m !== null)
  if (known.length < 2) return null
  const low = Math.min(...known)
  if (mean(moods.map((m) => m.mood)) - low < DAY_GAP) return null
  const day = means.indexOf(low)
  return hardInsight(`${DAYS[day]}s are often harder`, `${DAYS[day]}s`, means.map((m) => (m === null ? null : m / 5)), [day])
}

const whatExample = (first: string, values: [string, number][]): Insight => ({
  id: 'what',
  title: `${first} ${first.endsWith('s') ? 'help' : 'helps'} you most`,
  bars: values.map(([label, value], i) => ({ label, value, on: i === 0 })),
  playTo: '/play/ocean-breath',
  action: 'Play one now',
})

const EXAMPLES: Record<'active' | 'rough', Insight[]> = {
  active: [
    whenInsight(3, [0.5, 0.35, 0.6, 0.9]),
    whatExample('Slow breathing', [['Slow breathing', 0.9], ['Rain', 0.6], ['Body scan', 0.4]]),
    hardInsight('Tuesday to Thursday is harder', 'Tuesday to Thursday evenings', [0.7, 0.45, 0.35, 0.45, 0.7, 0.85, 0.8], [1, 2, 3]),
  ],
  rough: [
    whenInsight(2, [0.4, 0.35, 0.65, 0.3]),
    whatExample('Short breathing breaks', [['Breathing breaks', 0.8], ['Rain', 0.5], ['Body scan', 0.3]]),
    hardInsight('Wednesday to Friday is harder', 'Wednesday to Friday nights', [0.6, 0.55, 0.35, 0.4, 0.3, 0.5, 0.55], [2, 3, 4]),
  ],
}

export interface Noticed {
  insights: Insight[]
  example: boolean
}

export function whatWasNoticed(
  state: ProgressDemoState,
  checkIns: readonly CheckIn[],
  daily: readonly DailyEntry[],
  chats: readonly RecentChat[],
): Noticed | null {
  if (checkIns.length === 0 && daily.length === 0) return state === 'first_time' ? null : { insights: EXAMPLES[state], example: true }
  const moods = [
    ...checkIns.map((c) => ({ at: c.at, mood: c.mood })),
    ...daily.flatMap((d) => (d.mood ? [{ at: new Date(`${d.date}T12:00:00`).getTime(), mood: d.mood }] : [])),
  ]
  const insights = [whenItWorks(checkIns), whatWorks(daily, chats), whatGetsInTheWay(moods)].filter((i): i is Insight => i !== null)
  return { insights, example: false }
}
