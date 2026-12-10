import { describe, expect, it } from 'vitest'
import { DEFAULT_CRITERIA, MINUTES_OPTIONS, personaPresets, pickAkps, SAFETY_RULES, simulate, type Criteria } from './wellnessSim'
import { baseAkpById } from './akps'

const SLEEP = 'SF-PHY-01'

describe('wellness simulator', () => {
  it('is deterministic', () => {
    expect(JSON.stringify(simulate(DEFAULT_CRITERIA))).toBe(JSON.stringify(simulate({ ...DEFAULT_CRITERIA })))
  })

  it('a safety flag excludes contraindicated AKPs', () => {
    const plain = pickAkps(SLEEP, DEFAULT_CRITERIA)
    expect(plain.picked.map((p) => p.legacyId)).toContain('WS-LU-02')
    const asthma = pickAkps(SLEEP, { ...DEFAULT_CRITERIA, flags: ['asthma'] })
    expect(asthma.picked.map((p) => p.legacyId)).not.toContain('WS-LU-02')
    expect(asthma.excluded.find((e) => e.legacyId === 'WS-LU-02')?.because).toMatch(/Asthma/)
    // No picked AKP matches any active rule, and the plan never leads with an excluded one.
    const c: Criteria = { ...DEFAULT_CRITERIA, flags: ['asthma', 'trauma'] }
    const r = simulate(c)
    const rules = SAFETY_RULES.filter((x) => c.flags.includes(x.flag))
    for (const p of r.picks.flatMap((x) => x.picked)) {
      const a = baseAkpById(p.legacyId)!
      for (const rule of rules) expect(rule.match.test(`${a.name} ${a.description}`), p.name).toBe(false)
    }
    const excluded = new Set(r.picks.flatMap((x) => x.excluded.map((e) => e.id)))
    for (const ch of r.plans.flatMap((p) => p.chapters)) expect(excluded.has(ch.lead.id)).toBe(false)
  })

  it('selects core first and never offers dormant AKPs', () => {
    for (const goal of ['sleep', 'stress', 'anxiety', 'burnout'] as const) {
      const r = simulate({ ...DEFAULT_CRITERIA, goal })
      for (const f of r.picks) {
        expect(f.picked.length).toBeGreaterThan(0)
        expect(f.picked.some((p) => p.tier === 'dormant')).toBe(false)
        const tiers = f.picked.filter((p) => p.slot === 'practice').map((p) => p.tier)
        // core before extended: once an extended practice appears, no core one follows
        const firstExt = tiers.indexOf('extended')
        if (firstExt >= 0) expect(tiers.slice(firstExt)).not.toContain('core')
      }
    }
  })

  it('the plan fits the time budget on every day', () => {
    for (const minutes of MINUTES_OPTIONS) {
      const r = simulate({ ...DEFAULT_CRITERIA, minutes, severity: 'severe', goal: 'stress' })
      for (const p of r.plans) for (const d of p.schedule) expect(d.minutes, `${minutes} min, day ${d.day}`).toBeLessThanOrEqual(minutes)
      for (const p of r.picks) for (const a of p.picked) expect(a.minutes).toBeLessThanOrEqual(minutes)
    }
  })

  it('sleep, stress, anxiety and low mood follow their chapter templates (U260); others are drafts', () => {
    expect(simulate(DEFAULT_CRITERIA).plans[0].draft).toBe(false)
    expect(simulate({ ...DEFAULT_CRITERIA, goal: 'stress' }).plans[0].draft).toBe(false)
    expect(simulate({ ...DEFAULT_CRITERIA, goal: 'burnout' }).plans[0].draft).toBe(true)
  })

  it('adds the second StateFlip only when there is time, after the first', () => {
    expect(simulate({ ...DEFAULT_CRITERIA, minutes: 10 }).flips).toHaveLength(1)
    const two = simulate({ ...DEFAULT_CRITERIA, minutes: 20 })
    expect(two.flips).toHaveLength(2)
    expect(two.plans[1].firstDay).toBe(two.plans[0].days + 1)
  })

  it('gives the outcome as an ordered range', () => {
    for (const o of simulate({ ...DEFAULT_CRITERIA, severity: 'severe' }).outcomes) {
      expect(o.days.fast).toBeLessThanOrEqual(o.days.model)
      expect(o.days.model).toBeLessThanOrEqual(o.days.slow)
      expect(o.week4.slow).toBeLessThanOrEqual(o.week4.model)
      expect(o.week4.model).toBeLessThanOrEqual(o.week4.fast)
    }
  })

  it('escalates severe anxiety and always carries the escalation rule', () => {
    const s = simulate({ ...DEFAULT_CRITERIA, goal: 'anxiety', severity: 'severe' }).safety
    expect(s.filter((n) => n.tone === 'stop').length).toBe(2)
    expect(simulate(DEFAULT_CRITERIA).safety.some((n) => /self-harm/.test(n.text))).toBe(true)
  })

  it('has persona v5 presets for distinct goals', () => {
    const ps = personaPresets()
    expect(ps.length).toBeGreaterThanOrEqual(4)
    expect(new Set(ps.map((p) => p.criteria.goal)).size).toBe(ps.length)
  })
})
