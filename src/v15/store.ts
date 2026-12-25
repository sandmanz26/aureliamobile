import { z } from 'zod'
import { recordEvent } from '../demo/insights/tracker'
import { readJourney, startJourney, type CheckIn } from '../lib/journey'
import { readJson, removeKey, writeJson } from '../lib/storage'
import { fmtEvent, type EventName, type EventProps } from './events'
import { KICK_FLIPS, flipName, kickFlip, type KickFlip, type KickId } from './kickstart'
import { dayIndex } from './milestones'

/**
 * Design v15: the StateFlip a person began, kept in this browser beside
 * `aurelia.journey` (whose check-ins are the chapters played) until accounts
 * exist. Never sent anywhere; only the events (ids and numbers) are.
 */
export const V15_KEY = 'aurelia.v15.flip'

export interface V15Flip {
  kick: KickId
  minutes: number
  startedAt: number
  /** True when the check-ins are a review sample (`?journey=`), so every insight says Example. */
  example: boolean
  /** Milestones whose moment was shown. */
  seen: string[]
}

const schema = z.object({
  kick: z.enum(['sleep', 'stress', 'worry', 'mood']),
  minutes: z.number().int().min(3).max(60),
  startedAt: z.number(),
  example: z.boolean(),
  seen: z.array(z.string()),
}).nullable()

export const readV15 = (): V15Flip | null => readJson(V15_KEY, schema, null)
export const writeV15 = (f: V15Flip) => writeJson(V15_KEY, f)

/** The journey only counts when `aurelia.journey` is the one this StateFlip started. */
export function readV15Journey(): { flip: KickFlip; record: V15Flip; checkIns: CheckIn[] } | null {
  const record = readV15()
  const flip = kickFlip(record?.kick)
  const journey = readJourney()
  if (!record || !flip || !journey || journey.slug !== flip.slug) return null
  return { flip, record, checkIns: journey.checkIns }
}

/** Begin: the StateFlip and an empty journey whose chapter 1 plays the stand-in recording. */
export function beginFlip(kick: KickId, minutes: number, now = Date.now()): KickFlip {
  const flip = kickFlip(kick) ?? KICK_FLIPS[0]
  writeV15({ kick: flip.id, minutes, startedAt: now, example: false, seen: [] })
  startJourney({ goal: flip.id === 'sleep' ? 'sleep' : flip.id === 'stress' ? 'calm' : flip.id === 'worry' ? 'regulate' : 'energy', name: flipName(flip), slug: flip.slug, href: `/play/${flip.slug}` })
  return flip
}

export function markSeen(id: string) {
  const r = readV15()
  if (r && !r.seen.includes(id)) writeV15({ ...r, seen: [...r.seen, id] })
}

/** One journey event, in system language (events.ts). */
export const logEvent = (name: EventName, props: EventProps = {}) => recordEvent(fmtEvent(name, props))

/* ------------------------------------------------------------ Review samples */

export const SAMPLES = ['new', 'first', 'tonight', 'streak', 'missed', 'stall', 'easier', 'halfway'] as const
export type Sample = (typeof SAMPLES)[number]

const at = (now: number, daysAgo: number, hour = 22) => {
  const d = new Date(now - daysAgo * 86_400_000)
  d.setHours(hour, 15, 0, 0)
  return d.getTime()
}

/**
 * Example check-ins for a review (`/home?journey=streak`, `/wellness?journey=stall`),
 * so every coach moment and milestone can be seen without living through it.
 * Marked `example`, so every insight says Example. `seenAllBut` leaves the
 * newest milestone unseen, so its moment shows.
 */
export function sampleCheckIns(s: Sample, now = Date.now()): CheckIn[] {
  const series = (moods: number[], lastDaysAgo: number) => moods.map((mood, i) => ({ at: at(now, lastDaysAgo + moods.length - 1 - i), mood }))
  switch (s) {
    case 'new': return []
    case 'first': return series([3], 0)
    case 'tonight': return series([3, 4], 1)
    case 'streak': return series([3, 3, 4], 0)
    case 'missed': return series([3, 4, 3], 3)
    case 'stall': return series([3, 3, 4, 3, 3, 2], 1)
    case 'easier': return series([2, 3, 3, 3, 4, 3, 4, 4, 4], 0)
    case 'halfway': return series(Array.from({ length: 22 }, (_, i) => (i < 6 ? 3 : i < 14 ? (i % 3 ? 4 : 3) : i % 4 ? 4 : 5)), 0)
  }
}

export function applySample(s: Sample, now = Date.now()) {
  // v18's chapters without an answer and its half-played chapter belong to the journey being replaced.
  for (const k of ['aurelia.v18.plays', 'aurelia.v18.open', 'aurelia.v18.risk', 'aurelia.v19.kinds', 'aurelia.v19.nos', 'aurelia.v19.flipped']) removeKey(k)
  if (s === 'new') {
    removeKey(V15_KEY)
    removeKey('aurelia.journey')
    return
  }
  const flip = KICK_FLIPS[0]
  const checkIns = sampleCheckIns(s, now)
  const seen = (['m1', 'm2', 'm3', 'm4', 'm5'] as const).slice(0, s === 'first' ? 0 : s === 'streak' ? 1 : s === 'easier' ? 2 : s === 'halfway' ? 3 : 5)
  writeV15({ kick: flip.id, minutes: 10, startedAt: checkIns[0]?.at ?? now, example: true, seen: s === 'stall' || s === 'missed' || s === 'tonight' ? ['m1', 'm2', 'm3', 'm4', 'm5'] : [...seen] })
  writeJson('aurelia.journey', { goal: 'sleep', name: flipName(flip), slug: flip.slug, href: `/play/${flip.slug}`, checkIns })
}

/** `?journey=<sample>` in a URL loads that review sample (no-op otherwise). */
export function applySampleFromSearch(search: string) {
  const s = new URLSearchParams(search).get('journey')
  if (s && (SAMPLES as readonly string[]).includes(s)) applySample(s as Sample)
}

/** Whole calendar days between two times (for tests and copy). */
export const daysBetween = (a: number, b: number) => dayIndex(b) - dayIndex(a)
