import { describe, expect, it } from 'vitest'
import { SHIPPED_IDS } from './productGoals'
import { shippedResults } from './productGoalsLive'
import { akp3 } from './akp3/akp3'
import { goal } from './productGoals'
import { CAPABILITIES, COMPETITORS, HORIZONS, MATRIX_ROWS, NEXT_FEATURES, NEXT_WAVE_FEATURES, PARITY, PERSONAS, WHITESPACE, internalFindings, scriptIdeas } from './whatsNext'

describe('whatsNext', () => {
  it('every feature has a metric, a persona, acceptance criteria and a full spec', () => {
    expect(NEXT_FEATURES.length).toBeGreaterThanOrEqual(5)
    expect(NEXT_FEATURES.length).toBeLessThanOrEqual(8)
    const personaIds = new Set(PERSONAS.map((p) => p.id))
    for (const f of NEXT_FEATURES) {
      expect(goal(f.metric), f.id).toBeDefined()
      expect(f.personas.length, f.id).toBeGreaterThan(0)
      for (const p of f.personas) expect(personaIds.has(p), `${f.id} ${p}`).toBe(true)
      expect(f.acceptance.length, f.id).toBeGreaterThan(0)
      expect(f.stories.length && f.flow.length && f.screens.length && f.risks.length, f.id).toBeTruthy()
      expect(f.effort[0]).toBeLessThanOrEqual(f.effort[1])
      expect(HORIZONS).toContain(f.horizon)
    }
    for (const h of HORIZONS) expect(NEXT_FEATURES.some((f) => f.horizon === h)).toBe(true)
  })

  it('all seven features were approved, shipped (sim) on 10 Dec 2026, and their loop status is the computed verdict', () => {
    expect(NEXT_FEATURES.map((f) => f.id)).toEqual(['first-chapter', 'safety', 'match', 'proactive', 'checkin', 'pacing', 'wrapped'])
    expect([...SHIPPED_IDS].sort()).toEqual(NEXT_FEATURES.map((f) => f.id).sort())
    const verdict = new Map(shippedResults().map((r) => [r.id, r.verdict]))
    for (const f of NEXT_FEATURES) expect(f.loop.status, f.id).toBe(verdict.get(f.id as never))
  })

  it('the five next-wave strategic candidates are proposed and each has a valid productGoals metric and full spec', () => {
    expect(NEXT_WAVE_FEATURES.map((f) => f.id)).toEqual(['outcome-triangulation', 'media-caching-econ', 'path-vs-relief', 'causal-memory', 'pilot-judge-loop'])
    const personaIds = new Set(PERSONAS.map((p) => p.id))
    for (const f of NEXT_WAVE_FEATURES) {
      expect(f.loop.status, f.id).toBe('proposed')
      expect(goal(f.metric), f.id).toBeDefined()
      expect(f.loop.metrics[0], f.id).toBe(f.metric)
      for (const m of f.loop.metrics) expect(goal(m), `${f.id} ${m}`).toBeDefined()
      expect(f.personas.length, f.id).toBeGreaterThan(0)
      for (const p of f.personas) expect(personaIds.has(p), `${f.id} ${p}`).toBe(true)
      expect(f.acceptance.length && f.stories.length && f.flow.length && f.screens.length && f.risks.length, f.id).toBeTruthy()
      expect(f.effort[0]).toBeLessThanOrEqual(f.effort[1])
      expect(HORIZONS).toContain(f.horizon)
    }
  })

  it('every script references existing AKP ids and a feature', () => {
    const ids = new Set(akp3().map((r) => r.id))
    const features = new Set([...NEXT_FEATURES, ...NEXT_WAVE_FEATURES].map((f) => f.id))
    const scripts = scriptIdeas()
    expect(scripts.length).toBeGreaterThanOrEqual(8)
    for (const s of scripts) {
      expect(s.akps.length, s.id).toBeGreaterThan(0)
      for (const a of s.akps) expect(ids.has(a), `${s.id} ${a}`).toBe(true)
      expect(features.has(s.feature), s.id).toBe(true)
      expect(s.text).not.toMatch(/undefined|NaN/)
    }
  })

  it('the matrix covers every row and capability, and competitors cite sources', () => {
    for (const r of MATRIX_ROWS) for (const c of CAPABILITIES) expect([0, 1, 2], `${r.id} ${c.id}`).toContain(PARITY[r.id][c.id])
    for (const c of COMPETITORS) for (const s of c.sources) expect(s.url).toMatch(/^https:\/\//)
    for (const w of WHITESPACE) for (const c of w.capabilities) expect(CAPABILITIES.some((x) => x.id === c)).toBe(true)
  })

  it('findings read their figures from the models', () => {
    const f = internalFindings()
    expect(f.find((x) => x.id === 'coverage')!.value).toMatch(/^125 \/ 125$/)
    for (const x of f) expect(x.line).not.toMatch(/undefined|NaN/)
  })
})
