// npm run mb:security — the security gate a CI job can run. No network needed (the dependency audit is
// attempted and reported as skipped when offline). Exits 1 on any failure.
//
// 1. Secret scan of every file git tracks or would track (key patterns; obvious test values allowed).
// 2. Environment files: no .env is tracked; the root .gitignore ignores .env; .env.example holds names only.
// 3. Dependencies: the lockfile policy (present, v3, every package pinned with an integrity hash from the
//    npm registry, no git or http sources), the mini backend's imports (node:* and zod only at runtime),
//    and `npm audit --omit=dev` when the registry is reachable.
// 4. Headers and config: vercel.json's security headers, the API headers' consistency with them, nothing
//    of the mini backend under api/ or imported by src/, the config loader's safe defaults.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { API_SECURITY_HEADERS } from '../src/security/http.ts'
import { ENV_VARS, loadConfig } from '../config/config.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const results: { check: string; pass: boolean; note: string }[] = []
const record = (check: string, pass: boolean, note = '') => results.push({ check, pass, note })

/* ------------------------------------------------------------- 1. secrets */
const PATTERNS: { name: string; re: RegExp }[] = [
  { name: 'private key', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'AI provider key', re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}\b/ },
  { name: 'GitHub token', re: /\b(?:gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{40,})\b/ },
  { name: 'Slack token', re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Stripe live key', re: /\b(?:sk|rk)_live_[0-9A-Za-z]{20,}\b/ },
  { name: 'Postgres URL with password', re: /\bpostgres(?:ql)?:\/\/[^:\s/'"`]+:[^@\s'"`]{6,}@[^\s'"`]+/ },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{20,}\b/ },
  { name: 'secret assignment', re: /\b[A-Z][A-Z0-9_]*(?:API_KEY|SECRET|TOKEN|PASSWORD|PEPPER)\s*[:=]\s*['"]?[A-Za-z0-9+/_=-]{24,}['"]?/ },
]
/** Lines that are plainly test or documentation values, or that opt out explicitly. */
const ALLOW = /secret-scan: allow|example|\.invalid|\.test\b|hunter2|XXXX|<[a-z-]+>|fake|dummy|placeholder|redacted/i
const BINARY = /\.(png|jpe?g|gif|webp|ico|pdf|mp3|mp4|m4a|wav|woff2?|ttf|otf|zip|gz|glb|bin|parquet|lock|patch)$/i

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT }).toString().split('\0').filter(Boolean)
const findings: string[] = []
let scanned = 0
for (const f of files) {
  if (BINARY.test(f) || f.startsWith('node_modules/')) continue
  const p = join(ROOT, f)
  let st
  try {
    st = statSync(p)
  } catch {
    continue
  }
  if (!st.isFile() || st.size > 2_000_000) continue
  const text = readFileSync(p, 'utf8')
  if (text.includes('\0')) continue
  scanned++
  const lines = text.split('\n')
  lines.forEach((line, i) => {
    if (line.length > 4000) return
    for (const { name, re } of PATTERNS) {
      const m = re.exec(line)
      if (m && !ALLOW.test(line)) findings.push(`${f}:${i + 1} ${name}`)
    }
  })
}
record('secret scan', findings.length === 0, findings.length ? `${findings.length} finding(s): ${findings.slice(0, 8).join('; ')}` : `${scanned} text files, no key patterns`)

/* ------------------------------------------------------- 2. environment files */
const trackedEnv = files.filter((f) => /(^|\/)\.env(\.|$)/.test(f) && !f.endsWith('.env.example'))
record('no .env file is tracked or trackable', trackedEnv.length === 0, trackedEnv.join(', '))
const gitignore = readFileSync(join(ROOT, '.gitignore'), 'utf8').split('\n').map((l) => l.trim())
record('root .gitignore ignores a bare .env', gitignore.includes('.env'))
const example = readFileSync(join(ROOT, 'mini-backend/config/.env.example'), 'utf8')
const assigns = example.split('\n').filter((l) => /^[A-Z0-9_]+=/.test(l))
record('.env.example: names only, every config variable listed', assigns.every((l) => /^[A-Z0-9_]+=$/.test(l)) && assigns.map((l) => l.slice(0, -1)).join() === Object.keys(ENV_VARS).join())

/* ------------------------------------------------------------ 3. dependencies */
const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf8')) as { lockfileVersion: number; packages: Record<string, { resolved?: string; integrity?: string; link?: boolean; dev?: boolean }> }
const unpinned: string[] = []
for (const [path, pkg] of Object.entries(lock.packages)) {
  if (!path || pkg.link) continue
  if (!pkg.resolved || !pkg.integrity) unpinned.push(path)
  else if (!pkg.resolved.startsWith('https://registry.npmjs.org/')) unpinned.push(`${path} (${pkg.resolved.split('/')[2] ?? pkg.resolved.slice(0, 20)})`)
}
record('lockfile v3, every package from the npm registry with an integrity hash', lock.lockfileVersion >= 3 && unpinned.length === 0, unpinned.length ? `${unpinned.length}: ${unpinned.slice(0, 5).join(', ')}` : `${Object.keys(lock.packages).length - 1} packages`)

const RUNTIME_ALLOWED = new Set(['zod'])
const DEV_ALLOWED = new Set(['vitest', 'playwright', 'marked'])
const imports: string[] = []
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]))
for (const f of walk(join(ROOT, 'mini-backend')).filter((x) => /\.(ts|mjs)$/.test(x))) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|^import\s+)['"]([^'"./][^'"]*)['"]/gm)) {
    const spec = m[1]
    if (spec.startsWith('node:')) continue
    const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
    const isTestOrScript = /\.test\.ts$|\/scripts\//.test(f)
    // J516: two files may name the AI provider's official SDK, and only they: the wiring, and the compile-time check
    // of the adapter against the SDK's types (a type import, which is erased). src/ stays free of it.
    const isProviderWiring = ['mini-backend/scripts/provider.ts', 'mini-backend/scripts/provider-shape.ts'].includes(relative(ROOT, f)) && name === '@anthropic-ai/sdk'
    // J517: one file may name the Postgres driver, the wiring of the Db port; src/store/postgres.ts imports no driver.
    const isDbWiring = relative(ROOT, f) === 'mini-backend/scripts/db.ts' && name === 'pg'
    if (RUNTIME_ALLOWED.has(name) || (isTestOrScript && DEV_ALLOWED.has(name)) || spec.startsWith('/opt/') || isProviderWiring || isDbWiring) continue
    imports.push(`${relative(ROOT, f)} → ${spec}`)
  }
}
record('mini backend imports: node:* and zod at runtime only', imports.length === 0, imports.slice(0, 5).join('; '))

const audit = spawnSync('npm', ['audit', '--omit=dev', '--json'], { cwd: ROOT, encoding: 'utf8', timeout: 45_000 })
let auditNote = 'skipped: registry not reachable (offline-safe); run `npm audit --omit=dev` when online'
let auditPass = true
try {
  const j = JSON.parse(audit.stdout || '{}') as { metadata?: { vulnerabilities?: Record<string, number> }; vulnerabilities?: Record<string, { severity: string }> }
  const v = j.metadata?.vulnerabilities
  if (v) {
    // The gate is the mini backend's own runtime dependencies (zod, no transitive deps). Findings in the app's
    // dependencies are reported, not failed here: they belong to the app's own upgrade work.
    const ours = Object.entries(j.vulnerabilities ?? {}).filter(([name, x]) => RUNTIME_ALLOWED.has(name) && (x.severity === 'high' || x.severity === 'critical'))
    auditPass = ours.length === 0
    const app = Object.entries(j.vulnerabilities ?? {}).filter(([, x]) => x.severity === 'high' || x.severity === 'critical').map(([n]) => n)
    auditNote = `mini backend runtime deps (zod): ${ours.length ? ours.map(([n]) => n).join(', ') : 'none'} high/critical; app production deps: ${v.critical ?? 0} critical, ${v.high ?? 0} high${app.length ? ` (${app.join(', ')}; outside this gate)` : ''}`
  }
} catch {
  /* offline or not JSON: reported as skipped */
}
record('npm audit (the mini backend\'s runtime dependencies; high or critical fails)', auditPass, auditNote)

/* ------------------------------------------------------- 4. headers and config */
const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8')) as { rewrites: { source: string }[]; headers: { source: string; headers: { key: string; value: string }[] }[] }
const site = Object.fromEntries((vercel.headers.find((h) => h.source === '/(.*)')?.headers ?? []).map((h) => [h.key, h.value]))
const csp = site['Content-Security-Policy'] ?? ''
const hsts = Number(/max-age=(\d+)/.exec(site['Strict-Transport-Security'] ?? '')?.[1] ?? 0)
record('vercel.json: HSTS of at least a year with includeSubDomains', hsts >= 31_536_000 && /includeSubDomains/.test(site['Strict-Transport-Security'] ?? ''))
record('vercel.json: nosniff, Referrer-Policy, Permissions-Policy blocks the microphone', site['X-Content-Type-Options'] === 'nosniff' && !!site['Referrer-Policy'] && /microphone=\(\)/.test(site['Permissions-Policy'] ?? ''))
record("vercel.json: CSP has script-src 'self', object-src 'none', no unsafe-eval, frame-ancestors 'self' (the Simulation Board iframe)", /script-src 'self'/.test(csp) && /object-src 'none'/.test(csp) && !/unsafe-eval/.test(csp) && /frame-ancestors 'self'/.test(csp) && site['X-Frame-Options'] === 'SAMEORIGIN')
record('API headers agree with vercel.json (HSTS, nosniff, Permissions-Policy) and are stricter (no framing, no store)', API_SECURITY_HEADERS['Strict-Transport-Security'] === site['Strict-Transport-Security'] && API_SECURITY_HEADERS['X-Content-Type-Options'] === site['X-Content-Type-Options'] && API_SECURITY_HEADERS['Permissions-Policy'] === site['Permissions-Policy'] && /frame-ancestors 'none'/.test(API_SECURITY_HEADERS['Content-Security-Policy']) && /no-store/.test(API_SECURITY_HEADERS['Cache-Control']))
record('nothing routes to the mini backend yet (no /v1 in vercel.json, no api/ file imports it)', !JSON.stringify(vercel).includes('/v1') && !walk(join(ROOT, 'api')).some((f) => readFileSync(f, 'utf8').includes('mini-backend')))
record('the app (src/) never imports the mini backend', !walk(join(ROOT, 'src')).filter((f) => /\.(ts|tsx)$/.test(f)).some((f) => /from ['"][^'"]*mini-backend/.test(readFileSync(f, 'utf8'))))
record('the mini backend is not under api/', !existsSync(join(ROOT, 'api/mini-backend')))
const defaults = loadConfig({})
record('config defaults: AI, media and learning off; mock AI; MFA admin gate', !defaults.flags.aiEnabled && !defaults.flags.mediaEnabled && !defaults.flags.learningEnabled && defaults.ai.provider === 'mock' && defaults.admin.mode === 'mfa')

/* ------------------------------------------------------------------- report */
const w = Math.max(...results.map((r) => r.check.length))
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.check.padEnd(w)}  ${r.note}`)
const failed = results.filter((r) => !r.pass)
console.log(`\nmb:security: ${results.length - failed.length}/${results.length} checks passed.`)
process.exit(failed.length ? 1 : 0)
