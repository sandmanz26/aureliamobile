import { describe, expect, it } from 'vitest'
import { baseAkps } from './akps'
import { BUSINESS_CHANNEL_MODEL } from './akpUniversal'
import { BRAND_BRANCHES, BRAND_WORKBOOK, BUSINESS_BRANCHES, businessModel, businessSegments, segmentsOf, DECISIONS_2, glossary, PRODUCT_BRANCHES, SCRIPT_SUBDIMENSIONS, trees, UNIVERSAL_LAYERS, universalLayer } from './akpProposal2'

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
  it('puts every Product AKP in exactly one branch', () => {
    const layers = PRODUCT_BRANCHES.flatMap((b) => b.layers)
    expect(new Set(layers).size).toBe(layers.length)
    expect(new Set(layers)).toEqual(new Set(baseAkps().filter((a) => a.family === 'product').map((a) => a.layer)))
    const t = trees().find((x) => x.fn === 'product')!
    expect(t.branches.reduce((s, b) => s + (b.count ?? 0), 0)).toBe(baseAkps().filter((a) => a.family === 'product').length)
  })
  it('keeps the 2.0 tree he liked (Goals, Channels, Pricing, Retention, Growth tests) with B2C / B2B / B2B2C / Shared inside each branch (U184)', () => {
    const biz = baseAkps().filter((a) => a.family === 'business')
    const t = trees().find((x) => x.fn === 'business')!
    expect(t.branches.map((b) => [b.name, b.count])).toEqual([['Goals', 9], ['Channels', 180], ['Pricing', 40], ['Retention', 45], ['Growth tests', 30]])
    expect(Object.fromEntries(businessSegments().map((x) => [x.model, x.count]))).toEqual({ B2C: 99, B2B: 47, B2B2C: 83, Shared: 75 })
    expect(segmentsOf('Channels')).toEqual([{ segment: 'B2C', count: 72 }, { segment: 'B2B', count: 27 }, { segment: 'B2B2C', count: 81 }])
    let sum = 0
    for (const b of BUSINESS_BRANCHES) sum += segmentsOf(b.name).reduce((s, x) => s + x.count, 0)
    expect(sum).toBe(304)
    for (const a of biz) {
      expect(a.uSub).toBe(businessModel(a))
      const ch = /^BZ-CH\d{2}/.exec(a.id)?.[0]
      if (ch) expect(a.uSub).toBe(BUSINESS_CHANNEL_MODEL[ch])
    }
    expect(Object.keys(BUSINESS_CHANNEL_MODEL)).toHaveLength(20)
  })
  it('gives every branch of every tree a count, and the counts add up to each function', () => {
    const all = baseAkps()
    for (const t of trees()) {
      for (const b of t.branches) expect(b.count, `${t.name} ${b.name}`).toBeGreaterThan(0)
      const fn = t.name
      expect(t.branches.reduce((s, b) => s + (b.count ?? 0), 0), fn).toBe(all.filter((a) => a.uFunction === fn).length - (fn === 'Wellness' ? all.filter((a) => a.uDimension === 'Person context').length : 0))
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
