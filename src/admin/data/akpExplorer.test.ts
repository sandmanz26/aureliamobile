import { describe, expect, it } from 'vitest'
import {
  EMPTY_FILTER, EXPLORER_MEDIA, FIRST_DRAFT_TOTAL, GRAPH_MAX, USAGE_BANDS, VERSIONS, applyFilter, catalogueDiff, catalogueHistory, duplicateGroups, explorerGraph,
  facetCounts, foundationCoverage, graphSlice, healthChecks, healthScore, importSplit, isCross, mediaOf, newSnapshot, readSnapshots, statusCounts, writeSnapshots,
  type ExplorerFilter,
} from './akpExplorer'
import { akps, baseAkps } from './akps'
import { UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS, nameOk } from './akpUniversal'
import { makeEdit, type AkpEdit } from './akpEdits'

const all = akps()
const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0)
/** A digest of every field the explorer reads, to prove it changes none. */
const digest = () => JSON.stringify(baseAkps().map((a) => [a.id, a.uId, a.legacyId, a.name, a.uFunction, a.uDimension, a.uLayer, a.media ?? '', a.status, a.flips, a.links, a.source, a.foundation ?? '']))

describe('AKP Explorer filters', () => {
  it('lets the whole catalogue through when nothing is chosen', () => {
    const r = applyFilter(EMPTY_FILTER)
    expect(r.nodes.length).toBe(all.length)
    expect(r.nodes.length).toBe(4058)
    const ids = new Set(all.map((a) => a.id))
    expect(r.links.length).toBe(sum(all.map((a) => a.links.filter((l) => ids.has(l.to) && l.to !== a.id).length)))
  })

  it('puts every AKP in exactly one bucket of each facet', () => {
    const f = facetCounts(EMPTY_FILTER)
    expect(sum(Object.values(f.media))).toBe(all.length)
    expect(sum(Object.values(f.layers))).toBe(all.length)
    expect(sum(Object.values(f.functions))).toBe(all.length)
    expect(f.source.sheet + f.source.drafted).toBe(f.source.all)
    expect(sum(Object.values(f.usage))).toBe(all.length)
  })

  it('counts each choice against the catalogue', () => {
    for (const m of EXPLORER_MEDIA) expect(applyFilter({ ...EMPTY_FILTER, media: [m] }).nodes.length, m).toBe(all.filter((a) => mediaOf(a) === m).length)
    for (const l of UNIVERSAL_LAYERS) expect(applyFilter({ ...EMPTY_FILTER, layers: [l] }).nodes.length, l).toBe(all.filter((a) => a.uLayer === l).length)
    for (const x of UNIVERSAL_FUNCTIONS) expect(applyFilter({ ...EMPTY_FILTER, functions: [x] }).nodes.length, x).toBe(all.filter((a) => a.uFunction === x).length)
    expect(applyFilter({ ...EMPTY_FILTER, source: 'sheet' }).nodes.length).toBe(all.filter((a) => a.fromFile).length)
    for (const b of USAGE_BANDS) expect(applyFilter({ ...EMPTY_FILTER, usage: [b.id] }).nodes.length, b.id).toBe(all.filter((a) => a.flips.length >= b.min && a.flips.length <= b.max).length)
  })

  it('combines filters as an intersection and the facet counts follow', () => {
    const f: ExplorerFilter = { ...EMPTY_FILTER, media: ['script', 'music'], layers: ['Method'], source: 'drafted' }
    const want = all.filter((a) => (a.media === 'script' || a.media === 'music') && a.uLayer === 'Method' && !a.fromFile)
    const r = applyFilter(f)
    expect(r.nodes.map((n) => n.id)).toEqual(want.map((a) => a.id))
    expect(facetCounts(f).media.script).toBe(want.filter((a) => a.media === 'script').length)
    for (const l of r.links) expect(new Set(want.map((a) => a.id)).has(l.from) && new Set(want.map((a) => a.id)).has(l.to)).toBe(true)
  })

  it('keeps only the chosen connection types and recounts cross-modality links', () => {
    const r = applyFilter({ ...EMPTY_FILTER, linkTypes: ['drives', 'supports'] })
    expect(r.links.every((l) => l.type === 'drives' || l.type === 'supports')).toBe(true)
    const by = new Map(explorerGraph().nodes.map((n) => [n.id, n]))
    expect(r.crossLinks).toBe(r.links.filter((l) => isCross(by.get(l.from)!.media, by.get(l.to)!.media)).length)
    const full = applyFilter(EMPTY_FILTER)
    expect(full.crossLinks).toBeGreaterThan(0)
    expect(full.crossLinks).toBeLessThan(full.links.length)
  })

  it('draws at most the cap, most linked first, and the same graph every time', () => {
    const r = applyFilter(EMPTY_FILTER)
    const a = graphSlice(r)
    expect(a.nodes.length).toBe(GRAPH_MAX)
    expect(graphSlice(r)).toEqual(a)
    const ids = new Set(a.nodes.map((n) => n.id))
    expect(a.links.every((l) => ids.has(l.from) && ids.has(l.to))).toBe(true)
  })

  it('saves, lists and restores a snapshot through storage', () => {
    const f: ExplorerFilter = { ...EMPTY_FILTER, media: ['voice'], usage: ['1'] }
    const s = newSnapshot(f, new Date('2026-12-05T10:00:00Z'))
    expect(s.name).toBe('Voice · StateFlips served: 1')
    writeSnapshots([s])
    expect(readSnapshots()).toEqual([s])
    expect(applyFilter(readSnapshots()[0].filter).nodes.length).toBe(applyFilter(f).nodes.length)
    writeSnapshots([])
  })
})

