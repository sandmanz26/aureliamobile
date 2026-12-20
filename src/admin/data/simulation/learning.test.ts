import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { mean } from '../../../brain/akpWeights'
import { SUPPORT_SHARE, learnRun, leadCredit, responsiveness, chapterCredit } from './learningLoop'
import { NO_BLOCK, beatsRandom, causalNetwork, committedRun, meanLeadResponse, paired, pickStats, quantile, rankRows, runStats, seedBand, signTest, toWeights, type VariantFile } from './learning'
import type { SimData } from './simulation'

const d = JSON.parse(readFileSync(resolve(__dirname, 'seriesB-iteration1.json'), 'utf8')) as SimData
const v = JSON.parse(readFileSync(resolve(__dirname, 'seriesB-iteration1-variant.json'), 'utf8')) as VariantFile

describe('the pipelined evaluation loop (U308)', () => {
  it('credits a chapter with the goal-score points of its moments, predicted from the past only', () => {
    const p = d.personas[0]
    const c1 = chapterCredit(p, 1)
    expect(c1.moments).toBeGreaterThan(0)
    expect(c1.lead?.id).toBeTruthy()
    expect(c1.agents.length).toBe(c1.moments)
    // a later chapter's outcome never changes an earlier chapter's credit
    const changed = structuredClone(p)
    for (const e of changed.chapters[3].log) if (e.reply && e.reply.kind !== 'n/a') e.reply.kind = 'none'
    expect(chapterCredit(changed, 1)).toEqual(c1)
  })

  it('learns over the committed run: weights move, the trace has one step per scored chapter', () => {
    const L = learnRun(d.personas)
    expect(L.trace.length).toBeGreaterThan(50)
    expect(L.akps.all().some((w) => mean(w) !== 0.5)).toBe(true)
    expect(L.agents.all().map((w) => w.id)).toContain('Front coach')
  })

  it('the responsiveness assumption stays in −1…+1 and is half shared', () => {
    expect(responsiveness(1, 1)).toBe(1)
    expect(responsiveness(0, 0)).toBe(-1)
    expect(responsiveness(0.5, 0.5)).toBe(0)
    for (const t of Object.values(v.assumption.table)) for (const r of Object.values(t)) expect(Math.abs(r)).toBeLessThanOrEqual(1)
  })
})

describe('the learned-weights variant against its control (U308)', () => {
  it('the null check holds: under the committed reality nothing can differ', () => {
    expect(v.nullCheck.same).toBe(10)
    expect(v.nullCheck.of).toBe(10)
  })

  it('same people in the same order in both arms; only the variant records choices', () => {
    expect(v.control.personas.map((p) => p.id)).toEqual(d.personas.map((p) => p.id))
    expect(v.variant.personas.map((p) => p.id)).toEqual(d.personas.map((p) => p.id))
    expect(v.control.personas.some((p) => p.chapters.some((c) => c.choice))).toBe(false)
    expect(v.variant.personas.some((p) => p.chapters.some((c) => c.choice?.cands.length))).toBe(true)
  })

  it('the stored weights are what the shared loop learns from the stored chapters', () => {
    for (const arm of [v.control, v.variant]) {
      const L = learnRun(arm.personas as never)
      const re = new Map(L.akps.all().map((w) => [w.id, mean(w)]))
      // a candidate the variant looked at but never credited stays at the prior (0.5) and is absent from a re-learn
      for (const w of arm.weights.akps) expect(re.get(w.id) ?? 0.5, w.id).toBe(mean(w))
      expect(L.trace.length).toBe(arm.trace.length)
    }
  })

  it('measures each run: outcomes, goal, density, velocity', () => {
    const base = runStats(committedRun(d))
    expect(base.outcomes).toEqual({ flip: 2, care: 4, drop: 4 })
    expect(base.goal).toBeCloseTo(-2.06, 1) // J423: −24.53 → −2.06 (natural coach turns: fewer questions, so fewer unanswered moments)
    for (const arm of [v.control, v.variant]) {
      const s = runStats(arm)
      expect(s.outcomes.flip + s.outcomes.care + s.outcomes.drop).toBe(10)
      expect(s.velocity.steps).toBe(arm.trace.length)
      expect(s.people).toHaveLength(10)
      expect(s.density.perDollar).not.toBeNull()
    }
  })

  it('grades the choices with the hidden table only on the board', () => {
    const ps = pickStats(v.variant, v.assumption.table)
    expect(ps.choices).toBeGreaterThan(0)
    expect(ps.best).toBeGreaterThanOrEqual(ps.chosen)
    expect(ps.randomTopShare).toBeGreaterThan(0)
    expect(pickStats(v.control, v.assumption.table).choices).toBe(0)
    expect(typeof meanLeadResponse(v.control, v.assumption.table)).toBe('number')
  })

  it('ranks and draws the causal network from learned weights', () => {
    const rows = rankRows(toWeights(v.variant.weights.akps, 'akp'))
    expect(rows[0].rank).toBe(1)
    for (let i = 1; i < rows.length; i++) expect(rows[i].weight).toBeLessThanOrEqual(rows[i - 1].weight)
    const net = causalNetwork(d.personas, committedRun(d).learnt.akps.all())
    expect(net.nodes.filter((n) => n.col === 0).length).toBeGreaterThan(0)
    expect(net.nodes.filter((n) => n.col === 1).length).toBeGreaterThan(5)
    expect(net.edges.every((e) => e.strength === null || Math.abs(e.strength) <= 1)).toBe(true)
    const one = causalNetwork(d.personas, [], 'arjun')
    expect(one.nodes.filter((n) => n.col === 0)).toHaveLength(1)
    expect(one.nodes.some((n) => n.id === NO_BLOCK) || one.edges.length > 0).toBe(true)
  })
})

