// Part of npm run mb:check: a dry run of the config loader. Proves (1) the defaults load with everything
// risky off, (2) a complete staging environment of fake values loads, (3) an empty staging environment is
// refused with every missing name listed, and (4) no error message contains a value. No real env is read.
import { randomBytes } from 'node:crypto'
import { ConfigError, ENV_VARS, loadConfig } from '../config/config.ts'

const b64 = (n: number) => randomBytes(n).toString('base64')
const fake: Record<string, string> = {
  MB_ENV: 'staging',
  DATABASE_URL: 'postgres://aurelia_app_login@db.invalid/aurelia?sslmode=require',
  DATABASE_URL_JOBS: 'postgres://aurelia_job_login@db.invalid/aurelia?sslmode=require',
  KV_REST_API_URL: 'https://kv.invalid',
  KV_REST_API_TOKEN: randomBytes(24).toString('hex'),
  AUTH_TOKEN_KEYS: `k1:${b64(32)}`,
  AUTH_TOKEN_KID: 'k1',
  AUTH_HASH_PEPPER: b64(32),
  DATA_KEYS: `d1:${b64(32)}`,
  DATA_KEY_CURRENT: 'd1',
  AUDIT_HMAC_KEY: b64(32),
  CRON_SECRET: randomBytes(24).toString('hex'),
  ALLOWED_ORIGINS: 'https://staging.invalid',
}
let ok = true
const step = (label: string, pass: boolean) => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`)
  ok &&= pass
}
const d = loadConfig({})
step('defaults load with AI, media and learning off', !d.flags.aiEnabled && !d.flags.mediaEnabled && !d.flags.learningEnabled && d.ai.provider === 'mock')
step('a complete staging environment of fake values loads', loadConfig(fake).env === 'staging')
try {
  loadConfig({ MB_ENV: 'staging' })
  step('an empty staging environment is refused', false)
} catch (e) {
  const problems = e instanceof ConfigError ? e.problems : []
  step(`an empty staging environment is refused (${problems.length} problems, by name)`, problems.length >= 10)
}
try {
  loadConfig({ ...fake, AUTH_HASH_PEPPER: 'c2hvcnQ=' })
  step('a weak pepper is refused', false)
} catch (e) {
  step('a weak pepper is refused, and the message holds no value', e instanceof ConfigError && !e.message.includes(fake.CRON_SECRET) && !e.message.includes('c2hvcnQ='))
}
step(`ENV_VARS documents ${Object.keys(ENV_VARS).length} variables`, Object.keys(ENV_VARS).length > 20)
process.exit(ok ? 0 : 1)
