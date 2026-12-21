// One command for a Simulation Board iteration (J444): from a config (lib/configs/<key>.mjs) to the board, the records
// drafted. The product owner: "the process should be faster for the next iterations, like a library". Every step can be
// run alone (--only), skipped (--skip) or listed (--list); --dry-run runs the whole chain on the dry-run config without
// writing a committed file (timings only). From the repo root:
//
//   node docs/simulation/board/series-b/run.mjs <key>                    every step, in order
//   node docs/simulation/board/series-b/run.mjs <key> --only gate,report  some steps
//   node docs/simulation/board/series-b/run.mjs <key> --check            regenerate and compare, write nothing
//   node docs/simulation/board/series-b/run.mjs --dry-run                the whole chain on lib/configs/dry-run.mjs
//   ... --workers N (default: every core; SIM_WORKERS too)  --url http://localhost:5173 (probe and shots)
//
// Steps, in order (the pipeline refuses a config whose pre-registration is not committed and pushed):
//   prereg   the config's pre-registration (.md and .json) is committed and on origin/web_app
//   mapcheck (J457, app layer only) `map.mjs --check`: the app map still matches the real app; a UI drift stops the run
//   words    phrasebook PRE-check before any verdict run: every line the attempt's phone shows on the board's seed is
//            already reviewed in phrasebook.json, and no rewritten or deleted line is said on any planned seed (new lines
//            are listed for review BEFORE the run, so no second words pass after it)
//   power    the attempt's own power check (exact null), writes seriesB-power<key>.json
//   run      discovery + confirmation seeds, verdict, writes seriesB-iteration<key>.json
//   app      (J457, app layer only) the app model on every app seed (lib/app/run.mjs): run, events, metrics, app
//            manifest, the app-log gate (0 findings or the step fails), held notes, the board's sample
//   manifest the run's formula manifest (manifests/<key>.json, J447): every formula, rule threshold and variable it used
//   trend    the header trend and the progress summary snapshots (vitest with TREND_WRITE=1)
//   oracle   the headroom's oracle arm on the verdict's seeds
//   report   the one export seriesB-report.json (Coverage, Why, Headroom, the owner's metrics)
//   gate     the naturalness gate on every seed (workers), writes audit/seeds.json
//   audit    the validity audit (audit.mjs --check)
//   probe    the page probe against a running dev server (--url)
//   shots    screenshots of Results (Why, Coverage, Headroom) at 1440 and 375, into the repo (J447, no backend yet:
//            docs/reports/simulation-iterations/shots/, webp when ImageMagick is there)
//   panel    (J457, app layer only) the real-app calibration panel (lib/app/panel.mjs, --url): a few people × a few
//            days of the model's paths replayed in /__sim/app.html; agreement against the pre-registered targets;
//            the board's phone switching app ↔ chat at 1440 and 375 into docs/reports/app-explore/
//   records  draft J/U rows, registry entry and request-file skeleton in lib/drafts/<key>/ for the agent to finish
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../../..')
export const STEPS = ['prereg', 'mapcheck', 'words', 'power', 'run', 'app', 'manifest', 'trend', 'oracle', 'report', 'gate', 'audit', 'probe', 'shots', 'panel', 'records']
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }
const list = (k) => (arg(k) ? arg(k).split(',') : null)
const sh = (cmd, args, env = {}) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env }, maxBuffer: 1 << 28 })
const git = (...a) => sh('git', a).stdout.trim()

/** The pre-registration must be committed and pushed before anything runs (J430 standing rule). */
export function preregStatus(cfg) {
  if (cfg.dry) return { ok: true, why: 'dry run: no pre-registration' }
  if (cfg.template === 'legacy') return { ok: true, why: 'legacy run: pre-registered when it ran' }
  for (const ext of ['md', 'json']) {
    const f = `docs/simulation/board/series-b/prereg/${cfg.prereg}.${ext}`
    if (!existsSync(resolve(ROOT, f))) return { ok: false, why: `${f} does not exist` }
    if (sh('git', ['ls-files', '--error-unmatch', f]).status !== 0) return { ok: false, why: `${f} is not committed` }
    if (sh('git', ['diff', '--quiet', 'HEAD', '--', f]).status !== 0) return { ok: false, why: `${f} has uncommitted changes` }
    const c = git('log', '-1', '--format=%H', '--', f)
    sh('git', ['fetch', '--quiet', 'origin', 'web_app'])
    if (sh('git', ['merge-base', '--is-ancestor', c, 'origin/web_app']).status !== 0) return { ok: false, why: `${f} is committed (${c.slice(0, 7)}) but not pushed to origin/web_app` }
  }
  return { ok: true, why: 'committed and pushed' }
}

