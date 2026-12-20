import { describe, expect, it } from 'vitest'
import { GOOD_SCORE, livePlan } from '../admin/data/chapters'
import { flipNumbers, stateFlipById } from '../admin/data/stateFlips'
import { EXAMPLE_FLIPS, SLEEP_ID, progressV9 } from './progressV9'
import { progressModel } from './progressModel'

const EMPTY = { plans: [], checkIns: [] }

describe('progressV9 (U245)', () => {
  it('is the labelled example without any check-in, read from the model', () => {
    const p = progressV9(EMPTY, [], { today: '2026-12-09' })
    expect(p.example).toBe(true)
    expect(p.flips.map((f) => f.id).sort()).toEqual(EXAMPLE_FLIPS.map((e) => e.id).sort())
    // Sorted by progress, the lead first, and the sentence says the lead's number.
    for (let i = 1; i < p.flips.length; i++) expect(p.flips[i - 1].progress).toBeGreaterThanOrEqual(p.flips[i].progress)
    expect(p.sentence).toContain(`${p.lead.progress}%`)
    // The progress is livePlan's actual score, not a typed figure.
    const sleep = p.flips.find((f) => f.id === SLEEP_ID)!
    // Sleep agrees with the journey cover's example (progressModel, three chapters).
    const m = progressModel([])
    expect(sleep.now).toBe(m.now)
    expect(sleep.chaptersDone).toBe(m.chaptersDone)
    expect(sleep.progress).toBe(Math.round(((m.now - m.start) / (GOOD_SCORE - m.start)) * 100))
    // The others are livePlan's actual score, not a typed figure.
    const calm = p.flips.find((f) => f.id === 'SF-EMO-12')!
    const live = livePlan(flipNumbers(stateFlipById('SF-EMO-12')!).medianChapters, [3, 4, 3, 4, 4, 5, 4, 4].map((feeling) => ({ feeling, helped: true })))
    expect(calm.now).toBe(live.actual)
    expect(p.techniques.length).toBeGreaterThan(0)
  })

  it('draws a forecast from now to the goal inside its likely range', () => {
    const p = progressV9(EMPTY, [], { today: '2026-12-09' })
    for (const f of p.flips) {
      expect(f.past[0]).toBe(f.start)
      expect(f.past[f.past.length - 1]).toBe(f.now)
      expect(f.forecast[0]).toBe(f.now)
      expect(f.forecast[f.forecast.length - 1]).toBeGreaterThanOrEqual(GOOD_SCORE)
      // Faster pace reaches it sooner, slower later.
      expect(f.high.length).toBeLessThanOrEqual(f.forecast.length)
      expect(f.low.length).toBeGreaterThanOrEqual(f.forecast.length)
      expect(f.delta).toBeGreaterThanOrEqual(0)
    }
  })

  it('reads the journey check-ins on sleep when there is no plan', () => {
    const now = Date.UTC(2026, 11, 9, 12)
    const day = 24 * 60 * 60_000
    const journey = [10, 9, 2, 1].map((d) => ({ at: now - d * day, mood: 4 }))
    const p = progressV9(EMPTY, journey, { now, today: '2026-12-09' })
    expect(p.example).toBe(false)
    expect(p.flips).toHaveLength(1)
    expect(p.lead.id).toBe(SLEEP_ID)
    expect(p.lead.delta).toBeGreaterThan(0)
  })

  it('reads the Coach Planner needs and check-ins first', () => {
    const planner = {
      plans: [{ flipId: 'SF-EMO-12', startedAt: '2026-12-01', minutesPerDay: 15 }],
      checkIns: [
        { date: '2026-12-02', feeling: 2, helped: { 'SF-EMO-12': false }, note: '' },
        { date: '2026-12-08', feeling: 2, helped: { 'SF-EMO-12': false }, note: '' },
      ],
    }
    const p = progressV9(planner, [], { today: '2026-12-09' })
    expect(p.example).toBe(false)
    expect(p.flips.map((f) => f.id)).toEqual(['SF-EMO-12'])
    expect(p.lead.chaptersDone).toBeGreaterThan(0)
  })

  it('gives one detail per chapter up to the goal, from the same path (U250)', () => {
    const p = progressV9(EMPTY, [], { today: '2026-12-09' })
    for (const f of p.flips) {
      expect(f.chapters.map((c) => c.chapter)).toEqual(Array.from({ length: f.totalChapters }, (_, i) => i + 1))
      const now = f.chapters.filter((c) => c.kind === 'now')
      expect(now).toHaveLength(1)
      expect(now[0].chapter).toBe(f.chaptersDone)
      expect(now[0].score).toBe(Math.round(f.now))
      expect(now[0].date).toBe('2026-12-09')
      for (const c of f.chapters) {
        expect(c.minutes).toBeGreaterThanOrEqual(3)
        if (c.kind === 'forecast') {
          expect(c.mood).toBeNull()
          expect(c.range).not.toBeNull()
          expect(c.todo.length).toBeGreaterThan(0)
          expect(c.date > '2026-12-09').toBe(true)
        } else {
          expect(c.range).toBeNull()
          if (c.kind === 'now') expect(c.mood).not.toBeNull()
        }
      }
      expect(f.chapters[f.chapters.length - 1].score).toBe(Math.round(Math.min(100, f.forecast[f.forecast.length - 1])))
    }
    // Sleep has AKPs per chapter (the sleep chapter plan); the others do not.
    const sleep = p.flips.find((f) => f.id === SLEEP_ID)!
    expect(sleep.chapters[0].practices.map((d) => d.role)).toContain('Leads')
    expect(p.flips.find((f) => f.id === 'SF-EMO-12')!.chapters[0].practices).toEqual([])
  })

  it('dates past chapters by their check-ins and keeps their face', () => {
    const planner = {
      plans: [{ flipId: 'SF-EMO-12', startedAt: '2026-12-01', minutesPerDay: 15 }],
      checkIns: [3, 4, 5].map((feeling, i) => ({ date: `2026-12-0${i + 2}`, feeling, helped: { 'SF-EMO-12': true }, note: '' })),
    }
    const f = progressV9(planner, [], { today: '2026-12-09' }).lead
    const last = f.chapters.find((c) => c.kind === 'now')!
    expect(last.mood).toBe(5)
    expect(last.date).toBe('2026-12-04')
  })
})
