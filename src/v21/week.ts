import { dayIndex } from '../v15/milestones'

const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export interface WeekDay { day: number; letter: string; on: boolean; today: boolean }

/** The last seven days, oldest first, today last: which of them had a chapter. */
export function weekDays(now: number, played: number[]): WeekDay[] {
  const today = dayIndex(now)
  const on = new Set(played.map(dayIndex))
  return Array.from({ length: 7 }, (_, i) => {
    const day = today - 6 + i
    return { day, letter: LETTERS[new Date(now - (6 - i) * 86_400_000).getDay()], on: on.has(day), today: i === 6 }
  })
}
