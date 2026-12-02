import { describe, expect, it } from 'vitest'
import { baseAkpById, FAMILIES } from './akps'
import { EXAMPLES, familyRows, NEW_STEPS, today, UNIVERSAL_FIELDS } from './akpProposal'
import { CASCADE } from './sessionBuilder'

describe('AKP proposal (U174)', () => {
  it('gives every family a home and accounts for every AKP', () => {
    const rows = familyRows()
    expect(rows.map((r) => r.family).sort()).toEqual([...FAMILIES].sort())
    expect(rows.reduce((s, r) => s + r.count, 0)).toBe(today().total)
  })
  it('lands each of the 16 steps in exactly one of the 8', () => {
    expect(NEW_STEPS).toHaveLength(8)
    const from = NEW_STEPS.flatMap((s) => s.from).sort((a, b) => a - b)
    expect(from).toEqual(CASCADE.map((c) => c.n))
  })
  it('has eight universal fields and real example AKPs', () => {
    expect(UNIVERSAL_FIELDS).toHaveLength(8)
    for (const e of EXAMPLES) expect(baseAkpById(e.legacyId), e.legacyId).toBeTruthy()
  })
})
