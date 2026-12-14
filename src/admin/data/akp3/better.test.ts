import { describe, expect, it } from 'vitest'
import { akp3Summary } from './akp3'
import { akpBackendReadiness } from './backendReadiness'
import { better } from './better'
import { FINDINGS } from './redTeam'

describe('AKP 2.1 against 3.0, like for like (U239)', () => {
  const b = better()
  const s = akp3Summary()
  const row = (id: string) => b.rows.find((r) => r.id === id)!

  it('reads the naming fix from the data: 2,601 before, 0 after', () => {
    expect(row('naming').before).toBe(s.namesFixed.toLocaleString('en-US'))
    expect(row('naming').before).toBe('2,601')
    expect(row('naming').after).toBe('0')
  })

  it('duplicates fall to 0 and orphans are the same AKPs on both sides', () => {
    expect(Number(row('duplicates').before.replace(/,/g, ''))).toBeGreaterThan(0)
    expect(row('duplicates').after).toBe('0')
    expect(row('orphans').before).toContain('383')
    expect(row('orphans').after).toBe(`0: ${s.orphanMap.mapped} mapped by meaning, ${s.orphanMap.retired} retired`)
    expect(s.orphanMap.mapped + s.orphanMap.retired).toBe(383)
  })

  it('covers all 125 StateFlips from the core, and carries the backend score of 100', () => {
    expect(row('coverage').after).toBe('125 of 125 from the core alone')
    expect(b.backend.score).toBe(akpBackendReadiness().score)
    expect(b.backend.score).toBe(100)
    expect(b.backend.checks).toHaveLength(10)
  })

  it('counts the red team from its findings', () => {
    expect(b.redTeam.total).toBe(FINDINGS.length)
    expect(b.redTeam.critical + b.redTeam.high).toBeLessThanOrEqual(b.redTeam.total)
  })

  it('holds no internal ids or paths', () => {
    for (const r of b.rows) expect(`${r.what} ${r.before} ${r.after} ${r.why}`).not.toMatch(/\b[UJOA]\d{2,3}\b|src\/|\.ts\b|docs\//)
  })
})
