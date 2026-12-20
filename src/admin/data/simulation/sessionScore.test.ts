import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { total } from '../costModel'
import { costPerFlipAt, mediaCostAt } from '../chapters'
import { runLoop } from './predictionLoop'
import { FOLLOW_N, followSummary, chapterCost, costSummary, costUpTo, deskTotals, goalByPerson, logRows, MODEL_PER_CHAPTER, MODEL_PER_FLIP, overallIdeas, personaIdeas, scoredMoments, sessionMap } from './sessionScore'
import type { SimData } from './simulation'

const d = JSON.parse(readFileSync(resolve(__dirname, 'seriesB-iteration1.json'), 'utf8')) as SimData
const r = runLoop(d)

describe('goal score, AI cost and wellness map per session (U307)', () => {
  it('scores every brain moment; the running line ends at the person’s total', () => {
    for (const p of d.personas) {
      const ms = scoredMoments(r, p.id)
      expect(ms.length).toBe(r.loop.filter((x) => x.person === p.id).length)
      const sum = Math.round(ms.reduce((s, x) => s + x.s.points, 0) * 100) / 100
      expect(ms.at(-1)?.running ?? 0).toBeCloseTo(sum, 1)
    }
    expect(goalByPerson(d, r)).toHaveLength(10)
  })

  it('reuses the cost model’s prices, not new ones ($0.47 at 10 min, $26.46 per flip)', () => {
    expect(MODEL_PER_CHAPTER).toBeCloseTo(total(mediaCostAt(10)), 10)
    expect(MODEL_PER_CHAPTER.toFixed(2)).toBe('0.47')
    expect(MODEL_PER_FLIP).toBeCloseTo(costPerFlipAt(total(mediaCostAt(10))), 10)
    expect(MODEL_PER_FLIP.toFixed(2)).toBe('26.46')
    const c = d.personas[0].chapters[0]
    expect(chapterCost(c).usd).toBeCloseTo(chapterCost(c).builds * total(mediaCostAt(c.play.minutes)), 10)
  })

  it('cost adds up: per person, per chapter, per StateFlip', () => {
    const s = costSummary(d)
    expect(s.total).toBeCloseTo(s.rows.reduce((a, b) => a + b.usd, 0), 10)
    expect(s.flips).toBe(d.personas.filter((p) => p.end.outcome === 'flip').length)
    expect(s.perFlip).toBeCloseTo(s.total / s.flips, 10)
    const p = d.personas[0]
    expect(costUpTo(p, p.chapters.length)).toBeCloseTo(s.rows[0].usd, 10)
  })

  it('wellness map: lights a block only after a better check-in, never before its chapter', () => {
    const p = d.personas.find((x) => x.id === 'tomas')!
    const ms = scoredMoments(r, p.id)
    const all = sessionMap(p, ms)
    expect(all.bad[0].id).toBe('stress')
    expect(all.blocks.length).toBeGreaterThan(0)
    for (const b of all.blocks) expect(b.lit).toBe(b.better > 0)
    expect(sessionMap(p, ms, 0).blocks).toHaveLength(0)
    expect(all.reached).toBe(true)
  })

  it('wellness map composed by the log (U309): grows with the moments shown, never ahead of them', () => {
    const p = d.personas.find((x) => x.id === 'tomas')!
    const ms = scoredMoments(r, p.id)
    expect(sessionMap(p, ms, Infinity, 0).blocks).toHaveLength(0)
    let prev = 0
    for (const n of [5, 20, 60, ms.length]) {
      const m = sessionMap(p, ms, Infinity, n)
      expect(m.moments).toBe(Math.min(n, ms.length))
      const checks = m.blocks.reduce((s, b) => s + b.checks, 0)
      expect(checks).toBeGreaterThanOrEqual(prev)
      prev = checks
    }
    expect(sessionMap(p, ms, Infinity, ms.length).blocks.map((b) => b.checks)).toEqual(sessionMap(p, ms).blocks.map((b) => b.checks))
    expect(sessionMap(p, ms, Infinity, 10).reached).toBe(false)
  })

  it('what followed the AI’s insights and uplifts (U309): next moments summed, AI rows still score 0', () => {
    const p = d.personas.find((x) => x.id === 'maya')!
    const rows = logRows(p, scoredMoments(r, p.id))
    const marked = rows.filter((x) => x.who === 'ai' && x.mark && x.follow)
    expect(marked.length).toBeGreaterThan(0)
    for (const x of marked) { expect(x.points).toBe(0); expect(x.follow!.n).toBeLessThanOrEqual(FOLLOW_N) }
    const f = followSummary(rows)
    expect(f.uplift.n + f.insight.n).toBe(marked.length)
    expect(followSummary(rows, 0).insight.n).toBe(0)
  })
})

describe('two-way log and the AI’s ideas on the run (U307 A and B)', () => {
  it('logs AI actions and the person’s moments; only the person’s moments score, AI rows are 0', () => {
    for (const p of d.personas) {
      const ms = scoredMoments(r, p.id)
      const rows = logRows(p, ms)
      expect(rows.filter((x) => x.who === 'user')).toHaveLength(ms.length)
      for (const x of rows) if (x.who === 'ai') expect(x.points).toBe(0)
      expect(rows.at(-1)?.running ?? 0).toBeCloseTo(ms.at(-1)?.running ?? 0, 5)
      const t = deskTotals(rows, rows.length)
      expect(Object.values(t).reduce((a, b) => a + b, 0)).toBeCloseTo(ms.reduce((s, m) => s + m.s.points, 0), 1)
    }
    const tomas = logRows(d.personas[1], scoredMoments(r, 'tomas'))
    expect(tomas.some((x) => x.mark === 'insight')).toBe(true)
    expect(tomas.some((x) => x.label === 'AKP swapped')).toBe(true)
  })
  it('the AI’s ideas come from the data: Iteration 1 flags typed silence, unseen insights and the referral rule', () => {
    const all = overallIdeas(d, r).map((i) => i.rule)
    expect(all).toEqual(expect.arrayContaining(['typed-silence', 'insights-unseen', 'referral-noise']))
    // J423: with fewer, natural questions, Tomás's few typed questions go unanswered, so typed silence shows for him too.
    expect(personaIdeas(d.personas[1], scoredMoments(r, 'tomas')).map((i) => i.rule)).toEqual(['typed-silence'])
    for (const p of d.personas) for (const i of personaIdeas(p, scoredMoments(r, p.id))) if (i.rule === 'referral-noise') expect(i.review?.who).toBe('Clinical lead')
  })
})
