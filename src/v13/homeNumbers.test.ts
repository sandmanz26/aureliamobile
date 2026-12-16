import { describe, expect, it } from 'vitest'
import { changeWord, v13HomeNumbers, v13NumberRows, v13SampleNumberRows } from './homeNumbers'
import { v13MonthTotals } from './meCover'

describe('v13 Home "Your numbers" (U268)', () => {
  const now = new Date(2026, 11, 15, 12)
  const day = 86_400_000

  it('is honest when there are no check-ins', () => {
    const rows = v13NumberRows([], now)
    expect(rows.map((r) => r.value)).toEqual(['–', '–', '0', '0'])
    expect(rows[0].when).toBe('After your first chapter')
    expect(rows.every((r) => r.points.length === 0)).toBe(true)
  })

  it('reads the latest feeling and a gentle average change', () => {
    const list = [{ at: now.getTime() - 3 * day, mood: 4 }, { at: now.getTime() - 1000, mood: 3 }]
    const [left, change] = v13NumberRows(list, now)
    expect(left).toMatchObject({ value: '3', unit: 'of 5', when: 'Today', word: 'Neutral' })
    expect(change).toMatchObject({ value: '−1', when: 'Last 2', word: 'a softer stretch' })
  })

  it('agrees with the Me cover on chapters and minutes', () => {
    const list = [{ at: now.getTime() - 3 * day, mood: 3 }, { at: now.getTime() - day, mood: 4 }]
    const rows = v13NumberRows(list, now)
    const t = v13MonthTotals(list, now)
    expect(rows[2].value).toBe(String(t.minutes))
    expect(rows[3].value).toBe(String(t.chapters))
  })

  it('never calls a dip alarming', () => {
    expect([changeWord(1), changeWord(0), changeWord(-1)]).toEqual(['lifting', 'steady', 'a softer stretch'])
  })

  it('shows a fixed, labelled example until the first check-in (U273)', () => {
    const rows = v13SampleNumberRows()
    expect(rows.map((r) => `${r.value} ${r.unit}`)).toEqual(['4 of 5', '+0.5 average', '42 min', '6 this month'])
    expect(rows[0].word).toBe('Pleasant')
    expect(rows[1].word).toBe('lifting')
    expect(rows.every((r) => r.points.length > 0 && r.points.every((p) => p >= 0 && p <= 1))).toBe(true)
    expect(v13SampleNumberRows()).toEqual(rows)
    expect(v13HomeNumbers([], now)).toEqual({ rows, example: true })
  })

  it('replaces the example with real rows as soon as one check-in exists', () => {
    const list = [{ at: now.getTime() - 1000, mood: 3 }]
    const got = v13HomeNumbers(list, now)
    expect(got.example).toBe(false)
    expect(got.rows).toEqual(v13NumberRows(list, now))
  })
})
