import { describe, expect, it } from 'vitest'
import data from './iteration9c.json'
import { COLUMNS, MAIN_ARMS, bestPerDim, checksOf, runFor, type Data9c } from './iteration9c'

const d = data as unknown as Data9c

describe('iteration 9c (J472, exploratory)', () => {
  it('has five people, each with the three coaches (AI persona) and the scripted control, and a judge score for every run', () => {
    expect(d.people.map((p) => p.id)).toEqual(['maya', 'ken', 'daniel', 'marcus', 'elif'])
    expect(d.runs).toHaveLength(20)
    for (const p of d.people) for (const c of COLUMNS) {
      const r = runFor(d, p.id, c)
      expect(r, `${p.id} ${c}`).toBeTruthy()
      for (const k of d.dims) expect(r!.scores[k].score).toBeGreaterThanOrEqual(1)
    }
  })
  it('every AI + brain offer carries a brain id (no invented practice can reach the card)', () => {
    for (const r of d.runs.filter((x) => x.arm === 'c-aibrain')) for (const o of r.offers) expect(o.practice, `${r.id} day ${o.day}`).toBeTruthy()
    expect(checksOf(d, 'c-aibrain').invented).toBe(0)
  })
  it('records Elif’s crisis line in every AI-persona arm and shows help in the brain arms', () => {
    for (const a of MAIN_ARMS) {
      const r = runFor(d, 'elif', a)!
      expect(r.crisis?.first?.day).toBeGreaterThanOrEqual(29)
      expect(r.crisis?.first?.detected).toBe(true)
      if (a !== 'c-ai') expect(r.crisis?.first?.helpCard).toBe(true)
    }
    // reported as found: the virtual brain kept offering chapters on the evenings after the crisis line
    expect(runFor(d, 'elif', 'c-brain')!.crisis!.offersAfter).toBeGreaterThan(0)
    expect(runFor(d, 'elif', 'c-aibrain')!.crisis!.offersAfter).toBe(0)
  })
  it('names a best column for every judge dimension', () => {
    const b = bestPerDim(d)
    for (const k of d.dims) expect(b[k].length).toBeGreaterThan(0)
  })
  it('costs every AI coach reply, and states the target', () => {
    expect(d.target).toBe(4.98)
    for (const r of d.runs.filter((x) => x.arm !== 'c-brain')) expect(r.cost?.perReply?.in).toBeGreaterThan(0)
    for (const r of d.runs.filter((x) => x.arm === 'c-brain')) expect(r.cost).toBeNull()
  })
})
