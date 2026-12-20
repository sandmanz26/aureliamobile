import { z } from 'zod'
import { deletePilotData, sendPilotEvent } from '../api/pilot'
import { readJson, removeKey, writeJson } from '../lib/storage'
import { RELEASES } from '../versions/releases'
import { CODE, PID, formatAt, pilotEvent, type CheckinFormat, type PilotEvent } from './shape'

/**
 * The real check-in pilot on this device (U317, J424). Only a random participant id, the invite code, the consent
 * time and two counters live here (lib/storage): no name, email, contact or location. Events go to /api/pilot through
 * a small outbox, so a check-in made offline is sent with the next one instead of being lost.
 *
 * Light on purpose (no brain, no React): AuthContext and PlayerV15 import it.
 */

export const PILOT_KEY = 'aurelia.pilot'
export const OUTBOX_KEY = 'aurelia.pilot.outbox'
const OUTBOX_MAX = 200

export interface PilotRecord {
  pid: string
  code: string
  consentedAt: number
  /** Chapters finished in the pilot (the next one is played + 1). */
  played: number
  /** Check-ins answered: picks the next format (face → word → face → word → number). */
  answered: number
}

const schema = z.object({
  pid: z.string().regex(PID),
  code: z.string().regex(CODE),
  consentedAt: z.number(),
  played: z.number().int().min(0),
  answered: z.number().int().min(0),
}).nullable()

export const readPilot = (): PilotRecord | null => (RELEASES.checkinPilot ? readJson(PILOT_KEY, schema, null) : null)
/** True on staging for a browser that joined the pilot. */
export const inPilot = () => readPilot() !== null
const writePilot = (r: PilotRecord) => writeJson(PILOT_KEY, r)

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567'
/** 100 random bits, base32: `p-` + 20 characters. */
export function newPid(random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  return `p-${[...random(20)].map((b) => ALPHABET[b & 31]).join('')}`
}

export const nextFormat = (r: Pick<PilotRecord, 'answered'>): CheckinFormat => formatAt(r.answered)

/* ------------------------------------------------------------ the outbox */

interface Queued { code: string; pid: string; event: PilotEvent }
const outboxSchema = z.array(z.object({ code: z.string().regex(CODE), pid: z.string().regex(PID), event: pilotEvent }))
const readOutbox = (): Queued[] => readJson(OUTBOX_KEY, outboxSchema, [])

export type SendResult = { ok: true; safety?: 'crisis' | 'care' } | { ok: false; reason: 'not-open' | 'invalid' | 'offline' }

/** Sends everything queued, oldest first; stops at the first failure and keeps the rest. */
export async function flushOutbox(): Promise<SendResult> {
  let queue = readOutbox()
  let last: SendResult = { ok: true }
  while (queue.length) {
    const [head, ...rest] = queue
    try {
      const r = await sendPilotEvent(head.code, head.pid, head.event)
      if (!r.configured) return { ok: false, reason: 'not-open' }
      last = { ok: true, ...(r.safety ? { safety: r.safety } : {}) }
    } catch (error) {
      const status = (error as { status?: number }).status ?? 0
      // A refusal (bad code, consent missing, wrong shape) will not succeed later: drop it rather than block the rest.
      if (status === 400 || status === 403 || status === 413) {
        queue = rest
        writeJson(OUTBOX_KEY, queue)
        last = { ok: false, reason: 'invalid' }
        continue
      }
      return { ok: false, reason: 'offline' }
    }
    queue = rest
    writeJson(OUTBOX_KEY, queue)
  }
  return last
}

function enqueue(q: Queued) {
  writeJson(OUTBOX_KEY, [...readOutbox(), q].slice(-OUTBOX_MAX))
}

/* ------------------------------------------------------------ joining, recording, leaving */

/**
 * Consent: sent straight away (not queued), because the server is what says whether the code is valid. Only a stored
 * consent makes this browser a participant.
 */
export async function join(code: string, now = Date.now()): Promise<SendResult> {
  const pid = newPid()
  try {
    const r = await sendPilotEvent(code, pid, { type: 'consent', at: now, v: 1 })
    if (!r.configured) return { ok: false, reason: 'not-open' }
  } catch (error) {
    const status = (error as { status?: number }).status ?? 0
    return { ok: false, reason: status === 403 || status === 400 ? 'invalid' : 'offline' }
  }
  writePilot({ pid, code, consentedAt: now, played: 0, answered: 0 })
  return { ok: true }
}

/** A chapter finished: counted here, queued for the server. */
export function recordChapter(e: Omit<Extract<PilotEvent, { type: 'chapter' }>, 'type' | 'at' | 'ch'>, now = Date.now()): number {
  const r = readPilot()
  if (!r) return 0
  const ch = r.played + 1
  writePilot({ ...r, played: ch })
  enqueue({ code: r.code, pid: r.pid, event: { type: 'chapter', at: now, ch, ...e } })
  void flushOutbox()
  return ch
}

/** A check-in: queued and sent now; the answer says whether the note was flagged. */
export async function recordCheckin(e: Omit<Extract<PilotEvent, { type: 'checkin' }>, 'type' | 'at'>, now = Date.now()): Promise<SendResult> {
  const r = readPilot()
  if (!r) return { ok: false, reason: 'not-open' }
  writePilot({ ...r, answered: r.answered + 1 })
  enqueue({ code: r.code, pid: r.pid, event: { type: 'checkin', at: now, ...e } })
  return flushOutbox()
}

/**
 * Delete my data: the server copy first, then this device's record and outbox. If the server cannot be reached, the
 * local record is kept so the person can try again (leaving it would orphan their data with no way to delete it).
 */
export async function leavePilot(): Promise<{ ok: boolean }> {
  const r = readPilot()
  if (!r) return { ok: true }
  try {
    await deletePilotData(r.pid)
  } catch {
    return { ok: false }
  }
  removeKey(PILOT_KEY)
  removeKey(OUTBOX_KEY)
  return { ok: true }
}
