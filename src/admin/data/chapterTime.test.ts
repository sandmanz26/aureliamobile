import { describe, expect, it } from 'vitest'
import { DEFAULT_MINUTES_PER_DAY, flipTime, listensFor, livePlan, scheduleListens, sleepTime, startForChapters } from './chapters'
import { sleepChapterPlan } from './sleepChapterPlan'
import { trajectory } from './stateFlipFormulas'

describe('chapter time (U182)', () => {
  it('sleep in full: the 42 chapters of the one model, each with minutes and listens', () => {
    const t = sleepTime()
    expect(t.chapters).toBe(sleepChapterPlan().length)
    expect(t.totalMinutes).toBe(t.rows.reduce((s, r) => s + r.minutes * r.listens, 0))
    expect(t.aiMinutes).toBeLessThan(t.totalMinutes)
    expect(t.days).toBe(t.schedule.length)
  })

  it('listens by layer', () => {
    expect(listensFor('mood', 30)).toBe(1)
    expect(listensFor('habit', 50)).toBe(2)
    expect(listensFor('skill', 70)).toBe(2)
    expect(listensFor('skill', 80)).toBe(3)
  })

  it('every listen is scheduled once, a re-listen on a later day, never over the pace unless alone', () => {
    const t = sleepTime()
    const seen = new Map<string, number>()
    for (const d of t.schedule) {
      expect(d.sittings.length).toBeGreaterThan(0)
      if (d.sittings.length > 1) expect(d.minutes).toBeLessThanOrEqual(DEFAULT_MINUTES_PER_DAY)
      for (const s of d.sittings) {
        if (s.listen > 1) expect(seen.get(`${s.chapter}:${s.listen - 1}`)).toBeLessThan(d.day)
        seen.set(`${s.chapter}:${s.listen}`, d.day)
      }
    }
    expect(seen.size).toBe(t.listens)
  })

  it('any StateFlip: the model path whose length is its chapters to flip', () => {
    for (const n of [12, 30, 42, 55]) {
      const t = flipTime(n)
      expect(Math.abs(t.chapters - n)).toBeLessThanOrEqual(1)
      expect(trajectory(startForChapters(n)).length - 1).toBe(t.chapters)
    }
  })

  it('more minutes a day, fewer days', () => {
    expect(scheduleListens(sleepTime(30).rows, 30).length).toBeLessThan(sleepTime(10).days)
  })

  it('re-plans from check-ins: behind extends, ahead compresses', () => {
    const base = livePlan(30, [])
    expect(base.status).toBe('new')
    const behind = livePlan(30, [{ feeling: 1, helped: false }, { feeling: 2, helped: false }])
    expect(behind.status).toBe('worse')
    expect(behind.now.chapters).toBeGreaterThan(base.now.chapters)
    expect(behind.extraListens).toBe(1)
    const ahead = livePlan(30, [{ feeling: 5, helped: true }, { feeling: 5, helped: true }])
    expect(ahead.status).toBe('better')
    expect(ahead.now.chapters).toBeLessThan(base.now.chapters)
    expect(livePlan(30, [{ feeling: 3, helped: true }]).status).toBe('same')
  })
})
