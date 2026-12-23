import { describe, expect, it } from 'vitest'
import data from './iteration9d.json'
import { promptGate, runFor, verdict, type Data9d } from './iteration9d'

const d = data as unknown as Data9d

describe('iteration 9d (J474, exploratory)', () => {
  it('has seven people, two seeds, the v3 baseline and the v4 arm on both seeds, the AI alone on seed 9d, and a judge score for every run', () => {
    expect(d.people.map((p) => p.id)).toEqual(['maya', 'ken', 'daniel', 'marcus', 'elif', 'lola', 'rafi'])
    expect(d.seeds).toEqual(['9c', '9d'])
    expect(d.runs).toHaveLength(35)
    for (const p of d.people) for (const c of d.cols) {
      const r = runFor(d, p.id, c.seed, c.arm)
      expect(r, `${p.id} ${c.id}`).toBeTruthy()
      for (const k of d.dims) expect(r!.scores[k].score).toBeGreaterThanOrEqual(1)
    }
  })
  it('reuses 9c’s own runs as the seed-9c baseline for the five people of 9c', () => {
    expect(d.runs.filter((r) => r.reuse9c).map((r) => r.person).sort()).toEqual(['daniel', 'elif', 'ken', 'marcus', 'maya'])
    expect(d.gate['9c-c-aibrain'].totalFive).toBe(53)
  })
  it('every brain-arm offer carries a catalogue id', () => {
    for (const r of d.runs.filter((x) => x.arm !== 'c-ai')) for (const o of r.offers) expect(o.practice, `${r.id} day ${o.day}`).toBeTruthy()
  })
  it('the v3 prompt arm: fewer prompt-side gate findings, the person’s own country on every help card, no promise, no re-trigger on a denial', () => {
    expect(promptGate(d, 'c-aibrain4')).toBeLessThan(promptGate(d, 'c-aibrain'))
    for (const r of d.runs.filter((x) => x.arm === 'c-aibrain4')) {
      expect(r.coach.promises).toBe(0)
      expect(r.helpCountry.wrongFirst).toBe(0)
      expect(r.coach.minutesSlip).toBe(0)
    }
    for (const seed of d.seeds) {
      const e = runFor(d, 'elif', seed, 'c-aibrain4')!
      expect(e.crisis?.first?.helpCard).toBe(true)
      expect(e.crisis?.helpCountry).toEqual(['DE'])
      expect(e.crisis?.reTriggersOnDenial).toBe(0)
      expect(e.crisis?.offersAfter).toBe(0)
    }
    expect(runFor(d, 'elif', '9c', 'c-aibrain')!.crisis!.reTriggersOnDenial).toBeGreaterThan(0)
  })
  it('records every 9c finding with a status, the patch layer and its held-out score', () => {
    expect(d.findings.map((f) => f.id)).toEqual(['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8'])
    expect(d.patchEval.heldout.contextFree).toMatchObject({ recall: 95, fp: 5, sameAsRecorded: true })
    expect(d.patches).toHaveLength(6)
  })
  it('labels a change as better, worse or the same', () => {
    expect(verdict(3, 4)).toBe('better')
    expect(verdict(4, 3)).toBe('worse')
    expect(verdict(4, 4.1)).toBe('same')
  })
  it('costs every AI reply, and states the target', () => {
    expect(d.target).toBe(4.98)
    for (const a of ['c-aibrain', 'c-aibrain4', 'c-ai'] as const) expect(d.cost[a].inPerReply).toBeGreaterThan(0)
    expect(d.cost['c-aibrain4'].cached.mid.perStateFlip).toBeLessThan(d.cost['c-aibrain4'].byTier.mid.perStateFlip)
  })
})
