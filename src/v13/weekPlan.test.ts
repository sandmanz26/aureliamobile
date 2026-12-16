import { describe, expect, it } from 'vitest'
import { progressModel } from '../lib/progressModel'
import { storyData } from '../lib/journeyStory'
import { buildCalmOverview } from './calmOverview'
import { buildProgressV13Model, type ProgressDemoState } from './progressSessions'
import { ROAD, ROAD_WEEK, buildWeekPlan, weekPlanLine } from './weekPlan'

const TODAY = new Date(2026, 11, 30, 23, 30)
const modelOf = (state: ProgressDemoState) => {
  const m = progressModel([])
  return buildProgressV13Model(m, storyData([], m), [], state)
}

describe('v13 Plan: the next seven days (U274)', () => {
  it('starts today, crosses the year end and never looks back', () => {
    const days = buildWeekPlan(modelOf('active').journeys, 'active', TODAY)
    expect(days.map((d) => d.date)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05'])
    expect(days.slice(0, 3).map((d) => d.label)).toEqual(['Today', 'Tomorrow', 'Friday'])
  })

  it.each(['active', 'rough'] as const)('%s: today is the same chapter the Overview offers', (state) => {
    const model = modelOf(state)
    const today = buildWeekPlan(model.journeys, state, TODAY)[0].chapter!
    const next = buildCalmOverview(model).next
    expect(today.slug).toBe(next.slug)
    expect(next.title).toBe(`${today.title} · ${today.minutes} min`)
  })

  it('counts chapters on from the journey and never past its end', () => {
    const { journeys } = modelOf('active')
    const days = buildWeekPlan(journeys, 'active', TODAY)
    for (const j of journeys) {
      const numbers = days.filter((d) => d.chapter?.journeyId === j.id).map((d) => d.chapter!.number)
      expect(numbers).toEqual(numbers.map((_, i) => j.nextChapter.number + i))
      for (const n of numbers) expect(n).toBeLessThanOrEqual(j.totalChapters)
    }
  })

  it('a rough week is shorter and has more rest; first time is empty', () => {
    const rough = buildWeekPlan(modelOf('rough').journeys, 'rough', TODAY)
    expect(rough.filter((d) => d.chapter)).toHaveLength(3)
    for (const d of rough) if (d.chapter) expect(d.chapter.minutes).toBeLessThanOrEqual(8)
    expect(buildWeekPlan(modelOf('first_time').journeys, 'first_time', TODAY)).toEqual([])
  })

  it('says the week in one line, and the road in three outcomes (U283)', () => {
    expect(weekPlanLine(buildWeekPlan(modelOf('active').journeys, 'active', TODAY))).toBe('5 short chapters, 2 days to rest.')
    expect(weekPlanLine(buildWeekPlan(modelOf('rough').journeys, 'rough', TODAY))).toBe('3 short chapters, 4 days to rest.')
    expect(ROAD).toHaveLength(3)
    expect(ROAD_WEEK).toBeLessThanOrEqual(ROAD.length * 2)
  })
})
