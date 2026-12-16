import { beforeEach, describe, expect, it } from 'vitest'
import type { Message } from '../chat/thread'
import { findSession } from '../lib/sessions'
import {
  RECENT_CHATS_KEY,
  chatRecordFrom,
  groupRecentChats,
  madeLabel,
  messagesOf,
  readRecentChats,
  recentChatRows,
  recentChatsToShow,
  findRecentChat,
  recordRecentChat,
  relativeTime,
  removeRecentChat,
  restoreRecentChat,
  searchRecentChats,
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
    expect(rows[2].meta).toBe('Yesterday')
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

  it('plays again what a thread made, and keeps it when the thread is reopened as words only (U276)', () => {
    recordRecentChat(chat('t1', NOW, { made: 'a 10-min sleep session', play: 'night-rain-sleep' }))
    recordRecentChat(chat('t1', NOW))
    const [row] = recentChatRows(readRecentChats(), NOW)
    expect(row.meta).toBe('just now · made a 10-min sleep session')
    expect(row.playTo).toBe('/play/night-rain-sleep')
  })

  it('keeps the first brief of a long thread, so its id and title survive reopening', () => {
    const long: Message[] = Array.from({ length: 90 }, (_, i) => ({ id: i, from: i % 2 ? 'aurelia' : 'user', text: `m${i}`, at: NOW + i }))
    const record = chatRecordFrom(long)!
    expect(record.messages).toHaveLength(40)
    expect(chatRecordFrom(messagesOf(record))!.id).toBe(record.id)
  })

  it('groups by calendar day and leaves empty groups out', () => {
    const now = new Date(2026, 11, 16, 1, 0).getTime()
    const groups = groupRecentChats([chat('a', now - 2 * H), chat('b', now - 30 * 60_000), chat('c', now - 9 * 24 * H)], now)
    expect(groups.map((g) => [g.label, g.rows.map((r) => r.id)])).toEqual([
      ['Today', ['b']],
      ['Yesterday', ['a']],
      ['Before that', ['c']],
    ])
    // The heading says the day once.
    expect(groups[1].rows[0].meta).toBe('')
  })

  it('finds a conversation by anything said in it', () => {
    const list = [chat('a', NOW, { messages: [{ from: 'user', text: 'I can’t sleep after work', at: NOW }] }), chat('b', NOW)]
    expect(searchRecentChats(list, "can't WORK").map((c) => c.id)).toEqual(['a'])
    expect(searchRecentChats(list, 'ocean')).toEqual([])
    expect(searchRecentChats(list, '  ')).toHaveLength(2)
  })

  it('a removed thread stays removed until you say something new in it, or undo', () => {
    recordRecentChat(chat('gone', NOW))
    removeRecentChat('gone')
    recordRecentChat(chat('gone', NOW)) // still open in the cockpit
    expect(readRecentChats()).toEqual([])
    restoreRecentChat(chat('gone', NOW))
    expect(readRecentChats()).toHaveLength(1)
    removeRecentChat('gone')
    recordRecentChat(chat('gone', NOW + 1))
    expect(readRecentChats()).toHaveLength(1)
  })

  it('shows examples until a first conversation, and never after everything is removed (U279)', () => {
    const { chats, example } = recentChatsToShow()
    expect(example).toBe(true)
    expect(chats.filter((c) => c.play).every((c) => findSession(c.play!))).toBe(true)
    // Opening an example keeps nothing; saying something in it makes it yours.
    const opened = chatRecordFrom(messagesOf(findRecentChat(chats[0].id)!))!
    expect(opened.id).toBe(chats[0].id)
    recordRecentChat(opened)
    expect(recentChatsToShow().example).toBe(true)
    recordRecentChat({ ...opened, at: opened.at + 1 })
    expect(recentChatsToShow()).toMatchObject({ example: false, chats: [{ id: opened.id }] })
    removeRecentChat(opened.id)
    expect(recentChatsToShow()).toEqual({ chats: [], example: false })
  })

  it('tells a remake from something you started, and keeps the credit when reopened (U282)', () => {
    const thread: Message[] = [{ id: 1, from: 'user', text: 'Recreate “Ocean Breath” by Maya.', at: NOW, attachment: { session: 'ocean-breath' } }]
    const record = chatRecordFrom(thread)!
    const source = findSession('ocean-breath')!
    expect(record).toMatchObject({ title: source.title, from: 'ocean-breath' })
    const [row] = recentChatRows([record], NOW)
    expect(row.from?.author).toBe(source.author)
    expect(row.meta).toBe(`just now · recreated from ${source.author}`)
    expect(chatRecordFrom(messagesOf(record))?.from).toBe('ocean-breath')
    expect(recentChatRows([chat('t1', NOW)], NOW)[0].from).toBeUndefined()
    expect(recentChatsToShow().chats.filter((c) => c.from)).toHaveLength(1)
  })
})
