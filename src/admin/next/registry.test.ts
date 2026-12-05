import { describe, expect, it } from 'vitest'
import app from '../../App.tsx?raw'
import { nextPath, PREP_PACKAGES, prepBySlug } from './registry'

describe('prepared hub registry', () => {
  it('has unique slugs and every entry resolves to a route under admin/next', () => {
    const slugs = PREP_PACKAGES.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const s of slugs) {
      expect(app).toContain(`<Route path="next/${s}"`)
      expect(prepBySlug(s)?.slug).toBe(s)
      expect(nextPath(s)).toBe(`/admin/next/${s}`)
    }
  })

  it('carries the two AKP 2.1 downstream packages', () => {
    expect(prepBySlug('features')?.title).toBe('Feature analysis on AKP 2.1')
    expect(prepBySlug('buyers')?.title).toBe('Buyer agent v3 on AKP 2.1')
  })
})
