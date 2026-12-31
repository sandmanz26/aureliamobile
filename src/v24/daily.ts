import { dayKey } from '../lib/dailyCheckIn'
import { readPlays } from '../v18/store'
import { allPlans } from './plans'

/**
 * Design 24 (J548): the daily check-in and the chat.
 *
 * Before: on every design the daily check-in sheet opened by itself once a signed-in person had sent their first
 * message of the day (U245), and it always asked "Did the session help you yesterday?". On design 24 that met a
 * person one message into their first chat with a question about a session they never played.
 *
 * Now, on design 24: the sheet never opens by itself. The check-in after a chapter is the check-in. Opened by hand
 * (the Journal), the question about yesterday is asked only of someone who played a chapter yesterday.
 */

/** The day before a day key ("2026-12-31" gives "2026-12-30"), in the person's own calendar. */
export function dayBefore(date: string): string {
  const d = new Date(`${date}T12:00:00`)
  d.setDate(d.getDate() - 1)
  return dayKey(d)
}

/** Pure: was anything played on the day before `date`, given when chapters ended? */
export const playedDayBefore = (date: string, stamps: number[]): boolean => stamps.some((at) => dayKey(new Date(at)) === dayBefore(date))

/** When chapters ended, on this device: every plan's check-ins, and chapters whose check-in was not answered. */
export const chapterStamps = (): number[] => [...allPlans().flatMap((p) => p.checkIns.map((c) => c.at)), ...readPlays().map((p) => p.at)]

/** May the sheet ask about yesterday's session for this day? */
export const asksYesterday = (date: string): boolean => playedDayBefore(date, chapterStamps())
