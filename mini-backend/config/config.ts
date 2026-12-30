// The mini backend's ONE configuration file: every environment variable, its type, its safe default,
// and the feature flags. Loaded once at boot by a route handler (ROLLOUT.md phase 1); the code under
// src/ never reads process.env, it takes this object as an argument.
//
// Fails closed: `loadConfig` collects every problem and throws ONE error listing them by variable NAME
// (never a value), so a deployment with a missing or weak secret refuses to start instead of running
// half-configured. Safe defaults: AI off, media off, learning off, the mock AI, local only.
//
// Read it with: `npm run mb:doctor` (what is set, what is missing, without printing values) and
// `npm run mb:check` (a dry run of this loader against .env.example's names).

import { z } from 'zod'
import type { KeyRing } from '../src/auth/tokens.ts'
import type { DataKeyRing } from '../src/crypto/envelope.ts'
import type { AdminGateMode } from '../src/auth/adminGate.ts'

export type DeployEnv = 'local' | 'test' | 'staging' | 'production'

/** Every variable this backend reads, with a one-line description. `.env.example` is generated from this list (and tested against it). */
export const ENV_VARS = {
  MB_ENV: 'local | staging | production. Defaults to local; staging and production require every secret below.',
  COACH_AI_ENABLED: 'Feature flag: true lets the AI answer (else the virtual brain answers every turn). Default false.',
  MEDIA_ENABLED: 'Feature flag: true allows media generation (chapters fall back to text). Default false.',
  LEARNING_ENABLED: 'Feature flag: true lets the learning loop rank offers (stage 2 gate). Default false.',
  BRAIN_VERSION: 'v2 (default), v3 or v4: which brain catalogue the tools read.',
  BUDGET_CAP_USD: 'Global spend cap for the test or pilot, USD. Default 170.',
  USER_DAILY_AI_USD: 'AI spend cap per person per day, USD. Default 1.',
  USER_DAILY_TOKENS: 'Token cap per person per UTC day. Default 300000.',
  GLOBAL_DAILY_TOKENS: 'Token cap for the deployment per UTC day. Default 1000000.',
  AI_PROVIDER: 'mock (default) or the real adapter label.',
  AI_API_KEY: 'Secret. The AI supplier key. Required when COACH_AI_ENABLED=true and AI_PROVIDER is not mock.',
  AI_BASE_URL: 'Optional https URL of the AI endpoint (or the backend team\'s own model).',
  AI_MODEL_SMALL: 'The provider model id for the small tier. Required with a real provider.',
  AI_MODEL_MID: 'The provider model id for the mid tier. Required with a real provider.',
  AI_MODEL_TOP: 'The provider model id for the top tier (offline evaluation only). Optional.',
  DATABASE_URL: 'Secret. Pooled Postgres URL for the app role (aurelia_app). Required on staging and production; must use sslmode=require.',
  DATABASE_URL_JOBS: 'Secret. Postgres URL for the job role (aurelia_job): retention, learning. Required on staging and production.',
  DATABASE_URL_UNPOOLED: 'Secret. Direct URL for the migration owner, used only by db/schema.sql and db/security.sql. Optional at runtime.',
  KV_REST_API_URL: 'Upstash REST URL (counters, rate limits, revocations). Required on staging and production.',
  KV_REST_API_TOKEN: 'Secret. Upstash REST token.',
  AUTH_TOKEN_KEYS: 'Secret. Access-token signing keys as kid:base64 pairs, comma-separated, each at least 32 random bytes.',
  AUTH_TOKEN_KID: 'Which kid in AUTH_TOKEN_KEYS signs new tokens.',
  AUTH_HASH_PEPPER: 'Secret. Base64, at least 32 random bytes. HMAC pepper for invite lookups, refresh secrets, rate-limit IP keys and CSRF tokens.',
  DATA_KEYS: 'Secret. Column-encryption key-encryption keys as kid:base64 pairs, each exactly 32 bytes.',
  DATA_KEY_CURRENT: 'Which kid in DATA_KEYS wraps new values.',
  AUDIT_HMAC_KEY: 'Secret. Base64, at least 32 random bytes. Keys the audit log hash chain.',
  CRON_SECRET: 'Secret. At least 32 characters, letters and digits only. Vercel Cron sends it as a bearer token.',
  ALLOWED_ORIGINS: 'Comma-separated exact origins allowed to send state-changing requests, e.g. https://staging.example. https only outside local.',
  CORS_ORIGINS: 'Comma-separated exact origins allowed to read API responses cross-origin. Empty (default) while the API is same-origin.',
  ADMIN_GATE: 'mfa (default), allowlist or mfa_and_allowlist: the second gate on staff routes.',
  ADMIN_IP_ALLOWLIST: 'Comma-separated staff IPs or IPv4 CIDRs. Required when ADMIN_GATE includes allowlist.',
  INVITE_HASH_PROFILE: 'default (scrypt N=2^17) or test (fast, refused outside MB_ENV=test).',
  MEDIA_API_KEY: 'Secret. The media supplier key. Required when MEDIA_ENABLED=true.',
  MEDIA_API_SECRET: 'Secret. The media supplier secret, if it has one.',
  SENTRY_DSN: 'Optional. Error reporting DSN (scrubbing on).',
  ALERT_WEBHOOK_URL: 'Secret. https webhook for budget, token, safety-SLA and audit-anchor alerts. Required on production.',
} as const
export type EnvName = keyof typeof ENV_VARS

