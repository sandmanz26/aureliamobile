import { beforeEach, describe, expect, it } from 'vitest'
import { progressModel } from '../lib/progressModel'
import { storyData } from '../lib/journeyStory'
import { buildAiVoice, readVoiceFeedback, sourceLine, writeVoiceFeedback } from './aiVoice'
import { buildChatSummary, checkInFromJourney, minutesOf, plainBrief } from './chatSummary'
import { journeyCards, plainJourneyName, planAhead, readRemovedJourneys, writeRemovedJourneys } from './journeys'
import { buildProgressV13Model, type ProgressDemoState } from './progressSessions'
import type { RecentChat } from './recentChats'

const modelFor = (state: ProgressDemoState) => {
  const m = progressModel([])
  return buildProgressV13Model(m, storyData([], m), [], state)
}

describe('v13 Journeys (U274): Journey and Plan merged, no duplicate content', () => {
  it('gives one card per journey, even when the same journey arrives twice', () => {
    const { journeys } = modelFor('active')
    const cards = journeyCards([...journeys, ...journeys])
    expect(cards.map((c) => c.id)).toEqual(journeys.map((j) => j.id))
    expect(new Set(cards.map((c) => c.name)).size).toBe(cards.length)
  })

  it('says where you are and a status word, never a score', () => {
    for (const state of ['active', 'rough'] as const) {
      for (const card of journeyCards(modelFor(state).journeys)) {
        expect(card.where).toMatch(/^Chapter \d+ of \d+$/)
        expect(['Just started', 'Getting steadier', 'A softer week']).toContain(card.status)
        expect(JSON.stringify(card)).not.toMatch(/\/100|\d+%|score/i)
        expect(card.progress).toBeGreaterThan(0)
        expect(card.progress).toBeLessThanOrEqual(1)
        expect(card.continueHref).toMatch(/^\/chat\//)
      }
    }
    expect(journeyCards(modelFor('rough').journeys).every((c) => c.status === 'A softer week')).toBe(true)
  })

  it('names journeys in plain words and keeps the plan for the pop-up', () => {
    expect(plainJourneyName({ id: 'night-rain-sleep', title: 'Night Rain Sleep' })).toBe('Sleeping more deeply')
    const j = modelFor('active').journeys[0]
    expect(planAhead(j)[0]).toContain(`Chapter ${j.nextChapter.number}`)
  })

  it('leaves out removed journeys and remembers them on this device', () => {
    localStorage.clear()
    const { journeys } = modelFor('active')
    writeRemovedJourneys([journeys[0].id, journeys[0].id])
    expect(readRemovedJourneys()).toEqual([journeys[0].id])
    expect(journeyCards(journeys, readRemovedJourneys()).map((c) => c.id)).not.toContain(journeys[0].id)
  })
})

describe('v13 Overview voice (U274)', () => {
  beforeEach(() => localStorage.clear())

  it('says what it noticed with a source line, for every state, without scores or analytics words', () => {
    for (const state of ['first_time', 'active', 'rough'] as const) {
      const v = buildAiVoice(modelFor(state))
      expect(v.noticed.length).toBeGreaterThanOrEqual(1)
      expect(v.noticed.length).toBeLessThanOrEqual(2)
      for (const n of v.noticed) expect(n.source).toMatch(/^from /)
      expect(JSON.stringify(v)).not.toMatch(/\/100|score|metric|analytics|trend|%/i)
      expect(v.adjust.length).toBeGreaterThan(10)
      expect(v.confirm?.corrections.length).toBeGreaterThan(0)
    }
    expect(sourceLine(6, 3)).toBe('from 6 check-ins and 3 chats')
    expect(sourceLine(1, 0)).toBe('from 1 check-in')
  })

  it('builds the adjustment from steer(): gentler on a rough week, the plan holds on an active one', () => {
    expect(buildAiVoice(modelFor('rough')).adjust).toMatch(/shorter and gentler/)
    expect(buildAiVoice(modelFor('active')).adjust).toMatch(/Your plan holds/)
    expect(buildAiVoice(modelFor('first_time')).adjust).toMatch(/first chapters short/)
  })

  it('rewrites the first insight after a correction and stores it per state', () => {
    writeVoiceFeedback('active', 'work')
    expect(readVoiceFeedback('active')).toBe('work')
    expect(readVoiceFeedback('rough')).toBeNull()
    const v = buildAiVoice(modelFor('active'), 'work')
    expect(v.noticed[0].text).toMatch(/^You told me work/)
    expect(v.confirm).toBeNull()
    expect(v.thanks).toMatch(/changed it/)
    expect(buildAiVoice(modelFor('rough'), 'worse').adjust).toMatch(/short and soft/)
  })
})

const CHAT: RecentChat = {
  id: 't1',
  title: '  I can’t   switch off after work, something for evenings  ',
  at: 1,
  made: 'a 12-min sleep session',
  slug: 'night-rain-sleep',
  messages: [],
}

describe('v13 chat Summary (U274)', () => {
  it('maps a thread that made something and belongs to a journey', () => {
    const journeys = [{ slug: 'night-rain-sleep', name: 'Sleeping more deeply', where: 'Chapter 6 of 20' }]
    const s = buildChatSummary(CHAT, { journeys, checkIn: checkInFromJourney({ startScore: 45, nowScore: 64, topDriver: 'Slow exhale', chaptersDone: 5 }) })
    expect(s.asked).toBe('I can’t switch off after work, something for evenings')
    expect(s.made).toBe('A 12-min sleep session')
    expect(s.madeMinutes).toBe(12)
    expect(s.feeling).toBe('Tense → Calmer')
    expect(s.helped).toBe('Slow exhale')
    expect(s.journey).toBe('Sleeping more deeply · Chapter 6 of 20')
    expect(s.next).toContain('chapter 6 of 20')
    expect(s.continueHref).toBe('/chat/night-rain-sleep')
    expect(s.playHref).toBe('/play/night-rain-sleep')
  })

  it('is honest when data is missing, and reopens by ?thread=', () => {
    const s = buildChatSummary({ id: 't 2', title: 'Help me sleep', at: 1, messages: [] })
    expect(s.made).toMatch(/Nothing made yet/)
    expect(s.feeling).toBe('No check-in for this chat yet')
    expect(s.journey).toBe('Not part of a journey yet')
    expect(s.playHref).toBeNull()
    expect(s.continueHref).toBe('/chat?thread=t%202')
    expect(s.hasOutcome).toBe(false)
    expect(buildChatSummary({ ...CHAT, slug: undefined, playSlug: 'rain' }).playHref).toBe('/play/rain')
  })

  it('keeps the brief plain and reads minutes from what was made', () => {
    expect(plainBrief('word '.repeat(80)).endsWith('…')).toBe(true)
    expect(minutesOf('a 8-min meditation')).toBe(8)
    expect(minutesOf('“Rain”')).toBeNull()
  })
})

describe('v13 reopened thread keeps what it made (U274)', () => {
  it('merges the stored record into the live one', async () => {
    const { withStored } = await import('./recentChats')
    const live: RecentChat = { id: 't1', title: 'x', at: 2, messages: [] }
    const stored: RecentChat = { ...live, at: 1, made: 'a 12-min sleep session', slug: 'night-rain-sleep' }
    expect(withStored(live, stored)).toMatchObject({ made: 'a 12-min sleep session', slug: 'night-rain-sleep', at: 2 })
    expect(withStored(live, { ...stored, id: 't9' }).made).toBeUndefined()
  })
})
