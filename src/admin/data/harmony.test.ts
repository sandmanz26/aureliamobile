import { describe, expect, it, vi } from 'vitest'

// These tests describe the core catalogue (proposal 1.0's 3,106, coreAkps()); the AKP update's imports (on both sites since U184) are tested in akpImport.test.ts.
vi.mock('../../versions/releases', async (orig) => ({ RELEASES: { ...(await orig<typeof import('../../versions/releases')>()).RELEASES, akpImportData: false } }))
import { brainMetrics, changeLine, weeklyReport } from './aiBrain'
import { akpSummary } from './akps'
import sheet from '../../../docs/briefs/2026-11-30-delivery-sheet.md?raw'
import readme from '../../../docs/akp/README.md?raw'
import ledger from '../../../docs/research/b2b2c/13-assumptions-and-claims.md?raw'
import { STAGES } from './costModel'
import { chapterTotals, costPerFlipAt } from './chapters'
import { allFlipsAverage, planFlip, sleepFlip, sleepFlippedWithin } from './flipModel'
import { plainText } from './glossary'
import { FLIP_WINDOW_WEEKS, metricLines } from './metricLines'
import { costBrief, overviewBrief, stateFlipsBrief, therapeuticFunnelBrief } from './reportBriefs'
import { buildMetrics, numbersIn } from './reportMetrics'
import { costFunction, costSummary } from './reportSummaries'
import { CHANCE_CAP, sleepCohort } from './stateFlipFormulas'
import { stateFlipCosts } from './stateFlipCosts'
import { flipNumbers, stateFlipById } from './stateFlips'
import { DEFAULT_FLIP, therapeuticFunnel } from './therapeuticFunnel'

/*
 * One model for chance it works, chapters to flip and cost per StateFlip
 * (U162, J216; foundation audit P0-2). Every surface that shows one of these
 * numbers must return the value flipModel.ts gives, for sleep and for the
 * 125-StateFlip average. A page that brings back the plan's flat sum (42
 * chapters, 54%, $36.55) as its headline fails here.
 */

const usd = (x: number) => `$${x.toFixed(2)}`
const pct = (x: number) => `${Math.round(x * 100)}%`
const metrics = buildMetrics(4)
const metric = (id: string) => metrics.find((r) => r.def.id === id)!

describe('one model: the sleep StateFlip, stage 1', () => {
  const sleep = sleepFlip(1)

  it('pins the unified numbers (sleep group of 90: 34 chapters, 49%, $26.46)', () => {
    expect(sleep.people).toBe(90)
    expect(sleep.chapters).toBe(34)
    expect(Math.round(sleep.chance * 1000) / 10).toBe(48.8)
    expect(usd(sleep.costPerFlip)).toBe('$26.46')
    expect(sleep.costPerFlip).toBeCloseTo((sleep.costPerChapter * sleep.chaptersPlayed) / sleep.chance, 10)
  })

  it('StateFlips: the cohort, the brief and the catalogue row agree', () => {
    const c = sleepCohort(1)
    expect(c.meanChance).toBe(sleep.chance)
    expect(c.medianChapters).toBe(sleep.chapters)
    expect(c.costPerFlip).toBe(sleep.costPerFlip)
    const row = flipNumbers(stateFlipById(DEFAULT_FLIP)!)
    expect(row.meanChance).toBe(sleep.chance)
    expect(row.medianChapters).toBe(sleep.chapters)
    expect(row.costPerFlip).toBe(sleep.costPerFlip)
    const b = stateFlipsBrief().numbers.map((n) => n.value)
    expect(b).toContain(pct(sleep.chance))
    expect(b).toContain(String(sleep.chapters))
  })

  it('Cost report: the cost function, the summary tile, the brief and the overview read the same model', () => {
    const f = costFunction(1)
    expect(f.costPerFlip).toBe(sleep.costPerFlip)
    expect(f.flip).toBe(sleep.chance)
    expect(f.chapters).toBe(sleep.chapters)
    expect(f.terms.find((t) => t.id === 'chapters')!.value).toBe(String(sleep.chapters))
    expect(f.terms.find((t) => t.id === 'flip')!.value).toBe(pct(sleep.chance))
    expect(f.terms.find((t) => t.id === 'r-flip')!.value).toBe(usd(sleep.costPerFlip))
    // The plan's numbers are beside ours, not instead of them.
    expect(f.terms.find((t) => t.id === 'chapters')!.plan).toContain(String(planFlip(1).chapters))
    expect(f.terms.find((t) => t.id === 'flip')!.plan).toBe(pct(planFlip(1).chance))
    expect(f.terms.find((t) => t.id === 'r-flip')!.plan).toBe(usd(planFlip(1).costPerFlip))
    expect(numbersIn(costSummary().tiles[1].value)[0]).toBeCloseTo(sleep.costPerFlip, 2)
    expect(plainText(costBrief().answer)).toContain(usd(sleep.costPerFlip))
    expect(overviewBrief().numbers.find((n) => /sleep well/.test(n.label))!.value).toBe(usd(sleep.costPerFlip))
    for (const t of [costSummary().headline, costBrief().answer, overviewBrief().answer]) expect(plainText(t)).not.toContain('$36.55')
  })

  it('AI brain: the wellness metrics are the same chance and cost', () => {
    const m = brainMetrics()
    expect(m.find((x) => x.id === 'w-chance')!.current).toBe(sleep.chance)
    expect(m.find((x) => x.id === 'w-cost')!.current).toBe(sleep.costPerFlip)
  })

  it('metric lines: stage 1 equals the model, and the flip share names its 8-week window', () => {
    const l = metricLines()
    for (const p of l) {
      const f = sleepFlip(p.stage)
      expect(p.costPerFlip).toBe(f.costPerFlip)
      expect(p.chapters).toBe(f.chapters)
      expect(p.flippedEnd).toBe(f.chance)
      expect(p.flipped).toBe(sleepFlippedWithin(FLIP_WINDOW_WEEKS, p.stage))
      expect(p.flipped).toBeLessThanOrEqual(p.flippedEnd)
    }
    expect(FLIP_WINDOW_WEEKS).toBe(8)
  })

  it('therapeutic funnel: reach Z of the people who start is the chance it works (90, not 92)', () => {
    const f = therapeuticFunnel(DEFAULT_FLIP)
    const z = f.stages.find((s) => s.id === 'Z')!
    expect(f.group).toBe(sleep.people)
    expect(z.ofStarts).toBeCloseTo(sleep.chance, 10)
    expect(therapeuticFunnelBrief().numbers[0].value).toBe(pct(sleep.chance))
  })

  it('Number checks: the cost and StateFlips rows recompute the same values and agree with what is shown', () => {
    for (const id of ['cost-flip-s1', 'sf-cost-flip']) {
      expect(metric(id).recomputed!, id).toBeCloseTo(sleep.costPerFlip, 6)
      expect(metric(id).displayed!, id).toBeCloseTo(sleep.costPerFlip, 2)
    }
    expect(metric('sf-mean-chance').recomputed!).toBeCloseTo(sleep.chance, 10)
    expect(metric('sf-median-chapters').recomputed).toBe(sleep.chapters)
    expect(metric('cost-flip-s3').recomputed!).toBeCloseTo(sleepFlip(3).costPerFlip, 6)
  })

  it('one chance cap everywhere', () => {
    expect(CHANCE_CAP).toBe(0.9)
    for (const st of [1, 2, 3] as const) for (const p of sleepCohort(st).people) expect(p.chance.chance).toBeLessThanOrEqual(CHANCE_CAP)
    expect(STAGES[3].success).toBeLessThanOrEqual(1)
  })
})

