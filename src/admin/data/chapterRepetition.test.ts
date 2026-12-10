import { describe, expect, it } from 'vitest'
import {
  applyMissedDays, chanceAt, chanceWithRetention, DELOAD_AFTER, detectPlateaus, flipComparison, INTERVALS, linearPlan, MAX_DAYS,
  MIN_DAYS_IN_STAGE, minimumEffectiveDose, repeatsByLead, repetitionForecast, sleepComparison, sleepLeads, sleepRepetition, TOLERANCE_DAYS,
} from './chapterRepetition'
import { sleepTime } from './chapters'
import { sleepFlip } from './flipModel'
import { BAD_SCORE, GOOD_SCORE } from './stateFlipSleep'
import { planView } from '../../lib/coachPlanner'
import { CHAPTER_REPETITION_GOAL, goal } from './productGoals'
import { repetitionGoalNumbers } from './chapterRepetition'

describe('chapter repetition (A76)', () => {
  it('the planned intervals grow, and every practice’s real gaps never shrink', () => {
    for (let i = 1; i < INTERVALS.length; i++) expect(INTERVALS[i]).toBeGreaterThan(INTERVALS[i - 1])
    for (const [m, s] of [[15, 6], [10, 3], [30, 7]]) {
      const p = sleepRepetition(m, s)
      expect(p.revisits.some((r) => r.gaps.length >= 3)).toBe(true)
      for (const r of p.revisits) {
        r.gaps.forEach((g, i) => {
          expect(g).toBeGreaterThanOrEqual(INTERVALS[Math.min(i, INTERVALS.length - 1)])
          if (i) expect(g).toBeGreaterThanOrEqual(r.gaps[i - 1])
        })
      }
    }
  })

  it('a deload follows every run of N build chapters, and never two in a row', () => {
    const p = sleepRepetition()
    expect(p.deloads.length).toBeGreaterThan(0)
    let run = 0
    for (const c of p.chapters) {
      if (c.kind === 'deload') {
        expect(run).toBe(DELOAD_AFTER)
        expect(c.reps).toBe(1)
        run = 0
      } else {
        expect(run).toBeLessThan(DELOAD_AFTER)
        run += 1
      }
    }
  })

  it('every day stays within its minutes (two thirds in week 1), at most three sittings, rest days empty', () => {
    for (const [m, s] of [[15, 6], [10, 4], [25, 7], [5, 2]]) {
      const p = sleepRepetition(m, s)
      for (const d of p.days) {
        expect(d.minutes).toBeLessThanOrEqual(d.cap)
        expect(d.cap).toBeLessThanOrEqual(m)
        if (d.day <= 7 && m >= 10) expect(d.cap).toBeLessThan(m)
        expect(d.sittings.length).toBeLessThanOrEqual(3)
        if (d.rest) expect(d.sittings.length).toBe(0)
      }
    }
  })

  it('is deterministic', () => {
    expect(JSON.stringify(sleepRepetition(20, 5))).toBe(JSON.stringify(sleepRepetition(20, 5)))
    expect(sleepComparison()).toEqual(sleepComparison())
  })

  it('reaches good, with overload rising inside a stage and the belts in order with their time in grade', () => {
    const p = sleepRepetition()
    expect(p.chapters.at(-1)!.scoreAfter).toBeGreaterThanOrEqual(GOOD_SCORE)
    const skill = p.chapters.filter((c) => c.layer === 'skill' && c.kind === 'build')
    expect(skill.at(-1)!.overload).toBeGreaterThan(skill[0].overload)
    expect(skill.at(-1)!.minutes).toBeGreaterThan(skill[0].minutes)
    expect(p.belts.map((b) => b.belt)).toEqual(['White', 'Yellow', 'Green', 'Blue'])
    expect(p.belts[2].daysInStage).toBeGreaterThanOrEqual(MIN_DAYS_IN_STAGE.habit)
    expect(p.belts[3].daysInStage).toBeGreaterThanOrEqual(MIN_DAYS_IN_STAGE.skill)
    for (const c of p.chapters) expect(c.revisits).not.toContain(c.lead.id)
  })

  it('linear is the current chapter time model on the same scheduler: same chapters and listening minutes', () => {
    const lin = linearPlan({ start: BAD_SCORE, minutesPerDay: 15, sessionsPerWeek: 7, leadFor: sleepLeads }, 0.5)
    const t = sleepTime(15)
    expect(lin.outcome.chapters).toBe(t.chapters)
    expect(lin.outcome.aiMinutes).toBe(t.aiMinutes)
    expect(lin.outcome.listenMinutes).toBe(t.totalMinutes)
  })

  it('compares like for like: the same frequency gives the same base chance; repetition adds retention only', () => {
    const c = sleepComparison()
    expect(c.linear.chance).toBeCloseTo(chanceAt(sleepFlip().chance, 6), 10)
    expect(c.repetition.chance).toBeCloseTo(chanceWithRetention(c.linear.chance, true), 10)
    expect(c.repetition.chance).toBeGreaterThan(c.linear.chance)
    expect(sleepComparison(15, 3).linear.days).toBeGreaterThan(c.linear.days)
    expect(flipComparison(20, 0.5).linear.chapters).toBeGreaterThan(15)
  })

  it('more minutes or more days a week never make the StateFlip slower', () => {
    let prev = Infinity
    for (const m of [10, 15, 20, 30]) {
      const d = sleepComparison(m, 6).repetition.days
      expect(d).toBeLessThanOrEqual(prev)
      prev = d
    }
    expect(sleepComparison(15, 7).repetition.days).toBeLessThanOrEqual(sleepComparison(15, 3).repetition.days)
  })

  it('minimum effective dose flips within the limit', () => {
    const d = minimumEffectiveDose()!
    expect(d.days).toBeLessThanOrEqual(MAX_DAYS)
    expect(d.minutesPerWeek).toBe(d.minutesPerDay * d.sessionsPerWeek)
  })

  it('plateaus: flagged when the gain over the window is small', () => {
    expect(detectPlateaus([50, 50.5, 51, 51.3, 51.6, 51.9])).toEqual([4, 5])
    expect(detectPlateaus([25, 30, 35, 40, 45, 50])).toEqual([])
  })

  it('streak tolerance: a missed day costs no score; a reset would', () => {
    const p = sleepRepetition()
    const one = applyMissedDays(p, [10])
    expect(one.score).toBe(one.planned)
    expect(one.extraDays).toBe(1)
    expect(applyMissedDays(p, Array.from({ length: TOLERANCE_DAYS }, (_, i) => 20 + i)).score).toBe(one.planned)
    const many = applyMissedDays(p, [30, 31, 32, 33, 34])
    expect(many.score).toBeLessThan(many.planned)
    expect(many.score).toBeGreaterThanOrEqual(65)
    expect(one.resetScore).toBe(BAD_SCORE)
  })

  it('Coach Planner forecast and the Wellness simulator markers', () => {
    const f = repetitionForecast(42, sleepFlip().chance, 15, true)
    const c = sleepComparison()
    expect(f.days).toBe(c.repetition.days)
    expect(f.linearDays).toBe(c.linear.days)
    expect(f.deloads).toBeGreaterThan(0)
    const rows = sleepRepetition().chapters.map((x) => ({ layer: x.layer, scoreBefore: x.scoreBefore, lead: x.lead }))
    const m = repeatsByLead(rows, BAD_SCORE, 15)
    expect([...m.values()].some((n) => n > 0)).toBe(true)
  })

  it('the Coach Planner’s plan carries the repetition forecast at its own minutes a day', () => {
    const v = planView({ flipId: 'SF-PHY-01', startedAt: '2026-12-01', minutesPerDay: 15 }, 0, [], '2026-12-01')!
    expect(v.repetition.days).toBe(sleepComparison(15).repetition.days)
    expect(v.repetition.chance).toBeGreaterThan(v.repetition.linearChance)
    const w = planView({ flipId: 'SF-EMO-12', startedAt: '2026-12-01', minutesPerDay: 20 }, 1, [], '2026-12-01')!
    expect(w.repetition.days).toBeGreaterThan(0)
  })

  it('names the goals it moves (StateFlip reached, D30) with a baseline below the expected value', () => {
    expect(CHAPTER_REPETITION_GOAL.metrics).toEqual(['stateflip', 'd30'])
    for (const m of CHAPTER_REPETITION_GOAL.metrics) expect(goal(m)).toBeTruthy()
    expect(CHAPTER_REPETITION_GOAL.doneWhen).toMatch(/\d+%/)
    const g = repetitionGoalNumbers()
    expect(g.stateflip.expected).toBeGreaterThan(g.stateflip.baseline)
    expect(g.d30.expected).toBeGreaterThan(g.d30.baseline)
    expect(g.d30.baseline).toBeLessThan(1)
  })
})