/** Names whose values are secrets: never printed, never logged, never in a VITE_ variable. */
export const SECRET_VARS: ReadonlySet<EnvName> = new Set([
  'AI_API_KEY', 'DATABASE_URL', 'DATABASE_URL_JOBS', 'DATABASE_URL_UNPOOLED', 'KV_REST_API_TOKEN', 'AUTH_TOKEN_KEYS', 'AUTH_HASH_PEPPER',
  'DATA_KEYS', 'AUDIT_HMAC_KEY', 'CRON_SECRET', 'MEDIA_API_KEY', 'MEDIA_API_SECRET', 'ALERT_WEBHOOK_URL',
])

export interface Flags {
  aiEnabled: boolean
  mediaEnabled: boolean
  learningEnabled: boolean
}

export interface Config {
  env: DeployEnv
  flags: Flags
  brainVersion: 'v2' | 'v3' | 'v4' | 'v6'
  budget: { globalCapUsd: number; userDailyAiUsd: number; userDailyTokens: number; globalDailyTokens: number }
  ai: { provider: string; apiKey: string | null; baseUrl: string | null; models: { small: string | null; mid: string | null; top: string | null } }
  db: { url: string | null; jobsUrl: string | null }
  kv: { url: string | null; token: string | null }
  auth: { ring: KeyRing | null; pepper: Buffer | null }
  data: { ring: DataKeyRing | null }
  audit: { key: Buffer | null }
  cronSecret: string | null
  origins: { allowed: string[]; cors: string[] }
  admin: { mode: AdminGateMode; allowlist: string[] }
  inviteHashProfile: 'default' | 'test'
  media: { apiKey: string | null; apiSecret: string | null }
  sentryDsn: string | null
  alertWebhookUrl: string | null
}

export class ConfigError extends Error {
  readonly problems: string[]
  constructor(problems: string[]) {
    super(`Configuration refused (${problems.length} problem${problems.length === 1 ? '' : 's'}):\n- ${problems.join('\n- ')}`)
    this.name = 'ConfigError'
    this.problems = problems
  }
}

const bool = (def: boolean) => z.enum(['true', 'false', '1', '0']).optional().transform((v) => (v === undefined ? def : v === 'true' || v === '1'))
const num = (def: number, min: number, max: number) =>
  z.string().optional().transform((v, ctx) => {
    if (v === undefined || v === '') return def
    const n = Number(v)
    if (!Number.isFinite(n) || n < min || n > max) {
      ctx.addIssue({ code: 'custom', message: `must be a number between ${min} and ${max}` })
      return z.NEVER
    }
    return n
  })
const list = (s: string | undefined) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean)

