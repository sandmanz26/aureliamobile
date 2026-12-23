// Sliding-window rate limiting and a global circuit breaker, backed by KV (Upstash Redis over REST,
// the store `/api/config` and `/api/pilot` already use) with an in-memory double for tests.
//
// Algorithm: a sliding window LOG per key (a sorted set of request times). Each request first ADDS
// itself, then counts the window; if the count is over the limit it removes itself and is refused.
// "Add, then count" is safe under concurrency without a lock: two racing requests both see each
// other, so the limit can only be under-used, never exceeded (security/RESEARCH.md §9).
//
// Keys: per user (`u:<usr_id>`), per client IP (`ip:<hmac>`; the IP is never stored, only an HMAC
// with the pepper, and the key expires with the window), per invite device key, and global. On Vercel
// the client IP is `x-forwarded-for`, which Vercel overwrites so a client cannot spoof it
// (security/RESEARCH.md §5). Vercel's WAF rate limiting is the coarse outer layer; this is the inner one.

import { hmac } from '../security/primitives.js'

/** One Redis command over REST, e.g. api/_lib/kv.ts `redis`. Injected, so tests never touch a network. */
export type RedisCommand = (command: (string | number)[]) => Promise<unknown>

export interface WindowStore {
  /** Add one hit at `nowMs` with a unique member, drop hits older than the window, return the count in the window. */
  addAndCount(key: string, nowMs: number, windowMs: number, member: string): Promise<number>
  /** Remove one hit (a refused request does not count against the caller). */
  remove(key: string, member: string): Promise<void>
  /** The oldest hit time in the window, for Retry-After. */
  oldest(key: string, nowMs: number, windowMs: number): Promise<number | null>
  /** Count the hits in the window without adding one. */
  count(key: string, nowMs: number, windowMs: number): Promise<number>
}

export interface LimitRule {
  name: string
  max: number
  windowMs: number
}

export interface LimitDecision {
  allowed: boolean
  rule: string | null
  limit: number
  remaining: number
  retryAfterMs: number
}

let seq = 0
const memberFor = (nowMs: number) => `${nowMs}-${process.pid}-${++seq}-${Math.floor(Math.random() * 1e9)}`

export class SlidingWindowLimiter {
  private readonly store: WindowStore
  private readonly prefix: string
  constructor(store: WindowStore, prefix = 'rl') {
    this.store = store
    this.prefix = prefix
  }

  /** Check every rule for its key; all must pass. A refused request leaves no hit behind. */
  async check(entries: { rule: LimitRule; key: string }[], nowMs: number): Promise<LimitDecision> {
    const added: { k: string; member: string }[] = []
    let tightest: LimitDecision = { allowed: true, rule: null, limit: Infinity, remaining: Infinity, retryAfterMs: 0 }
    for (const { rule, key } of entries) {
      const k = `${this.prefix}:${rule.name}:${key}`
      const member = memberFor(nowMs)
      const count = await this.store.addAndCount(k, nowMs, rule.windowMs, member)
      added.push({ k, member })
      if (count > rule.max) {
        for (const a of added) await this.store.remove(a.k, a.member)
        const oldest = (await this.store.oldest(k, nowMs, rule.windowMs)) ?? nowMs
        return { allowed: false, rule: rule.name, limit: rule.max, remaining: 0, retryAfterMs: Math.max(1000, oldest + rule.windowMs - nowMs) }
      }
      const remaining = rule.max - count
      if (remaining < tightest.remaining) tightest = { allowed: true, rule: rule.name, limit: rule.max, remaining, retryAfterMs: 0 }
    }
    return tightest
  }

  /** Is this rule's budget already spent? Counts without adding a hit (a lockout check). */
  async peek(rule: LimitRule, key: string, nowMs: number): Promise<LimitDecision> {
    const k = `${this.prefix}:${rule.name}:${key}`
    const count = await this.store.count(k, nowMs, rule.windowMs)
    if (count < rule.max) return { allowed: true, rule: rule.name, limit: rule.max, remaining: rule.max - count, retryAfterMs: 0 }
    const oldest = (await this.store.oldest(k, nowMs, rule.windowMs)) ?? nowMs
    return { allowed: false, rule: rule.name, limit: rule.max, remaining: 0, retryAfterMs: Math.max(1000, oldest + rule.windowMs - nowMs) }
  }

