import { z } from 'zod'
import type { CheckIn } from '../lib/journey'
import { readJson, removeKey, writeJson } from '../lib/storage'
import { readHealth, writeHealth } from '../v18/store'
import type { HealthNote } from '../v18/practice'
import { BRAIN_VERSION, currentType, type Health19, type Note19, type Played } from './brain'

/** Design v19 (J504): what v19 keeps, in this browser only. */
const HEALTH = 'aurelia.v19.health'
const KINDS = 'aurelia.v19.kinds'
const NOS = 'aurelia.v19.nos'
const FLIPPED = 'aurelia.v19.flipped'

const note = z.enum(['breathing', 'heart', 'pregnancy', 'pain', 'mobility', 'panic', 'hearing', 'low-vision'])
const V18: Note19[] = ['breathing', 'heart', 'pregnancy', 'pain']
/** The answer given in v18 counts here too; `null` = never answered. */
export function readHealth19(): Health19 {
  const own = readJson<Note19[] | null | undefined>(HEALTH, z.array(note).nullable(), undefined)
  return own !== undefined ? own : readHealth()
}
/**
 * Kept twice: in full for v19, and as v18's four notes for the parts that are v18's (the chat, the minute of breathing).
 * Panic attacks count as "breathing" there, so slow paced breathing is not offered.
 */
export function writeHealth19(h: Health19) {
  writeJson(HEALTH, h)
  writeHealth(h === null ? null : ([...new Set(h.map((n) => (n === 'panic' ? 'breathing' : n)).filter((n) => V18.includes(n)))] as HealthNote[]))
}

/**
 * Which kind of practice each chapter was, by the time it was played. The answer to it is the check-in of that time.
 * J532: each row also keeps the brain's version it was written under (`v`; rows from before have none and still read),
 * and a kind is read as this pack knows it: renamed kinds under their new name, kinds the pack no longer has left out.
 */
const kinds = z.array(z.object({ at: z.number(), type: z.string().max(40), v: z.string().max(40).optional() }))
type Kind = z.infer<typeof kinds>[number]
/** The rows as stored, for writing back: nothing is dropped from storage because a later pack does not know it. */
const storedKinds = (): Kind[] => readJson(KINDS, kinds, [])
export const readKinds = (aliases?: Record<string, string | null>): Kind[] => storedKinds().flatMap((k) => { const t = currentType(k.type, aliases); return t ? [{ ...k, type: t }] : [] })
export const addKind = (at: number, type: string) => writeJson(KINDS, [...storedKinds().filter((k) => k.at !== at), { at, type, v: BRAIN_VERSION }])
export const history19 = (checkIns: Pick<CheckIn, 'at' | 'mood'>[]): Played[] => readKinds().map((k) => ({ type: k.type, mood: checkIns.find((c) => c.at === k.at)?.mood ?? null }))

/** "Not for me": that kind rests for a while. Nothing else is kept about it. */
const nos = z.array(z.object({ type: z.string().max(40), done: z.number(), v: z.string().max(40).optional() }))
type No = z.infer<typeof nos>[number]
const storedNos = (): No[] => readJson(NOS, nos, [])
export const readNos = (aliases?: Record<string, string | null>): No[] => storedNos().flatMap((n) => { const t = currentType(n.type, aliases); return t ? [{ ...n, type: t }] : [] })
export const addNo = (type: string, done: number) => writeJson(NOS, [...storedNos().filter((n) => n.type !== type), { type, done, v: BRAIN_VERSION }])
export const dropNo = (type: string) => writeJson(NOS, storedNos().filter((n) => n.type !== type))

/** The moment "this has changed" is shown once a plan. */
export const flipSeen = () => readJson<boolean>(FLIPPED, z.boolean(), false)
export const markFlipSeen = () => writeJson(FLIPPED, true)

/** A new plan starts clean; the health notes stay. */
export function clearPlan19() {
  removeKey(KINDS)
  removeKey(NOS)
  removeKey(FLIPPED)
}
