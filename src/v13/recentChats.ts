import { z } from 'zod'
import type { Message } from '../chat/thread'
import { findSession, totalMinutes, type SessionRecord } from '../lib/sessions'
import { readJson, readString, writeJson } from '../lib/storage'

/**
 * v13 Home's "Recent" (U272): the person's own conversations with Aurelia,
 * not catalogue sessions.
 *
 * The chat session store holds one thread in memory, so v13's /chat writes a
 * small record of each thread it has had here: its first brief, when it was
 * last touched, what it made, and the words said (no attachments). Home reads
 * the newest three back; tapping one reopens it at `/chat?thread=<id>`, or at
 * `/chat/<slug>` when the thread is a catalogue session's conversation.
 *
 * Pure apart from storage; no React.
 */

export const RECENT_CHATS_KEY = 'aurelia.v13.recentChats'
const MAX_KEPT = 50
const MAX_MESSAGES = 40

export interface RecentChat {
  /** `t<epoch of the first message you sent>`, stable for a thread. */
  id: string
  /** The first brief, as typed. */
  title: string
  /** Last activity, epoch ms. */
  at: number
  /** What the thread made, e.g. "a 12-min sleep session". Absent when nothing yet. */
  made?: string
  /** The session to play again: what the thread made, or the one it is about (U276). */
  play?: string
  /** A catalogue session's conversation reopens at /chat/<slug>. */
  slug?: string
  /** Recreated from someone else's session: its slug (U282). */
  from?: string
  messages: { from: 'aurelia' | 'user'; text: string; at: number }[]
}

const schema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    at: z.number(),
    made: z.string().optional(),
    play: z.string().optional(),
    slug: z.string().optional(),
    from: z.string().optional(),
    messages: z.array(z.object({ from: z.enum(['aurelia', 'user']), text: z.string(), at: z.number() })),
  }),
)

const HOUR = 3_600_000
const LOADED_AT = Date.now()

/**
 * What Recent shows before the first conversation (U279): five labelled
 * examples that open and play like the real thing. Made up, never stored.
 */
const EXAMPLES: RecentChat[] = (
  [
    [2, 'My mind won’t slow down', 'Let’s give your mind one quiet thing to follow. I’ve made steady rain with a slow voice, and nothing to solve.', 'night-rain-sleep'],
    [26, 'recreate', 'Got it. The ocean and the slow breathing stay, with a softer voice and a longer ending.', 'ocean-breath'],
    [76, 'Help me focus this morning', 'A short one, then. Eight minutes that lift gently, before the first message of the day.', 'morning-spark'],
    [122, 'My shoulders are tight from sitting', 'Let’s go through it slowly, from the top down. You don’t have to relax anything on purpose.', 'body-scan-slowly'],
    [220, 'Can we just talk for a minute?', 'Of course. No session, no plan. What’s on your mind?', null],
  ] as const
).map(([ago, said, reply, play]) => {
  const at = LOADED_AT - ago * HOUR
  const session = play ? findSession(play) : undefined
  const source = said === 'recreate' ? session : undefined
  const words = source ? `Recreate “${source.title}” by ${source.author}.` : said
  return {
    id: `t${at}`,
    title: source?.title ?? said,
    at: at + 60_000,
    ...(session ? { made: madeLabel(session, session.title), play: session.slug } : {}),
    ...(source ? { from: source.slug } : {}),
    messages: [
      { from: 'user' as const, text: words, at },
      { from: 'aurelia' as const, text: reply, at: at + 60_000 },
    ],
  }
})

/** Your conversations, or the examples on a device that has never had one. */
export function recentChatsToShow(): { chats: RecentChat[]; example: boolean } {
  // Once anything has been kept, an empty list is a choice: never refill it.
  return readString(RECENT_CHATS_KEY) === null ? { chats: EXAMPLES, example: true } : { chats: readRecentChats(), example: false }
}

export function readRecentChats(): RecentChat[] {
  return readJson<RecentChat[]>(RECENT_CHATS_KEY, schema, [])
}

