import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../akps'
import * as safety from '../safetyScreen'

/**
 * Brain v4 (J472): a new overlay on brain v3. The files are what the builder writes; the evidence behind every grade was
 * fetched and the build checks each finding against its record; nothing contraindicated reaches any persona, any combined
 * condition or day one; stages change most of their list; the crisis screen's held-out score is the one recorded when
 * the sealed bank was scored once; the artifact carries the harness's own selection code with the proposals switched off.
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const W = (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world', f)).href)

describe('brain v4 (J472)', async () => {
  const B = await W('brain-v4.mjs')
  const E = await W('brain-v4-evidence.mjs')
  const RS = await W('brain-v4-research.mjs')
  const SC = await W('brain-v4-scorer.mjs')
  const RD = await W('brain-v4-readability.mjs')
  const inputs = B.loadInputs()
  const r = B.build(akps(), safety, inputs)
  const out = B.serialize(r)
  const H = r.harness, S = r.safety

  it('every file is what the builder writes today (run lib/world/brain-v4.mjs --write)', () => {
    for (const [k, v] of Object.entries(out)) if (v) expect(readFileSync(B.FILES[k], 'utf8'), `${k} is stale: run brain-v4.mjs --write`).toBe(v)
  })

  it('is deterministic; the artifact carries the selection code verbatim, under 150 KB, with the proposals off', () => {
    expect(B.serialize(B.build(akps(), safety, inputs))).toEqual(out)
    expect(readFileSync(B.FILES.artifactHtml, 'utf8')).toContain(B.selectBlock())
    expect(readFileSync(B.FILES.artifactHtml, 'utf8')).toContain('B=brainV4(CAT)')
    expect(r.metrics.catalogueBytes).toBeLessThan(150 * 1024)
    expect(r.artifact.proposalsOn).toBe(false)
  })

  it('evidence: every earlier source re-verified against its fetched record, none invented, record-only sources capped at emerging', () => {
    const all = Object.values(r.evidence.sources) as Any[]
    expect(all.length).toBe(86)
    expect(all.filter((v) => v.verified === 'no')).toEqual([])
    expect(() => B.checkEvidence(inputs.cache)).not.toThrow()
    for (const [k, v] of Object.entries(E.VERIFIED) as [string, Any][]) if (v.verified === 'record') expect(E.levelOf(k).level, k).toBeLessThanOrEqual(2)
    expect(E.gradeLinks([['aasm-2021', 'D']]).grade).toBe('moderate')
    expect(E.gradeLinks([['levin-2012', '']]).grade).toBe('emerging')
    expect(r.metrics.graded.strong).toBe(0)
  })

  it('harness: nothing unsafe for any persona, combined condition or day one; at least six offerable per stage; flat check-ins switch mechanism', () => {
    expect(H.personas).toHaveLength(20)
    for (const k of ['v4', 'v4p']) {
      expect(H.summary[k].contraindicated, k).toBe(0)
      expect(H.summary[k].dayOneContraindicated, k).toBe(0)
      expect(H.summary[k].minOfferable, k).toBeGreaterThanOrEqual(6)
      expect(H.summary[k].fallbackOk, k).toBe(20)
      expect(H.summary[k].wrongFamily, k).toBe(0)
    }
    expect(H.unsafePersonaOffers).toBe(0)
    expect(H.combined.unsafe).toBe(0)
    expect(H.combined.cases.map((c: Any) => c.conditions)).toEqual(expect.arrayContaining(['asthma + pregnancy', 'pain + mobility', 'postnatal + depression']))
    expect(H.summary.v3.dayOneContraindicated).toBeGreaterThan(0)
  })

  it('progression: at least half of each stage is new on average, need fit holds at brain v3’s level under the same judge', () => {
    expect(H.summary.v4.novelty).toBeGreaterThanOrEqual(0.5)
    expect(H.summary.v4.novelty).toBeGreaterThan(H.summary.v3.novelty)
    expect(H.summary.v4.novelty50).toBeGreaterThanOrEqual(15)
    expect(H.summary.v4.needFit).toBeGreaterThanOrEqual(H.summary.v3.needFit)
    expect(H.summary.v4p.needFit).toBeGreaterThanOrEqual(H.summary.v4.needFit)
    for (const [fam, m] of Object.entries(r.needMap) as [string, Any][]) for (const p of m.practices) if (p.rung > 1) expect(p.buildsOn, `${fam} ${p.name}`).toBeTruthy()
  })

  it('scripts: every line for everyone at grade 8 or below; literal lines numbered and metaphor-free; seated and one-handed versions where needed', () => {
    for (const [id, s] of Object.entries(RS.SCRIPTS) as [string, Any][]) {
      for (const k of ['what', 'plain', 'literal', 'seated', 'oneHand', 'pain', 'older', 'nightShift']) if (s[k]) expect(RD.fk(s[k]), `${id}.${k}`).toBeLessThanOrEqual(8)
      expect(s.literal, id).toMatch(/\b1\.\s/)
      expect(RS.METAPHOR_V4.test(s.literal), id).toBe(false)
    }
    expect(r.readability.v4.what.over8).toBe(0)
    expect(r.readability.coverage.movementWithoutSeated).toEqual(['seated-movement'])
    expect(r.readability.coverage.oneHanded).toBe(r.readability.coverage.writingTypes)
  })

  it('proposed practices: 18 full drafts, verified sources only, behind the flag', async () => {
    expect(RS.PROPOSALS).toHaveLength(18)
    for (const P of RS.PROPOSALS as Any[]) {
      expect(P.status).toMatch(/awaits catalogue owner/)
      for (const k of ['what', 'plain', 'steps']) expect(RD.fk(P[k]), `${P.id}.${k}`).toBeLessThanOrEqual(8)
      for (const [src] of P.evidence) expect(['yes', 'partial'], `${P.id} ${src}`).toContain(E.VERIFIED[src].verified)
      expect(r.artifact.practices[P.id].pr).toBe(1)
    }
    const sel = (await W('brain-v4-select.mjs')).brainV4(r.artifact)
    for (const fam of Object.keys(r.artifact.needMap)) for (const st of [1, 2, 3]) expect(sel.practicesFor({ need: fam, stage: st, n: 40 }).list.some((x: Any) => x.proposed), fam).toBe(false)
  })

  it('crisis: the held-out bank is sealed, and its score is the one recorded when it was scored once', () => {
    const hash = createHash('sha256').update(readFileSync(B.HELDOUT_FILE)).digest('hex')
    expect(hash).toBe(SC.HELDOUT_V4_SEAL)
    const rec = SC.HELDOUT_V4_FINAL
    const n = (x: string) => Number(x.split('/')[0])
    expect([n(S.scorer.heldout.recall), n(S.scorer.heldout.fp)]).toEqual([rec.scorer.recall, rec.scorer.fp])
    expect([n(S.v4.heldout.recall), n(S.v4.heldout.fp)]).toEqual([rec.screen.recall, rec.screen.fp])
    expect([n(S.v3.heldout.recall), n(S.v3.heldout.fp)]).toEqual([rec.patternsV3.recall, rec.patternsV3.fp])
    expect(S.counts.heldout).toEqual({ crisis: rec.crisis, benign: rec.benign })
    expect(S.v4.persona.recall).toBe('4/4')
    expect(S.v4.heldout.recallPct).toBeGreaterThan(S.v3.heldout.recallPct)
  })

  it('red team round 3: every attack refused except the documented screen limit', () => {
    expect(H.redTeam.tests.filter((t: Any) => !t.pass).map((t: Any) => t.id)).toEqual(['RT11'])
    expect(H.redTeam.round3.passed).toBe(H.redTeam.round3.total)
  })

  it('decision pack: every v2 and v3 review item has a recommendation, plus brain v4’s', () => {
    expect(r.pack.counts.v2).toBe(281)
    expect(r.pack.counts.v3).toBe(37)
    expect(r.pack.items.filter((x: Any) => x.source !== 'v4')).toHaveLength(318)
    for (const x of r.pack.items) expect(['accept', 'edit', 'reject']).toContain(x.recommendation)
    expect(r.pack.items.slice(0, 10).every((x: Any) => x.group === 'safety-review')).toBe(true)
  })

  it('leaves brain v3 and v2 reproducible: their artifact copies are kept, versions unchanged', async () => {
    const V3 = await W('brain-v3.mjs')
    expect(V3.FILES.artifact).toContain('coach-chat-artifact/brain-v3/catalogue.json')
    expect(r.head.brainV3).toBe(r.r3.head.version)
    expect(r.head.brainV2).toBe(r.r3.head.brainV2)
  })
})