const schema = z.object({
  MB_ENV: z.enum(['local', 'test', 'staging', 'production']).optional().default('local'),
  COACH_AI_ENABLED: bool(false),
  MEDIA_ENABLED: bool(false),
  LEARNING_ENABLED: bool(false),
  BRAIN_VERSION: z.enum(['v2', 'v3', 'v4', 'v6']).optional().default('v2'),
  BUDGET_CAP_USD: num(170, 1, 100_000),
  USER_DAILY_AI_USD: num(1, 0.01, 100),
  USER_DAILY_TOKENS: num(300_000, 1_000, 10_000_000),
  GLOBAL_DAILY_TOKENS: num(1_000_000, 10_000, 1_000_000_000),
  AI_PROVIDER: z.string().regex(/^[a-z0-9-]{2,32}$/, 'must be a short label like mock').optional().default('mock'),
  AI_API_KEY: z.string().min(20, 'looks too short to be a real key').optional(),
  AI_BASE_URL: z.url({ protocol: /^https$/, error: 'must be an https URL' }).optional(),
  AI_MODEL_SMALL: z.string().min(1).max(100).optional(),
  AI_MODEL_MID: z.string().min(1).max(100).optional(),
  AI_MODEL_TOP: z.string().min(1).max(100).optional(),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgres:// URL').optional(),
  DATABASE_URL_JOBS: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgres:// URL').optional(),
  DATABASE_URL_UNPOOLED: z.string().regex(/^postgres(ql)?:\/\//, 'must be a postgres:// URL').optional(),
  KV_REST_API_URL: z.url({ protocol: /^https$/, error: 'must be an https URL' }).optional(),
  KV_REST_API_TOKEN: z.string().min(20).optional(),
  AUTH_TOKEN_KEYS: z.string().optional(),
  AUTH_TOKEN_KID: z.string().optional(),
  AUTH_HASH_PEPPER: z.string().optional(),
  DATA_KEYS: z.string().optional(),
  DATA_KEY_CURRENT: z.string().optional(),
  AUDIT_HMAC_KEY: z.string().optional(),
  CRON_SECRET: z.string().regex(/^[A-Za-z0-9]{32,256}$/, 'must be 32+ letters and digits (no spaces or line breaks)').optional(),
  ALLOWED_ORIGINS: z.string().optional(),
  CORS_ORIGINS: z.string().optional(),
  ADMIN_GATE: z.enum(['mfa', 'allowlist', 'mfa_and_allowlist']).optional().default('mfa'),
  ADMIN_IP_ALLOWLIST: z.string().optional(),
  INVITE_HASH_PROFILE: z.enum(['default', 'test']).optional().default('default'),
  MEDIA_API_KEY: z.string().min(10).optional(),
  MEDIA_API_SECRET: z.string().min(10).optional(),
  SENTRY_DSN: z.url().optional(),
  ALERT_WEBHOOK_URL: z.url({ protocol: /^https$/, error: 'must be an https URL' }).optional(),
})

function keyPairs(name: string, spec: string | undefined, exactBytes: number | null, problems: string[]): Record<string, Buffer> | null {
  if (!spec) return null
  const out: Record<string, Buffer> = {}
  for (const pair of list(spec)) {
    const i = pair.indexOf(':')
    const kid = i > 0 ? pair.slice(0, i) : ''
    if (!/^[a-z0-9-]{1,16}$/.test(kid)) {
      problems.push(`${name}: every entry must be kid:base64 with a kid of 1-16 of a-z 0-9 -`)
      return null
    }
    const key = Buffer.from(pair.slice(i + 1), 'base64')
    if (exactBytes !== null ? key.length !== exactBytes : key.length < 32) {
      problems.push(`${name}: key "${kid}" must be ${exactBytes !== null ? `exactly ${exactBytes}` : 'at least 32'} bytes after base64 decoding`)
      return null
    }
    out[kid] = key
  }
  return out
}

function secretBytes(name: string, v: string | undefined, problems: string[]): Buffer | null {
  if (!v) return null
  const b = Buffer.from(v, 'base64')
  if (b.length < 32) {
    problems.push(`${name}: must be at least 32 random bytes, base64-encoded`)
    return null
  }
  return b
}

const BROWSER_OK = new Set(['VITE_SITE_PASSWORD', 'VITE_SENTRY_DSN', 'VITE_PRODUCTION_URL', 'VITE_STAGING_URL'])

/** Load and validate. Throws ConfigError (names only, never values) when anything is wrong. */
export function loadConfig(env: Record<string, string | undefined>): Config {
  const problems: string[] = []

  // A secret in a VITE_ variable is compiled into the public bundle.
  for (const k of Object.keys(env)) {
    if (k.startsWith('VITE_') && !BROWSER_OK.has(k) && /(KEY|SECRET|TOKEN|PEPPER|PASSWORD|DATABASE)/.test(k)) problems.push(`${k}: a secret must never be a VITE_ variable (it ships to every browser)`)
  }

  const parsed = schema.safeParse(env)
  if (!parsed.success) {
    for (const i of parsed.error.issues) problems.push(`${String(i.path[0])}: ${i.message}`)
    throw new ConfigError(problems)
  }
  const e = parsed.data
  const deployed = e.MB_ENV === 'staging' || e.MB_ENV === 'production'
  const need = (name: EnvName, present: unknown, why: string) => {
    if (!present) problems.push(`${name}: required ${why}`)
  }

  const tokenKeys = keyPairs('AUTH_TOKEN_KEYS', e.AUTH_TOKEN_KEYS, null, problems)
  if (tokenKeys && (!e.AUTH_TOKEN_KID || !tokenKeys[e.AUTH_TOKEN_KID])) problems.push('AUTH_TOKEN_KID: must name a kid present in AUTH_TOKEN_KEYS')
  const dataKeys = keyPairs('DATA_KEYS', e.DATA_KEYS, 32, problems)
  if (dataKeys && (!e.DATA_KEY_CURRENT || !dataKeys[e.DATA_KEY_CURRENT])) problems.push('DATA_KEY_CURRENT: must name a kid present in DATA_KEYS')
  const pepper = secretBytes('AUTH_HASH_PEPPER', e.AUTH_HASH_PEPPER, problems)
  const auditKey = secretBytes('AUDIT_HMAC_KEY', e.AUDIT_HMAC_KEY, problems)

  const realAi = e.COACH_AI_ENABLED && e.AI_PROVIDER !== 'mock'
  if (realAi) {
    need('AI_API_KEY', e.AI_API_KEY, 'when COACH_AI_ENABLED=true with a real AI_PROVIDER')
    need('AI_MODEL_SMALL', e.AI_MODEL_SMALL, 'with a real AI_PROVIDER')
    need('AI_MODEL_MID', e.AI_MODEL_MID, 'with a real AI_PROVIDER')
  }
  if (e.MEDIA_ENABLED) need('MEDIA_API_KEY', e.MEDIA_API_KEY, 'when MEDIA_ENABLED=true')
  if (e.ADMIN_GATE !== 'mfa' && list(e.ADMIN_IP_ALLOWLIST).length === 0) problems.push('ADMIN_IP_ALLOWLIST: required when ADMIN_GATE uses the allowlist')
  if (e.INVITE_HASH_PROFILE === 'test' && e.MB_ENV !== 'test') problems.push('INVITE_HASH_PROFILE: "test" is only allowed with MB_ENV=test')

  const allowed = list(e.ALLOWED_ORIGINS)
  const cors = list(e.CORS_ORIGINS)
  for (const [name, origins] of [['ALLOWED_ORIGINS', allowed], ['CORS_ORIGINS', cors]] as const) {
    for (const o of origins) {
      if (o === '*' || o.includes('*')) problems.push(`${name}: wildcards are not allowed; list exact origins`)
      else if (!/^https?:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(o)) problems.push(`${name}: "${o.slice(0, 40)}" is not an origin (scheme://host[:port], no path)`)
      else if (deployed && !o.startsWith('https://')) problems.push(`${name}: origins must be https on ${e.MB_ENV}`)
    }
  }

  if (deployed) {
    const why = `on ${e.MB_ENV}`
    need('DATABASE_URL', e.DATABASE_URL, why)
    need('DATABASE_URL_JOBS', e.DATABASE_URL_JOBS, why)
    for (const n of ['DATABASE_URL', 'DATABASE_URL_JOBS'] as const) {
      const v = e[n]
      if (v && !/[?&]sslmode=(require|verify-ca|verify-full)\b/.test(v)) problems.push(`${n}: must set sslmode=require (or verify-full) ${why}`)
    }
    need('KV_REST_API_URL', e.KV_REST_API_URL, why)
    need('KV_REST_API_TOKEN', e.KV_REST_API_TOKEN, why)
    need('AUTH_TOKEN_KEYS', tokenKeys, why)
    need('AUTH_HASH_PEPPER', pepper, why)
    need('DATA_KEYS', dataKeys, why)
    need('AUDIT_HMAC_KEY', auditKey, why)
    need('CRON_SECRET', e.CRON_SECRET, why)
    if (allowed.length === 0) problems.push(`ALLOWED_ORIGINS: required ${why} (the app's own origin)`)
    if (e.MB_ENV === 'production') need('ALERT_WEBHOOK_URL', e.ALERT_WEBHOOK_URL, 'on production')
    // Distinct secrets: one leaked value must not open two doors.
    const seen = new Map<string, string>()
    for (const n of ['AUTH_HASH_PEPPER', 'AUDIT_HMAC_KEY', 'CRON_SECRET', 'KV_REST_API_TOKEN', 'AI_API_KEY'] as const) {
      const v = e[n]
      if (!v) continue
      if (seen.has(v)) problems.push(`${n}: must not reuse the value of ${seen.get(v)}`)
      seen.set(v, n)
    }
  }

  if (problems.length) throw new ConfigError(problems)

  return {
    env: e.MB_ENV,
    flags: { aiEnabled: e.COACH_AI_ENABLED, mediaEnabled: e.MEDIA_ENABLED, learningEnabled: e.LEARNING_ENABLED },
    brainVersion: e.BRAIN_VERSION,
    budget: { globalCapUsd: e.BUDGET_CAP_USD, userDailyAiUsd: e.USER_DAILY_AI_USD, userDailyTokens: e.USER_DAILY_TOKENS, globalDailyTokens: e.GLOBAL_DAILY_TOKENS },
    ai: { provider: e.AI_PROVIDER, apiKey: e.AI_API_KEY ?? null, baseUrl: e.AI_BASE_URL ?? null, models: { small: e.AI_MODEL_SMALL ?? null, mid: e.AI_MODEL_MID ?? null, top: e.AI_MODEL_TOP ?? null } },
    db: { url: e.DATABASE_URL ?? null, jobsUrl: e.DATABASE_URL_JOBS ?? null },
    kv: { url: e.KV_REST_API_URL ?? null, token: e.KV_REST_API_TOKEN ?? null },
    auth: { ring: tokenKeys && e.AUTH_TOKEN_KID ? { currentKid: e.AUTH_TOKEN_KID, keys: tokenKeys } : null, pepper },
    data: { ring: dataKeys && e.DATA_KEY_CURRENT ? { currentKid: e.DATA_KEY_CURRENT, keys: dataKeys } : null },
    audit: { key: auditKey },
    cronSecret: e.CRON_SECRET ?? null,
    origins: { allowed, cors },
    admin: { mode: e.ADMIN_GATE, allowlist: list(e.ADMIN_IP_ALLOWLIST) },
    inviteHashProfile: e.INVITE_HASH_PROFILE,
    media: { apiKey: e.MEDIA_API_KEY ?? null, apiSecret: e.MEDIA_API_SECRET ?? null },
    sentryDsn: e.SENTRY_DSN ?? null,
    alertWebhookUrl: e.ALERT_WEBHOOK_URL ?? null,
  }
}

/** A printable summary: names with set / missing and the non-secret settings. Never a secret value. */
export function describeConfig(env: Record<string, string | undefined>): { name: EnvName; status: 'set' | 'missing'; secret: boolean; value?: string }[] {
  return (Object.keys(ENV_VARS) as EnvName[]).map((name) => {
    const v = env[name]
    const secret = SECRET_VARS.has(name)
    return { name, status: v ? 'set' : 'missing', secret, ...(v && !secret && !/URL/.test(name) ? { value: v.slice(0, 60) } : {}) }
  })
}
