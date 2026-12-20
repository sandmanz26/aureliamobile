import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { CompareMeasures } from './iterationCompare'
import { COST_SCOPE, GROUPS, RULE, RULE3, holm, judge, judge3, judgeFor, ruleVersionFor, iterationVerdict, type Pair } from './verdict'

// J430: verdict rule version 2, pre-registered in docs/simulation/board/series-b/prereg/J430.json before any run.
const prereg = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J430.json'), 'utf8'))
const m = (o: Partial<CompareMeasures>): CompareMeasures => ({ flip: 2, care: 4, drop: 4, played: 100, insightsFired: 0, insightsSeen: 0, typedAsked: 0, typedAnswered: 0, checkins: 0, felt: null, goal: 0, uplift: 0, usd: 40, perDollar: null, brier: 0.2, velocity: 0, moodPerPerson: 0.5, endScore: 8, ...o })
const pairs = (n: number, f: (i: number) => [Partial<CompareMeasures>, Partial<CompareMeasures>]): Pair[] => Array.from({ length: n }, (_, i) => { const [a, b] = f(i); return { first: m(a), second: m(b) } })

describe('verdict rule version 2 (J430)', () => {
  it('equals the pre-registration: alpha, primary, guards', () => {
    expect(RULE.version).toBe(prereg.rule.version)
    expect(RULE.p).toBe(prereg.rule.alpha)
    expect(RULE.primary).toBe(prereg.rule.primary.id)
    expect(RULE.secondaries).toEqual(prereg.rule.secondaries.map((x: { id: string }) => x.id))
  })

  it('Holm: step-down, monotone, capped at 1', () => {
    expect(holm([0.01, 0.04])).toEqual([0.02, 0.04])
    expect(holm([0.04, 0.01])).toEqual([0.04, 0.02])
    expect(holm([0.6, 0.6])).toEqual([1, 1].map((x) => Math.min(x, 1)))
    expect(holm([0.03, 0.02, 0.5])).toEqual([0.06, 0.06, 0.5])
  })

  it('better needs the primary (mood per person) clearly up and no guard clearly worse', () => {
    const up = pairs(20, () => [{ moodPerPerson: 0.5 }, { moodPerPerson: 0.7 }])
    expect(judge(up).verdict).toBe('better')
    // A goal-score swing alone is a diagnostic: nothing the rule reads moved, so Same.
    expect(judge(pairs(20, () => [{ goal: 0 }, { goal: 10 }])).verdict).toBe('same')
    // Primary better, end outcome clearly worse (Holm-adjusted): mixed.
    expect(judge(pairs(20, () => [{ moodPerPerson: 0.5, endScore: 10 }, { moodPerPerson: 0.7, endScore: 8 }])).verdict).toBe('mixed')
  })

  it('worse needs the same evidence: primary clearly down, or a guard clearly worse after Holm', () => {
    expect(judge(pairs(20, () => [{ moodPerPerson: 0.7 }, { moodPerPerson: 0.5 }])).verdict).toBe('worse')
    expect(judge(pairs(20, () => [{ played: 100 }, { played: 90 }])).verdict).toBe('worse')
    // 6 of 9 seeds worse on a guard (p 0.51): luck, not worse.
    expect(judge(pairs(9, (i) => [{ endScore: 8 }, { endScore: i < 6 ? 7 : 9 }])).verdict).toBe('not-better')
    expect(judge(pairs(20, () => [{}, {}])).verdict).toBe('same')
  })

  it('end outcome is one ordinal scale (StateFlip 2, stopped 1, pause 0); cost says what it prices', () => {
    expect(prereg.rule.secondaries[0].definition).toMatch(/StateFlip 2, stopped 1, safety pause 0/)
    expect(judge(pairs(20, () => [{ endScore: undefined, flip: 2, drop: 4, care: 4 }, { endScore: undefined, flip: 3, drop: 4, care: 3 }])).checks[1].t.better).toBe(20)
    expect(COST_SCOPE).toBe('chapter builds only (chat not priced)')
    for (const x of GROUPS.find((g) => g.id === 'cost')!.metrics) expect(x.label).toContain(COST_SCOPE)
  })
})

// J434: verdict rule version 3 (the product owner: "Mood dan retensi"), pre-registered before any use.
const prereg3 = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J434-rule-v3.json'), 'utf8'))

