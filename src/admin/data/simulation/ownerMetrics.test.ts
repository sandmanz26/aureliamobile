import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { costSummary as reportSummary } from '../reportSummaries'
import { STAGES } from '../costModel'
import { BADGE_WORD, OWNER_BADGE, bridge, costTicker, money, ownerBlock, reportCost } from './ownerMetrics'
import { ownerFinding, ownerOf, ownerRows, seriesRows, stepKey } from './progressSummary'
import { costSummary, costUpTo, MODEL_PER_CHAPTER } from './sessionScore'
import { ITERATIONS, type SimData } from './simulation'
import { TREND } from './trend'

/**
 * The business owner's metrics (J441): every figure is recomputed here from the raw run files and the Cost report's own
 * summary, never from the module under test, and the Progress summary's sentence may only say numbers it cites.
 */

const read = (k: string) => JSON.parse(readFileSync(resolve(__dirname, `seriesB-iteration${k}.json`), 'utf8')) as SimData
const runs = new Map(ITERATIONS.map((x) => [x.id, read(stepKey(x.id))]))
const nums = (s: string) => [...s.replace(/−/g, '-').matchAll(/-?\$?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => Number(m[1].replace(/,/g, '')) * (m[0].startsWith('-') ? -1 : 1))
const report = reportSummary()
const tile = (label: string) => report.tiles.find((t) => t.label.startsWith(label))!

/** One arm over a run's seeds, from the raw rows, by hand. */
function raw(k: string, arm: 'first' | 'second') {
  const run = runs.get(k)!.iteration!
  const reality = run.defaultReality ?? 'asIs'
  const rows = run.seeds.rows.map((r) => r[reality][arm])
  const usd = rows.reduce((t, m) => t + m.usd, 0), played = rows.reduce((t, m) => t + m.played, 0), flips = rows.reduce((t, m) => t + m.flip, 0)
  const ch = run[reality].people.map((p) => p[arm]).filter((x) => x.outcome === 'flip').map((x) => x.ch).sort((a, b) => a - b)
  const mid = ch.length ? (ch.length % 2 ? ch[(ch.length - 1) / 2] : (ch[ch.length / 2 - 1] + ch[ch.length / 2]) / 2) : null
  return { perChapter: usd / played, perFlip: flips ? usd / flips : null, flips, played, usd, middle: mid, reached: ch.length }
}

describe('the Cost report, as the board reads it (J441)', () => {
  it('equals the four summary tiles of Admin → Reports → Cost', () => {
    const rc = reportCost()
    expect(money(rc.chapter)).toBe(tile('Cost to make one 10-minute').value)
    expect(`${money(rc.perFlip.today)} → ${money(rc.perFlip.learned)}`).toBe(tile('Cost to help one person').value)
    expect(nums(tile('Cost to help one person').note!).slice(0, 4)).toEqual([rc.chapters.today, rc.chapters.learned, rc.chapters.planToday, rc.chapters.planLearned])
    expect(money(rc.profit.today)).toBe(tile('Profit per person helped').value)
    expect(tile('Profit per person helped').delta).toContain(money(rc.profit.learned))
    expect(tile('Profit per person helped').note).toContain(money(rc.price))
    expect(tile('When we start making money').value).toContain(`${rc.breakEven} of 3`)
    expect(tile('When we start making money').note).toContain(`${rc.breakEvenSessions} sessions`)
    // The same badge kinds as the report's tiles, and the report's own words for them.
    expect(report.tiles.map((t) => t.badge)).toEqual([OWNER_BADGE.chapter, OWNER_BADGE.flip, OWNER_BADGE.profit, OWNER_BADGE.when])
    expect([OWNER_BADGE.chapter, OWNER_BADGE.flip, OWNER_BADGE.profit].map((b) => BADGE_WORD[b])).toEqual(['Estimate', 'Simulated', 'Assumption'])
    // The board's 10-minute price is the report's chapter (harmony).
    expect(rc.chapter).toBeCloseTo(MODEL_PER_CHAPTER, 10)
  })
})

describe('the business owner’s metrics per iteration (J441)', () => {
  it('every iteration with a run gets the four from its own seeds, equal to a by-hand recomputation', () => {
    const rc = reportCost()
    for (const it of ITERATIONS) {
      const d = runs.get(it.id)!
      if (!d.iteration) continue
      const b = ownerBlock(d.iteration)
      for (const [arm, got] of [['second', b.now], ['first', b.prev]] as const) {
        const r = raw(it.id, arm)
        expect(got.perChapter).toBeCloseTo(r.perChapter, 3)
        expect(got.perFlip).toBeCloseTo(r.perFlip!, 3)
        expect(got.perFlipAt10).toBeCloseTo((rc.chapter * r.played) / r.flips, 3)
        expect(got.profit).toBeCloseTo(rc.price - r.perFlip!, 3)
        expect(got.middle).toBe(r.middle)
        expect(got.reached).toBe(r.reached)
        // The report's stage rule on the run's cost: the first stage whose discount leaves a profit.
        const s = ([1, 2, 3] as const).find((x) => rc.price - r.perFlip! * STAGES[x].costFactor >= 0) ?? null
        expect(got.stage).toBe(s)
      }
      expect(b.seeds).toBe(d.iteration.seeds.rows.length)
    }
  })

  it('the trend snapshot carries the same block, so the Progress summary needs no run', () => {
    for (const s of TREND.steps) expect(s.owner).toEqual(ownerBlock(runs.get(s.id)!.iteration!))
  })

  it('the Progress summary has one row per registered iteration, the baseline from the first step against it', () => {
    const rows = ownerRows(seriesRows())
    expect(rows.map((r) => r.id)).toEqual([...ITERATIONS].reverse().map((x) => x.id).filter((id) => runs.get(id)!.iteration || TREND.steps.some((s) => s.baseline === id)))
    const base = rows.find((r) => r.baseline)!
    expect(base.id).toBe('series-b-iteration-1')
    expect(base.arm).toEqual(ownerBlock(runs.get('series-b-iteration-2')!.iteration!).prev)
    expect(ownerOf(runs.get('series-b-iteration-1')!, { id: 'series-b-iteration-1' }).arm).toEqual(base.arm)
  })

  it('the sentence says only numbers it cites, and the cites are the data', () => {
    const rows = ownerRows(seriesRows())
    const f = ownerFinding(rows)!
    const arms = rows.map((r) => (r.baseline ? raw('series-b-iteration-2', 'first') : raw(r.id, 'second')))
    const r2 = (x: number) => Number(x.toFixed(2))
    const facts: Record<string, number> = {
      'owner.rows': rows.length,
      'owner.perChapter.min': r2(Math.min(...arms.map((a) => a.perChapter))),
      'owner.perChapter.max': r2(Math.max(...arms.map((a) => a.perChapter))),
      'owner.perFlip.min': r2(Math.min(...arms.map((a) => a.perFlip!))),
      'owner.perFlip.max': r2(Math.max(...arms.map((a) => a.perFlip!))),
      'owner.profitPositive': arms.filter((a) => nums(tile('Profit per person helped').note!)[0] - a.perFlip! >= 0).length,
      'report.perFlip': nums(tile('Cost to help one person').value)[0],
      'report.price': nums(tile('Profit per person helped').note!)[0],
    }
    for (const c of f.cites) expect(c.value, c.key).toBe(facts[c.key])
    const cited = new Set(f.cites.map((c) => c.value))
    for (const n of nums(f.text)) expect(cited.has(Math.abs(n)), `${n} in “${f.text}”`).toBe(true)
  })
})

describe('reconciling with the Cost report (J441)', () => {
  it('walks from the run to the report: the 10-minute price, then the report’s chapters per person helped', () => {
    const d = runs.get(ITERATIONS[0].id)!
    const a = ownerBlock(d.iteration!).now
    const b = bridge(a)!
    expect(b.steps.map((s) => s.id)).toEqual(['run', 'at10', 'report'])
    expect(money(b.steps[2].value)).toBe(tile('Cost to help one person').value.split(' → ')[0])
    // Each step changes one thing: the price of a chapter, then chapters played per person helped.
    expect(b.steps[1].value / b.steps[0].value).toBeCloseTo(b.why.chapterPrice.report / b.why.chapterPrice.run, 2)
    expect(b.steps[2].value / b.steps[1].value).toBeCloseTo(b.why.playedPerFlip.report / b.why.playedPerFlip.run, 2)
    expect(b.why.playedPerFlip.report).toBeCloseTo(reportCost().played / reportCost().chance, 6)
  })
})

describe('the real-time cost ticker (J441)', () => {
  it('rises chapter by chapter to the run’s whole AI cost, for one person and for all ten', () => {
    for (const it of ITERATIONS) {
      const d = runs.get(it.id)!
      const p = d.personas[0]
      const t = costTicker(d, p)
      for (let i = 1; i < t.points.length; i++) expect(t.points[i].all).toBeGreaterThanOrEqual(t.points[i - 1].all)
      expect(t.max).toBeCloseTo(costSummary(d).total, 6)
      for (const pt of t.points) if (pt.person !== null) expect(pt.person).toBeCloseTo(costUpTo(p, pt.ch), 6)
      const last = t.points.at(-1)!
      expect(last.flips).toBe(d.personas.filter((x) => x.end.outcome === 'flip').length)
      expect(last.perFlip).toBeCloseTo(costSummary(d).perFlip!, 6)
    }
  })
})
