import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { NEXT_EXPECT, NEXT_PLAN, nextNow } from './nextIteration'
import { runLoop } from './predictionLoop'
import type { SimData } from './simulation'

const d = JSON.parse(readFileSync(resolve(__dirname, 'seriesB-iteration1.json'), 'utf8')) as SimData

describe('Next iteration (U307)', () => {
  it('shows now for every expectation, read from Iteration 1', () => {
    const now = nextNow(d, runLoop(d))
    for (const x of NEXT_EXPECT) expect(now[x.id], x.id).toBeTruthy()
    expect(now.insights).toBe('5/44')
    expect(now.outcomes).toBe('2/4/4')
  })
  it('tests one change in Iteration 2; the rest are later or someone else’s decision', () => {
    expect(NEXT_PLAN.filter((x) => x.when === 'Iteration 2nd')).toHaveLength(1)
    for (const x of NEXT_PLAN) expect(x.detail.length).toBeGreaterThan(x.short.length)
  })
})
