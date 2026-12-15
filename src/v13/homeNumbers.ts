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
