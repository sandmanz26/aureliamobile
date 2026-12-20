import { describe, expect, it } from 'vitest'
import { baseAkps } from '../../data/akps'
import { nameOk } from '../../data/akpUniversal'

// Snapshot the live catalogue BEFORE the shadow module is imported or run.
const before = JSON.stringify(baseAkps())
const beforeIds = baseAkps().map((a) => `${a.uId}\t${a.name}`)

describe('universal naming v2 (shadow of the live catalogue)', async () => {
  const { namingV2, namingSummary, nameCandidates } = await import('./namingV2')
  const { brokenRules, shortWords, clean } = await import('./nameRules')
  const rows = namingV2()
  const live = baseAkps()

  it('leaves the live catalogue byte-identical (uIds, names, every field)', () => {
    namingSummary(rows)
    expect(JSON.stringify(baseAkps())).toBe(before)
    expect(baseAkps().map((a) => `${a.uId}\t${a.name}`)).toEqual(beforeIds)
  })

  it('maps every live AKP exactly once, same count as live (4,058)', () => {
    expect(rows.length).toBe(live.length)
    expect(rows.length).toBe(4058)
    const ids = rows.map((r) => r.uId)
    expect(new Set(ids).size).toBe(ids.length)
    expect([...ids].sort()).toEqual(live.map((a) => a.uId!).sort())
  })

  it('has no collisions in v2 ids', () => {
    const v2 = rows.map((r) => r.v2Id)
    expect(new Set(v2).size).toBe(v2.length)
  })

  it('keeps Business at 304 and puts each in one of the 18 dimensions', () => {
    const biz = rows.filter((r) => r.uFunction === 'Business')
    expect(biz.length).toBe(304)
    expect(biz.length).toBe(live.filter((a) => a.uFunction === 'Business').length)
    expect(new Set(biz.map((r) => r.v2Dimension)).size).toBeLessThanOrEqual(18)
    for (const r of biz) expect(r.v2Id).toMatch(/^BZ-[A-Z]{3}-[A-Z]{3}-\d{3}$/)
  })

  it('leaves Product, Brand and Analysis ids unchanged; changes every Wellness and Business id', () => {
    for (const r of rows) {
      if (r.uFunction === 'Product' || r.uFunction === 'Brand' || r.uFunction === 'Analysis') expect(r.v2Id).toBe(r.uId)
      else expect(r.v2Id).not.toBe(r.uId)
      expect(r.v2Id.startsWith(r.uId.slice(0, 2))).toBe(true)
    }
  })

  it('gives every fixed name ≤ 4 words, no broken rule, not empty, unique in its dimension', () => {
    const fixed = rows.filter((r) => r.nameFixed)
    expect(fixed.length).toBeGreaterThan(900)
    for (const r of fixed) {
      expect(r.v2Name.trim()).not.toBe('')
      expect(nameOk(r.v2Name)).toBe(true)
      expect(brokenRules(r.v2Name)).toEqual([])
      expect(r.legacyName).toBe(r.name)
    }
    const seen = new Set<string>()
    for (const r of rows) {
      const k = `${r.uFunction}|${r.v2Dimension}|${r.v2Name.toLowerCase()}`
      expect(seen.has(k), k).toBe(false)
      seen.add(k)
    }
  })

  it('fixes every name over 4 words and leaves names that keep the rules alone', () => {
    for (const r of rows) {
      if (!nameOk(r.name)) expect(r.nameFixed).toBe(true)
      if (!r.rulesBroken.length) expect(r.v2Name).toBe(r.name)
    }
  })

  it('is deterministic', () => {
    const again = namingV2([...baseAkps()])
    expect(again.map((r) => `${r.v2Id}|${r.v2Name}`)).toEqual(rows.map((r) => `${r.v2Id}|${r.v2Name}`))
  })

  it('shortens by the documented rules', () => {
    expect(shortWords('Coherent breathing at 5.5 breaths a minute', 4)).toEqual(['Coherent', 'breathing'])
    expect(clean('Hope (Cognitive / emotional levers)').main).toBe('Hope')
    expect(clean('Racing thoughts → calm').main).toBe('Racing thoughts to calm')
    expect(nameCandidates({ name: 'Employer wellbeing benefit: referral play', family: 'business', layer: 'Channel × stage play' }).tries[0]).toEqual(['Employer', 'wellbeing', 'benefit', 'referral'])
    expect(nameCandidates({ name: 'Racing thoughts at night → mental stillness', family: 'goal', layer: 'StateFlip' }).tries[0]).toEqual(['Racing', 'thoughts', 'to', 'stillness'])
  })
})
