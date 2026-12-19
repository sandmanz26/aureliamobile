// The real check-in pilot (U317, J424): an invite-only, staging-only pilot whose real check-ins replace the
// simulated persona reality (assumption A-resp) in the learning loop. Plan: docs/pilot/REAL-CHECKIN-PILOT.md.
//
// Participant side (no token; a valid invite code is the ticket, the random participant id the key):
//   POST   /api/pilot  { code, pid, event }   -> one consent, chapter or check-in event
//   DELETE /api/pilot  { pid }                 -> removes every event of that participant
// Admin side (header `x-pilot-admin-token`, checked against env PILOT_ADMIN_TOKEN, never in the bundle):
//   GET    /api/pilot                          -> codes, pseudonymous participants and their events, deletions count
//   POST   /api/pilot  { admin: 'create-code', label? } | { admin: 'revoke-code', code }
//
// Reads are never open: /admin has no authentication (a known P0) and this is health-adjacent data, so every read
// needs the token. Without KV, without a token of at least TOKEN_MIN characters, or on production, the endpoint
// answers `configured: false` and stores nothing. Keys are scoped per deployment like /api/config (scopedKey), so a
// staging pilot never writes where production reads. A note that matches a safety word is never stored as text: only
// the flag is kept (the client screens first; storedEvent screens again).

import { ENVIRONMENT, headerOf, kvConfigured, noStore, parseBody, redis, scopedKey } from './_lib/kv.js'
import type { Req, Res } from './_lib/kv.js'
import {
  ADMIN_HEADER,
  MAX_CODES,
  MAX_EVENTS_PER_PERSON,
  PID,
  RATE_ADMIN_FAIL,
  RATE_PER_CODE,
  RATE_PER_PERSON,
  TOKEN_MIN,
  adminPost,
  newCode,
  participantPost,
  storedEvent,
  tokenMatches,
  tooOld,
  type CodeRecord,
} from './_lib/pilot.js'

const BASE = 'aurelia:pilot'
const PREFIX = scopedKey(BASE)
const K = {
  codes: `${PREFIX}:codes`,
  people: `${PREFIX}:people`,
  deleted: `${PREFIX}:deleted`,
  events: (pid: string) => `${PREFIX}:events:${pid}`,
  rate: (what: string, window: number) => `${PREFIX}:rl:${what}:${window}`,
}

const TOKEN = process.env.PILOT_ADMIN_TOKEN ?? ''
const tokenSet = TOKEN.length >= TOKEN_MIN
/** The bare key means production (or no Vercel env at all): the pilot never runs there. */
const production = PREFIX === BASE
const configured = kvConfigured && tokenSet && !production

async function overLimit(what: string, limit: number, seconds: number): Promise<boolean> {
  const window = Math.floor(Date.now() / (seconds * 1000))
  const key = K.rate(what, window)
  const n = Number(await redis(['INCR', key]))
  if (n === 1) await redis(['EXPIRE', key, seconds * 2])
  return n > limit
}

/** True when the request carries the admin token; otherwise answers 401 (or 429 after too many failures). */
async function admin(req: Req, res: Res): Promise<boolean> {
  if (tokenMatches(headerOf(req, ADMIN_HEADER), TOKEN)) return true
  if (await overLimit('admin-fail', RATE_ADMIN_FAIL, 60)) {
    res.status(429).json({ configured: true, error: 'Too many tries. Wait a minute.' })
    return false
  }
  res.status(401).json({ configured: true, error: 'Pilot admin token required' })
  return false
}

const parse = <T>(s: unknown): T | null => {
  if (typeof s !== 'string') return null
  try {
    return JSON.parse(s) as T
  } catch {
    return null
  }
}

