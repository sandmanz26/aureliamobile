import { describe, expect, it } from 'vitest'
import { planForBadState } from '../../brain'
import { badStateProfile, calibrateSpeed, CALIBRATED_IDS, flipProfile, sleepBandsAgree, sleepRatio, SLEEP_ID, STRESS_ID, ANXIETY_ID, LOW_MOOD_ID, FOGGY_HEAD_ID } from './badStates'
import { flipChapterPlan, templateOf } from './flipPlans'
import { flipNumbers, stateFlipById } from './stateFlips'
import { trajectory } from './stateFlipFormulas'
import { BAD_SCORE } from './stateFlipSleep'

const SIM = [SLEEP_ID, STRESS_ID, ANXIETY_ID, LOW_MOOD_ID]
const SEV = ['severe', 'moderate', 'mild'] as const

describe('option B: bad states (U296)', () => {
  it('speed calibration hits the target chapters for the calibrated StateFlips', () => {
    const { planChapters, median, ratio } = sleepRatio()
    expect(planChapters).toBe(42)
    expect(median).toBe(34)
    for (const id of CALIBRATED_IDS) {
      const p = flipProfile(id)
      const n = flipNumbers(stateFlipById(id)!)
      const target = id === SLEEP_ID ? 42 : Math.round(n.medianChapters * ratio)
      expect(p.targetChapters, id).toBe(target)
      expect(trajectory(BAD_SCORE, { speed: p.speed }).length - 1, id).toBe(target)
      expect(flipChapterPlan(id).length, id).toBe(target)
      expect(p.source, id).toBe(id === SLEEP_ID ? 'Sleep plan and its persona cohort (the reference)' : 'persona-cohort (assumption)')
    }
    expect(flipProfile(SLEEP_ID).speed).toBe(1)
    expect(calibrateSpeed(42)).toBeLessThanOrEqual(1)
    // The business owner: sleep is harder than a foggy head.
    expect(flipProfile(SLEEP_ID).speed).toBeLessThan(flipProfile(FOGGY_HEAD_ID).speed)
    expect(flipProfile(SLEEP_ID).difficulty).toBe('harder')
  })

  it('an uncalibrated StateFlip keeps speed 1 and its 42 chapters', () => {
    const other = 'SF-REL-01'
    expect(flipProfile(other).speed).toBe(1)
    expect(flipChapterPlan(other)).toHaveLength(42)
  })

  it('sleep with no bad state (and severe) is unchanged: 42 chapters, the flip at 40, 71 days', () => {
    for (const severity of [undefined, 'severe'] as const) {
      const p = planForBadState({ flipId: SLEEP_ID, severity })
      expect([p.chapters, p.flipChapter, p.days]).toEqual([42, 40, 71])
      expect(p.deloads).toEqual([7, 14, 21, 28, 35])
      expect(p.stages).toEqual({ mood: 9, habit: 13, skill: 20 })
    }
  })

  it('severity bands order correctly: severe takes more chapters than moderate, moderate more than mild', () => {
    for (const id of SIM) {
      const [s, m, l] = SEV.map((severity) => planForBadState({ flipId: id, severity }))
      expect(s.chapters, id).toBeGreaterThan(m.chapters)
      expect(m.chapters, id).toBeGreaterThan(l.chapters)
      expect(s.days, id).toBeGreaterThanOrEqual(l.days)
      const b = badStateProfile(id).bands
      expect(b.severe.start).toBe(BAD_SCORE)
      expect(b.severe.start).toBeLessThan(b.moderate.start)
      expect(b.moderate.start).toBeLessThan(b.mild.start)
    }
    expect(sleepBandsAgree()).toBe(true)
    expect(badStateProfile(STRESS_ID).bands.moderate.start).toBe(37)
  })

  it('triggers pick the leads and never change the length', () => {
    for (const id of SIM) {
      const triggers = badStateProfile(id).triggers
      expect(triggers.length, id).toBeGreaterThanOrEqual(3)
      const t = templateOf(id)
      for (const tr of triggers) {
        if (t) expect([...t.lead[tr.layer], ...t.alternates[tr.layer]], `${id} ${tr.id}`).toContain(tr.lead)
        const p = planForBadState({ flipId: id, trigger: tr.id })
        expect(p.leads[tr.layer][0].id, `${id} ${tr.id}`).toBe(tr.lead)
        expect(p.chapters).toBe(planForBadState({ flipId: id }).chapters)
        expect(p.trigger?.id).toBe(tr.id)
      }
    }
    expect(badStateProfile(STRESS_ID).needsReview).toBe(true)
    expect(badStateProfile(STRESS_ID).scale).toMatch(/assumption, needs clinical review/i)
  })

  it('the brain API returns chapters, flip chapter, days, stages, deloads and leads', () => {
    const p = planForBadState({ flipId: STRESS_ID, severity: 'moderate', trigger: 'rumination' })
    expect(p.start).toBe(37)
    expect(p.stages.mood + p.stages.habit + p.stages.skill).toBe(p.chapters)
    expect(p.flipChapter).toBeLessThanOrEqual(p.chapters)
    expect(p.days).toBeGreaterThan(0)
    expect(p.leads.habit[0].id).toBe('WS-LI-12')
    expect(p.leads.habit[0].name).toBe('Masterful letting go')
    for (const d of p.deloads) expect(d % 7).toBe(0)
    expect(planForBadState({ flipId: STRESS_ID, severity: 'moderate', trigger: 'rumination' })).toBe(p)
  })
})
