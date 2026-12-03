import { describe, expect, it, vi } from 'vitest'

// These tests describe the core catalogue (proposal 1.0's 3,106, coreAkps()); the AKP update's imports (on both sites since U184) are tested in akpImport.test.ts.
vi.mock('../../versions/releases', async (orig) => ({ RELEASES: { ...(await orig<typeof import('../../versions/releases')>()).RELEASES, akpImportData: false } }))
import { applyAkpEdits } from './akpEdits'
import { glossary } from './akpProposal2'
import { baseAkps } from './akps'
import { NAME_MAX_WORDS, UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS, nameOk } from './akpUniversal'

describe('universal AKP naming (U181)', () => {
  const as = baseAkps()
  it('gives every AKP all universal fields and keeps its old id', () => {
    for (const a of as) {
      expect(a.uId).toMatch(/^(WL|PR|BZ|BR|AN)-(OUT|MEC|MET|TEC|SKL|CTX|SIG)-\d{3,}$/)
      expect(UNIVERSAL_FUNCTIONS).toContain(a.uFunction)
      expect(UNIVERSAL_LAYERS).toContain(a.uLayer)
      expect(a.uDimension).toBeTruthy()
      expect(a.legacyId).toBe(a.id)
    }
  })
  it('has unique universal ids, numbered from 001 in each function and layer', () => {
    expect(new Set(as.map((a) => a.uId)).size).toBe(as.length)
    expect(as.some((a) => a.uId === 'WL-OUT-001')).toBe(true)
  })
  it('counts per layer match proposal 2.0', () => {
    for (const row of glossary()) expect(as.filter((a) => a.uLayer === row.universal).length).toBe(row.count)
  })
  it('puts Analysis in its own function as signals, identity as person context', () => {
    for (const a of as.filter((x) => x.family === 'analysis')) expect([a.uFunction, a.uLayer]).toEqual(['Analysis', 'Signal'])
    for (const a of as.filter((x) => x.family === 'identity')) expect([a.uFunction, a.uLayer]).toEqual(['Wellness', 'Person context'])
  })
  it('tags media on the five media families', () => {
    for (const a of as.filter((x) => ['script', 'voice', 'music', 'image', 'video'].includes(x.family))) expect(a.media).toBe(a.family)
  })
  it('keeps ids through admin edits and numbers added AKPs after the rest', () => {
    const v = applyAkpEdits(as, [{ op: 'add', id: 'e1', at: '2026-12-03T00:00:00Z', by: 't', akp: 'WS-NEW-1', value: { name: 'New one', family: 'script', layer: 'Skills' } }])
    expect(v[0].uId).toBe(as[0].uId)
    const added = v.find((a) => a.id === 'WS-NEW-1')!
    expect(added.uId).toMatch(/^WL-SKL-\d{3}$/)
    expect(new Set(v.map((a) => a.uId)).size).toBe(v.length)
  })
  it('reports names over four words (no renames)', () => {
    expect(nameOk('Longer out-breath')).toBe(true)
    expect(nameOk('one two three four five')).toBe(false)
    const long = as.filter((a) => !nameOk(a.name)).length
    expect(NAME_MAX_WORDS).toBe(4)
    expect(long).toBeGreaterThanOrEqual(0)
  })
})
