import { MOOD_LABELS, type CheckIn } from '../lib/journey'
import { v13MonthTotals } from './meCover'

/**
 * "Your numbers" on v13 Home (U268): the v12.4 list, read from the same
 * journey check-ins Me reads (`v13MonthTotals`), so Home and Me never
 * disagree. Moods stay on their own 1–5 scale; nothing is converted or
 * invented. An empty list gives honest empty rows.
 */
export interface V13NumberRow {
  id: 'left' | 'change' | 'minutes' | 'chapters'
  label: string
  value: string
  unit: string
  when: string
  /** A calm word beside the figure (never a score): "Pleasant", "a softer stretch". */
  word?: string
  chart: 'dots' | 'line' | 'bars'
  /** 0–1 each, oldest first. */
  points: number[]
}

const DAY = 86_400_000

function whenOf(at: number, now: Date) {
  const days = Math.floor((now.getTime() - at) / DAY)
  return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** A change in mood steps, told gently: a dip is "a softer stretch", never red. */
export function changeWord(avg: number) {
  if (avg > 0.25) return 'lifting'
  if (avg < -0.25) return 'a softer stretch'
  return 'steady'
}

export function v13NumberRows(list: CheckIn[], now = new Date()): V13NumberRow[] {
  const sorted = [...list].sort((a, b) => a.at - b.at)
  const last7 = sorted.slice(-7)
  const last = sorted[sorted.length - 1]
  const steps = last7.slice(1).map((c, i) => c.mood - last7[i].mood)
  const avg = steps.length ? steps.reduce((a, b) => a + b, 0) / steps.length : 0
  const rounded = Math.round(avg * 10) / 10
  const totals = v13MonthTotals(sorted, now)
  const weeks = [3, 2, 1, 0].map((w) => sorted.filter((c) => {
    const d = (now.getTime() - c.at) / DAY
    return d >= w * 7 && d < (w + 1) * 7
  }).length)
  const maxWeek = Math.max(1, ...weeks)
  const empty = 'After your first chapter'
  return [
    {
      id: 'left', label: 'How you left',
      value: last ? String(last.mood) : '–', unit: 'of 5',
      when: last ? whenOf(last.at, now) : empty,
      word: last ? MOOD_LABELS[last.mood - 1] : undefined,
      chart: 'dots', points: last7.map((c) => (c.mood - 1) / 4),
    },
    {
      id: 'change', label: 'Change per chapter',
      value: steps.length ? `${rounded > 0 ? '+' : rounded < 0 ? '−' : ''}${Math.abs(rounded)}` : '–', unit: 'average',
      when: steps.length ? `Last ${last7.length}` : last ? 'After your second check-in' : empty,
      word: steps.length ? changeWord(avg) : undefined,
      chart: 'line', points: last7.map((c) => (c.mood - 1) / 4),
    },
    {
      id: 'minutes', label: 'Time for you',
      value: String(totals.minutes), unit: 'min', when: 'This month',
      chart: 'bars', points: last7.map((c) => (c.at === sorted[0].at ? 0.3 : 1)),
    },
    {
      id: 'chapters', label: 'Chapters',
      value: String(totals.chapters), unit: 'this month', when: 'By week',
      chart: 'bars', points: sorted.length ? weeks.map((n) => n / maxWeek) : [],
    },
  ]
}

/**
 * The "Example" set for v13 Home's Your numbers (U273). Shown while the person
 * has no check-ins of their own, so a first visit sees what the card becomes
 * instead of a column of dashes. Fixed, not random: seven sample chapters over
 * four weeks, oldest first, read with the same formulas as the real rows.
 * The last six fall in "this month".
 */
export const V13_SAMPLE_CHAPTERS: readonly { daysAgo: number; mood: number; minutes: number }[] = [
  { daysAgo: 26, mood: 1, minutes: 3 },
  { daysAgo: 22, mood: 2, minutes: 5 },
  { daysAgo: 17, mood: 2, minutes: 8 },
  { daysAgo: 12, mood: 3, minutes: 7 },
  { daysAgo: 8, mood: 3, minutes: 6 },
  { daysAgo: 4, mood: 4, minutes: 9 },
  { daysAgo: 1, mood: 4, minutes: 7 },
]

export function v13SampleNumberRows(): V13NumberRow[] {
  const all = V13_SAMPLE_CHAPTERS
  const month = all.slice(1)
  const last = all[all.length - 1]
  const steps = all.slice(1).map((c, i) => c.mood - all[i].mood)
  const avg = steps.reduce((a, b) => a + b, 0) / steps.length
  const rounded = Math.round(avg * 10) / 10
  const moods = all.map((c) => (c.mood - 1) / 4)
  const weeks = [3, 2, 1, 0].map((w) => all.filter((c) => c.daysAgo >= w * 7 && c.daysAgo < (w + 1) * 7).length)
  const maxWeek = Math.max(1, ...weeks)
  const maxMin = Math.max(...month.map((c) => c.minutes))
  return [
    {
      id: 'left', label: 'How you left', value: String(last.mood), unit: 'of 5', when: 'Yesterday',
      word: MOOD_LABELS[last.mood - 1], chart: 'dots', points: moods,
    },
    {
      id: 'change', label: 'Change per chapter', value: `${rounded > 0 ? '+' : rounded < 0 ? '−' : ''}${Math.abs(rounded)}`,
      unit: 'average', when: `Last ${all.length}`, word: changeWord(avg), chart: 'line', points: moods,
    },
    {
      id: 'minutes', label: 'Time for you', value: String(month.reduce((t, c) => t + c.minutes, 0)), unit: 'min',
      when: 'This month', chart: 'bars', points: month.map((c) => c.minutes / maxMin),
    },
    {
      id: 'chapters', label: 'Chapters', value: String(month.length), unit: 'this month', when: 'By week',
      chart: 'bars', points: weeks.map((n) => n / maxWeek),
    },
  ]
}

/** Real rows once there is one check-in; until then the labelled example. */
export function v13HomeNumbers(list: CheckIn[], now = new Date()): { rows: V13NumberRow[]; example: boolean } {
  return list.length ? { rows: v13NumberRows(list, now), example: false } : { rows: v13SampleNumberRows(), example: true }
}
