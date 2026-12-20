import { describe, expect, it } from 'vitest'
import { BRAND_LOGOS, BRANDS_WITHOUT_LOGO } from './brandLogos'
import { V6_SOURCES } from './sourceSync'

const BRANDS = ['apple-watch', 'oura-ring', 'google-calendar', 'whoop']

describe('brand logos', () => {
  it('every brand source has a logo entry or is listed as having none', () => {
    for (const id of BRANDS) {
      expect(V6_SOURCES.some((s) => s.id === id), id).toBe(true)
      expect(id in BRAND_LOGOS || BRANDS_WITHOUT_LOGO.includes(id), id).toBe(true)
    }
  })

  it('every logo path is non-empty SVG path data', () => {
    for (const [id, logo] of Object.entries(BRAND_LOGOS)) {
      expect(logo.path.length, id).toBeGreaterThan(20)
      expect(logo.path.startsWith('M'), id).toBe(true)
    }
  })
})
