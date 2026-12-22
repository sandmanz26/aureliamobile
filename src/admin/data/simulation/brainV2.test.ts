import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../akps'
import * as safety from '../safetyScreen'

/**
 * Brain v2 (J468): an overlay that classifies the 1,147 script practices by meaning and ranks them per need. The files
 * are what the builder writes today, it is deterministic, it never serves a business term or a contraindicated practice,
 * and it leaves graph.json (what runs 1st–8th read) alone.
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const lib = async (): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world/brain-v2.mjs')).href)

describe('brain v2 (J468)', async () => {
  const B = await lib()
  const r = B.build(akps(), safety, B.loadInputs())
  const out = B.serialize(r)

  it('every file is what the builder writes today (run lib/world/brain-v2.mjs --write)', () => {
    for (const [k, v] of Object.entries(out)) expect(readFileSync(B.FILES[k], 'utf8'), `${k} is stale: run brain-v2.mjs --write`).toBe(v)
  })

  it('is deterministic and classifies all 1,147 script practices into the four types', () => {
    expect(B.serialize(B.build(akps(), safety, B.loadInputs()))).toEqual(out)
    const c = r.metrics.classification
    expect(c.practice + c.concept + c.nonWellness + c.duplicate).toBe(1147)
    expect(r.practices.every((p: Any) => ['practice', 'concept', 'non-wellness', 'duplicate'].includes(p.type) && p.rule)).toBe(true)
  })

  it('every offered practice has a plain line, an evidence grade, minutes and a need; no business term is ever offered', () => {
    const served = r.practices.filter((p: Any) => p.servable)
    expect(served.length).toBeGreaterThan(200)
    for (const p of served) {
      expect(p.type).toBe('practice')
      expect(p.kind).toBe('self-guided')
      expect(p.line && p.plain && p.evidence && p.minutes > 0, p.id).toBeTruthy()
      expect(Object.keys(p.needs).length).toBeGreaterThan(0)
    }
    const P = new Map(r.practices.map((p: Any) => [p.id, p]))
    for (const [fam, m] of Object.entries(r.needMap.needs) as [string, Any][]) {
      expect(m.practices.length, fam).toBeGreaterThanOrEqual(5)
      expect(m.practices.every((x: Any) => (P.get(x.id) as Any).servable && (P.get(x.id) as Any).type !== 'non-wellness'), fam).toBe(true)
    }
    expect(r.metrics.allFlips.after.nonWellness).toBe(0)
    expect(r.metrics.allFlips.after.notAPractice).toBe(0)
  })

  it('fixes the named problems: no Call to Action, Goal Setting or Feedback Mechanism for low mood; no Three good things for sleep', () => {
    const ids = (need: string) => r.needMap.needs[need].practices.map((x: Any) => x.id)
    for (const id of ['WS-F8', 'WS-F16', 'WS-F15']) expect(ids('low-mood')).not.toContain(id)
    expect(ids('sleep')).not.toContain('WS-TQ016')
    expect(ids('low-mood')).toContain('WS-TQ016')
    expect(r.needMap.needs['low-mood'].offer[0]).toBe('WS-TQ040')
    expect(r.needMap.needs.sleep.offer[0]).toBe('WS-TQ031')
  })

  it('maps all 125 StateFlips to a need family, and the artifact catalogue offers practices for each', () => {
    expect(Object.keys(r.needMap.flipFamily)).toHaveLength(125)
    for (const f of r.artifact.stateflips) expect(r.artifact.needMap[f.family]?.length, f.id).toBeGreaterThanOrEqual(5)
  })

  it('contraindications reuse safetyScreen.ts and a named condition removes every practice it rules out', () => {
    const asthmaByRule = r.practices.filter((p: Any) => p.contra.some((c: Any) => c.condition === 'asthma' && c.source.startsWith('rule')))
    expect(asthmaByRule.every((p: Any) => safety.CONTRA_RULES.asthma.test(`${p.name} ${p.catalogue.description}`))).toBe(true)
    for (const x of r.metrics.perNeed) for (const v of Object.values(x.after.contraindicatedWhenDeclared)) expect(v).toBe(0)
    for (const p of Object.values(r.artifact.practices) as Any[]) expect(Array.isArray(p.c)).toBe(true)
  })

  it('leaves what runs 1st–8th read untouched: graph.json is the version the quality audit recorded', () => {
    const graph = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/graph.json'), 'utf8'))
    const quality = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/quality.json'), 'utf8'))
    expect(r.head.graph).toBe(graph.version)
    expect(quality.graph).toBe(graph.version)
  })
})
