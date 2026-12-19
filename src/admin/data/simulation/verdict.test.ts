import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { CompareMeasures } from './iterationCompare'
import { COST_SCOPE, GROUPS, RULE, holm, judge, type Pair } from './verdict'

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
