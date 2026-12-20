import { beforeEach, describe, expect, it } from 'vitest'
import { baseAkpById } from '../admin/data/akps'
import { sleepChapterPlan } from '../admin/data/sleepChapterPlan'
import { findSession } from '../lib/sessions'
import { V6_SOURCES } from '../lib/sourceSync'
import { EXAMPLE_INSIGHTS, MEANING, MEDIA, buildProactive, pickInsights, rankMedia, readDismissed, writeDismissed } from './proactive'

describe('pickInsights', () => {
  it('says nothing without sources, or with sources that have no readings', () => {
    expect(pickInsights([])).toEqual([])
    expect(pickInsights(['conversation-history', 'location-data'])).toEqual([])
  })

  it('keeps one insight per kind, the first source winning a tie', () => {
    const got = pickInsights(['apple-watch', 'oura-ring', 'whoop'])
    expect(got.map((i) => i.kind)).toEqual(['sleep', 'hrv'])
    expect(got.every((i) => i.source === 'apple-watch')).toBe(true)
  })

  it('leads with the weightiest and stops at three', () => {
    const got = pickInsights(['weather-data', 'google-calendar', 'oura-ring'])
    expect(got.map((i) => i.kind)).toEqual(['sleep', 'late', 'hrv'])
  })

  it('only knows sources the Data sources list has', () => {
    const ids = new Set(V6_SOURCES.map((s) => s.id))
    for (const id of Object.keys(EXAMPLE_INSIGHTS)) expect(ids.has(id)).toBe(true)
  })
})

describe('rankMedia', () => {
  it('offers two for one insight and three for more', () => {
    expect(rankMedia(pickInsights(['weather-data']))).toHaveLength(2)
    expect(rankMedia(pickInsights(['oura-ring', 'google-calendar']))).toHaveLength(3)
    expect(rankMedia([])).toEqual([])
  })

  it('puts the story first for short sleep and breathing first for low recovery', () => {
    const sleepOnly = pickInsights(['oura-ring']).filter((i) => i.kind === 'sleep')
    expect(rankMedia(sleepOnly)[0].slug).toBe('dream-drift')
    const hrvOnly = pickInsights(['whoop'])
    expect(rankMedia(hrvOnly)[0].slug).toBe('ocean-breath')
  })

  it('gives every card a reason', () => {
    for (const m of rankMedia(pickInsights(['oura-ring', 'google-calendar', 'weather-data']))) expect(m.reason.length).toBeGreaterThan(0)
  })
})

describe('the shelf is real data', () => {
  it('every session exists in the catalogue', () => {
    for (const m of MEDIA) expect(findSession(m.slug), m.slug).toBeDefined()
  })

  it('every AKP exists and is in the sleep StateFlip plan for its chapter or layer', () => {
    const plan = sleepChapterPlan()
    for (const m of MEDIA) {
      for (const id of m.akps) expect(baseAkpById(id), id).toBeDefined()
      const row = plan[m.chapter - 1]
      expect(row.layer).toBe('mood')
      expect(m.uplift).toBe(row.uplift)
    }
  })
})

describe('buildProactive', () => {
  it('has the four states', () => {
    expect(buildProactive([]).state).toBe('none')
    expect(buildProactive(['apple-watch']).state).toBe('one')
    expect(buildProactive(['apple-watch', 'google-calendar']).state).toBe('several')
    expect(buildProactive(['apple-watch'], true).state).toBe('dismissed')
  })

  it('lists only sources that had something to say', () => {
    expect(buildProactive(['conversation-history', 'oura-ring']).sources).toEqual(['oura-ring'])
  })

  it('says what it means in one sentence', () => {
    const p = buildProactive(['oura-ring'])
    expect(p.meaning).toBe(MEANING.sleep)
    expect(p.meaning.split('. ')).toHaveLength(1)
  })
})

describe('dismissal', () => {
  beforeEach(() => localStorage.clear())

  it('lasts the rest of the day', () => {
    const today = new Date(2026, 11, 9, 9)
    expect(readDismissed(today)).toBe(false)
    writeDismissed(true, today)
    expect(readDismissed(new Date(2026, 11, 9, 23))).toBe(true)
    expect(readDismissed(new Date(2026, 11, 10, 7))).toBe(false)
    writeDismissed(false, today)
    expect(readDismissed(today)).toBe(false)
  })
})
