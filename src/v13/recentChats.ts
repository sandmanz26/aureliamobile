import { z } from 'zod'
import type { Message } from '../chat/thread'
import { totalMinutes, type SessionRecord } from '../lib/sessions'
import { readJson, writeJson } from '../lib/storage'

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
const MAX_KEPT = 12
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
  /** A catalogue session's conversation reopens at /chat/<slug>. */
  slug?: string
  /** A built draft's catalogue slug, so the chat's Summary can offer Play (U274). */
  playSlug?: string
  messages: { from: 'aurelia' | 'user'; text: string; at: number }[]
}

const schema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    at: z.number(),
    made: z.string().optional(),
    slug: z.string().optional(),
    playSlug: z.string().optional(),
    messages: z.array(z.object({ from: z.enum(['aurelia', 'user']), text: z.string(), at: z.number() })),
  }),
)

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
  playSlug?: string | null,
): RecentChat | null {
  const first = messages.find((m) => m.from === 'user' && m.text.trim())
  if (!first) return null
  const said = messages.filter((m) => m.text.trim()).slice(-MAX_MESSAGES)
  return {
    id: `t${first.at}`,
    title: oneLine(first.text),
    at: Math.max(...messages.map((m) => m.at)),
    ...(made ? { made } : {}),
    ...(slug ? { slug } : {}),
    ...(made && playSlug ? { playSlug } : {}),
    messages: said.map((m) => ({ from: m.from, text: m.text, at: m.at })),
  }
}

/** Newest first, one row per thread, capped. */
export function upsertRecentChat(list: readonly RecentChat[], record: RecentChat): RecentChat[] {
  const rest = list.filter((c) => c.id !== record.id)
  return [record, ...rest].sort((a, b) => b.at - a.at).slice(0, MAX_KEPT)
}

/**
 * A reopened thread (`?thread=`) starts with no build of its own on the deck,
 * so the live record would forget what the thread made. Keep what was stored
 * unless the live thread says something newer (U274).
 */
export function withStored(record: RecentChat, stored: RecentChat | undefined): RecentChat {
  if (!stored || stored.id !== record.id) return record
  const made = record.made ?? stored.made
  const slug = record.slug ?? stored.slug
  const playSlug = record.made ? record.playSlug : stored.playSlug
  return { ...record, ...(made ? { made } : {}), ...(slug ? { slug } : {}), ...(playSlug ? { playSlug } : {}) }
}

export function recordRecentChat(record: RecentChat): void {
  writeJson(RECENT_CHATS_KEY, upsertRecentChat(readRecentChats(), record))
}

export function findRecentChat(id: string): RecentChat | undefined {
  return readRecentChats().find((c) => c.id === id)
}

/** The thread's words, back as messages the cockpit can open on. */
export function messagesOf(chat: RecentChat): Message[] {
  return chat.messages.map((m, i) => ({
    id: i + 1,
    from: m.from,
    text: m.text,
    at: m.at,
    ...(m.from === 'user' ? { status: 'read' as const } : {}),
  }))
}

/** "just now", "12m ago", "2h ago", "Yesterday", "3d ago", then "4 Dec". */
export function relativeTime(at: number, now: number): string {
  const mins = Math.max(0, Math.round((now - at) / 60_000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export interface RecentChatRow {
  id: string
  title: string
  /** "2h ago · made a 10-min sleep chapter", or "2h ago · still talking". */
  meta: string
  href: string
}

/** The rows Home shows: the newest three. */
export function recentChatRows(list: readonly RecentChat[], now: number, limit = 3): RecentChatRow[] {
  return [...list]
    .sort((a, b) => b.at - a.at)
    .slice(0, limit)
    .map((c) => ({
      id: c.id,
      title: c.title,
      meta: `${relativeTime(c.at, now)} · ${c.made ? `made ${c.made}` : 'still talking'}`,
      href: c.slug ? `/chat/${c.slug}` : `/chat?thread=${encodeURIComponent(c.id)}`,
    }))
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
