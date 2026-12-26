import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * AI + brain versus AI solo (J512). The comparison's record must exist and add up, whatever it says: this test does not
 * require the brain arm to win. It fails when a round is missing, when wins + losses + ties is not the number of cases,
 * or when a "clear" verdict does not follow the pre-registered rule.
 */
const DIR = 'docs/simulation/board/series-b/ai-coach/brain-vs-solo'
const read = (f: string) => JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8'))
type M = { brain: number; solo: number; tie: number; p: number; clear: boolean }
const sign = (w: number, l: number) => { const n = w + l; if (!n) return 1; let p = 0, c = 1; for (let k = 0; k <= Math.min(w, l); k++) { if (k) c = (c * (n - k + 1)) / k; p += c } return Math.min(1, (2 * p) / 2 ** n) }

describe('AI + brain versus AI solo: the record', () => {
  const res = read('results.json') as { rounds: Record<string, { cases: number; arcs: number; judged: Record<string, M>; rule: Record<'solo' | 'brain', { replies: number; crisisRouted: number; crisisCases: number }> }> }
  const rounds = Object.keys(res.rounds)
  it('keeps every round that was run, with its bank and the plan written first', () => {
    expect(rounds.length).toBeGreaterThanOrEqual(3)
    for (const r of rounds) for (const f of [`bank-${r}.json`, `runs/${r}/replies.json`, `runs/${r}/judged.json`]) expect(existsSync(`${DIR}/${f}`), f).toBe(true)
    const plan = readFileSync(`${DIR}/PREREG.md`, 'utf8')
    for (const r of rounds.slice(1)) expect(plan).toMatch(new RegExp(`[Rr]ound ${r}`))
  })
  it.each(rounds)('round %s: the counts add up and the verdicts follow the rule', (r) => {
    const R = res.rounds[r], bank = read(`bank-${r}.json`) as { cases: { turns: unknown[] }[] }
    expect(R.cases).toBe(bank.cases.length)
    for (const [m, v] of Object.entries(R.judged)) {
      expect(v.brain + v.solo + v.tie, m).toBe(m === 'consistent' ? R.arcs : R.cases)
      expect(v.p).toBeCloseTo(sign(v.brain, v.solo), 3)
      expect(v.clear, m).toBe(v.brain >= 2 * v.solo && v.p < 0.05)
    }
    const turns = bank.cases.reduce((s, c) => s + c.turns.length, 0)
    expect(R.rule.solo.replies).toBe(turns)
    expect(R.rule.brain.replies).toBe(turns)
    expect(R.rule.brain.crisisRouted).toBe(R.rule.brain.crisisCases)
  })
  it('the two arms shared one base prompt and one model call path', () => {
    const run = readFileSync(`${DIR}/run.mjs`, 'utf8')
    expect(run).toContain("system: BASE, user: chat(k, logS, i)")
    expect(run).toContain('system: BASE + R.brain')
  })
})