async function readCodes(): Promise<CodeRecord[]> {
  const flat = (await redis(['HGETALL', K.codes])) as string[] | null
  const out: CodeRecord[] = []
  for (let i = 1; i < (flat?.length ?? 0); i += 2) {
    const c = parse<CodeRecord>(flat![i])
    if (c) out.push(c)
  }
  return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export default async function handler(req: Req, res: Res) {
  noStore(res)

  if (req.method !== 'GET' && req.method !== 'POST' && req.method !== 'DELETE') {
    res.status(405).json({ error: 'Use GET, POST or DELETE' })
    return
  }
  if (!configured) {
    res.status(200).json({ configured: false, scope: PREFIX, environment: ENVIRONMENT || 'unknown', kv: kvConfigured, token: tokenSet, production, stored: false })
    return
  }

  try {
    if (req.method === 'GET') {
      if (!(await admin(req, res))) return
      const [codes, pids, deleted] = await Promise.all([readCodes(), redis(['SMEMBERS', K.people]) as Promise<string[] | null>, redis(['GET', K.deleted])])
      const participants = await Promise.all(
        (pids ?? []).filter((p) => PID.test(p)).sort().map(async (pid) => {
          const rows = ((await redis(['LRANGE', K.events(pid), 0, -1])) as string[] | null) ?? []
          return { pid, events: rows.map((r) => parse<Record<string, unknown>>(r)).filter((e) => e !== null) }
        }),
      )
      res.status(200).json({ configured: true, scope: PREFIX, environment: ENVIRONMENT || 'unknown', codes, participants, deleted: Number(deleted ?? 0) })
      return
    }

    const body = parseBody(req)

    if (req.method === 'DELETE') {
      const raw = (body?.pid ?? req.query?.pid) as unknown
      const pid = Array.isArray(raw) ? raw[0] : raw
      if (typeof pid !== 'string' || !PID.test(pid)) {
        res.status(400).json({ error: 'Expected { pid }' })
        return
      }
      const removed = Number(await redis(['SREM', K.people, pid]))
      await redis(['DEL', K.events(pid)])
      if (removed) await redis(['INCR', K.deleted])
      res.status(200).json({ configured: true, deleted: true })
      return
    }

    if (!body) {
      res.status(400).json({ error: 'Expected a JSON body' })
      return
    }

    if ('admin' in body) {
      if (!(await admin(req, res))) return
      const cmd = adminPost.safeParse(body)
      if (!cmd.success) {
        res.status(400).json({ error: 'Expected { admin: "create-code", label? } or { admin: "revoke-code", code }' })
        return
      }
      if (cmd.data.admin === 'create-code') {
        if (Number(await redis(['HLEN', K.codes])) >= MAX_CODES) {
          res.status(409).json({ error: `At most ${MAX_CODES} codes` })
          return
        }
        let record: CodeRecord | null = null
        for (let i = 0; i < 5 && !record; i++) {
          const c: CodeRecord = { code: newCode(), createdAt: new Date().toISOString(), ...(cmd.data.label ? { label: cmd.data.label } : {}) }
          if (Number(await redis(['HSETNX', K.codes, c.code, JSON.stringify(c)])) === 1) record = c
        }
        if (!record) throw new Error('no free code')
        res.status(200).json({ configured: true, code: record })
        return
      }
      const existing = parse<CodeRecord>(await redis(['HGET', K.codes, cmd.data.code]))
      if (!existing) {
        res.status(404).json({ error: 'No such code' })
        return
      }
      const revoked = { ...existing, revokedAt: existing.revokedAt ?? new Date().toISOString() }
      await redis(['HSET', K.codes, revoked.code, JSON.stringify(revoked)])
      res.status(200).json({ configured: true, code: revoked })
      return
    }

    const post = participantPost.safeParse(body)
    if (!post.success) {
      const issue = post.error.issues[0]
      res.status(400).json({ error: `Invalid check-in${issue?.path.length ? ` at ${issue.path.join('.')}` : ''}: ${issue?.message ?? 'wrong shape'}` })
      return
    }
    const { code, pid, event } = post.data
    if (tooOld(event)) {
      res.status(400).json({ error: 'Event time out of range' })
      return
    }
    const invite = parse<CodeRecord>(await redis(['HGET', K.codes, code]))
    if (!invite || invite.revokedAt) {
      res.status(403).json({ configured: true, error: 'This invite is not valid' })
      return
    }
    if (event.type !== 'consent' && Number(await redis(['SISMEMBER', K.people, pid])) !== 1) {
      res.status(403).json({ configured: true, error: 'Consent first' })
      return
    }
    if ((await overLimit(`p:${pid}`, RATE_PER_PERSON, 3600)) || (await overLimit(`c:${code}`, RATE_PER_CODE, 3600))) {
      res.status(429).json({ configured: true, error: 'Too many check-ins. Try again later.' })
      return
    }
    if (Number(await redis(['LLEN', K.events(pid)])) >= MAX_EVENTS_PER_PERSON) {
      res.status(413).json({ configured: true, error: 'This participant has reached the event cap' })
      return
    }
    const stored = storedEvent(event)
    await redis(['RPUSH', K.events(pid), JSON.stringify({ ...stored, code, t: new Date().toISOString() })])
    if (event.type === 'consent') await redis(['SADD', K.people, pid])
    res.status(200).json({ configured: true, stored: true, ...(stored.type === 'checkin' && stored.safety ? { safety: stored.safety } : {}) })
  } catch (error) {
    // Logged for whoever can read Vercel's function logs (never the body: it may hold a note); not returned.
    console.error('api/pilot failed', error instanceof Error ? error.message : 'unknown')
    res.status(500).json({ error: 'Request failed' })
  }
}