  /** Record one hit without a limit decision (e.g. a failed sign-in counted toward a lockout). */
  async record(rule: LimitRule, key: string, nowMs: number): Promise<void> {
    await this.store.addAndCount(`${this.prefix}:${rule.name}:${key}`, nowMs, rule.windowMs, memberFor(nowMs))
  }
}

/** RateLimit-* headers (IETF draft "RateLimit header fields", as API-CONTRACT §3.4) and Retry-After. */
export function rateLimitHeaders(d: LimitDecision): Record<string, string> {
  if (!Number.isFinite(d.limit)) return {}
  const h: Record<string, string> = { 'RateLimit-Limit': String(d.limit), 'RateLimit-Remaining': String(Math.max(0, d.remaining)) }
  if (!d.allowed) {
    h['Retry-After'] = String(Math.ceil(d.retryAfterMs / 1000))
    h['RateLimit-Reset'] = String(Math.ceil(d.retryAfterMs / 1000))
  }
  return h
}

/** The rate-limit key for a client IP: an HMAC with the pepper, so the IP itself is never stored. */
export function ipKey(pepper: Buffer, ip: string | undefined): string {
  const first = (ip ?? '').split(',')[0].trim() || 'unknown'
  return hmac(pepper, 'rate-limit-ip', first).toString('base64url').slice(0, 22)
}

/** Defaults (SECURITY.md §4). */
export const RULES = {
  turnPerUserMinute: { name: 'turn-u-m', max: 20, windowMs: 60_000 },
  turnPerUserDay: { name: 'turn-u-d', max: 200, windowMs: 86_400_000 },
  requestPerIpMinute: { name: 'ip-m', max: 120, windowMs: 60_000 },
  inviteAttemptPerIpHour: { name: 'inv-ip-h', max: 10, windowMs: 3_600_000 },
  inviteAttemptPerDeviceHour: { name: 'inv-dev-h', max: 5, windowMs: 3_600_000 },
  inviteFailGlobalHour: { name: 'inv-fail-g', max: 100, windowMs: 3_600_000 },
  adminFailMinute: { name: 'adm-fail', max: 20, windowMs: 60_000 },
  globalMinute: { name: 'global-m', max: 600, windowMs: 60_000 },
} satisfies Record<string, LimitRule>

/* ------------------------------------------------------------------ stores */

/** KV implementation: ZADD, ZREMRANGEBYSCORE, ZCARD, PEXPIRE, ZREM, ZRANGE. Works on any Redis-compatible store. */
export class KvWindowStore implements WindowStore {
  private readonly redis: RedisCommand
  constructor(redis: RedisCommand) {
    this.redis = redis
  }
  async addAndCount(key: string, nowMs: number, windowMs: number, member: string) {
    await this.redis(['ZADD', key, nowMs, member])
    await this.redis(['ZREMRANGEBYSCORE', key, 0, nowMs - windowMs])
    await this.redis(['PEXPIRE', key, windowMs])
    return Number(await this.redis(['ZCARD', key]))
  }
  async remove(key: string, member: string) {
    await this.redis(['ZREM', key, member])
  }
  async count(key: string, nowMs: number, windowMs: number) {
    await this.redis(['ZREMRANGEBYSCORE', key, 0, nowMs - windowMs])
    return Number(await this.redis(['ZCARD', key]))
  }
  async oldest(key: string, nowMs: number, windowMs: number) {
    const r = (await this.redis(['ZRANGE', key, 0, 0, 'WITHSCORES'])) as unknown[] | null
    const score = Array.isArray(r) && r.length >= 2 ? Number(r[1]) : NaN
    return Number.isFinite(score) && score > nowMs - windowMs ? score : null
  }
}

/** In-memory double with the same semantics (tests, phase 0). */
export class MemoryWindowStore implements WindowStore {
  sets = new Map<string, Map<string, number>>()
  async addAndCount(key: string, nowMs: number, windowMs: number, member: string) {
    const s = this.sets.get(key) ?? new Map<string, number>()
    s.set(member, nowMs)
    for (const [m, t] of s) if (t <= nowMs - windowMs) s.delete(m)
    this.sets.set(key, s)
    return s.size
  }
  async remove(key: string, member: string) {
    this.sets.get(key)?.delete(member)
  }
  async count(key: string, nowMs: number, windowMs: number) {
    return [...(this.sets.get(key)?.values() ?? [])].filter((t) => t > nowMs - windowMs).length
  }
  async oldest(key: string, nowMs: number, windowMs: number) {
    const times = [...(this.sets.get(key)?.values() ?? [])].filter((t) => t > nowMs - windowMs)
    return times.length ? Math.min(...times) : null
  }
}

