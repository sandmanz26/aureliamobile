import { beforeEach, describe, expect, it } from 'vitest'
import { exampleRecap, planLead, planOutline, sessionCautions } from '../brain'
import { readDaily } from '../lib/dailyCheckIn'
import { promptedOn } from '../lib/chatActivity'
import { countryFromLocale, fillDailyFrom, plainFlip, playedFromCheckIns, readPacing, recordCheckIn, standInSlug, toDailyMood, writePacing } from './store'

// Design v10 (U261): the light store and the brain helpers the screens use.
beforeEach(() => localStorage.clear())

describe('v10 store', () => {
  it('maps a 0–10 check-in onto the daily five faces', () => {
    expect([0, 2, 5, 8, 10].map(toDailyMood)).toEqual([1, 2, 3, 4, 5])
  })

  it('reads the helpline country from the browser language', () => {
    expect(countryFromLocale('en-GB')).toBe('GB')
    expect(countryFromLocale('id-ID')).toBe('ID')
    expect(countryFromLocale('fr')).toBe('other')
  })

  it('says a StateFlip in plain words and has a recording for every planned one', () => {
    expect(plainFlip({ bad: 'Persistent stress', good: 'Tranquility' })).toBe('From persistent stress to tranquility')
    for (const id of ['SF-PHY-01', 'SF-EMO-11', 'SF-EMO-02', 'SF-EMO-01']) expect(standInSlug(id)).not.toBe('inner-frequency')
  })

  it('keeps the pace and falls back to the default on bad data', () => {
    expect(readPacing().mode).toBe('standard')
    writePacing({ mode: 'shift', time: '21:00', minutes: 5, shiftEnd: '18:00' })
    expect(readPacing()).toMatchObject({ mode: 'shift', shiftEnd: '18:00' })
    localStorage.setItem('aurelia.v10.pacing', '{"mode":"weekly"}')
    expect(readPacing().mode).toBe('standard')
  })

  it('one check-in fills today’s daily check-in and marks it asked (once a day)', () => {
    const now = new Date(2026, 11, 10, 21, 0)
    fillDailyFrom(8, 4, now)
    expect(readDaily()).toEqual([{ date: '2026-12-10', mood: 4, helped: true, note: '' }])
    expect(promptedOn('2026-12-10')).toBe(true)
  })

  it('turns check-ins into the played chapters the recap reads', () => {
    recordCheckIn({ chapter: 1, before: 4, after: 6, lead: 'WS-LU-01' })
    expect(playedFromCheckIns('SF-PHY-01')[0]).toMatchObject({ flip: 'SF-PHY-01', chapter: 1, minutes: 3, before: 40, after: 60 })
  })
})

describe('brain helpers for v10', () => {
  it('outlines a plan for sleep, stress, anxiety and low mood, and none for an unplanned StateFlip', () => {
    for (const id of ['SF-PHY-01', 'SF-EMO-11', 'SF-EMO-02', 'SF-EMO-01']) {
      const o = planOutline(id)!
      expect(o.chapters).toBeGreaterThan(20)
      expect(o.first).toHaveLength(3)
      expect(new Set(o.first.map((r) => r.lead)).size).toBeGreaterThan(1)
      expect(o.first[0].from).toBe(1)
      expect(planLead(id, 2)!.alternates.length).toBeGreaterThan(0)
    }
    expect(planOutline('SF-XXX-99')).toBeNull()
  })

  it('notes a session only for the person’s own health notes', () => {
    expect(sessionCautions('Box breathing for calm', [])).toEqual([])
    const [n] = sessionCautions('Box breathing for calm', ['asthma'])
    expect(n).toMatchObject({ condition: 'asthma', found: 'box breathing' })
    expect(sessionCautions('Rain sounds', ['asthma'])[0].found).toBeNull()
  })

  it('an example month gives five cards, one shareable, naming no condition', () => {
    const r = exampleRecap('SF-EMO-11')
    expect(r.cards.map((c) => c.n)).toEqual([1, 2, 3, 4, 5])
    expect(r.cards.filter((c) => c.shareable)).toHaveLength(1)
    expect(r.thin).toBe(false)
  })
})
