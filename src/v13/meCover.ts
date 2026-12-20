import type { CheckIn } from '../lib/journey'

/** Aurelia's brand gradient (gold → orange), the same stops as v8's CTA. */
export const V13_GOLD = 'linear-gradient(135deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)'

/** This month's chapters and minutes from the person's own journey check-ins (3 min for the first, 10 after). */
export function v13MonthTotals(list: CheckIn[], now = new Date()): { chapters: number; minutes: number } {
  const mine = list.filter((c) => {
    const d = new Date(c.at)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  })
  const first = list.length ? Math.min(...list.map((c) => c.at)) : 0
  return { chapters: mine.length, minutes: mine.reduce((t, c) => t + (c.at === first ? 3 : 10), 0) }
}

/** The same gradient taken a step deeper so a figure on white stays legible. */
export const V13_GOLD_TEXT = 'linear-gradient(135deg, #D69E02 0%, #FF881B 100%)'
