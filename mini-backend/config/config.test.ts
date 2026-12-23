import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../src/testing/fixtures.js'
import { ConfigError, describeConfig, ENV_VARS, loadConfig, SECRET_VARS } from './config.js'

const b64 = (n: number, fill: string) => Buffer.alloc(n, fill).toString('base64')
/** A complete staging environment made of obviously fake test values. */
const staging = (): Record<string, string> => ({
  MB_ENV: 'staging',
  DATABASE_URL: 'postgres://app@db.test/aurelia?sslmode=require',
  DATABASE_URL_JOBS: 'postgres://job@db.test/aurelia?sslmode=require',
  KV_REST_API_URL: 'https://kv.test',
  KV_REST_API_TOKEN: 'fake-kv-token-0123456789',
  AUTH_TOKEN_KEYS: `k1:${b64(32, 'a')}`,
  AUTH_TOKEN_KID: 'k1',
  AUTH_HASH_PEPPER: b64(32, 'b'),
  DATA_KEYS: `d1:${b64(32, 'c')}`,
  DATA_KEY_CURRENT: 'd1',
  AUDIT_HMAC_KEY: b64(32, 'd'),
  CRON_SECRET: 'T'.repeat(40),
  ALLOWED_ORIGINS: 'https://staging.test',
})

const problems = (env: Record<string, string | undefined>) => {
  try {
    loadConfig(env)
    return []
  } catch (e) {
    expect(e).toBeInstanceOf(ConfigError)
    return (e as ConfigError).problems
  }
}

describe('config: safe defaults', () => {
  it('starts with everything risky switched off', () => {
    const c = loadConfig({})
    expect(c.env).toBe('local')
    expect(c.flags).toEqual({ aiEnabled: false, mediaEnabled: false, learningEnabled: false })
    expect(c.ai.provider).toBe('mock')
    expect(c.budget).toEqual({ globalCapUsd: 170, userDailyAiUsd: 1, userDailyTokens: 300_000, globalDailyTokens: 1_000_000 })
    expect(c.admin.mode).toBe('mfa')
    expect(c.origins.cors).toEqual([])
  })

  it('accepts a complete staging environment', () => {
    const c = loadConfig(staging())
    expect(c.env).toBe('staging')
    expect(c.auth.ring?.currentKid).toBe('k1')
    expect(c.data.ring?.keys.d1).toHaveLength(32)
  })
})

describe('config: fails closed with names, never values', () => {
  it('lists every missing secret on staging at once', () => {
    const p = problems({ MB_ENV: 'staging' })
    for (const name of ['DATABASE_URL', 'DATABASE_URL_JOBS', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'AUTH_TOKEN_KEYS', 'AUTH_HASH_PEPPER', 'DATA_KEYS', 'AUDIT_HMAC_KEY', 'CRON_SECRET', 'ALLOWED_ORIGINS']) {
      expect(p.some((x) => x.startsWith(name)), name).toBe(true)
    }
  })

  it.each([
    ['a short pepper', { AUTH_HASH_PEPPER: b64(16, 'x') }, 'AUTH_HASH_PEPPER'],
    ['a wrong-size data key', { DATA_KEYS: `d1:${b64(24, 'x')}` }, 'DATA_KEYS'],
    ['a kid that is not in the ring', { AUTH_TOKEN_KID: 'k9' }, 'AUTH_TOKEN_KID'],
    ['a database without TLS', { DATABASE_URL: 'postgres://app@db.test/aurelia' }, 'DATABASE_URL'],
    ['a wildcard origin', { ALLOWED_ORIGINS: '*' }, 'ALLOWED_ORIGINS'],
    ['an http origin on staging', { ALLOWED_ORIGINS: 'http://staging.test' }, 'ALLOWED_ORIGINS'],
    ['a weak cron secret', { CRON_SECRET: 'short' }, 'CRON_SECRET'],
    ['a reused secret', { AUDIT_HMAC_KEY: b64(32, 'b') }, 'AUDIT_HMAC_KEY'],
    ['the AI on without a key', { COACH_AI_ENABLED: 'true', AI_PROVIDER: 'real' }, 'AI_API_KEY'],
    ['media on without a key', { MEDIA_ENABLED: 'true' }, 'MEDIA_API_KEY'],
    ['the allowlist gate without addresses', { ADMIN_GATE: 'allowlist' }, 'ADMIN_IP_ALLOWLIST'],
    ['fast invite hashing outside tests', { INVITE_HASH_PROFILE: 'test' }, 'INVITE_HASH_PROFILE'],
    ['a secret in a VITE_ variable', { VITE_AI_API_KEY: 'x'.repeat(30) }, 'VITE_AI_API_KEY'],
    ['an absurd budget', { BUDGET_CAP_USD: '-5' }, 'BUDGET_CAP_USD'],
    ['a plain-http AI endpoint', { AI_BASE_URL: 'http://ai.test' }, 'AI_BASE_URL'],
  ])('refuses %s', (_l, over, name) => {
    const env = { ...staging(), ...over }
    const p = problems(env)
    expect(p.some((x) => x.startsWith(name)), p.join(' | ')).toBe(true)
    const text = p.join('\n')
    for (const [k, v] of Object.entries(env)) if (SECRET_VARS.has(k as never) && v.length > 8) expect(text, k).not.toContain(v)
  })

  it('describes the environment without printing a secret', () => {
    const env = staging()
    const d = describeConfig(env)
    const text = JSON.stringify(d)
    for (const [k, v] of Object.entries(env)) if (SECRET_VARS.has(k as never)) expect(text).not.toContain(v)
    expect(d.find((x) => x.name === 'MB_ENV')).toMatchObject({ status: 'set', value: 'staging' })
    expect(d.find((x) => x.name === 'AI_API_KEY')).toMatchObject({ status: 'missing', secret: true })
  })
})

describe('.env.example', () => {
  const file = readFileSync(resolve(REPO_ROOT, 'mini-backend/config/.env.example'), 'utf8')
  const assignments = file.split('\n').filter((l) => /^[A-Z0-9_]+=/.test(l))

  it('names exactly the variables config.ts reads, in the same order', () => {
    expect(assignments.map((l) => l.split('=')[0])).toEqual(Object.keys(ENV_VARS))
  })

  it('holds names and descriptions only: every value is empty', () => {
    for (const l of assignments) expect(l, l).toMatch(/^[A-Z0-9_]+=$/)
  })
})
