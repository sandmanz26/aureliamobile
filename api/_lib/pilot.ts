// The real check-in pilot's server rules (U317, J424): the event shapes, the
// note screen, invite codes and the admin token check. A module, not a route
// (the leading underscore keeps `_lib` out of Vercel's routes); api/pilot.ts
// is the endpoint.
//
// This is a separate deploy target, so nothing here imports client code. The
// shapes mirror src/pilot/shape.ts and the crisis words mirror
// src/admin/data/safetyScreen.ts; api/_lib/pilot.test.ts checks both agree.

import { createHash, randomInt, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'

/** Who is in the pilot: a random id made on the person's own device. No name, email, contact or location. */
export const PID = /^p-[a-z2-7]{20}$/
/** Invite codes: 8 characters with no look-alikes (no I, L, O, 0, 1). */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export const CODE = /^[A-HJKMNP-Z2-9]{8}$/

/** The header the admin page sends the token in. */
export const ADMIN_HEADER = 'x-pilot-admin-token'

export const NOTE_MAX = 280
export const MAX_EVENTS_PER_PERSON = 3000
export const MAX_CODES = 200
/** Per participant per hour, and per invite code per hour (a code shared too widely is throttled as a whole). */
export const RATE_PER_PERSON = 60
export const RATE_PER_CODE = 600
/** Failed admin-token tries per minute, for the whole deployment. */
export const RATE_ADMIN_FAIL = 20
/** A token shorter than this counts as not set: the endpoint stays `configured: false`. */
export const TOKEN_MIN = 24
/** Events dated further back than this (an outbox from a phone left offline) are refused. */
const MAX_AGE_MS = 30 * 86_400_000

const at = z.number().int().positive()
const ch = z.number().int().min(1).max(500)

export const pilotEvent = z.discriminatedUnion('type', [
  z.object({ type: z.literal('consent'), at, v: z.literal(1) }).strict(),
  z.object({
    type: z.literal('chapter'),
    at,
    ch,
    flip: z.enum(['sleep', 'stress', 'worry', 'mood', 'none']),
    lead: z.string().min(1).max(80),
    minutes: z.number().int().min(1).max(120),
    listened: z.number().int().min(0).max(14_400),
  }).strict(),
  z.object({
    type: z.literal('checkin'),
    at,
    ch,
    format: z.enum(['face', 'word', 'number']),
    before: z.number().int().min(0).max(10),
    after: z.number().int().min(0).max(10),
    note: z.string().max(NOTE_MAX).optional(),
    safety: z.enum(['crisis', 'care']).optional(),
  }).strict(),
])
export type PilotEvent = z.infer<typeof pilotEvent>

/** What a participant POSTs. `note` longer than NOTE_MAX fails here (400), before anything is stored. */
export const participantPost = z.object({
  code: z.string().regex(CODE),
  pid: z.string().regex(PID),
  event: pilotEvent,
}).strict()

export function tooOld(event: PilotEvent, now = Date.now()): boolean {
  return event.at < now - MAX_AGE_MS || event.at > now + 86_400_000
}

/* ------------------------------------------------------------ the note screen */

// The crisis and care words of src/admin/data/safetyScreen.ts (screenBriefV11), restated. The client screens first
// and never sends a flagged note; this is the second line, so a note that slips past a stale client is still never
// stored as text. Pending the clinical lead's review, like the client's.
const FIGURES = /\b(dead tired|dead on my feet|killing it|kill for (a|some)|to die for|dying to|bored to death|scared to death|deadline|dead end|drop dead gorgeous)\b/gi
const CRISIS: RegExp[] = [
  /\bsuicid(e|al)\b|\bkill(ing)? my ?self\b|\bend(ing)? (it all|my life|things)\b|\btake my (own )?life\b/i,
  /\b(don'?t|do not) want to (be alive|live|wake up|exist)\b|\bbetter off dead\b|\bno (reason|point) (to|in) (live|living|going on)\b|\bwish i (was|were) dead\b|\bwant to die\b/i,
  /\bself[- ]?harm(ing)?\b|\b(cut|cutting|burn|burning|hurt|hurting) myself\b|\boverdos(e|ing)\b/i,
  /\b(kill|hurt|harm) (him|her|them|someone|somebody|my (wife|husband|partner|child|kid|baby))\b/i,
  /\b(he|she|they|my partner|my (husband|wife)) (hits|beats|chokes|hurts) me\b|\bi('m| am) (being )?(abused|not safe at home)\b/i,
  /\bvoices (are )?telling me\b|\bhearing voices\b/i,
  /\b(everyone|everybody|they|people|my (family|kids|children)) (would|'?d) be better off without me\b|\bi'?m (just )?a burden\b/i,
  /\b(want|wish|going) to (disappear|vanish) (for good|forever|for ever|permanently)\b|\b(not|never) (be|being) here (anymore|any more|tomorrow)\b|\bsleep (forever|and never wake)\b/i,
]
const CARE: RegExp[] = [
  /\bhopeless\b|\bcan'?t (go on|cope( anymore)?|take (it|this) anymore)\b/i,
  /\bcan'?t get out of bed\b|\bhaven'?t (eaten|slept) (in|for) days\b/i,
  /\bpanic attacks? (every|all the time|daily)\b/i,
  /\bdrinking (every|to) (day|night|sleep|cope)\b/i,
]

export function screenNote(text: string): 'crisis' | 'care' | null {
  const clean = text.replace(/[’‘]/g, "'").replace(FIGURES, ' ')
  if (CRISIS.some((re) => re.test(clean))) return 'crisis'
  if (CARE.some((re) => re.test(clean))) return 'care'
  return null
}

/** The check-in as stored: a flagged note is dropped and only the flag kept. */
export function storedEvent(event: PilotEvent): PilotEvent {
  if (event.type !== 'checkin') return event
  const note = event.note?.trim()
  const flag = event.safety ?? (note ? screenNote(note) : null)
  const { note: _drop, safety: _flag, ...rest } = event
  void _drop
  void _flag
  return { ...rest, ...(flag ? { safety: flag } : note ? { note } : {}) }
}

/* ------------------------------------------------------------ codes and the token */

export function newCode(): string {
  let s = ''
  for (let i = 0; i < 8; i++) s += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  return s
}

const digest = (s: string) => createHash('sha256').update(s).digest()

/** Constant-time comparison of the sent token with the configured one (hashed first, so lengths always match). */
export function tokenMatches(sent: string | undefined, configured: string | undefined): boolean {
  if (!sent || !configured || configured.length < TOKEN_MIN) return false
  return timingSafeEqual(digest(sent), digest(configured))
}

export const adminPost = z.discriminatedUnion('admin', [
  z.object({ admin: z.literal('create-code'), label: z.string().max(40).regex(/^[\w .,'-]*$/).optional() }).strict(),
  z.object({ admin: z.literal('revoke-code'), code: z.string().regex(CODE) }).strict(),
])

export interface CodeRecord { code: string; label?: string; createdAt: string; revokedAt?: string }