describe('verdict rule version 3 (J434): mood and retention', () => {
  it('equals the pre-registration: alpha, co-primaries, guards, mood margin, from 7th', () => {
    expect(RULE3.version).toBe(prereg3.rule.version)
    expect(RULE3.p).toBe(prereg3.rule.alpha)
    expect(RULE3.coPrimaries).toEqual(prereg3.rule.coPrimaries.map((x: { id: string }) => x.id))
    expect(RULE3.guards).toEqual(prereg3.rule.guards.map((x: { id: string }) => x.id))
    expect(RULE3.moodMargin).toBe(prereg3.rule.MOOD_MARGIN)
    expect(RULE3.from).toBe(prereg3.appliesFrom)
  })

  it('1st to 6th keep rule v2; 7th on is rule v3', () => {
    for (const n of [1, 2, 3, 4, 5, 6]) expect(ruleVersionFor(n)).toBe(2)
    expect(ruleVersionFor(7)).toBe(3)
    const p = pairs(20, () => [{ played: 100 }, { played: 108 }])
    expect(judgeFor(6, p).verdict).toBe(judge(p).verdict)
    expect(judgeFor(7, p).verdict).toBe('better')
  })

  it('a retention gain is Better when mood holds; a mood gain is Better when retention holds', () => {
    expect(judge3(pairs(20, () => [{ played: 100 }, { played: 108 }])).verdict).toBe('better')
    expect(judge(pairs(20, () => [{ played: 100 }, { played: 108 }])).verdict).toBe('not-better')
    expect(judge3(pairs(20, () => [{ moodPerPerson: 0.5 }, { moodPerPerson: 0.7 }])).verdict).toBe('better')
  })

  it('a retention gain bought with worse mood is never Better: a clear drop, or a median below the margin', () => {
    // Mood worse in 10 of 20 seeds, better in none (unadjusted p 0.002): not held.
    expect(judge3(pairs(20, (i) => [{ played: 100, moodPerPerson: 0.6 }, { played: 108, moodPerPerson: i % 2 ? 0.6 : 0.52 }])).verdict).toBe('mixed')
    // Mood drifts down by 0.06 in 11 seeds and up by 0.01 in 9 (not significant, median −0.06 < −0.05): not held.
    const drift = judge3(pairs(20, (i) => [{ played: 100, moodPerPerson: 0.6 }, { played: 108, moodPerPerson: i < 11 ? 0.54 : 0.61 }]))
    expect(drift.checks[0].t.p).toBeGreaterThan(0.05)
    expect(drift.checks[0].held).toBe(false)
    expect(drift.verdict).toBe('mixed')
    // Within the margin and not significant: held.
    expect(judge3(pairs(20, (i) => [{ played: 100, moodPerPerson: 0.6 }, { played: 108, moodPerPerson: i < 11 ? 0.57 : 0.61 }])).verdict).toBe('better')
  })

  it('guards: more safety pauses or a worse end outcome block Better (Mixed); fewer pauses is not better', () => {
    expect(judge3(pairs(20, () => [{ played: 100, care: 2 }, { played: 108, care: 3 }])).verdict).toBe('mixed')
    expect(judge3(pairs(20, () => [{ played: 100, endScore: 10 }, { played: 108, endScore: 8 }])).verdict).toBe('mixed')
    expect(judge3(pairs(20, () => [{ care: 3 }, { care: 2 }])).verdict).toBe('not-better')
    expect(judge3(pairs(20, () => [{ care: 2 }, { care: 3 }])).verdict).toBe('worse')
  })

  it('Holm across the two co-primaries: one at p 0.04 alone is not enough', () => {
    // Retention 15 of 19 seeds better (p 0.019 raw, 0.038 Holm with mood at p 1): clearly better; 14 of 18 (p 0.031 raw,
    // 0.062 Holm) is not.
    expect(judge3(pairs(20, (i) => [{ played: 100 }, { played: i < 15 ? 105 : i < 19 ? 95 : 100 }])).checks[1].ok).toBe(true)
    const weak = judge3(pairs(20, (i) => [{ played: 100 }, { played: i < 14 ? 105 : i < 18 ? 95 : 100 }]))
    expect(weak.checks[1].t.p).toBeLessThan(0.05)
    expect(weak.checks[1].ok).toBe(false)
    expect(weak.verdict).toBe('not-better')
  })

  it('worse, same and not better', () => {
    expect(judge3(pairs(20, () => [{ moodPerPerson: 0.7 }, { moodPerPerson: 0.5 }])).verdict).toBe('worse')
    expect(judge3(pairs(20, () => [{ played: 100 }, { played: 90 }])).verdict).toBe('worse')
    expect(judge3(pairs(20, () => [{ goal: 0 }, { goal: 10 }])).verdict).toBe('same')
    expect(judge3(pairs(9, (i) => [{ played: 100 }, { played: i < 6 ? 101 : 99 }])).verdict).toBe('not-better')
  })

  it('5th and 6th: the committed verdict stays rule v2; the post-hoc v3 line is shown for them only', async () => {
    const r5 = (await import('./seriesB-iteration5.json')).default as unknown as { iteration: Parameters<typeof iterationVerdict>[0] }
    const r6 = (await import('./seriesB-iteration6.json')).default as unknown as { iteration: Parameters<typeof iterationVerdict>[0] }
    const r4 = (await import('./seriesB-iteration4.json')).default as unknown as { iteration: Parameters<typeof iterationVerdict>[0] }
    const v5 = iterationVerdict(r5.iteration), v6 = iterationVerdict(r6.iteration)
    expect(v5.judgement.verdict).toBe('not-better')
    expect(v5.judgement.version).toBeUndefined()
    expect(v5.postHocV3?.verdict).toBe('better')
    expect(v6.judgement.verdict).toBe('not-better')
    expect(v6.postHocV3?.verdict).toBe('not-better')
    expect(iterationVerdict(r4.iteration).postHocV3).toBeUndefined()
  })
})
