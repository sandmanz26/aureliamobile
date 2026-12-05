import { describe, expect, it } from 'vitest'
import { chapterTotals, chaptersFor, flipTime, sleepTime, SLEEP_FLIP_ID } from './chapters'
import { allFlipsAverage, sleepFlip, sleepFlippedWithin } from './flipModel'
import { metricLines } from './metricLines'
import { sleepChapterPlan } from './sleepChapterPlan'
import { flipNumbers, stateFlips } from './stateFlips'
import { insightOutcome, totalLift } from './akpInsights'

/*
 * A3 / A52 / A31 (U217, J304): the depth views add derived numbers only. This
 * snapshot was written from the live modules BEFORE stateFlipDepth.ts existed,
 * so any change to the live model's outputs (the sleep plan's 42 chapters, the
 * 65 days, $17.65 per StateFlip, the 49% chance, every StateFlip's group
 * numbers) fails here.
 */

const r4 = (x: number) => (Number.isFinite(x) ? Math.round(x * 10000) / 10000 : String(x))

describe('live model outputs are unchanged by the depth views', () => {
  it('sleep headline numbers', () => {
    const t = chapterTotals()
    const time = sleepTime()
    const f = sleepFlip()
    const o = insightOutcome()
    expect({
      planChapters: sleepChapterPlan().length,
      chapters: chaptersFor(SLEEP_FLIP_ID).length,
      days: time.days,
      listeningMinutes: time.totalMinutes,
      aiMinutes: time.aiMinutes,
      listens: time.listens,
      journey: r4(t.oneJourney),
      costPerFlip: r4(t.costPerFlip),
      modelCostPerFlip: r4(t.model.costPerFlip),
      chance: r4(f.chance),
      medianChapters: f.chapters,
      chaptersPlayed: r4(f.chaptersPlayed),
      within8: r4(sleepFlippedWithin(8)),
      lift: r4(totalLift()),
      outcomeCost: r4(o.costUsd),
      average: r4(allFlipsAverage().costPerFlip),
    }).toMatchSnapshot()
  })

  it('sleep chapter plan, chapter by chapter', () => {
    expect(chaptersFor(SLEEP_FLIP_ID).map((c) => [c.number, c.causalLayer, c.minutes, r4(c.scoreBefore), r4(c.scoreAfter), r4(c.totalCost)])).toMatchSnapshot()
  })

  it('metric lines over the Causal AI stages', () => {
    expect(metricLines().map((p) => [p.stage, r4(p.costPerFlip), p.chapters, r4(p.flipped), r4(p.flippedEnd), p.density, p.velocity])).toMatchSnapshot()
  })

  it('every StateFlip: group, chapters, chance, cost, days', () => {
    expect(
      stateFlips().map((s) => {
        const n = flipNumbers(s)
        const t = flipTime(n.medianChapters)
        return [s.id, n.group, n.medianChapters, r4(n.meanChance), r4(n.costPerFlip), t.days, t.listens]
      }),
    ).toMatchSnapshot()
  })
})
