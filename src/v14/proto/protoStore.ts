import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { readJson, readString, removeKey, writeJson, writeString } from '../../lib/storage'

/**
 * The prototype's light store (U290): what the real v14 screens read while a
 * journey is simulated. No graph and no brain in here, so Create, Me, Progress
 * and the chat can import it without pulling the engine into their chunks.
 * ProtoRunnerV14 (lazy) is the only writer.
 */

export const PROTO_KEY = 'aurelia.proto.v14'
export const PROTO_STATE_KEY = 'aurelia.proto.v14.state'
export const PROTO_LOG_KEY = 'aurelia.proto.v14.log'
export const PROTO_BACKUP_KEY = 'aurelia.proto.v14.journeyBackup'
const EVENT = 'aurelia:proto'
const REQUEST = 'aurelia:proto-request'

const snapshotSchema = z.object({
  active: z.boolean(),
  day: z.number(),
  time: z.string(),
  chapter: z.number(),
  flipChapter: z.number(),
  flipLabel: z.string().nullable(),
  demoState: z.enum(['first_time', 'active', 'rough']),
  sentence: z.string(),
  tonight: z.object({ title: z.string(), minutes: z.string(), why: z.string() }).nullable(),
  node: z.object({
    id: z.string(),
    title: z.string(),
    screen: z.string(),
    copy: z.string(),
    coach: z.string().nullable(),
    choices: z.array(z.object({ id: z.string(), label: z.string() })),
  }),
})

export type ProtoSnapshot = z.infer<typeof snapshotSchema>

let cacheRaw: string | null | undefined
let cache: ProtoSnapshot | null = null

export function readProtoSnapshot(): ProtoSnapshot | null {
  const raw = readString(PROTO_KEY)
  if (raw === cacheRaw) return cache
  cacheRaw = raw
  cache = raw ? readJson<ProtoSnapshot | null>(PROTO_KEY, snapshotSchema.nullable(), null) : null
  return cache
}

export function writeProtoSnapshot(s: ProtoSnapshot | null) {
  if (s) writeJson(PROTO_KEY, s)
  else removeKey(PROTO_KEY)
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn)
  window.addEventListener('storage', fn)
  return () => {
    window.removeEventListener(EVENT, fn)
    window.removeEventListener('storage', fn)
  }
}

/** The running prototype as the real screens see it, or null. */
export const useProtoSnapshot = (): ProtoSnapshot | null => useSyncExternalStore(subscribe, readProtoSnapshot, () => null)

/* ------------------------------------------------------------ Requests to the runner */

export type ProtoRequest = { type: 'start' } | { type: 'respond' } | { type: 'controls' } | { type: 'log' } | { type: 'choose'; id: string }

let pending: ProtoRequest | null = null

/** Ask the runner to do something; the mount loads it first when needed. */
export function protoRequest(r: ProtoRequest) {
  pending = r
  window.dispatchEvent(new Event(REQUEST))
}

/** The runner takes the request waiting for it (once). */
export function takeProtoRequest(): ProtoRequest | null {
  const r = pending
  pending = null
  return r
}

export function onProtoRequest(fn: () => void) {
  window.addEventListener(REQUEST, fn)
  return () => window.removeEventListener(REQUEST, fn)
}

/* ------------------------------------------------------------ The journey the real screens read */

const NONE = '__none__'

/** Keep the person's own journey aside while the prototype writes a simulated one. */
export function backupJourney() {
  if (readString(PROTO_BACKUP_KEY) !== null) return
  writeString(PROTO_BACKUP_KEY, readString('aurelia.journey') ?? NONE)
}

export function restoreJourney() {
  const raw = readString(PROTO_BACKUP_KEY)
  if (raw === null) return
  if (raw === NONE) removeKey('aurelia.journey')
  else writeString('aurelia.journey', raw)
  removeKey(PROTO_BACKUP_KEY)
}
