import { describe, expect, it } from 'vitest'
import { baseAkpById } from './akps'
import {
  activeAt, akpDrivers, akpNetwork, attributedChapters, candidatesPerSlot, countsByChapter, insightOutcome, mediaTotals,
  networkStats, phaseMatrix, ROLE_SHARE, synergyPairs, totalLift, UNDERUSED_BELOW,
} from './akpInsights'
import { chapterTotals, sleepTime } from './chapters'
import { sleepFlip } from './flipModel'
import { PLAN_AKP_IDS, sleepChapterPlan } from './sleepChapterPlan'

describe('AKP Insights', () => {
  it('reads the outcome from the one model, adding no numbers', () => {
    const o = insightOutcome()
    const t = chapterTotals()
    expect(o.chapters).toBe(sleepChapterPlan().length)
    expect(o.listeningMinutes).toBe(sleepTime().totalMinutes)
    expect(o.days).toBe(sleepTime().days)
    expect(o.costUsd).toBe(t.costPerFlip)
    expect(o.chance).toBe(sleepFlip().chance)
    expect(o.middleChapters).toBe(sleepFlip().chapters)
  })

  it('has role shares that sum to 1 in every phase', () => {
    for (const s of Object.values(ROLE_SHARE)) expect(Object.values(s).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10)
  })

  it('shares out exactly each chapter’s uplift', () => {
    const plan = sleepChapterPlan()
    for (const c of attributedChapters()) {
      expect(c.parts.reduce((t, p) => t + p.points, 0)).toBeCloseTo(c.uplift, 10)
      expect(c.uplift).toBe(plan[c.chapter - 1].uplift)
    }
  })

  it('adds up to the total lift, per AKP and per media', () => {
    const lift = totalLift()
    expect(lift).toBeCloseTo(sleepChapterPlan().at(-1)!.after - 25, 10)
    expect(lift).toBeCloseTo(sleepChapterPlan().reduce((t, r) => t + r.uplift, 0), 6)
    expect(akpDrivers().reduce((t, d) => t + d.points, 0)).toBeCloseTo(lift, 8)
    expect(akpDrivers().reduce((t, d) => t + d.share, 0)).toBeCloseTo(1, 8)
    expect(mediaTotals().reduce((t, m) => t + m.points, 0)).toBeCloseTo(lift, 8)
    expect(mediaTotals().find((m) => m.media === 'video')!.points).toBe(0)
  })

  it('ranks drivers deterministically, the lead-and-support AKP first', () => {
    const a = akpDrivers().map((d) => [d.id, d.points])
    const b = akpDrivers().map((d) => [d.id, d.points])
    expect(a).toEqual(b)
    for (let i = 1; i < a.length; i++) expect(a[i - 1][1] as number).toBeGreaterThanOrEqual(a[i][1] as number)
    expect(akpDrivers()[0].id).toBe('WS-BL-02')
    expect(akpNetwork().nodes.map((n) => [n.x, n.y])).toEqual(akpNetwork().nodes.map((n) => [n.x, n.y]))
  })

  it('uses only AKPs that exist in the catalogue, all of the plan’s', () => {
    const ids = akpDrivers().map((d) => d.id)
    for (const id of ids) expect(baseAkpById(id), id).toBeDefined()
    expect(new Set(ids)).toEqual(new Set(PLAN_AKP_IDS))
    for (const d of akpDrivers()) expect(d.uId).toBe(baseAkpById(d.id)!.uId)
  })

  it('counts AKPs per chapter by media exactly as the plan has them', () => {
    const plan = sleepChapterPlan()
    for (const c of countsByChapter()) {
      const r = plan[c.chapter - 1]
      expect(c.counts.script).toBe(r.drivers.filter((d) => d.role === 'Leads' || d.role === 'Supports').length)
      expect(c.counts.voice).toBe(r.drivers.filter((d) => d.role === 'Voice').length)
      expect(c.counts.music).toBe(r.drivers.filter((d) => d.role === 'Music').length)
      expect(c.counts.image).toBe(r.drivers.filter((d) => d.role === 'Image').length)
      expect(c.counts.video).toBe(0)
      expect(c.total).toBe(r.drivers.length)
    }
    const m = phaseMatrix()
    for (const ph of ['mood', 'habit', 'skill'] as const) {
      const n = plan.filter((r) => r.layer === ph).length
      expect(m[ph].voice.akps.reduce((t, a) => t + a.chapters, 0)).toBe(n)
      expect(m[ph].script.akps.reduce((t, a) => t + a.chapters, 0)).toBe(2 * n)
    }
  })

  it('builds the network from co-use, with stats that match it', () => {
    const net = akpNetwork()
    expect(net.nodes).toHaveLength(PLAN_AKP_IDS.length)
    const s = networkStats()
    expect(s.akps).toBe(net.nodes.length)
    expect(s.crossMediaLinks).toBe(net.edges.filter((e) => e.crossMedia).length)
    expect(s.underused).toBe(akpDrivers().filter((d) => d.chapters.length < UNDERUSED_BELOW).length)
    const a = activeAt(7)
    expect(a.ids.size).toBe(5)
    expect(a.edges.size).toBe(10)
    expect(networkStats({ media: ['video'] }).akps).toBe(0)
    for (const n of net.nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0)
      expect(n.x).toBeLessThanOrEqual(1)
    }
  })

  it('proposes three synergy pairs from real co-use, each carried into the next phase', () => {
    const p = synergyPairs()
    expect(p).toHaveLength(3)
    for (const s of p) {
      expect(s.together.length).toBeGreaterThan(1)
      expect(s.carried.chapters).toContain(s.proposeFor[0])
      expect(s.dropped.chapters).not.toContain(s.proposeFor[0])
    }
    expect(candidatesPerSlot().script).toBeGreaterThan(0)
  })
})
