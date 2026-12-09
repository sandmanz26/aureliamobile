import { describe, expect, it } from 'vitest'
import { baseAkps } from '../akps'
import { nameOk } from '../akpUniversal'
import { brokenRules } from '../../next/naming/nameRules'

// Snapshot the live catalogue BEFORE the 3.0 layer is imported or run.
const before = JSON.stringify(baseAkps())

describe('AKP 3.0 (a view over the live catalogue)', async () => {
  const { akp3, akp3Summary, akp3Tree, akp3Fingerprint, akp3ByLegacy, BUSINESS_16, BUSINESS_FOLDED, TIERS } = await import('./akp3')
  const rows = akp3()
  const live = baseAkps()
  const s = akp3Summary()

  it('leaves the live base data byte-identical', () => {
    akp3Tree()
    akp3ByLegacy(live[0].id)
    expect(JSON.stringify(baseAkps())).toBe(before)
  })

  it('maps every live AKP exactly once: 4,058 in, 4,058 out, split into core / extended / dormant', () => {
    expect(rows.length).toBe(live.length)
    expect(rows.length).toBe(4058)
    expect(new Set(rows.map((r) => r.legacyId))).toEqual(new Set(live.map((a) => a.id)))
    expect(new Set(rows.map((r) => r.legacyId)).size).toBe(rows.length)
    expect(TIERS.reduce((t, k) => t + s.byTier[k], 0)).toBe(4058)
    expect(s.byTier).toEqual({ core: 1549, extended: 1534, dormant: 975 })
  })

  it('has no id collisions and keeps both older ids', () => {
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
    for (const r of rows) {
      expect(r.legacyId).toBeTruthy()
      expect(r.legacyUId).toBeTruthy()
    }
    expect(s.idsChanged).toBe(2642)
  })

  it('every name passes the naming rules and is unique in its dimension', () => {
    const bad = rows.filter((r) => brokenRules(r.name).length || !nameOk(r.name))
    expect(bad.map((r) => r.name)).toEqual([])
    const keys = rows.map((r) => `${r.fn}|${r.dimension}|${r.name.toLowerCase()}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(s.namesFixed).toBe(2601)
    for (const r of rows) if (r.nameFixed) expect(r.legacyName).toBeTruthy()
  })

  it('Business totals reconcile: 16 dimensions, the two empty ones folded, every Business AKP in exactly one', () => {
    expect(BUSINESS_16.length).toBe(16)
    expect(BUSINESS_FOLDED.map((f) => f.id)).toEqual(['BD05', 'BD18'])
    const biz = rows.filter((r) => r.fn === 'Business')
    expect(s.business.reduce((t, d) => t + d.count, 0)).toBe(biz.length)
    expect(biz.length).toBe(304)
    expect(biz.every((r) => BUSINESS_16.some((d) => d.name === r.dimension))).toBe(true)
  })

  it('tree counts add up at every level', () => {
    const tree = akp3Tree()
    expect(tree.reduce((t, f) => t + f.total, 0)).toBe(4058)
    for (const f of tree) {
      expect(f.dims.reduce((t, d) => t + d.total, 0)).toBe(f.total)
      for (const d of f.dims) expect(d.layers.reduce((t, l) => t + l.total, 0)).toBe(d.total)
    }
  })

  it('states evidence and review honestly', () => {
    expect(s.byEvidence).toEqual({ 'evidence-backed': 0, 'practice-based': 1589, draft: 2469 })
    expect(s.byReview).toEqual({ unreviewed: 4024, reviewed: 0, approved: 0, retired: 34 })
  })

  it('the core lets every StateFlip fill a script, voice, music and image slot, and keeps every function', () => {
    expect(s.kitReady).toBe(s.flips)
    for (const f of s.byFunction) expect(f.tiers.core).toBeGreaterThanOrEqual(20)
    expect(s.marketing).toBe(30)
  })

  it('the red-team numbers match the data', async () => {
    const { healthChecks } = await import('../akpExplorer')
    const { FINDINGS, CHANGES } = await import('./redTeam')
    const h = Object.fromEntries(healthChecks(live).map((c) => [c.id, c.count]))
    expect([h.orphan, h.unused, h.naming]).toEqual([383, 1042, 1022])
    expect(s.byReason).toMatchObject({ chapter: 20, route: 625, workbook: 599, 'chapter-kit': 285, 'function-floor': 20, extended: 1415, mapped: 119, superseded: 34, orphan: 0, 'retired-orphan': 264, 'unused-media': 677 })
    expect(s.coreByMedia).toMatchObject({ script: 302, voice: 105, music: 107, image: 120 })
    expect(s.allByMedia).toMatchObject({ script: 1147, voice: 114, music: 173, image: 138 })
    expect(s.byTier.core + s.byTier.extended).toBe(3083)
    expect(s.foundationIn).toEqual({ core: 968, extended: 16, dormant: 16 })
    expect(new Set(live.filter((a) => a.signal).map((a) => a.signal)).size).toBe(253)
    expect(FINDINGS.length).toBeGreaterThanOrEqual(10)
    expect(CHANGES.length).toBe(8)
  })

  it('maps orphans by meaning above the threshold, retires the rest, and labels every mapping', () => {
    expect(s.orphanMap).toMatchObject({ found: 383, mapped: 119, retired: 264, left: 0 })
    expect(s.orphanMap.toFlip + s.orphanMap.toBranch).toBe(119)
    for (const r of rows.filter((x) => x.why === 'mapped')) {
      expect(r.tier).toBe('extended')
      expect(r.mapping!.mappedBy).toBe('similarity')
      expect(r.mapping!.score).toBeGreaterThanOrEqual(s.orphanMap.threshold)
      if (r.mapping!.kind === 'sub-branch') expect(r.mapping!.to.startsWith(`${r.fn} · `)).toBe(true)
    }
    for (const r of rows.filter((x) => x.why === 'retired-orphan')) {
      expect(r.tier).toBe('dormant')
      expect(r.mapping).toBeUndefined()
    }
  })

  it('is deterministic and its id map is frozen', () => {
    const again = akp3(live.slice())
    expect(akp3Fingerprint(again)).toBe(akp3Fingerprint(rows))
    // U240: moved from 3b4c9367 when 119 orphans were mapped (dormant → extended); ids and names unchanged.
    expect(akp3Fingerprint(rows)).toBe('c75bfc19')
  })
})
