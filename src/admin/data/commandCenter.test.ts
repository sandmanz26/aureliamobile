import { describe, expect, it } from 'vitest'
import { candidateFeatures } from './aiBrain'
import { DEFAULT_WEIGHTS, FEATURE_NEEDS, featureAkps, featureCost, readiness, SCREEN_CODES, selectMvp, targetRows } from './commandCenter'

describe('commandCenter selection (U198)', () => {
  it('is deterministic', () => {
    const a = selectMvp(8)
    const b = selectMvp(8)
    expect(a.chosen.map((f) => f.id)).toEqual(b.chosen.map((f) => f.id))
    expect(a.after).toBe(b.after)
  })

  it('respects the budget at every size', () => {
    for (let budget = 0; budget <= 30; budget++) {
      const s = selectMvp(budget)
      expect(s.cost).toBeLessThanOrEqual(budget)
      expect(s.chosen.reduce((t, f) => t + featureCost(f), 0)).toBe(s.cost)
    }
  })

  it('is monotonic: more budget never reaches less, and the curve never falls', () => {
    // From 2 up: below 2 the safety floor (M) does not fit, so budget 1 buys an S feature instead.
    let prev = -1
    for (let budget = 2; budget <= 30; budget++) {
      const s = selectMvp(budget)
      expect(s.after).toBeGreaterThanOrEqual(prev - 1e-12)
      prev = s.after
      s.curve.forEach((v, i) => i && expect(v).toBeGreaterThanOrEqual(s.curve[i - 1] - 1e-12))
      expect(s.after).toBeLessThanOrEqual(s.ceiling + 1e-12)
    }
  })

  it('takes the safety floor first when it fits', () => {
    expect(selectMvp(2).chosen[0].id).toBe('need-help')
    expect(selectMvp(1).chosen.some((f) => f.id === 'need-help')).toBe(false)
  })

  it('weights change the objective, not the budget', () => {
    const s = selectMvp(6, { wellness: 0, product: 0, business: 1 })
    expect(s.cost).toBeLessThanOrEqual(6)
    expect(selectMvp(6, { wellness: 0, product: 0, business: 0 }).after).toBe(0)
  })

  it('has needs for every candidate feature', () => {
    for (const f of candidateFeatures()) expect(FEATURE_NEEDS[f.id], f.id).toBeDefined()
  })
})

describe('commandCenter AKP link', () => {
  it('counts product AKP slots per screen and wellness slots per StateFlip', () => {
    const r = featureAkps('refund')
    expect(r.byPart).toHaveLength(1)
    expect(r.filled).toBeLessThanOrEqual(r.slots)
    expect(r.akpIds.every((id) => id.startsWith('PR-'))).toBe(true)
    expect(r.akpIds.some((id) => id.endsWith('-PAY'))).toBe(true)
    const all = featureAkps('bahasa')
    expect(all.byPart).toHaveLength(SCREEN_CODES.length)
    expect(featureAkps('chapter-preview').byPart.some((p) => p.label.startsWith('Chapters'))).toBe(true)
  })

  it('readiness counts distinct AKPs and reviewed ones', () => {
    const r = readiness(candidateFeatures())
    expect(r.exist).toBeGreaterThan(0)
    expect(r.reviewed).toBeLessThanOrEqual(r.exist)
    expect(r.foundation).toBeLessThanOrEqual(r.exist)
    expect(r.catalogue).toBeGreaterThan(r.exist)
  })

  it('target rows give a gap and status for each core metric', () => {
    const rows = targetRows(selectMvp(8, DEFAULT_WEIGHTS).chosen)
    expect(rows.length).toBeGreaterThan(5)
    for (const t of rows) {
      expect(t.gap).toBeGreaterThanOrEqual(0)
      if (t.status === 'reached') expect(t.gap).toBe(0)
    }
  })
})
