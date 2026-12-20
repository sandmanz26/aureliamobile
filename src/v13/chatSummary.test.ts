import { describe, expect, it } from 'vitest'
import { buildChatSummary, checkInFromJourney, minutesOf, plainBrief } from './chatSummary'
import { keepWhatWasMade, type RecentChat } from './recentChats'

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
    expect(buildChatSummary({ ...CHAT, slug: undefined, play: 'rain' }).playHref).toBe('/play/rain')
  })

  it('keeps the brief plain and reads minutes from what was made', () => {
    expect(plainBrief('word '.repeat(80)).endsWith('…')).toBe(true)
    expect(minutesOf('a 8-min meditation')).toBe(8)
    expect(minutesOf('“Rain”')).toBeNull()
  })
})

describe('v13 reopened thread keeps what it made (U274)', () => {
  it('merges the stored record into the live one', () => {
    const live: RecentChat = { id: 't1', title: 'x', at: 2, messages: [] }
    const stored: RecentChat = { ...live, at: 1, made: 'a 12-min sleep session', play: 'night-rain-sleep' }
    expect(keepWhatWasMade(live, stored)).toMatchObject({ made: 'a 12-min sleep session', play: 'night-rain-sleep', at: 2 })
    expect(keepWhatWasMade(live, undefined).made).toBeUndefined()
  })
})