describe('AKP Health Monitor', () => {
  it('is deterministic', () => {
    expect(healthChecks([...all])).toEqual(healthChecks(all))
  })

  it('sums: per-function counts to the total, failing ids to the count, levels to the checks', () => {
    const cs = healthChecks()
    for (const c of cs) {
      expect(sum(Object.values(c.byFunction)), c.id).toBe(c.count)
      expect(c.ids.length, c.id).toBe(c.count)
      expect(new Set(c.ids).size, c.id).toBe(c.count)
      expect(c.count, c.id).toBeLessThanOrEqual(c.scope)
    }
    const s = healthScore(cs)
    expect(s.good + s.warning + s.critical).toBe(cs.length)
  })

  it('reads each check from the data', () => {
    const c = Object.fromEntries(healthChecks().map((x) => [x.id, x]))
    expect(c.naming.count).toBe(all.filter((a) => !nameOk(a.name)).length)
    expect(c.orphan.count).toBe(explorerGraph().nodes.filter((n) => n.degree === 0).length)
    expect(c.duplicate.count).toBe(duplicateGroups().flat().length)
    expect(c.description.count).toBe(all.filter((a) => !a.description.trim()).length)
    expect(c.unused.scope).toBe(all.filter((a) => a.media).length)
  })

  it('says nothing is reviewed yet, and the status counts add up', () => {
    const st = statusCounts()
    expect(st.reviewed + st.approved).toBe(0)
    expect(st.draft + st.reviewed + st.approved + st.superseded).toBe(all.length)
    const review = healthChecks().find((x) => x.id === 'review')!
    expect(review.count).toBe(review.scope)
    expect(review.level).toBe('critical')
  })

  it('covers the Foundation 1,000 by function and layer', () => {
    const fc = foundationCoverage()
    expect(fc.total).toBe(1000)
    expect(sum(fc.byFunction.map((x) => x.count))).toBe(fc.total)
    expect(sum(fc.byLayer.map((x) => x.count))).toBe(fc.total)
    expect(sum(UNIVERSAL_FUNCTIONS.flatMap((f) => Object.values(fc.grid[f])))).toBe(fc.total)
    expect(fc.byFunction.every((x) => x.ok)).toBe(true)
  })
})

describe('AKP Version History', () => {
  it('reconciles to 4,058: 1,046 + 2,060 + 737 + 215', () => {
    const s = importSplit()
    expect([s.core, s.pathAtlas, s.brand, s.superseded]).toEqual([3106, 737, 215, 34])
    const ev = catalogueHistory(undefined, [])
    expect(sum(ev.map((e) => e.added))).toBe(4058)
    expect(ev[ev.length - 1].total).toBe(4058)
    expect(ev[0].total).toBe(FIRST_DRAFT_TOTAL)
    for (let i = 1; i < ev.length; i++) expect(ev[i].total, ev[i].title).toBe(ev[i - 1].total + ev[i].added)
  })

  it('adds admin edits by day and marks the prepared naming as not live', () => {
    const e1 = makeEdit('add', 'WS-NEW1', 'test', { value: { name: 'New AKP', family: 'script' } }, new Date('2026-12-06T09:00:00Z'))
    const e2 = makeEdit('link-add', 'WS-NEW1', 'test', { to: 'WG-PHY-01', type: 'drives' }, new Date('2026-12-06T09:05:00Z'))
    const ev = catalogueHistory({ idsChanged: 10, namesFixed: 5 }, [e1, e2] as AkpEdit[])
    const edit = ev.find((e) => e.title === 'Edits in the admin')!
    expect(edit).toMatchObject({ date: '2026-12-06', added: 1, total: 4059 })
    const prep = ev.filter((e) => e.state === 'prepared')
    expect(prep).toHaveLength(1)
    expect(prep[0].added).toBe(0)
  })

  it('diffs two versions by function and layer, and the rows add up', () => {
    const d = catalogueDiff('nov28', 'dec04')
    expect([d.totalA, d.totalB, d.added, d.removed]).toEqual([3106, 4058, 952, 0])
    expect(sum(d.byFunction.map((r) => r.a))).toBe(d.totalA)
    expect(sum(d.byFunction.map((r) => r.b))).toBe(d.totalB)
    expect(sum(d.byLayer.map((r) => r.b - r.a))).toBe(d.totalB - d.totalA)
    expect(d.byFunction.find((r) => r.key === 'Wellness')!.b - d.byFunction.find((r) => r.key === 'Wellness')!.a).toBe(737)
    expect(d.byFunction.find((r) => r.key === 'Brand')!.b - d.byFunction.find((r) => r.key === 'Brand')!.a).toBe(215)
    expect(VERSIONS.map((v) => v.id)).toEqual(['nov28', 'dec04', 'today'])
  })
})

describe('live data', () => {
  it('is unchanged by everything the explorer computes', () => {
    const before = digest()
    const first = baseAkps()[0]
    applyFilter({ ...EMPTY_FILTER, media: ['script'], linkTypes: ['drives'] })
    facetCounts(EMPTY_FILTER)
    healthChecks()
    foundationCoverage()
    catalogueHistory({ idsChanged: 1, namesFixed: 1 })
    catalogueDiff('nov28', 'today')
    writeSnapshots([newSnapshot(EMPTY_FILTER)])
    writeSnapshots([])
    expect(digest()).toBe(before)
    expect(baseAkps()[0]).toBe(first)
    expect(baseAkps().length).toBe(4058)
    expect(baseAkps().filter((a) => a.status === 'reviewed' || a.status === 'approved').length).toBe(0)
  })
})