describe('lead-only credit (U309)', () => {
  it('credits the lead with the mood after it and the previous played lead with this chapter’s play; supporting AKPs a quarter', () => {
    const p = d.personas.find((x) => x.id === 'tomas')!
    for (const c of p.chapters.slice(1, 6)) {
      const ev = leadCredit(p, c.n)
      const leads = ev.filter((e) => e.role === 'lead')
      expect(leads.length).toBeLessThanOrEqual(2)
      for (const e of ev.filter((x) => x.role === 'support')) {
        const lead = leads.find((l) => l.part === e.part)!
        expect(e.points).toBeCloseTo(lead.points * SUPPORT_SHARE, 1)
      }
      const play = leads.find((e) => e.part === 'next-play')
      if (play) expect(play.ch).toBeLessThan(c.n)
      const mood = leads.find((e) => e.part === 'mood')
      if (mood) expect(mood.ch).toBe(c.n)
    }
  })

  it('the equal-split rule still reproduces U308’s ranking (before / after stays honest)', () => {
    const before = rankRows(learnRun(d.personas, 'equal-split').akps.all())
    expect(before[0].name).toBe('Relaxation Routines')
    expect(before[0].weight).toBeCloseTo(0.74, 2)
  })
})

describe('many seeds (U309)', () => {
  const rows = v.seeds!.rows
  it('runs 20 seeds, the committed one first, the null check holding under every seed', () => {
    expect(rows).toHaveLength(20)
    expect(rows[0].seed).toBe('iter1')
    expect(rows.every((r) => r.nullCheck === 10)).toBe(true)
    // seed iter1 with the equal split is U308's variant exactly
    expect(rows[0].variantEqual.topShare).toBe(v.variantEqual!.topShare)
    expect(v.variantEqual!.topShare).toBeCloseTo(0.347, 3) // J423: 0.297 → 0.347
    expect(rows[0].variant.topShare).toBe(pickStats(v.variant, v.assumption.table).topShare)
  })

  it('bands, paired counts and the sign test', () => {
    expect(quantile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.1)).toBe(1)
    expect(quantile([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBe(9)
    expect(signTest(10, 10)).toBe(1)
    expect(signTest(15, 5)).toBeCloseTo(0.041, 3)
    const b = seedBand(rows, 'control', (m) => m.flip)
    expect(b.values).toHaveLength(20)
    expect(b.lo).toBeLessThanOrEqual(b.median)
    expect(b.median).toBeLessThanOrEqual(b.hi)
    const p = paired(rows, 'variant', 'control', (m) => m.uplift)
    expect(p.better + p.worse + p.same).toBe(20)
    const br = beatsRandom(rows, 'variant')
    expect(br.of).toBe(20)
  })
})
