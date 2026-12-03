import { describe, expect, it } from 'vitest'

// Since U184 the imported data is on both sites (RELEASES.akpImportData): baseAkps() is what production shows.
// coreAkps() is the catalogue without the import (proposal 1.0's 3,106); only the tree / pipeline UI stays staging (akpUpdate).

import { AKP_SOURCE } from './generated/akpSource'
import { BRAND_SHEET_MAP, SCRIPT_TO_MARKETING, brandPipeline, importAkps, isImported, wellnessPipeline } from './akpImport'
import { applyAkpEdits } from './akpEdits'
import { baseAkps, coreAkps, withImport } from './akps'
import { RELEASES } from '../../versions/releases'
import { UNIVERSAL_FUNCTIONS } from './akpUniversal'
import { CASCADE, cascadeFor } from './sessionBuilder'
import { akpTree } from './akpTree'

describe('the AKP update (U183): PathAtlas and the Brand & Marketing workbook', () => {
  const off = coreAkps()
  const on = baseAkps()
  const imp = importAkps(off)
  const byId = new Map(on.map((a) => [a.id, a]))

  it('shows the imported AKPs on both sites (U184): 4,058 in the catalogue production shows', () => {
    expect(RELEASES.akpImportData).toBe(true)
    expect(on.length).toBe(4058)
    expect(on.filter((a) => isImported(a.id)).length).toBe(on.length - off.length)
    expect(cascadeFor(RELEASES.akpImportData)).not.toBe(CASCADE)
  })

  it('keeps the List / Tree / Media pipeline views staging only (akpUpdate off in production)', async () => {
    const src = (await import('../../versions/releases?raw')).default as string
    expect(src).toMatch(/akpUpdate: BUILD\.environment !== 'production'/)
    expect(src).toMatch(/akpImportData: true/)
  })

  it('keeps the core catalogue (proposal 1.0) unchanged: the same list and counts without the import', () => {
    expect(withImport(off, false)).toBe(off)
    expect(off.length).toBe(3106)
    expect(off.some((a) => a.id.startsWith('BR-WB-') || a.id.startsWith('WS-PA-'))).toBe(false)
    expect(off.some((a) => a.status === 'superseded draft')).toBe(false)
  })

  it('adds the imported AKPs with the flag on, keeping every base AKP', () => {
    expect(on.length).toBe(off.length + imp.added.length)
    for (const a of off) expect(byId.has(a.id)).toBe(true)
  })

  it('imports all 215 Brand workbook rows, each with his id as legacyId', () => {
    const brand = imp.added.filter((a) => a.id.startsWith('BR-WB-'))
    expect(brand.length).toBe(215)
    expect(AKP_SOURCE.brandMarketing.sheets.reduce((n, s) => n + s.rows.length, 0)).toBe(215)
    for (const a of brand) {
      expect(a.legacyId).toMatch(/^[A-Z]{2,4}\d+$/)
      expect(a.uFunction).toBe('Brand')
      expect(a.source).toMatch(/^from Brand & Marketing workbook \/ /)
    }
    expect(brand.filter((a) => a.uId?.startsWith('MK-MEC-')).length).toBe(30)
    expect(brand.filter((a) => a.flipDomain === 'buyer').length).toBe(30)
    expect(new Set(brand.map((a) => a.uSub))).toEqual(new Set(BRAND_SHEET_MAP.map((m) => m.dimension)))
  })

  it('gives every imported row a legacyId and a source naming its workbook, tab and id', () => {
    for (const a of imp.added) {
      expect(a.legacyId, a.id).toBeTruthy()
      expect(a.source).toMatch(/^from (PathAtlas CNN|Brand & Marketing workbook) \/ .+ \/ .+$/)
    }
  })

  it('has no duplicate ids or universal ids', () => {
    expect(new Set(on.map((a) => a.id)).size).toBe(on.length)
    expect(new Set(on.map((a) => a.uId)).size).toBe(on.length)
  })

  it('puts PathAtlas under Wellness as Methods and Techniques in "Path · <category>" dimensions', () => {
    const pa = imp.added.filter((a) => a.id.startsWith('WS-PA-'))
    expect(pa.length).toBeGreaterThan(600)
    for (const a of pa) {
      expect(a.uFunction).toBe('Wellness')
      expect(a.uDimension).toBe('Script')
      expect(a.uSub).toMatch(/^Path · /)
      expect(['Method', 'Technique']).toContain(a.uLayer)
    }
  })

  it('resolves every PathAtlas link, and every technique is part of a method', () => {
    for (const a of imp.added) for (const l of a.links) expect(byId.has(l.to), `${a.id} → ${l.to}`).toBe(true)
    const techs = imp.added.filter((a) => a.layer === 'PathAtlas techniques')
    expect(techs.length).toBeGreaterThan(100)
    for (const t of techs) {
      const m = t.links.filter((l) => l.type === 'part-of').map((l) => byId.get(l.to)!)
      expect(m.length, t.id).toBeGreaterThan(0)
      for (const x of m) expect(x.uLayer).toBe('Method')
    }
    expect(techs.some((t) => t.links.some((l) => l.type === 'supports' && byId.get(l.to)?.layer === 'PathAtlas frameworks'))).toBe(true)
  })

  it('does not duplicate a name the Wellness catalogue already has: it links to that AKP', () => {
    const names = new Set(off.filter((a) => a.uFunction === 'Wellness' && a.kind === 'strategy').map((a) => a.name.toLowerCase()))
    for (const a of imp.added.filter((x) => x.uFunction === 'Wellness')) expect(names.has(a.name.toLowerCase()), a.name).toBe(false)
    for (const [, id] of imp.reused) expect(off.some((a) => a.id === id)).toBe(true)
  })

  it('keeps the drafted Brand AKPs and marks the covered ones superseded draft', () => {
    expect(on.filter((a) => a.family === 'brand' && !a.id.startsWith('BR-WB-')).length).toBe(400)
    const sup = on.filter((a) => a.status === 'superseded draft')
    expect(sup.length).toBe(imp.superseded.size)
    for (const a of sup) for (const id of a.supersededBy ?? []) expect(byId.get(id)?.id.startsWith('BR-WB-')).toBe(true)
  })

  it('records the copy paste sheet as the script_to_marketing pipeline, not as AKPs', () => {
    expect(SCRIPT_TO_MARKETING.type).toBe('script_to_marketing')
    expect(SCRIPT_TO_MARKETING.cods.length).toBe(4)
    expect(on.some((a) => a.source.includes('copy  paste'))).toBe(false)
  })

  it('keeps the imported universal fields through the admin edits overlay (what the page reads)', () => {
    const view = applyAkpEdits(on, [])
    const a = view.find((x) => x.id === 'BR-WB-MMK1')!
    expect([a.uId, a.uDimension, a.uSub, a.uLayer]).toEqual(['MK-MEC-001', 'Channels', 'Marketing Mechanics', 'Mechanism'])
    for (const s of brandPipeline(view)) expect(s.ids.length, s.media).toBeGreaterThan(0)
  })

  it('feeds every Brand media step from the import, and Wellness from its own AKPs', () => {
    for (const s of brandPipeline(on)) expect(s.ids.length, s.media).toBeGreaterThan(0)
    for (const s of wellnessPipeline(on)) expect(s.ids.length, s.media).toBeGreaterThan(0)
  })

  it('builds the tree with counts that add up, flag on and off', () => {
    for (const list of [off, on]) {
      const t = akpTree(list)
      expect(t.map((f) => f.name)).toEqual(UNIVERSAL_FUNCTIONS)
      expect(t.reduce((n, f) => n + f.n, 0)).toBe(list.length)
      for (const f of t) {
        expect(f.dims.reduce((n, d) => n + d.n, 0)).toBe(f.n)
        for (const d of f.dims) expect(d.layers.reduce((n, l) => n + l.ids.length, 0)).toBe(d.n)
      }
    }
  })

  it('moves Path steps 5–7 only with the flag on', () => {
    const before = CASCADE.filter((c) => [5, 6, 7].includes(c.n)).map((c) => c.state)
    expect(cascadeFor(false)).toBe(CASCADE)
    const after = cascadeFor(true).filter((c) => [5, 6, 7].includes(c.n)).map((c) => c.state)
    expect(before).toEqual(['partial', 'missing', 'missing'])
    expect(after).toEqual(['exists', 'partial', 'exists'])
  })
})
