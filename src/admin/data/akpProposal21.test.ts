import { describe, expect, it } from 'vitest'
import { baseAkps } from './akps'
import { universalOf } from './akpUniversal'
import { business18, BUSINESS_18, businessDimOf, DEFAULTS, sessionBuild, wellnessDepth, whatsappMessage } from './akpProposal21'

describe('AKP proposal 2.1 (U199)', () => {
  it('counts every Wellness AKP once in the third level', () => {
    const d = wellnessDepth()
    const wellness = baseAkps().filter((a) => universalOf(a).uFunction === 'Wellness').length
    expect(d.reduce((s, x) => s + x.count, 0)).toBe(wellness)
    for (const dim of d) {
      expect(dim.layers.reduce((s, l) => s + l.count, 0)).toBe(dim.count)
      for (const l of dim.layers) {
        expect(l.subs.reduce((s, x) => s + x.count, 0)).toBe(l.count)
        for (const s of l.subs) expect(s.examples.length).toBeGreaterThan(0)
      }
    }
  })
  it('shows Script → Method with PathAtlas methods first', () => {
    const script = wellnessDepth().find((x) => x.name === 'Script')!
    const method = script.layers.find((l) => l.layer === 'Method')!
    expect(method.subs[0]).toMatchObject({ name: 'PathAtlas methods', count: 378 })
    expect(script.layers.find((l) => l.layer === 'Technique')!.subs[0].name).toBe('PathAtlas techniques')
  })
  it('drafts 18 Business dimensions and puts every Business AKP in exactly one', () => {
    expect(BUSINESS_18).toHaveLength(18)
    expect(new Set(BUSINESS_18.map((d) => d.id)).size).toBe(18)
    const biz = baseAkps().filter((a) => a.family === 'business')
    const dims = business18()
    expect(dims.reduce((s, d) => s + d.count, 0)).toBe(biz.length)
    for (const a of biz) expect(BUSINESS_18.map((d) => d.id)).toContain(businessDimOf(a))
    for (const d of dims) {
      expect(d.segments.reduce((s, x) => s + x.count, 0)).toBe(d.count)
      expect(d.status).toBe('draft, to review')
    }
  })
  it('maps by the draft rule', () => {
    expect(businessDimOf({ id: 'BZ-CH03-UP', name: 'x', layer: 'Channel × stage play' })).toBe('BD11')
    expect(businessDimOf({ id: 'BZ-PR11', name: 'Win-back 50% off for 3 months', layer: 'Pricing' })).toBe('BD08')
    expect(businessDimOf({ id: 'BZ-RL21', name: 'Pause the subscription', layer: 'Retention lever' })).toBe('BD14')
    expect(businessDimOf({ id: 'BZ-UE13', name: 'Referral coefficient', layer: 'Unit economics metric' })).toBe('BD15')
  })
  it('fills sleep chapter 7 and keeps video off', () => {
    const s = sessionBuild()
    expect(s.brief.chapterNumber).toBe(7)
    expect(s.brief.layers.video.enabled).toBe(false)
    expect(s.stages.map((x) => x.name)[0]).toBe('Meta')
    expect(s.slots.every((x) => x.value.length > 0)).toBe(true)
    expect(s.video.count).toBeGreaterThan(0)
  })
  it('phrases every default as “unless you say otherwise” or a send-us ask, and the message is 3 lines + link', () => {
    for (const d of DEFAULTS) expect(d.text).toMatch(/unless you|until you/)
    const m = whatsappMessage('https://x').split('\n')
    expect(m).toHaveLength(4)
    expect(m[3]).toBe('https://x/admin/akp-proposal-2-1')
  })
})

describe('2.0 structure headline (shared with 2.1)', async () => {
  const { structureHeadline } = await import('./akpProposal2')
  it('reads levels and dimensions from the trees', () => {
    expect(structureHeadline().small).toMatch(/^levels, \d+ dimensions in 4 knowledge trees$/)
  })
})

describe('2.1 structure, like-for-like with 2.0 (U205)', async () => {
  const { structure21, LEVELS_21 } = await import('./akpProposal21')
  const { trees, LEVELS } = await import('./akpProposal2')
  it('keeps the 2.0 frame and computes the headline from the data', () => {
    const s = structure21()
    const before = trees()
    expect(s.trees.map((t) => t.fn)).toEqual(before.map((t) => t.fn))
    const biz = before.find((t) => t.fn === 'business')!.branches.length
    expect(s.sum.dims).toBe(s.sum.beforeDims - biz + 18)
    expect(s.headline.small).toContain(`${s.sum.dims} dimensions in 4 knowledge trees`)
    expect(LEVELS_21.map((l) => l.id)).toEqual([...LEVELS.slice(0, 3).map((l) => l.id), 'Sub-branch', 'AKP'])
    for (const fn of ['product', 'brand'] as const) {
      expect(s.trees.find((t) => t.fn === fn)!.branches.map((b) => b.count)).toEqual(before.find((t) => t.fn === fn)!.branches.map((b) => b.count))
    }
    const w = s.trees.find((t) => t.fn === 'wellness')!
    expect(w.branches.map((b) => b.name)).toEqual(before.find((t) => t.fn === 'wellness')!.branches.map((b) => b.name))
    expect(s.trees.find((t) => t.fn === 'business')!.branches.filter((b) => b.mark === 'empty')).toHaveLength(2)
  })
})
