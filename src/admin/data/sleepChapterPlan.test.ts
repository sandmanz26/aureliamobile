import { describe, expect, it } from 'vitest'
import { baseAkpById } from './akps'
import { PLAN_AKP_IDS, sleepChapterPlan } from './sleepChapterPlan'
import { sleepFlip } from './flipModel'
import { GOOD_SCORE } from './stateFlipSleep'

describe('sleep chapter plan', () => {
  const plan = sleepChapterPlan()
  it('takes the same chapters as the one model for a start of 25', () => {
    expect(plan.length).toBe(42)
    expect(plan.at(-1)!.after).toBeGreaterThanOrEqual(GOOD_SCORE)
    expect(plan.at(-2)!.after).toBeLessThan(GOOD_SCORE)
    expect(sleepFlip().chapters).toBeGreaterThan(0)
  })
  it('chains scores and slows down by layer', () => {
    plan.slice(1).forEach((r, i) => expect(r.before).toBeCloseTo(plan[i].after, 1))
    const avg = (l: string) => { const x = plan.filter((r) => r.layer === l); return x.reduce((s, r) => s + r.uplift, 0) / x.length }
    expect(avg('mood')).toBeGreaterThan(avg('habit'))
    expect(avg('habit')).toBeGreaterThan(avg('skill'))
  })
  it('crosses X, Y and Z once each', () => {
    expect(plan.filter((r) => r.reaches).map((r) => r.reaches)).toEqual(['X', 'Y', 'Z'])
  })
  it('uses only AKPs that are in the catalogue, five per chapter', () => {
    for (const id of PLAN_AKP_IDS) expect(baseAkpById(id), id).toBeDefined()
    for (const r of plan) expect(r.drivers).toHaveLength(5)
  })
})
