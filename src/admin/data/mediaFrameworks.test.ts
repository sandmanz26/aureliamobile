import { describe, expect, it } from 'vitest'
import { baseAkps } from './akps'
import { chaptersFor, SLEEP_FLIP_ID } from './chapters'
import { CASCADE } from './sessionBuilder'
import {
  ASSEMBLY, PRODUCED_MEDIA, assemblyTimeline, builderStages, exampleBrief, frameworkSummary, mediaFramework, supplierRequests,
} from './mediaFrameworks'

describe('Media production frameworks (U185)', () => {
  it('every media framework has at least 5 steps, each with inputs, output and a quality check', () => {
    for (const purpose of ['wellness', 'brand'] as const)
      for (const m of PRODUCED_MEDIA) {
        const f = mediaFramework(m, purpose)
        expect(f.steps.length, m).toBeGreaterThanOrEqual(5)
        for (const s of f.steps) {
          expect(s.inputs.length, s.id).toBeGreaterThan(0)
          expect(s.output, s.id).not.toBe('')
          expect(s.qualityCheck, s.id).not.toBe('')
        }
        expect(f.steps.filter((s) => s.callsSupplier).length).toBe(1)
      }
  })
  it('is honest: nothing exists, partial only where AKPs or app pieces exist', () => {
    const s = frameworkSummary()
    expect(s.exists).toBe(0)
    for (const m of PRODUCED_MEDIA) for (const st of mediaFramework(m).steps) if (st.state === 'partial') expect(st.akps > 0 || !!st.today).toBe(true)
    expect(s.akps).toBeGreaterThan(0)
  })
  it('the sleep chapter 7 brief references existing AKP uIds and costs what chapters.ts says', () => {
    const b = exampleBrief()
    const ch = chaptersFor(SLEEP_FLIP_ID)[6]
    expect(b.chapterId).toBe(ch.id)
    const uIds = new Set(baseAkps().map((a) => a.uId))
    const ids = Object.values(b.layers).flatMap((l) => l.akps.map((a) => a.uId))
    expect(ids.length).toBeGreaterThan(0)
    for (const u of ids) expect(uIds.has(u), u).toBe(true)
    expect(b.cost.totalUsd).toBeCloseTo(ch.totalCost, 10)
    expect(b.timeline.at(-1)!.endS).toBe(ch.minutes * 60)
  })
  it('fans out one request per enabled media and assembles a full-length timeline', () => {
    const b = exampleBrief()
    expect(supplierRequests(b).map((r) => r.media)).toEqual(['script', 'voice', 'music', 'image'])
    const t = assemblyTimeline(b)
    expect(Math.max(...t.map((c) => c.endS))).toBe(b.durationS)
    expect(ASSEMBLY.length).toBeGreaterThanOrEqual(5)
  })
  it('flag off leaves the session builder at its 16 steps in three stages', () => {
    expect(builderStages(false)).toEqual(['META', 'PATH', 'SCRIPT'])
    expect(builderStages(true)).toHaveLength(8)
    expect(CASCADE).toHaveLength(16)
  })
})
