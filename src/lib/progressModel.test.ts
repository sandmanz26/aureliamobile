import { describe, expect, it } from 'vitest'
import { sleepChapterPlan } from '../admin/data/sleepChapterPlan'
import { EXAMPLE_CHAPTERS, progressModel } from './progressModel'

describe('progressModel (v6, read from the AI brain)', () => {
  it('shows the model example at chapter 3 before any check-in', () => {
    const m = progressModel([])
    expect(m.example).toBe(true)
    expect(m.chaptersDone).toBe(EXAMPLE_CHAPTERS)
    expect(m.now).toBeCloseTo(sleepChapterPlan()[EXAMPLE_CHAPTERS - 1].after, 1)
  })

  it('counts one chapter per check-in and uses the same plan as the admin', () => {
    const plan = sleepChapterPlan()
    const m = progressModel([1, 2, 3, 4, 5].map((i) => ({ at: i, mood: 3 })), 10)
    expect(m.example).toBe(false)
    expect(m.chaptersDone).toBe(5)
    expect(m.totalChapters).toBe(plan.length)
    expect(m.upliftsDone).toEqual(plan.slice(0, 5).map((c) => c.uplift))
    expect(m.checkInsThisWeek).toBe(5)
  })

  it('reaches the steps in order and the layers add up to the plan', () => {
    const m = progressModel([])
    const chapters = m.steps.map((s) => s.chapter)
    expect([...chapters].sort((a, b) => a - b)).toEqual(chapters)
    expect(m.layers.reduce((t, l) => t + l.chapters, 0)).toBe(m.totalChapters)
    expect(m.helped.length).toBeGreaterThan(0)
  })
})
