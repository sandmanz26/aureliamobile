/**
 * v13 per-chat Summary (U273, J369): what one conversation with Aurelia
 * amounted to, built only from what the thread stored.
 *
 * Read from a `RecentChat` record (Home's Recent rows, `/chat?thread=`) or
 * from the live thread on /chat, which is turned into the same record first.
 * Every field says honestly when the data is not there: a thread with no
 * check-in says "No check-in for this chat yet", never an invented feeling.
 *
 * Pure: no React, no storage.
 */
import type { RecentChat } from './recentChats'

export interface ChatCheckIn {
  /** Mood words, before and after (e.g. "Tense" → "Calmer"). */
  before: string
  after: string
  /** What the person said helped, if they said. */
  helped?: string
}

export interface ChatSummaryJourney {
  slug: string
  name: string
  where: string
}

export interface ChatSummary {
  id: string
  /** The brief, in plain words. */
  asked: string
  /** "A 12-min sleep session", or the honest empty line. */
  made: string
  madeMinutes: number | null
  feeling: string
  helped: string
  journey: string
  next: string
  /** Continue this chat. */
  continueHref: string
  /** Play, only when the thread made something playable. */
  playHref: string | null
  /** True when the thread has any data at all beyond the brief. */
  hasOutcome: boolean
}

const BRIEF_MAX = 220

/** The first brief, plain: whitespace folded, a long one cut at a word with "…". */
export function plainBrief(text: string): string {
  const one = text.replace(/\s+/g, ' ').trim()
  if (one.length <= BRIEF_MAX) return one
  const cut = one.slice(0, BRIEF_MAX)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 80))}…`
}

/** "a 12-min sleep session" → 12. */
export function minutesOf(made: string | undefined): number | null {
  const m = made?.match(/(\d+)\s*-?\s*min/)
  return m ? Number(m[1]) : null
}

function capitalise(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s
}

export function buildChatSummary(
  chat: RecentChat,
  opts: { checkIn?: ChatCheckIn | null; journeys?: readonly ChatSummaryJourney[] } = {},
): ChatSummary {
  const madeMinutes = minutesOf(chat.made)
  const playSlug = chat.playSlug ?? chat.slug ?? null
  const journey = chat.slug ? opts.journeys?.find((j) => j.slug === chat.slug) : undefined
  const checkIn = opts.checkIn ?? null
  const made = chat.made ? capitalise(chat.made) : 'Nothing made yet. Aurelia is still listening.'

  let next: string
  if (!chat.made) next = 'Tell Aurelia a little more, and it will make your session.'
  else if (!checkIn) next = 'Play it when you have a quiet moment, then say how it felt.'
  else if (journey) next = `Carry on with ${journey.name.toLowerCase()}: ${journey.where.toLowerCase()} is next.`
  else next = 'Play it again tonight, or ask for a gentler version.'

  return {
    id: chat.id,
    asked: plainBrief(chat.title),
    made,
    madeMinutes,
    feeling: checkIn ? `${checkIn.before} → ${checkIn.after}` : 'No check-in for this chat yet',
    helped: checkIn?.helped ?? (checkIn ? 'You didn’t say what helped' : 'Not known yet: it shows here after a check-in'),
    journey: journey ? `${journey.name} · ${journey.where}` : 'Not part of a journey yet',
    next,
    continueHref: chat.slug ? `/chat/${chat.slug}` : `/chat?thread=${encodeURIComponent(chat.id)}`,
    playHref: chat.made && playSlug ? `/play/${playSlug}` : null,
    hasOutcome: Boolean(chat.made || checkIn),
  }
}

/** A 0–100 feeling on the journey's own scale, in one word. */
export function feelingWord(score: number): string {
  if (score < 40) return 'Heavy'
  if (score < 50) return 'Tense'
  if (score < 60) return 'Unsettled'
  if (score < 70) return 'Calmer'
  return 'Settled'
}

/** The check-ins of the journey a thread belongs to, as one before → after. */
export function checkInFromJourney(session: { startScore: number; nowScore: number; topDriver: string; chaptersDone: number }): ChatCheckIn | null {
  if (session.chaptersDone < 1) return null
  return { before: feelingWord(session.startScore), after: feelingWord(session.nowScore), helped: session.topDriver }
}