/**
 * The record a thread should have, or null when it is not a conversation of
 * yours yet (nothing you sent: the demo thread, or an empty one).
 */
export function chatRecordFrom(
  messages: readonly Message[],
  made?: string | null,
  slug?: string | null,
  play?: string | null,
): RecentChat | null {
  const first = messages.find((m) => m.from === 'user' && m.text.trim())
  if (!first) return null
  const words = messages.filter((m) => m.text.trim())
  // The first brief always stays: it is the thread's title and its id.
  const said = words.length > MAX_MESSAGES ? [first, ...words.slice(-(MAX_MESSAGES - 1)).filter((m) => m !== first)] : words
  const source = recreatedFrom(first)
  return {
    id: `t${first.at}`,
    title: source?.title ?? oneLine(first.text),
    at: Math.max(...messages.map((m) => m.at)),
    ...(made ? { made } : {}),
    ...(play ? { play } : {}),
    ...(slug ? { slug } : {}),
    ...(source ? { from: source.slug } : {}),
    messages: said.map((m) => ({ from: m.from, text: m.text, at: m.at })),
  }
}

/** Recreate opens a thread on "Recreate “X” by Y" with that session attached. */
function recreatedFrom(first: Message): SessionRecord | undefined {
  const attached = typeof first.attachment === 'object' ? first.attachment.session : null
  return attached && first.text.startsWith('Recreate ') ? findSession(attached) : undefined
}

/** A live record with what the stored one had made, unless the live one says something newer. */
export function keepWhatWasMade(record: RecentChat, before: RecentChat | undefined): RecentChat {
  return {
    ...record,
    ...(!record.made && before?.made ? { made: before.made } : {}),
    ...(!record.play && before?.play ? { play: before.play } : {}),
  }
}

/**
 * Newest first, one row per thread, capped. A reopened thread comes back as
 * words only, so what it made is carried over rather than forgotten (U276).
 */
export function upsertRecentChat(list: readonly RecentChat[], record: RecentChat): RecentChat[] {
  const rest = list.filter((c) => c.id !== record.id)
  const before = list.find((c) => c.id === record.id)
  return [keepWhatWasMade(record, before), ...rest].sort((a, b) => b.at - a.at).slice(0, MAX_KEPT)
}

/**
 * Threads removed on this page load, with when they were last touched. The
 * removed one may still be open in the cockpit, which would write it straight
 * back; it returns only if you say something new in it.
 */
const removedAt = new Map<string, number>()

export function recordRecentChat(record: RecentChat): void {
  // Opening an example is not a conversation; saying something in it is.
  const sample = EXAMPLES.find((c) => c.id === record.id)
  if (sample && record.at <= sample.at) return
  const gone = removedAt.get(record.id)
  if (gone !== undefined && record.at <= gone) return
  removedAt.delete(record.id)
  writeJson(RECENT_CHATS_KEY, upsertRecentChat(readRecentChats(), record))
}

export function removeRecentChat(id: string): void {
  const list = readRecentChats()
  const chat = list.find((c) => c.id === id)
  if (!chat) return
  removedAt.set(id, chat.at)
  writeJson(RECENT_CHATS_KEY, list.filter((c) => c.id !== id))
}

export function restoreRecentChat(chat: RecentChat): void {
  removedAt.delete(chat.id)
  recordRecentChat(chat)
}

export function findRecentChat(id: string): RecentChat | undefined {
  return readRecentChats().find((c) => c.id === id) ?? EXAMPLES.find((c) => c.id === id)
}

/** The thread's words, back as messages the cockpit can open on. */
export function messagesOf(chat: RecentChat): Message[] {
  return chat.messages.map((m, i) => ({
    id: i + 1,
    from: m.from,
    text: m.text,
    at: m.at,
    // What was recreated stays attached, so reopening shows it and keeps its credit.
    ...(i === 0 && chat.from ? { attachment: { session: chat.from } } : {}),
    ...(m.from === 'user' ? { status: 'read' as const } : {}),
  }))
}

