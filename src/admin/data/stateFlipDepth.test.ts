import { describe, expect, it } from 'vitest'
import { chapterTotals, chaptersFor, mediaCostAt, PLANNED_FLIP_IDS, sleepTime, SLEEP_FLIP_ID } from './chapters'
import { total } from './costModel'
import { sleepFlip, sleepFlippedWithin } from './flipModel'
import { totalLift } from './akpInsights'
import { metricLines } from './metricLines'
import { sleepCohort } from './stateFlipFormulas'
import { stateFlips } from './stateFlips'
import { chapterDays, chapterEconomics, metricLinesOverTime, PHASES, tierCostAt, TIERS, trajectoryView, versionCompare, weekOfDay } from './stateFlipDepth'

const close = (a: number, b: number, d = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(d)

describe('A3: a trajectory for every StateFlip', () => {
  it('sleep at its defaults gives the live plan: 42 chapters, 65 days, $13.16 journey, $17.65 per StateFlip', () => {
    const v = trajectoryView({ flipId: SLEEP_FLIP_ID })!
    const t = chapterTotals()
    expect(v.chapters).toBe(chaptersFor(SLEEP_FLIP_ID).length)
    expect(v.days).toBe(sleepTime().days)
    expect(v.listeningMinutes).toBe(sleepTime().totalMinutes)
    close(v.journeyCost, t.oneJourney)
    close(v.costPerFlip, t.costPerFlip)
    expect(v.points.map((p) => p.score).slice(1)).toEqual(chaptersFor(SLEEP_FLIP_ID).map((c) => c.scoreAfter))
  })

  it('every one of the 125 StateFlips reaches its target from its default start, or says why not', () => {
    const fs = stateFlips()
    expect(fs.length).toBe(125)
    for (const f of fs) {
      const v = trajectoryView({ flipId: f.id })!
      if (v.reachesTarget) {
        expect(v.points[v.points.length - 1].score).toBeGreaterThanOrEqual(v.target)
        expect(v.reach.Z).toBe(v.chapters)
        expect(v.reason).toBeNull()
      } else expect(v.reason).toBeTruthy()
      // Sleep, stress, anxiety and low mood have a per-chapter AKP plan (U260); the others say they have none.
      expect(v.basis.hasChapterPlan).toBe(PLANNED_FLIP_IDS.includes(f.id))
      if (!PLANNED_FLIP_IDS.includes(f.id)) expect(v.basis.basis).toMatch(/No AKP plan per chapter/)
    }
  })

  it('a start at or above good is a stated reason, not a chart', () => {
    const v = trajectoryView({ flipId: SLEEP_FLIP_ID, start: 90 })!
    expect(v.reachesTarget).toBe(false)
    expect(v.reason).toMatch(/already/)
  })

  it('sliders move only what they should: minutes a day → days, days a week → weeks, tier → cost', () => {
    const base = trajectoryView({ flipId: SLEEP_FLIP_ID })!
    const fewer = trajectoryView({ flipId: SLEEP_FLIP_ID, minutesPerDay: 8 })!
    expect(fewer.chapters).toBe(base.chapters)
    expect(fewer.days).toBeGreaterThan(base.days)
    const five = trajectoryView({ flipId: SLEEP_FLIP_ID, daysPerWeek: 5 })!
    expect(five.days).toBe(base.days)
    expect(five.weeks).toBe(Math.ceil(base.days / 5))
    const lean = trajectoryView({ flipId: SLEEP_FLIP_ID, tier: 'lean' })!
    const premium = trajectoryView({ flipId: SLEEP_FLIP_ID, tier: 'premium' })!
    expect(lean.chapters).toBe(base.chapters)
    expect(lean.journeyCost).toBeLessThan(base.journeyCost)
    expect(premium.journeyCost).toBeGreaterThan(base.journeyCost)
  })

  it('Balanced tier prices equal the live chapter prices', () => {
    expect(TIERS.map((t) => t.id)).toEqual(['lean', 'balanced', 'premium'])
    for (const m of [3, 4, 6, 8, 10]) close(total(tierCostAt(m)), total(mediaCostAt(m)))
  })
})

describe('A52: cost and uplift for each chapter', () => {
  it('sleep reads the plan; per-chapter costs sum to the journey cost and uplifts to the total lift', () => {
    const e = chapterEconomics(SLEEP_FLIP_ID)!
    expect(e.source).toBe('plan')
    expect(e.rows.length).toBe(42)
    close(e.rows.reduce((t, r) => t + r.cost, 0), chapterTotals().oneJourney)
    close(e.journeyCost, chapterTotals().oneJourney)
    close(e.rows.reduce((t, r) => t + r.uplift, 0), totalLift(), 1e-6)
    close(e.totalLift, totalLift(), 1e-6)
    e.rows.forEach((r, i) => close(r.cost, chaptersFor(SLEEP_FLIP_ID)[i].totalCost))
  })

  it('by phase adds up to the whole, for every StateFlip', () => {
    for (const f of stateFlips()) {
      const e = chapterEconomics(f.id)!
      expect(e.source).toBe(f.id === SLEEP_FLIP_ID ? 'plan' : 'model-path')
      close(e.byPhase.reduce((t, p) => t + p.cost, 0), e.journeyCost, 1e-9)
      close(e.byPhase.reduce((t, p) => t + p.uplift, 0), e.totalLift, 1e-6)
      close(e.rows.reduce((t, r) => t + r.uplift, 0), e.totalLift, 1e-6)
      const v = trajectoryView({ flipId: f.id })!
      close(e.journeyCost, v.journeyCost, 1e-9)
      expect(PHASES).toEqual(e.byPhase.map((p) => p.phase))
    }
  })

  it('a later phase costs more per point (longer chapters, slower uplift)', () => {
    const p = chapterEconomics(SLEEP_FLIP_ID)!.byPhase
    expect(p[0].costPerPoint).toBeLessThan(p[1].costPerPoint)
    expect(p[1].costPerPoint).toBeLessThan(p[2].costPerPoint)
  })

  it('the repetitions proposal keeps chapters, cost, lift and listens; only the days change', () => {
    const v = versionCompare(SLEEP_FLIP_ID)!
    expect(v.today.days).toBe(sleepTime().days)
    for (const k of ['chapters', 'aiCost', 'lift', 'listens', 'listeningMinutes', 'costPerPoint'] as const) expect(v.proposal[k]).toBe(v.today[k])
    expect(v.proposal.days).toBeGreaterThan(v.today.days)
    expect(v.proposal.restDays).toBeGreaterThan(0)
  })
})

describe('A31: the metric lines over chapters and calendar weeks', () => {
  it('the weeks mapping is consistent with the days', () => {
    const t = sleepTime()
    const days = chapterDays(t)
    expect(days.length).toBe(t.chapters)
    expect(days[days.length - 1]).toBe(t.days)
    for (let i = 1; i < days.length; i++) expect(days[i]).toBeGreaterThanOrEqual(days[i - 1])
    for (const d of [1, 3, 5, 7]) {
      const v = trajectoryView({ flipId: SLEEP_FLIP_ID, daysPerWeek: d })!
      expect(v.weeks).toBe(Math.ceil(t.days / d))
      expect(v.points[v.points.length - 1].week).toBe(v.weeks)
      expect(weekOfDay(d, d)).toBe(1)
      expect(weekOfDay(d + 1, d)).toBe(2)
    }
  })

  it('by chapter it is the cohort; both axes end on the existing metric line values at stage 1, 2 and 3', () => {
    for (const stage of [1, 2, 3] as const) {
      const c = sleepCohort(stage)
      const byCh = metricLinesOverTime({ axis: 'chapters', stage })
      const byWk = metricLinesOverTime({ axis: 'weeks', stage })
      for (const r of c.rows) close(byCh.points[r.chapter].flipped, r.flipped, 1e-9)
      const line = metricLines().find((p) => p.stage === stage)!
      for (const m of [byCh, byWk]) {
        const last = m.points[m.points.length - 1]
        close(last.flipped, line.flippedEnd, 1e-9)
        close(last.costPerFlipSoFar, line.costPerFlip, 1e-9)
        close(last.spent, c.costPerChapter * c.chaptersPlayed, 1e-9)
        expect(last.density).toBe(line.density)
        expect(last.velocity).toBe(line.velocity)
        expect(m.window).toBe(line.flipped)
      }
    }
  })

  it('the lines never go down over time', () => {
    const m = metricLinesOverTime()
    for (let i = 1; i < m.points.length; i++) {
      expect(m.points[i].spent).toBeGreaterThanOrEqual(m.points[i - 1].spent)
      expect(m.points[i].flipped).toBeGreaterThanOrEqual(m.points[i - 1].flipped)
    }
    expect(m.window).toBe(sleepFlippedWithin(8))
    close(m.flippedEnd, sleepFlip().chance)
  })
})