describe('one model: the average of all 125 StateFlips', () => {
  const avg = allFlipsAverage()

  it('pins the 125-average ($16.33 per StateFlip)', () => {
    expect(usd(avg.costPerFlip)).toBe('$16.33')
    expect(avg.chance).toBeGreaterThan(0)
    expect(avg.chance).toBeLessThanOrEqual(CHANCE_CAP)
  })

  it('the Cost report section and Number checks read the same average', () => {
    const c = stateFlipCosts()
    expect(c.overallCostPerFlip).toBe(avg.costPerFlip)
    expect(c.rows).toHaveLength(125)
    expect(metric('cost-sf-flip-avg').displayed!).toBe(avg.costPerFlip)
    expect(metric('cost-sf-flip-avg').recomputed!).toBeCloseTo(avg.costPerFlip, 10)
    const n = c.rows.reduce((t, r) => t + r.group, 0)
    expect(avg.people).toBe(n)
    expect(avg.chance).toBeCloseTo(c.rows.reduce((t, r) => t + r.group * r.meanChance, 0) / n, 12)
  })

  it('is never presented as sleep: the sleep and average costs differ', () => {
    expect(avg.costPerFlip).not.toBeCloseTo(sleepFlip(1).costPerFlip, 1)
  })
})

describe('AI brain wording (P0-3)', () => {
  it('says why a share cannot move instead of printing “x → x”', () => {
    expect(changeLine('Business', 0.067, 0.067, 'it is above target')).toBe('Business: 6.7%, unchanged, because it is above target')
    expect(changeLine('Business', 0.1, 0.2, 'n/a')).toBe('Business: 10% → 20%')
    const r = weeklyReport()
    for (const line of r.split('\n')) {
      const m = /(\d+(?:\.\d+)?%) → (\d+(?:\.\d+)?%)/.exec(line)
      if (m) expect(m[1], line).not.toBe(m[2])
    }
    expect(r).toMatch(/share of target reached/i)
    expect(r).not.toMatch(/Chance to reach/)
  })
})

describe('documents sent to the business owner read the live numbers (P0-4, P0-6)', () => {
  it('the delivery sheet, the AKP README and the assumptions ledger carry the catalogue as it is', () => {
    const s = akpSummary()
    for (const doc of [sheet, readme, ledger]) {
      expect(doc).toContain(s.total.toLocaleString('en-US'))
      expect(doc).toContain(s.drafted.toLocaleString('en-US'))
      expect(doc).not.toMatch(/1,046|AKP catalogue tab|How numbers are made|StateFlips → AKP catalogue/)
    }
    expect(sheet).toContain(usd(sleepFlip(1).costPerFlip))
    expect(sheet).toContain(usd(allFlipsAverage().costPerFlip))
    expect(sheet).toContain(`${s.links.toLocaleString('en-US')} typed links`)
    expect(sheet).toContain(`**${s.foundationByReason['chapter-kit']}**`)
  })
})

describe('Chapters (U170) read the one model', () => {
  it('42 chapters for start 25, and the model’s cost per StateFlip at 10 minutes', () => {
    const s = sleepFlip(1)
    const t = chapterTotals()
    expect(t.chapters).toBe(planFlip(1).chapters)
    expect(t.model.costPerFlip).toBe(s.costPerFlip)
    expect(usd(costPerFlipAt(s.costPerChapter))).toBe('$26.46')
    expect(t.model.chance).toBe(s.chance)
  })
})
