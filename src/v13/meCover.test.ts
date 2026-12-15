import { describe, expect, it } from 'vitest'
import { v13MonthTotals } from './meCover'

describe('v13 Me cover totals (U267)', () => {
  const now = new Date(2026, 11, 15)
  it('counts only this month, 3 min for the first chapter and 10 after', () => {
    const list = [
      { at: new Date(2026, 10, 30).getTime(), mood: 3 },
      { at: new Date(2026, 11, 2).getTime(), mood: 4 },
      { at: new Date(2026, 11, 9).getTime(), mood: 4 },
    ]
    expect(v13MonthTotals(list, now)).toEqual({ chapters: 2, minutes: 20 })
    expect(v13MonthTotals(list.slice(1), now)).toEqual({ chapters: 2, minutes: 13 })
  })
  it('is zero with no journey', () => expect(v13MonthTotals([], now)).toEqual({ chapters: 0, minutes: 0 }))
})
