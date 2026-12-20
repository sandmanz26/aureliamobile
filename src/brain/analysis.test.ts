import { describe, expect, it } from 'vitest'
import { PRIORS, calibration, freshEstimates, overChapters, predictMood, predictP, predictSequence, score, update, type Observed } from './analysis'

const ev = (actual: boolean, chapter = 1, extra: Partial<Observed> = {}): Observed => ({ person: 'x', chapter, day: chapter, agent: 'Front coach', kind: 'play', actual, ...extra })

describe('brain analysis', () => {
  it('starts from the population prior and moves toward what happened (Beta update)', () => {
    let e = freshEstimates()
    expect(predictP(e, 'play')).toBe(PRIORS.play)
    e = update(e, 'play', false)
    // (4 × 0.75 + 0) / (4 + 1) = 0.6
    expect(predictP(e, 'play')).toBe(0.6)
    expect(predictP(e, 'play', false)).toBe(PRIORS.play)
    // other kinds are untouched
    expect(predictP(e, 'reply-typed')).toBe(PRIORS['reply-typed'])
  })

  it('never mutates the estimates it is given', () => {
    const e = freshEstimates()
    update(e, 'checkin', true, 3)
    expect(e.n.checkin).toBe(0)
    expect(e.moodN).toBe(0)
  })

  it('shrinks the mood estimate toward the prior', () => {
    let e = freshEstimates()
    expect(predictMood(e)).toBe(1)
    e = update(e, 'checkin', true, 4)
    // (2 × 1 + 4) / 3 = 2
    expect(predictMood(e)).toBe(2)
  })

  it('scores Brier, hit rate and mood error', () => {
    const ps = predictSequence([ev(true), ev(false), ev(true, 2, { kind: 'checkin', moodDelta: 1 })], false)
    expect(ps[0].brier).toBe(0.063) // (0.75 − 1)²
    expect(ps[1].brier).toBe(0.563) // 0.75²
    expect(ps[1].hit).toBe(false)
    expect(ps[2].moodErr).toBe(0)
    const s = score(ps)
    expect(s.n).toBe(3)
    expect(s.hit).toBeCloseTo(2 / 3, 2)
    expect(s.moodMae).toBe(0)
  })

  it('a prediction depends only on earlier events: changing a later actual changes no earlier prediction', () => {
    const a = [ev(true), ev(false, 2), ev(true, 3), ev(true, 4)]
    const b = [...a.slice(0, 3), ev(false, 4)]
    const pa = predictSequence(a).map((x) => x.p)
    const pb = predictSequence(b).map((x) => x.p)
    expect(pb).toEqual(pa)
    const c = [ev(true), ev(true, 2), ev(true, 3), ev(true, 4)]
    expect(predictSequence(c)[2].p).not.toBe(pa[2])
  })

  it('the loop learns a steady person; the static baseline does not', () => {
    const always = Array.from({ length: 20 }, (_, i) => ev(false, i + 1))
    const loop = score(predictSequence(always, true))
    const base = score(predictSequence(always, false))
    expect(loop.brier).toBeLessThan(base.brier)
    expect(predictSequence(always, true).at(-1)!.p).toBeLessThan(0.2)
  })

  it('bins calibration and bands chapters', () => {
    const ps = predictSequence(Array.from({ length: 12 }, (_, i) => ev(i % 2 === 0, i + 1)))
    const cal = calibration(ps)
    expect(cal).toHaveLength(5)
    expect(cal.reduce((s, x) => s + x.n, 0)).toBe(12)
    expect(overChapters(ps).map((x) => x.from)).toEqual([1, 6, 11])
  })
})
