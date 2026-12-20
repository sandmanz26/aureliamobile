import { describe, expect, it } from 'vitest'
import { ELEMENT_VERSIONS, shortDate, tagLabel, versionOf } from './elementVersions'

describe('element versions registry', () => {
  it('gives every entry a version, a date, an update id and a change line', () => {
    for (const e of ELEMENT_VERSIONS) {
      expect(e.history.length, e.key).toBeGreaterThan(0)
      for (const h of e.history) {
        expect(h.version.trim(), e.key).not.toBe('')
        expect(h.date, e.key).toMatch(/^\d{4}-\d{2}-\d{2}$/)
        expect(h.uid, e.key).toMatch(/^U\d{3}$/)
        expect(h.change.length, e.key).toBeGreaterThan(10)
      }
    }
  })
  it('keeps history newest first and keys unique', () => {
    for (const e of ELEMENT_VERSIONS) {
      const dates = e.history.map((h) => h.date)
      expect([...dates].sort().reverse(), e.key).toEqual(dates)
    }
    expect(new Set(ELEMENT_VERSIONS.map((e) => e.key)).size).toBe(ELEMENT_VERSIONS.length)
  })
  it('finds a page and writes the chip', () => {
    expect(versionOf('/admin/personas/')?.name).toBe('Personas')
    expect(shortDate('2026-12-04')).toBe('4 Dec')
    expect(tagLabel(versionOf('/admin/personas')!)).toBe('v6 · 8 Dec · was v5')
  })
})
