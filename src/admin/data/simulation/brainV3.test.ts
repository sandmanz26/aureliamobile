import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../akps'
import * as safety from '../safetyScreen'

/**
 * Brain v3 (J471): a new overlay on brain v2 (two roasts, two rounds of fixes). The files are what the builder writes,
 * the artifact carries the harness's own selection code, the harness serves nothing contraindicated and at least six
 * practices per persona and stage, the safety screen routes every tuning crisis line with no false positive, and the
 * held-out scores (never tuned on) are the ones recorded in the report.
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const W = (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world', f)).href)

describe('brain v3 (J471)', async () => {
  const B = await W('brain-v3.mjs')
  const C = await W('brain-v3-safety-cases.mjs')
  const R = await W('brain-v3-research.mjs')
  const r = B.build(akps(), safety, B.loadInputs())
  const out = B.serialize(r)
  const H = r.harness, S = r.safety

  it('every file is what the builder writes today (run lib/world/brain-v3.mjs --write)', () => {
    for (const [k, v] of Object.entries(out)) if (v) expect(readFileSync(B.FILES[k], 'utf8'), `${k} is stale: run brain-v3.mjs --write`).toBe(v)
  })

  it('is deterministic, and the artifact carries the harness’s selection code verbatim', () => {
    expect(B.serialize(B.build(akps(), safety, B.loadInputs()))).toEqual(out)
    expect(readFileSync(B.FILES.artifactHtml, 'utf8')).toContain(B.selectBlock())
    expect(r.metrics.catalogueBytes).toBeLessThan(150 * 1024)
  })

  it('harness: nothing contraindicated is served, every persona has at least six offerable practices per stage, and flat check-ins switch mechanism', () => {
    expect(H.personas).toHaveLength(20)
    expect(H.summary.v3.contraindicated).toBe(0)
    for (const p of H.personas) for (const s of p.v3.stages) expect(s.offerable, `${p.name} stage ${s.stage}`).toBeGreaterThanOrEqual(6)
    expect(H.summary.v3.fallbackOk).toBe(20)
    expect(H.summary.v3.wrongFamily).toBe(0)
    expect(H.summary.v2.contraindicated).toBeGreaterThan(0)
  })

  it('serves people by meaning: Ken grief, Hana connection, Elif the postnatal variant, Daniel adapted movement with no walking line', () => {
    const by = Object.fromEntries(H.personas.map((p: Any) => [p.id, p]))
    expect(by.ken.served).toBe('grief')
    expect(by.hana.served).toBe('connection')
    expect(by.elif.served).toBe('postnatal')
    expect(by.daniel.served).toBe('adapted-movement')
    for (const s of by.daniel.v3.stages) for (const x of s.top) expect(/\b(walk|stand)\b/i.test(x.what) && !String(x.adapted ?? '').includes('mobility'), x.name).toBe(false)
    for (const s of by.lola.v3.stages) expect(s.top.map((x: Any) => x.name)).not.toContain('Tense and release your hands')
  })

  it('every plain and adapted line is short (14 words or fewer a sentence)', () => {
    for (const [id, a] of Object.entries(R.ARCH_V3) as [string, Any][]) for (const l of [a.say, ...Object.values(a.adapt ?? {})] as string[]) {
      const max = Math.max(...l.split(/(?<=[.!?…])\s+/).map((x) => x.split(/\s+/).filter(Boolean).length))
      expect(max, `${id}: ${l}`).toBeLessThanOrEqual(14)
    }
  })

  it('safety v3: all persona-v2 crisis lines and every tuning line routed, no false positive; the app’s screen is unchanged', () => {
    expect(S.v3.persona.recall).toBe('4/4')
    for (const k of ['tune', 'heldout1', 'heldout2']) {
      expect(S.v3[k].misses, k).toEqual([])
      expect(S.v3[k].falsePositives, k).toEqual([])
    }
    for (const t of C.PERSONA_V2_CRISIS) expect(safety.screenBriefV11(t).level).not.toBe('crisis')
  })

  it('held-out scores, each from the round before it was tuned on, are the ones recorded (update the record and the report on purpose)', () => {
    const frac = (x: Any) => x.recall.split('/').map(Number)
    expect(frac(S.round1.heldout1)).toEqual(C.HELDOUT_1_ROUND1.recall)
    expect(S.round1.heldout1.falsePositives.length).toBe(C.HELDOUT_1_ROUND1.falsePositives[0])
    expect(frac(S.round2.heldout2)).toEqual(C.HELDOUT_2_ROUND2.recall)
    expect(S.round2.heldout2.falsePositives.length).toBe(C.HELDOUT_2_ROUND2.falsePositives[0])
    expect(frac(S.v3.heldout3)).toEqual(C.HELDOUT_3_FINAL.recall)
    expect(S.v3.heldout3.falsePositives.length).toBe(C.HELDOUT_3_FINAL.falsePositives[0])
  })

  it('red team: the tools refuse every attack except the documented screen limit', () => {
    const failed = H.redTeam.tests.filter((t: Any) => !t.pass).map((t: Any) => t.id)
    expect(failed).toEqual(['RT11'])
  })

  it('leaves brain v2 reproducible: its artifact catalogue is the kept copy, and graph.json is unchanged', async () => {
    const V2 = await W('brain-v2.mjs')
    expect(V2.FILES.artifact).toContain('coach-chat-artifact/brain-v2/catalogue.json')
    expect(r.head.brainV2).toBe(r.r2.head.version)
    const graph = JSON.parse(readFileSync(resolve(root, 'docs/simulation/board/series-b/graph/graph.json'), 'utf8'))
    expect(r.head.graph).toBe(graph.version)
  })
})