/** "just now", "12m ago", "2h ago", "Yesterday", "3d ago", then "4 Dec". */
export function relativeTime(at: number, now: number): string {
  const mins = Math.max(0, Math.round((now - at) / 60_000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (daysAgo(at, now) <= 0) return `${hours}h ago`
  const days = Math.max(1, daysAgo(at, now))
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export interface RecentChatRow {
  id: string
  title: string
  /** "2h ago · made a 10-min sleep session", or just "2h ago". */
  meta: string
  href: string
  /** Plays what the conversation made. */
  playTo?: string
  /** Someone else's session this one started from. */
  from?: { author: string; photo: SessionRecord['photo']; gradient: SessionRecord['gradient'] }
}

/** The rows Home shows: the newest three. */
export function recentChatRows(list: readonly RecentChat[], now: number, limit = 3): RecentChatRow[] {
  return [...list]
    .sort((a, b) => b.at - a.at)
    .slice(0, limit)
    .map((c) => ({
      id: c.id,
      title: c.title,
      meta: metaOf(c, now),
      href: c.slug ? `/chat/${c.slug}` : `/chat?thread=${encodeURIComponent(c.id)}`,
      ...(c.play ? { playTo: `/play/${c.play}` } : {}),
      ...fromOf(c),
    }))
}

function fromOf(c: RecentChat): Pick<RecentChatRow, 'from'> {
  const s = c.from ? findSession(c.from) : undefined
  return s ? { from: { author: s.author, photo: s.photo, gradient: s.gradient } } : {}
}

function metaOf(c: RecentChat, now: number): string {
  const when = relativeTime(c.at, now)
  const author = fromOf(c).from?.author
  if (author) return `${when} · recreated from ${author}`
  return c.made ? `${when} · made ${c.made}` : when
}

export interface RecentGroup {
  key: 'today' | 'yesterday' | 'week' | 'earlier'
  label: string
  rows: RecentChatRow[]
}

/** The Recent page's groups, by calendar day; empty groups are left out. */
export function groupRecentChats(list: readonly RecentChat[], now: number): RecentGroup[] {
  const groups: RecentGroup[] = [
    { key: 'today', label: 'Today', rows: [] },
    { key: 'yesterday', label: 'Yesterday', rows: [] },
    { key: 'week', label: 'Earlier this week', rows: [] },
    { key: 'earlier', label: 'Before that', rows: [] },
  ]
  const at = new Map(list.map((c) => [c.id, c.at]))
  for (const row of recentChatRows(list, now, list.length)) {
    const days = daysAgo(at.get(row.id) ?? now, now)
    // The heading already says "Yesterday"; the row need not say it again.
    const meta = days === 1 ? row.meta.replace(/^Yesterday( · )?/, '').replace(/^[mr]/, (l) => l.toUpperCase()) : row.meta
    groups[days <= 0 ? 0 : days === 1 ? 1 : days < 7 ? 2 : 3].rows.push({ ...row, meta })
  }
  return groups.filter((g) => g.rows.length > 0)
}

/** Every word typed must be somewhere in the conversation, yours or Aurelia's. */
export function searchRecentChats(list: readonly RecentChat[], query: string): RecentChat[] {
  const words = query.toLowerCase().replace(/’/g, "'").split(/\s+/).filter(Boolean)
  if (!words.length) return [...list]
  return list.filter((c) => {
    const text = [c.title, c.made ?? '', ...c.messages.map((m) => m.text)].join(' ').toLowerCase().replace(/’/g, "'")
    return words.every((w) => text.includes(w))
  })
}

/** Calendar days between two moments, in local time. */
function daysAgo(at: number, now: number): number {
  const day = (t: number) => {
    const d = new Date(t)
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000
  }
  return day(now) - day(at)
}

/** What a build made, in a few words: "a 12-min sleep session", else its name. */
export function madeLabel(session: SessionRecord | undefined, name: string): string {
  if (!session) return `“${name}”`
  const kind = session.category === 'Meditations' ? 'meditation' : `${session.category.toLowerCase()} session`
  return `a ${totalMinutes(session)}-min ${kind}`
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}