/**
 * A fake Redis that understands exactly the commands KvWindowStore and KvCounters send, so the KV code
 * path is tested without a network. Not a general Redis.
 */
export function fakeRedis(): RedisCommand & { data: Map<string, unknown> } {
  const data = new Map<string, unknown>()
  const zset = (k: string) => {
    let z = data.get(k) as Map<string, number> | undefined
    if (!z) data.set(k, (z = new Map()))
    return z
  }
  const fn = (async (cmd: (string | number)[]) => {
    const [op, key, ...args] = cmd.map(String)
    switch (op.toUpperCase()) {
      case 'ZADD':
        zset(key).set(args[1], Number(args[0]))
        return 1
      case 'ZREMRANGEBYSCORE': {
        const z = zset(key)
        let n = 0
        for (const [m, s] of z) {
          if (s >= Number(args[0]) && s <= Number(args[1])) {
            z.delete(m)
            n++
          }
        }
        return n
      }
      case 'ZCARD':
        return zset(key).size
      case 'ZREM':
        return zset(key).delete(args[0]) ? 1 : 0
      case 'ZRANGE': {
        const sorted = [...zset(key)].sort((a, b) => a[1] - b[1])
        const first = sorted[Number(args[0])]
        return first ? [first[0], String(first[1])] : []
      }
      case 'PEXPIRE':
      case 'EXPIRE':
        return 1
      case 'INCRBYFLOAT': {
        const v = Number(data.get(key) ?? 0) + Number(args[0])
        data.set(key, v)
        return String(v)
      }
      case 'GET':
        return data.has(key) ? String(data.get(key)) : null
      case 'SET':
        data.set(key, args[0])
        return 'OK'
      default:
        throw new Error(`fakeRedis: unsupported ${op}`)
    }
  }) as RedisCommand & { data: Map<string, unknown> }
  fn.data = data
  return fn
}

/* ----------------------------------------------------------- circuit breaker */

export type BreakerState = 'closed' | 'open' | 'half_open'

export interface BreakerOptions {
  /** Failures in the window that open the breaker. */
  failureThreshold: number
  windowMs: number
  /** How long the breaker stays open before letting one trial through. */
  cooldownMs: number
}

/**
 * A global circuit breaker for the AI provider (and, with another instance, the media supplier): when
 * failures pile up, stop calling and serve the virtual brain until a cooldown passes. Protects the
 * budget from retry storms and people from a slow app (OWASP LLM10 unbounded consumption).
 * Kept per function instance in memory: a cold start begins closed, which is the safe direction for
 * availability; the KV spend caps still bound cost.
 */
export class CircuitBreaker {
  private failures: number[] = []
  private openedAt: number | null = null
  private trialInFlight = false
  private readonly opts: BreakerOptions
  constructor(opts: BreakerOptions) {
    this.opts = opts
  }

  state(nowMs: number): BreakerState {
    if (this.openedAt === null) return 'closed'
    return nowMs - this.openedAt >= this.opts.cooldownMs ? 'half_open' : 'open'
  }

  /** May a call go through now? In half-open, exactly one trial call is let through. */
  allow(nowMs: number): boolean {
    const s = this.state(nowMs)
    if (s === 'closed') return true
    if (s === 'half_open' && !this.trialInFlight) {
      this.trialInFlight = true
      return true
    }
    return false
  }

  success(): void {
    this.failures = []
    this.openedAt = null
    this.trialInFlight = false
  }

  failure(nowMs: number): void {
    if (this.state(nowMs) === 'half_open') {
      this.openedAt = nowMs
      this.trialInFlight = false
      return
    }
    this.failures = [...this.failures.filter((t) => t > nowMs - this.opts.windowMs), nowMs]
    if (this.failures.length >= this.opts.failureThreshold) this.openedAt = nowMs
  }
}

export const AI_BREAKER_DEFAULTS: BreakerOptions = { failureThreshold: 5, windowMs: 60_000, cooldownMs: 60_000 }
