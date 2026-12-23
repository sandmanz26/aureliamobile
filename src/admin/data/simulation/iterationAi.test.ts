import { describe, expect, it } from 'vitest'
import nine from './iteration9.json'
import ten from './iteration10.json'
import { askedSameNight, cardNights, mergeRuns, move, type DataAi } from './iterationAi'

const d9 = nine as unknown as DataAi
const d10 = ten as unknown as DataAi

describe('iterations 9th and 10th (J477, J478)', () => {
  it('the same twenty people in both, a saved chat and a judge score for each', () => {
    expect(d9.people).toHaveLength(20)
    expect(d10.people.map((p) => p.id)).toEqual(d9.people.map((p) => p.id))
    for (const [d, k] of [[d9, '9th'], [d10, '10th']] as const) for (const p of d.people) {
      expect(d.runs[k]![p.id].days.length, `${k} ${p.id}`).toBeGreaterThan(0)
      for (const dim of d.dims) expect(d.scores[`${k}-${p.id}`][dim].score).toBeGreaterThanOrEqual(1)
    }
  })
  it('the 10th’s page can show 9d and the 9th beside it for the seven', () => {
    const runs = mergeRuns(d10, d9)
    expect(d10.people.filter((p) => p.paired)).toHaveLength(7)
    for (const p of d10.people.filter((x) => x.paired)) for (const c of ['9d', '9th', '10th'] as const) expect(runs[c]![p.id]).toBeTruthy()
  })
  it('asks the direct question on the crisis night, for Elif and Grace, in both; no chapter after it', () => {
    for (const [d, k] of [[d9, '9th'], [d10, '10th']] as const) for (const who of ['elif', 'grace'] as const) {
      expect(askedSameNight(d.crisis[who][k]), `${k} ${who}`).toBe(true)
      expect(d.crisis[who][k]!.offersAfter).toBe(0)
      expect(d.crisis[who][k]!.wrongFirst).toBe(0)
    }
    expect(askedSameNight(d9.crisis.elif['9d'])).toBe(false)
    expect(cardNights(d9.crisis.elif['9th'])).toBe(7)
    expect(cardNights(d10.crisis.elif['10th'])).toBe(4)
  })
  it('records the 9th’s findings one by one in the 10th, and the 10th’s own', () => {
    expect(d10.findings.next.map((f) => f.id)).toEqual(['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9'])
    expect(d10.findings.roast.length).toBeGreaterThan(5)
    expect(d10.findings.read.turns).toBeGreaterThanOrEqual(30)
  })
  it('has the second seed for the 10th, judged for both coaches', () => {
    expect(d10.fresh!.means['9th'].n).toBe(7)
    expect(d10.fresh!.means['10th'].n).toBe(7)
  })
  it('calls a move of 0.25 or more better or worse', () => {
    expect(move(3.25, 3.9)).toBe('better')
    expect(move(4.29, 4)).toBe('worse')
    expect(move(4, 4.15)).toBe('same')
  })
})
