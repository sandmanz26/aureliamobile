import { describe, expect, it } from 'vitest'
import { brainMetrics, candidateFeatures, rankFeatures } from '../../data/aiBrain'
import { akps } from '../../data/akps'
import { readiness, selectMvp } from '../../data/commandCenter'

// Snapshot the live outputs BEFORE the prepared module is imported or run.
const snap = () => {
  const sel = selectMvp(10)
  return JSON.stringify({
    chosen: sel.chosen.map((f) => f.id),
    after: sel.after,
    ready: readiness(sel.chosen, akps()),
    ranking: rankFeatures().map((f) => [f.id, f.score]),
    lifts: candidateFeatures().map((f) => [f.id, f.lifts, f.confidence]),
    metrics: brainMetrics().map((m) => [m.id, m.current]),
  })
}
const before = snap()

describe('feature analysis on AKP 2.1 (prepared)', async () => {
  const mod = await import('./featuresV21')
  const c = mod.compareFeatures()

  it('leaves the live Command Center, the feature ranking and the lifts unchanged', () => {
    mod.preparedRanking()
    mod.readiness21(c.prepared.selection.chosen)
    expect(snap()).toBe(before)
    expect(selectMvp(10).chosen.map((f) => f.id)).toEqual(['need-help', 'persist', 'progress-upgrade', 'checkin-once', 'refund', 'calendar', 'free-week'])
    expect(rankFeatures().map((f) => f.id)).toEqual(c.rankLive)
  })

  it('is deterministic', () => {
    const again = JSON.stringify({ e: mod.v2Evidence(), r: mod.preparedRanking().map((r) => r.feature.id), x: mod.readiness21(c.prepared.selection.chosen) })
    expect(JSON.stringify({ e: mod.v2Evidence(), r: mod.preparedRanking().map((r) => r.feature.id), x: mod.readiness21(c.prepared.selection.chosen) })).toBe(again)
  })

  it('reads its evidence from buyer agent v2: language is the top objection and raises Bahasa', () => {
    expect(c.evidence.topObjection).toBe('Not in my language')
    expect(c.evidence.language.objectors).toBe(330)
    const bahasa = c.features.find((f) => f.id === 'bahasa')!
    const live = candidateFeatures().find((f) => f.id === 'bahasa')!
    const total = (ls: { by: number }[]) => ls.reduce((s, l) => s + l.by, 0)
    expect(total(bahasa.lifts)).toBeGreaterThan(total(live.lifts))
    expect(bahasa.labelled.map((l) => l.kind)).toEqual(['assumption', 'evidence'])
    expect(c.rankPrepared.indexOf('bahasa')).toBeLessThan(c.rankLive.indexOf('bahasa'))
  })

  it('labels every lift evidence or assumption, and only the evidenced features change', () => {
    for (const f of c.features) {
      expect(f.labelled.length).toBe(f.lifts.length)
      for (const l of f.labelled) expect(['evidence', 'assumption']).toContain(l.kind)
    }
    expect(c.features.filter((f) => f.changed).map((f) => f.id).sort()).toEqual(['bahasa', 'creator-voice'])
  })

  it('keeps the prepared numbers internally consistent', () => {
    const L = c.live.readiness
    const P = c.prepared.readiness
    expect(c.prepared.selection.cost).toBeLessThanOrEqual(mod.BUDGET)
    expect(P.slots - L.slots).toBe(P.businessSlots)
    expect(P.filled).toBeLessThanOrEqual(P.slots)
    expect(P.exist).toBeGreaterThanOrEqual(L.exist)
    expect(P.foundation).toBeLessThanOrEqual(P.exist)
    expect(P.reviewed).toBeLessThanOrEqual(P.exist)
    expect(P.idsChanged).toBeLessThanOrEqual(P.exist)
    expect(c.prepared.reached).toBeLessThanOrEqual(c.prepared.targets)
    expect(c.prepared.selection.after).toBeLessThanOrEqual(c.prepared.selection.ceiling + 1e-12)
    for (const f of c.prepared.selection.chosen) expect(mod.featureAkps21(f.id).slots).toBeGreaterThanOrEqual(0)
    expect(Object.keys(mod.FEATURE_BUSINESS_DIMS).sort()).toEqual(candidateFeatures().map((f) => f.id).sort())
    expect(c.added.length + c.dropped.length).toBe(0)
  })
})
