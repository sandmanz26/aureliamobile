// npm run mb:doctor — is this environment ready? Checks every variable config/config.ts reads, the keys'
// shapes, the database URL and KV settings, WITHOUT printing a single secret value.
//
//   npm run mb:doctor                       # reads process.env
//   node --env-file=.env.local … doctor.ts  # or point Node at an env file (never commit it)
//   MB_DOCTOR_LIVE=1 npm run mb:doctor      # also tries a TCP connection to the database host (no login)
//
// Dry mode (the default) never opens a network connection: it parses the database URL and reports the host
// kind, the TLS mode and the role name it will log in as, which is what goes wrong most often.
import { connect } from 'node:net'
import { ConfigError, describeConfig, loadConfig } from '../config/config.ts'

const env = process.env
const rows = describeConfig(env)
const width = Math.max(...rows.map((r) => r.name.length))
console.log('Aurelia mini backend: environment doctor (values are never printed)\n')
for (const r of rows) {
  const mark = r.status === 'set' ? 'set    ' : 'missing'
  console.log(`  ${r.name.padEnd(width)}  ${mark}${r.secret ? '  (secret)' : ''}${r.value ? `  = ${r.value}` : ''}`)
}

let failed = false
console.log('\nValidation')
try {
  const c = loadConfig(env)
  console.log(`  OK: ${c.env}; AI ${c.flags.aiEnabled ? 'on' : 'off'} (${c.ai.provider}); media ${c.flags.mediaEnabled ? 'on' : 'off'}; learning ${c.flags.learningEnabled ? 'on' : 'off'}; brain ${c.brainVersion}`)
  console.log(`  Budget: $${c.budget.globalCapUsd} global, $${c.budget.userDailyAiUsd}/person/day, ${c.budget.userDailyTokens} tokens/person/day, ${c.budget.globalDailyTokens} tokens/day`)
  console.log(`  Keys: access-token ring ${c.auth.ring ? `${Object.keys(c.auth.ring.keys).length} key(s), current ${c.auth.ring.currentKid}` : 'not set'}; data ring ${c.data.ring ? `${Object.keys(c.data.ring.keys).length} key(s), current ${c.data.ring.currentKid}` : 'not set'}; pepper ${c.auth.pepper ? 'set' : 'not set'}; audit key ${c.audit.key ? 'set' : 'not set'}`)
  console.log(`  Admin gate: ${c.admin.mode}${c.admin.allowlist.length ? ` (${c.admin.allowlist.length} allowlist entr${c.admin.allowlist.length === 1 ? 'y' : 'ies'})` : ''}; allowed origins ${c.origins.allowed.length}; CORS origins ${c.origins.cors.length}`)
  for (const [name, url] of [['DATABASE_URL', c.db.url], ['DATABASE_URL_JOBS', c.db.jobsUrl]] as const) {
    if (!url) continue
    try {
      const u = new URL(url)
      const ssl = u.searchParams.get('sslmode') ?? 'none'
      console.log(`  ${name}: host ${u.hostname.replace(/^[^.]+/, '…')}, port ${u.port || '5432'}, role "${decodeURIComponent(u.username) || '(none)'}", sslmode ${ssl}${u.password ? ', password set' : ''}`)
      if (process.env.MB_DOCTOR_LIVE === '1') {
        const reachable = await new Promise<boolean>((res) => {
          const s = connect({ host: u.hostname, port: Number(u.port || 5432), timeout: 4000 }, () => (s.end(), res(true)))
          s.on('error', () => res(false))
          s.on('timeout', () => (s.destroy(), res(false)))
        })
        console.log(`    live check: TCP ${reachable ? 'reachable' : 'NOT reachable'} (no login attempted)`)
        if (!reachable) failed = true
      }
    } catch {
      console.log(`  ${name}: not a parseable URL`)
      failed = true
    }
  }
} catch (e) {
  failed = true
  if (e instanceof ConfigError) for (const p of e.problems) console.log(`  PROBLEM: ${p}`)
  else console.log('  PROBLEM: the loader failed unexpectedly')
}
console.log(failed ? '\nNot ready. Fix the problems above (names only are shown) and run again.' : '\nReady.')
process.exit(failed ? 1 : 0)