async function main() {
  const dryFlag = process.argv.includes('--dry-run')
  const key = dryFlag ? 'dry' : process.argv[2]
  if (process.argv.includes('--list') || !key || key.startsWith('--')) { console.log(`steps: ${STEPS.join(' → ')}\nusage: run.mjs <key> [--only a,b] [--skip a,b] [--check] [--workers N] [--url U] | --dry-run`); return 0 }
  const { configOf, CONFIGS } = await import('./lib/configs/index.mjs')
  const { defaultWorkers } = await import('./lib/parallel.mjs')
  const cfg = configOf(key)
  // A dry config (`dry: true`, e.g. app-dry, J457) runs like --dry-run: checks, timings, no committed run file.
  const dry = dryFlag || Boolean(cfg.dry)
  const check = process.argv.includes('--check') || dry
  const workers = Number(arg('--workers') ?? defaultWorkers())
  const url = arg('--url') ?? 'http://localhost:5173'
  const only = list('--only'), skip = list('--skip') ?? []
  const steps = STEPS.filter((s) => (!only || only.includes(s)) && !skip.includes(s))
  const scratch = resolve(here, 'lib/drafts', key)
  const timings = []
  const step = async (name, fn) => {
    if (!steps.includes(name)) return
    const t0 = Date.now()
    process.stdout.write(`\n▶ ${name}\n`)
    const r = await fn()
    const s = (Date.now() - t0) / 1000
    timings.push({ step: name, seconds: Math.round(s * 10) / 10, ok: r !== false })
    if (r === false) throw new Error(`step ${name} failed`)
  }
  const isNew = cfg.template === 'attempt-vs-best'
  await step('prereg', () => { const p = preregStatus(cfg); console.log(p.why); return p.ok })
  await step('mapcheck', () => {
    if (!cfg.app) { console.log('no app layer'); return true }
    if (process.argv.includes('--no-mapcheck')) { console.log('skipped on request (--no-mapcheck): the run says so in its records'); return true }
    // A screen read can catch a page before its lazy chunk settles (seen once on signed-out /help-now, J457): a drift
    // stops the run only when a second read shows the same drift lines.
    const drift = (x) => `${x.stdout}${x.stderr}`.split('\n').filter((l) => /^[+-] /.test(l.trim())).map((l) => l.trim()).sort().join('\n')
    let r = sh(process.execPath, [resolve(ROOT, 'docs/simulation/app-explore/map.mjs'), '--check'])
    if (r.status !== 0) {
      const first = drift(r)
      console.log(`drift on the first read, reading again:\n${first.split('\n').slice(0, 8).join('\n')}`)
      const r2 = sh(process.execPath, [resolve(ROOT, 'docs/simulation/app-explore/map.mjs'), '--check'])
      const both = first.split('\n').filter((l) => l && drift(r2).split('\n').includes(l))
      r = { ...r2, status: r2.status !== 0 && both.length ? 1 : 0 }
      if (!both.length) console.log('the second read matches the map: the first was a slow page, not a UI change')
    }
    console.log(`${r.stdout}${r.stderr}`.trim().split('\n').slice(-6).join('\n'))
    if (r.status !== 0) console.log('the app has drifted from app-map.json: regenerate the map (map.mjs) before running')
    return r.status === 0
  })
  await step('words', async () => {
    if (!isNew) { console.log('legacy run: its words are in phrasebook.json already'); return true }
    const { wordsCheck } = await import('./lib/words.mjs')
    const r = await wordsCheck(cfg, CONFIGS, { workers })
    console.log(`${r.templates} templates on ${r.seeds} seeds; on the board's seed ${r.unreviewed.length} not reviewed; ${r.banned.length} reviewed rewrite/delete but still said on some seed; ${r.otherSeedsUnread} lines seen only on other seeds (counted; the gate reads their shapes)`)
    if (r.unreviewed.length || r.banned.length) {
      mkdirSync(scratch, { recursive: true })
      writeFileSync(resolve(scratch, 'words-to-review.json'), JSON.stringify(r, null, 1))
      console.log(`review them first (natural-conversation skill), then add them to phrasebook.json: ${resolve(scratch, 'words-to-review.json')}`)
      return false
    }
    return true
  })
  const { buildRun } = await import('./lib/build.mjs')
  await step('power', async () => {
    if (!isNew || dry) { console.log(dry ? 'dry run: no power check (its seeds are named in the config)' : 'legacy run: its own power file'); return true }
    const r = await buildRun(key, { power: true, check, workers })
    return r.same !== false
  })
  await step('run', async () => {
    const r = await buildRun(key, { check: check && !dry, write: !check && !dry, workers })
    if (dry) { mkdirSync(scratch, { recursive: true }); writeFileSync(resolve(scratch, 'run.json'), r.json ?? '') }
    return r.same !== false
  })
  await step('app', async () => {
    if (!cfg.app) { console.log('no app layer'); return true }
    const { runApp } = await import('./lib/app/run.mjs')
    const r = await runApp(cfg, { check: process.argv.includes('--check'), workers })
    if (r.skipped) { console.log(r.why); return true }
    return r.same !== false && !r.gateBad
  })
  await step('manifest', () => {
    if (dry) return true
    const r = sh(process.execPath, [resolve(here, 'lib/manifest.mjs'), key, check ? '--check' : '--write'])
    console.log(r.stdout.trim())
    return r.status === 0
  })
  await step('trend', () => {
    const r = sh('npx', ['vitest', 'run', 'src/admin/data/simulation/trend.test.ts', 'src/admin/data/simulation/progressSummary.test.ts'], check ? {} : { TREND_WRITE: '1' })
    console.log(r.stdout.split('\n').filter((l) => /Test Files|Tests /.test(l)).join('\n'))
    return r.status === 0
  })
  await step('oracle', async () => {
    const { oracleReadings } = await import('./lib/oracle.mjs')
    const { ORACLE } = await import('./lib/snapshot.mjs')
    const o = await oracleReadings({ workers, only: dry ? ['8a1'] : null })
    const out = `${JSON.stringify(o)}\n`
    if (dry) return true
    if (check) { const same = existsSync(ORACLE) && readFileSync(ORACLE, 'utf8') === out; console.log(same ? 'oracle: identical' : 'oracle: DIFFERS'); return same }
    writeFileSync(ORACLE, out); return true
  })
  await step('report', () => { const r = sh(process.execPath, [resolve(here, 'lib/snapshot.mjs'), check ? '--check' : '--write']); console.log(r.stdout.trim()); return r.status === 0 })
  await step('gate', async () => {
    const { runGate } = await import('./lib/gate.mjs')
    const r = await runGate({ workers, log: () => {} })
    const rec = resolve(here, 'audit/seeds.json')
    console.log(`gate: ${Object.keys(r.result.iterations).length} runs, ${r.bad} findings, ${r.seconds.toFixed(1)} s`)
    if (check) { const same = readFileSync(rec, 'utf8') === r.json; console.log(same ? 'seeds.json identical' : 'seeds.json DIFFERS'); return !r.bad && same }
    writeFileSync(rec, r.json)
    return !r.bad
  })
  await step('audit', () => { const r = sh(process.execPath, [resolve(here, 'audit/audit.mjs'), '--check']); console.log(r.stdout.trim().split('\n').slice(-2).join('\n')); return r.status === 0 })
  const lock = async () => {
    const { createServer } = await import('vite')
    const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
    const m = await server.ssrLoadModule('/src/demo/siteLock.ts')
    await server.close()
    return m.SITE_PASSWORD // passed to the probe as an argument; never printed
  }
  const up = async () => { try { return (await fetch(url)).ok } catch { return false } }
  await step('probe', async () => {
    if (!(await up())) { console.log(`no dev server at ${url}: start one (npm run dev) and run --only probe,shots`); return true }
    const r = sh(process.execPath, [resolve(here, 'audit/page-probe.mjs'), url, await lock()])
    console.log(r.stdout.trim().split('\n').slice(-2).join('\n'))
    return r.status === 0
  })
  await step('shots', async () => {
    if (!(await up())) { console.log(`no dev server at ${url}`); return true }
    const out = arg('--shots') ?? (dry ? resolve(scratch, 'shots') : resolve(ROOT, 'docs/reports/simulation-iterations/shots'))
    const r = sh(process.execPath, [resolve(here, 'lib/shots.mjs'), url, await lock(), out, cfg.id])
    console.log(r.stdout.trim())
    return r.status === 0
  })
  await step('panel', async () => {
    if (!cfg.app || !Array.isArray(cfg.app.seeds)) { console.log('no app layer'); return true }
    if (!(await up())) { console.log(`no dev server at ${url}: start one (npm run dev) and run --only panel`); return true }
    const r = sh(process.execPath, [resolve(here, 'lib/app/panel.mjs'), url, cfg.key, await lock()])
    console.log(r.stdout.trim().split('\n').slice(-6).join('\n'))
    return r.status === 0
  })
  await step('records', async () => {
    const { draftRecords } = await import('./lib/records.mjs')
    const files = draftRecords(cfg, { out: scratch, timings })
    console.log(`drafts: ${files.join(', ')}`)
    return true
  })
  console.log('\nstep timings (s):', timings.map((t) => `${t.step} ${t.seconds}`).join(' · '), `· total ${timings.reduce((a, t) => a + t.seconds, 0).toFixed(1)}`)
  return 0
}

main().then((c) => process.exit(c), (e) => { console.error(e.message); process.exit(1) })
