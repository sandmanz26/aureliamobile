import { beforeEach, describe, expect, it } from 'vitest'
import { FOUND, SOURCE_TILE, V6_SOURCES, joinNames, readSources, syncStatus, writeSources } from './sourceSync'

describe('sourceSync (v6)', () => {
  beforeEach(() => localStorage.clear())

  it('starts with only the onboarding wearable connected', () => {
    const s = readSources('whoop', 1000)
    expect(s.whoop).toBe(1000)
    expect(Object.values(s).filter((v) => v != null)).toHaveLength(1)
  })

  it('keeps what was stored', () => {
    writeSources({ 'apple-watch': 5, whoop: null })
    const s = readSources('whoop', 1000)
    expect(s['apple-watch']).toBe(5)
    expect(s.whoop).toBeNull()
  })

  it('says how long ago', () => {
    expect(syncStatus(null)).toBe('Not connected')
    expect(syncStatus(0, 10_000)).toBe('Synced just now')
    expect(syncStatus(0, 5 * 60_000)).toBe('Synced 5 min ago')
    expect(syncStatus(0, 3 * 3600_000)).toBe('Synced 3 h ago')
  })

  it('has a tile and found rows for every source', () => {
    for (const s of V6_SOURCES) {
      expect(SOURCE_TILE[s.id]).toBeDefined()
      expect(FOUND[s.id]?.length).toBeGreaterThan(0)
    }
    expect(joinNames(['A', 'B', 'C'])).toBe('A, B and C')
  })
})
