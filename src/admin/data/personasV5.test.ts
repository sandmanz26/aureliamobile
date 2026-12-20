import { describe, expect, it } from 'vitest'
import { audienceClusters } from './audienceCnn'
import { generatePersonasV4 } from './personasV4'
import {
  CLUSTER_CAP, PERSONA_COUNT_V5, QUESTIONS, SEED_V5, TYPE_PROFILES, allocation, clusterFlips, emptyFields,
  generatePersonasV5, matchingTypes, metricsV4, metricsV5, placeType, summaryV5, type Answers,
} from './personasV5'

describe('persona set v5', () => {
  const ps = generatePersonasV5()

  it('is deterministic', () => {
    const again = generatePersonasV5(SEED_V5 + 0)
    expect(JSON.stringify(generatePersonasV5(SEED_V5 + 1).slice(0, 3))).not.toBe(JSON.stringify(ps.slice(0, 3)))
    expect(JSON.stringify(again)).toBe(JSON.stringify(ps))
  })

  it('has 1,000 people and leaves v4 untouched', () => {
    expect(ps).toHaveLength(PERSONA_COUNT_V5)
    expect(new Set(ps.map((p) => p.id)).size).toBe(PERSONA_COUNT_V5)
    expect(generatePersonasV4()).toHaveLength(1000)
  })

  it('allocates every cluster at least one person, none above the cap, 1,000 in all', () => {
    const al = allocation()
    expect(al).toHaveLength(audienceClusters().length)
    expect(al.reduce((n, a) => n + a.people, 0)).toBe(PERSONA_COUNT_V5)
    for (const a of al) {
      expect(a.people).toBeGreaterThanOrEqual(1)
      expect(a.people).toBeLessThanOrEqual(CLUSTER_CAP)
    }
  })

  it('distribution matches the allocation, cluster by cluster', () => {
    const count = new Map<string, number>()
    for (const p of ps) count.set(p.cluster.name, (count.get(p.cluster.name) ?? 0) + 1)
    for (const a of allocation()) expect(count.get(a.cluster.name) ?? 0).toBe(a.people)
    const s = summaryV5()
    expect(s.covered).toBe(s.clusters)
    expect(s.bySegment.reduce((n, [, k]) => n + k, 0)).toBe(PERSONA_COUNT_V5)
  })

  it('has a profile for every type his clusters use, and no two profiles alike', () => {
    for (const c of audienceClusters()) expect(TYPE_PROFILES[c.type], c.type).toBeDefined()
    const keys = Object.values(TYPE_PROFILES).map((p) => JSON.stringify(p))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('round-trips: his onboarding questions, answered, place every person in their own cluster type', () => {
    const wrong = ps.filter((p) => placeType(p.answers) !== p.cluster.type)
    expect(wrong.map((p) => `${p.id} ${p.cluster.type}`)).toEqual([])
    for (const p of ps) for (const q of QUESTIONS) expect(q.options).toContain(p.answers[q.id])
  })

  it('places answers that fit two profiles in the type higher on the priority list', () => {
    const a = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[0]])) as Answers
    Object.assign(a, { O004: 'High', O014: 'Stress relief', O011: 'Well balanced', O009: 'No', O010: 'None' })
    expect(matchingTypes(a)).toEqual(expect.arrayContaining(['Stress Levels', 'Search History']))
    expect(placeType(a)).toBe('Stress Levels')
  })

  it('has no empty required field', () => {
    expect(ps.filter((p) => emptyFields(p).length).map((p) => `${p.id}: ${emptyFields(p).join(', ')}`)).toEqual([])
  })

  it('keeps his states where he has them and marks drafted ones ours', () => {
    for (const p of ps) {
      const c = audienceClusters().find((x) => x.name === p.cluster.name)!
      expect(p.statesFrom).toBe(c.states.length ? 'his' : 'ours')
      for (const s of p.states) expect(s.provenance).toBe(p.statesFrom)
    }
    expect(summaryV5().hisStates).toBe(audienceClusters().filter((c) => c.states.length).length)
  })

  it('keeps both ids of a repeated cluster name and uses each', () => {
    const dup = audienceClusters().find((c) => c.ids.length > 1 && allocation().find((a) => a.cluster === c)!.people > 1)!
    const used = new Set(ps.filter((p) => p.cluster.name === dup.name).map((p) => p.cluster.sheetId))
    expect(used.size).toBeGreaterThan(1)
  })

  it('gives every cluster a primary StateFlip, marking the fallbacks', () => {
    for (const c of audienceClusters()) {
      const f = clusterFlips().get(c.name)!
      expect(f.primary.id).toMatch(/^SF-/)
      if (f.primary.how === 'fallback') expect(f.primary.area).toBe(c.ours.dimension)
    }
    for (const p of ps) expect(p.provenance.primary).toBe(p.primary.how === 'fallback' ? 'ours' : 'computed')
  })

  it('reads the business segment from the cluster mapping', () => {
    for (const p of ps) expect(p.buyer.business).toBe(audienceClusters().find((c) => c.name === p.cluster.name)!.ours.business)
  })

  it('compares v4 and v5 on the same metrics', () => {
    const a = metricsV4()
    const b = metricsV5()
    expect(Object.keys(a).sort()).toEqual(Object.keys(b).sort())
    expect(b.groups.covered).toBe(b.groups.of)
    expect([...b.business!.values()].reduce((x, y) => x + y, 0)).toBe(1000)
    expect(b.hisShare + b.oursShare).toBeLessThanOrEqual(1)
  })
})
