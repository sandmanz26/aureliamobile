import { describe, expect, it } from 'vitest'
import { CHAMPION_SLOTS, championFor, championIdsFor, championSummary, champions } from './champions'
import { stateFlips } from './stateFlips'
import { DEFAULT_CRITERIA, simulate, type Criteria } from './wellnessSim'
import { simulateMedia } from './wellnessSimMedia'
import { baseAkps } from './akps'

describe('champions (A50)', () => {
  it('exactly one champion per StateFlip slot', () => {
    const list = champions()
    const keys = list.map((c) => `${c.flip}:${c.slot}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(list.length).toBe(championSummary().champions)
    expect(list.length + championSummary().emptySlots).toBe(stateFlips().length * CHAMPION_SLOTS.length)
    for (const c of list) {
      expect(c.challengers.every((x) => x.score <= c.score)).toBe(true)
      expect(c.challengers.some((x) => x.legacyId === c.legacyId)).toBe(false)
      expect(c.contested).toBe(c.challengers.length > 0)
      expect(c.headToHead).toBeGreaterThanOrEqual(0)
      expect(c.headToHead).toBeLessThanOrEqual(1)
    }
  })

  it('is deterministic', () => {
    const a = champions()
    const b = champions([...baseAkps()])
    expect(b.map((c) => [c.flip, c.slot, c.legacyId, c.headToHead, c.winRate])).toEqual(a.map((c) => [c.flip, c.slot, c.legacyId, c.headToHead, c.winRate]))
  })

  it('the summary averages contested slots only', () => {
    const s = championSummary()
    const contested = champions().filter((c) => c.contested)
    expect(s.contested).toBe(contested.length)
    expect(s.avgEffectiveness).toBeCloseTo(contested.reduce((t, c) => t + c.headToHead, 0) / contested.length, 9)
    expect(s.bySlot.reduce((t, b) => t + b.champions, 0)).toBe(s.champions)
  })

  it('simulator badges match the champions list', () => {
    const cases: Criteria[] = [DEFAULT_CRITERIA, { ...DEFAULT_CRITERIA, goal: 'stress', minutes: 20 }, { ...DEFAULT_CRITERIA, goal: 'focus', modality: 'breath' }]
    let badged = 0
    for (const c of cases) {
      const r = simulate(c)
      r.picks.forEach((p) => {
        const ids = championIdsFor(p.flip)
        for (const a of p.picked) {
          const champ = championFor(p.flip, a.slot)
          const badge = ids.get(a.legacyId)?.slot === a.slot
          expect(badge).toBe(champ?.legacyId === a.legacyId)
          if (badge) badged++
        }
      })
      const m = simulateMedia(r)
      const voice = championFor(m.flip, 'voice')
      const pickedVoice = r.picks[0].picked.find((x) => x.slot === 'voice')
      if (voice && pickedVoice) expect(m.chapters[0].voice.akp === voice.id).toBe(pickedVoice.legacyId === voice.legacyId)
    }
    expect(badged).toBeGreaterThan(0)
  })
})
