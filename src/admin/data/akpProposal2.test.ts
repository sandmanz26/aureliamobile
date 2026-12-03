import { describe, expect, it } from 'vitest'
import { baseAkps } from './akps'
import { BRAND_BRANCHES, BRAND_WORKBOOK, BUSINESS_BRANCHES, DECISIONS_2, glossary, PRODUCT_BRANCHES, SCRIPT_SUBDIMENSIONS, trees, UNIVERSAL_LAYERS, universalLayer } from './akpProposal2'

describe('AKP proposal 2.0 (U179)', () => {
  it('maps every old layer name to one universal name and counts every AKP', () => {
    const as = baseAkps()
    const g = glossary()
    expect(g.reduce((s, r) => s + r.count, 0)).toBe(as.length)
    for (const a of as) expect(UNIVERSAL_LAYERS).toContain(universalLayer(a.family, a.layer))
    const old = g.flatMap((r) => r.oldNames)
    expect(new Set(old).size).toBe(old.length)
    expect(new Set(old)).toEqual(new Set(as.map((a) => a.layer)))
  })
  it('has Script’s 6 sub-dimensions', () => {
    expect(SCRIPT_SUBDIMENSIONS).toEqual(['Foundations', 'Synopsis', 'Style', 'Outline', 'Characters', 'Worldbuilding'])
    expect(trees()[0].branches.find((b) => b.name === 'Script')?.leaves).toEqual(SCRIPT_SUBDIMENSIONS)
  })
  it('puts every Product and Business AKP in exactly one branch', () => {
    for (const [fam, branches] of [['product', PRODUCT_BRANCHES], ['business', BUSINESS_BRANCHES]] as const) {
      const layers = branches.flatMap((b) => b.layers)
      expect(new Set(layers).size).toBe(layers.length)
      expect(new Set(layers)).toEqual(new Set(baseAkps().filter((a) => a.family === fam).map((a) => a.layer)))
      const t = trees().find((x) => x.fn === fam)!
      expect(t.branches.reduce((s, b) => s + (b.count ?? 0), 0)).toBe(baseAkps().filter((a) => a.family === fam).length)
    }
  })
  it('uses all 13 Brand workbook dimensions and the five media steps', () => {
    expect(BRAND_WORKBOOK).toHaveLength(13)
    expect(new Set(BRAND_BRANCHES.flatMap((b) => b.feeds))).toEqual(new Set(BRAND_WORKBOOK.map((w) => w.dimension)))
    for (const m of ['Script', 'Voice', 'Music', 'Image', 'Video']) expect(BRAND_BRANCHES.some((b) => b.name === m)).toBe(true)
    expect(BRAND_WORKBOOK.reduce((s, w) => s + w.rows, 0)).toBe(215)
  })
  it('carries D1–D7 and adds D8–D11', () => {
    expect(DECISIONS_2.map((d) => d.id)).toEqual(['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11'])
  })
})
