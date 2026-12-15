import { beforeEach, describe, expect, it } from 'vitest'
import type { Message } from '../chat/thread'
import { findSession } from '../lib/sessions'
import {
  RECENT_CHATS_KEY,
  chatRecordFrom,
  madeLabel,
  messagesOf,
  readRecentChats,
  recentChatRows,
  recordRecentChat,
  relativeTime,
  upsertRecentChat,
  type RecentChat,
} from './recentChats'

const NOW = Date.UTC(2026, 11, 15, 12)
const H = 3_600_000

function chat(id: string, at: number, extra: Partial<RecentChat> = {}): RecentChat {
  return { id, title: `Brief ${id}`, at, messages: [], ...extra }
}

describe('v13 recent chats (U272)', () => {
  beforeEach(() => localStorage.clear())

  it('has no record for a thread you have not said anything in', () => {
    const demo: Message[] = [{ id: 1, from: 'aurelia', text: 'Good morning.', at: NOW }]
    expect(chatRecordFrom(demo)).toBeNull()
    expect(chatRecordFrom([])).toBeNull()
  })

  it('titles a thread by its first brief, on one line, keyed by when it was sent', () => {
    const thread: Message[] = [
      { id: 1, from: 'user', text: '  I can’t sleep\n and I’m stressed ', at: NOW - 2 * H },
      { id: 2, from: 'aurelia', text: 'Let’s start there.', at: NOW - H },
    ]
    const record = chatRecordFrom(thread, 'a 10-min sleep session')!
    expect(record.id).toBe(`t${NOW - 2 * H}`)
    expect(record.title).toBe('I can’t sleep and I’m stressed')
    expect(record.at).toBe(NOW - H)
    expect(record.made).toBe('a 10-min sleep session')
    expect(messagesOf(record).map((m) => m.from)).toEqual(['user', 'aurelia'])
  })

  it('maps the newest three to rows with time, what they made, and where they reopen', () => {
    const list = [
      chat('t1', NOW - 2 * H, { made: 'a 10-min sleep session' }),
      chat('t2', NOW - 26 * H),
      chat('t3', NOW - 5 * 60_000, { slug: 'night-rain-sleep' }),
      chat('t4', NOW - 80 * H),
    ]
    const rows = recentChatRows(list, NOW)
    expect(rows.map((r) => r.id)).toEqual(['t3', 't1', 't2'])
    expect(rows[1].meta).toBe('2h ago · made a 10-min sleep session')
    expect(rows[2].meta).toBe('Yesterday · still talking')
    expect(rows[0].href).toBe('/chat/night-rain-sleep')
    expect(rows[1].href).toBe('/chat?thread=t1')
  })

  it('keeps one row per thread, newest first, through storage', () => {
    recordRecentChat(chat('t1', NOW - H))
    recordRecentChat(chat('t2', NOW))
    recordRecentChat(chat('t1', NOW + H, { made: 'x' }))
    expect(readRecentChats().map((c) => c.id)).toEqual(['t1', 't2'])
    expect(upsertRecentChat([], chat('a', 1))).toHaveLength(1)
    localStorage.setItem(RECENT_CHATS_KEY, '{broken')
    expect(readRecentChats()).toEqual([])
  })

  it('says time and what was made in plain words', () => {
    expect(relativeTime(NOW, NOW)).toBe('just now')
    expect(relativeTime(NOW - 12 * 60_000, NOW)).toBe('12m ago')
    expect(relativeTime(NOW - 3 * 24 * H, NOW)).toBe('3d ago')
    expect(madeLabel(undefined, 'Sleep better')).toBe('“Sleep better”')
    expect(madeLabel(findSession('night-rain-sleep'), 'x')).toMatch(/^a \d+-min /)
  })
})
