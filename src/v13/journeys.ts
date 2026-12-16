/**
 * v13 Progress → Journeys (U274, J370): one card per journey, its plan inside it.
 *
 * The business owner read the old Journey and Plan tabs as "the same content
 * with slight different data and CTAs": the same three journeys shown twice,
 * once as chat sessions with a /100 score and once as StateFlips with a
 * percentage, an "Open in Chat" and an ×. This module is the one place a
 * journey becomes a card: a plain-words name, where you are, one soft
 * progress value, a status word (never a score) and one action, Continue.
 * The plan ahead, the chapters done and what helped live in the card's
 * pop-up, never on the card.
 *
 * Pure apart from the removed-journeys list in storage; no React.
 */
import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'
import type { JourneyChatSession } from './progressSessions'

export const REMOVED_JOURNEYS_KEY = 'aurelia.v13.removedJourneys'

export type JourneyStatus = 'Just started' | 'Getting steadier' | 'A softer week'

export interface JourneyCard {
  id: string
  /** The journey in plain words, never truncated ("Sleeping more deeply"). */
  name: string
  /** "Chapter 4 of 20": the chapter you are on next. */
  where: string
  /** 0–1, drawn as one soft bar; never printed as a number. */
  progress: number
  status: JourneyStatus
  /** Continue opens this chapter's chat. */
  continueHref: string
  /** "Next: Deeper Evening Downshift · 12 min", for the pop-up and the button's accessible name. */
  nextLine: string
}

/** The name a person would use, not the catalogue title. */
export function plainJourneyName(session: Pick<JourneyChatSession, 'id' | 'title'>): string {
  const id = session.id.toLowerCase()
  if (id.includes('sleep')) return 'Sleeping more deeply'
  if (id.includes('unwind') || id.includes('calm') || id.includes('stress')) return 'Unwinding after work'
  if (id.includes('morning') || id.includes('focus') || id.includes('clarity')) return 'Clearer, steadier mornings'
  return session.title
}

export function journeyStatus(session: Pick<JourneyChatSession, 'mood' | 'chaptersDone'>): JourneyStatus {
  if (session.mood === 'dip') return 'A softer week'
  if (session.chaptersDone <= 1) return 'Just started'
  return 'Getting steadier'
}

export function journeyCard(session: JourneyChatSession): JourneyCard {
  const total = Math.max(session.totalChapters, 1)
  const current = Math.min(session.nextChapter.number, total)
  return {
    id: session.id,
    name: plainJourneyName(session),
    where: `Chapter ${current} of ${total}`,
    progress: Math.min(1, Math.max(0.04, session.chaptersDone / total)),
    status: journeyStatus(session),
    continueHref: `/chat/${session.slug}`,
    nextLine: `Next: ${session.nextChapter.title} · ${session.nextChapter.minutes}\u00a0min`,
  }
}

/** One card per journey: a journey id never appears twice, and removed ones are left out. */
export function journeyCards(sessions: readonly JourneyChatSession[], removed: readonly string[] = []): JourneyCard[] {
  const seen = new Set<string>()
  const out: JourneyCard[] = []
  for (const s of sessions) {
    if (seen.has(s.id) || removed.includes(s.id)) continue
    seen.add(s.id)
    out.push(journeyCard(s))
  }
  return out
}

/** The plan ahead, for the pop-up: the next chapter, then how many remain. */
export function planAhead(session: JourneyChatSession): string[] {
  const left = Math.max(0, session.totalChapters - session.chaptersDone - 1)
  const lines = [`Next: Chapter ${session.nextChapter.number}, ${session.nextChapter.title} (${session.nextChapter.minutes} min)`]
  if (left > 0) lines.push(`Then ${left} more ${left === 1 ? 'chapter' : 'chapters'}, re-planned after each check-in`)
  if (session.mood === 'dip') lines.push('Shorter and gentler for now, until the week settles')
  return lines
}

const removedSchema = z.array(z.string())

export function readRemovedJourneys(): string[] {
  return readJson<string[]>(REMOVED_JOURNEYS_KEY, removedSchema, [])
}

export function writeRemovedJourneys(ids: readonly string[]): void {
  writeJson(REMOVED_JOURNEYS_KEY, [...new Set(ids)])
}
