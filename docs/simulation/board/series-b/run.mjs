// One command for a Simulation Board iteration (J444): from a config (lib/configs/<key>.mjs) to the board, the records
// drafted. The product owner: "the process should be faster for the next iterations, like a library". Every step can be
// run alone (--only), skipped (--skip) or listed (--list); --dry-run runs the whole chain on the dry-run config without
// writing a committed file (timings only). From the repo root:
//
//   node docs/simulation/board/series-b/run.mjs <key>                    every step, in order
//   node docs/simulation/board/series-b/run.mjs <key> --only gate,report  some steps
//   node docs/simulation/board/series-b/run.mjs <key> --check            regenerate and compare, write nothing
//   node docs/simulation/board/series-b/run.mjs --dry-run                the whole chain on lib/configs/dry-run.mjs
//   ... --workers N (default: picked from free memory, see lib/parallel.mjs autoWorkers; SIM_WORKERS too)
//   ... --url http://localhost:5173 (probe, shots, panel)
//
// J463 (the product owner approved these speed-ups; none changes a result):
//   --no-cache    run every step even when its inputs are unchanged (still recorded in the cache and the run log)
//   --mapcheck    force the app-map check; without it the check runs only when the consumer UI hash changed
//   --no-mapcheck skip the app-map check on request (said in the run log)
//   --serial      run oracle, report, gate, audit, probe, shots and panel one after another in this process
//   A run log is written for every run: series-b/runlogs/<run>-<timestamp>.{json,md} (each step ran or reused and why,
//   input hash, seconds, gate results, output files). The step cache is series-b/cache/ (lib/cache.mjs).
//
// Steps, in order (the pipeline refuses a config whose pre-registration is not committed and pushed):
//   prereg   the config's pre-registration (.md and .json) is committed and on origin/web_app
//   mapcheck (J457, app layer only) `map.mjs --check`: the app map still matches the real app; a UI drift stops the run.
//            J463: skipped while the consumer UI hash stored with the map (app-map.uihash.json, lib/uihash.mjs) is current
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
//   shots    screenshots of Results (Why, Coverage and Headroom) at 1440 and 375, into the repo (J447, no backend yet:
//            docs/reports/simulation-iterations/shots/, webp when ImageMagick is there)
//   panel    (J457, app layer only) the real-app calibration panel (lib/app/panel.mjs, --url): a few people × a few
//            days of the model's paths replayed in /__sim/app.html; agreement against the pre-registered targets;
//            the board's phone switching app ↔ chat at 1440 and 375 into docs/reports/app-explore/
//   records  J463: draft every record (J/U rows, request file, INDEX, WORK-JOURNAL, UPDATE-LOG, CHANGE-LOG, HANDOFF
//            §17 and "State as of", AI-KNOWLEDGE, the summary, the export note, the PDF, the pre-registration draft) and
//            the reading highlights in lib/drafts/<key>/ for the agent to finish (TODO where judgement is needed)
//
// J463: oracle → report → (audit, probe → shots, panel) and gate each run as their own process, at the same time,
// when their inputs allow (a step waits only for the steps it reads). Their outputs are byte for byte what the serial
// order writes (lib/cache.mjs keys them by their real inputs).
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../../..')
export const STEPS = ['prereg', 'mapcheck', 'words', 'power', 'run', 'app', 'manifest', 'trend', 'oracle', 'report', 'gate', 'audit', 'probe', 'shots', 'panel', 'records']
/** Steps that run as their own processes, and what each reads from the others (J463). */
export const PARALLEL = ['oracle', 'report', 'gate', 'audit', 'probe', 'shots', 'panel']
// The panel replays people in a real browser and its agreement depends on timing, so it waits for the gate (the
// heaviest CPU load) and runs on a quiet machine, as it did in the serial order.
export const DEPS = { oracle: [], report: ['oracle'], gate: [], audit: ['report'], probe: ['report'], shots: ['probe'], panel: ['report', 'gate'] }
/** Never cached: they read git or the live app themselves (prereg, mapcheck), or only draft (records). */
const NEVER_CACHE = new Set(['prereg', 'mapcheck', 'records'])
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }
const list = (k) => (arg(k) ? arg(k).split(',') : null)
const sh = (cmd, args, env = {}) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env }, maxBuffer: 1 << 28 })
const git = (...a) => sh('git', a).stdout.trim()

/** The files a parallel step writes into the input universe (lib/cache.mjs), per config. */
export function outputsOf(cfg) {
  return {
    oracle: ['docs/simulation/board/series-b/lib/reports/oracle.json'],
    report: ['src/admin/data/simulation/seriesB-report.json'],
    gate: ['docs/simulation/board/series-b/audit/seeds.json'],
    panel: cfg.app?.out ? [`${cfg.app.out}/panel.json`] : [],
    audit: [], probe: [], shots: [],
  }
}
/** Files the parallel steps write that `step` does not read: every such step's outputs except its own and its
 *  ancestors' (what it reads). Left out of its key, so a step is not re-run because a later or a concurrent step
 *  rewrote a file it never opens (the panel's real-browser agreement, for one, varies from run to run). The steps
 *  before the parallel ones read none of them (checked J463). */
export function concurrentOutputs(step, cfg, { check = true } = {}) {
  const up = (s, acc = new Set()) => { for (const d of DEPS[s] ?? []) { acc.add(d); up(d, acc) } return acc }
  const anc = PARALLEL.includes(step) ? up(step) : new Set()
  const O = outputsOf(cfg)
  // A step's own output is an input only when it is compared (--check); one it overwrites is not (the panel always
  // writes its own).
  const own = step === 'panel' || (!check && ['oracle', 'report', 'gate'].includes(step))
  return PARALLEL.filter((s) => (s !== step || own) && !anc.has(s)).flatMap((s) => O[s])
}
/** Folders a step writes outside the input universe (restored from the cache's blobs on a reuse). */
const watchOf = (step, cfg, { dry, scratch }) => ({ run: dry ? [scratch] : [], words: [scratch], shots: [dry ? resolve(scratch, 'shots') : resolve(ROOT, 'docs/reports/simulation-iterations/shots')], panel: [resolve(ROOT, 'docs/reports/app-explore')] }[step] ?? []).map((p) => p.replace(`${ROOT}/`, ''))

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

/** Peak resident memory of this process tree so far (MB), sampled from /proc (Linux); null elsewhere. */
function rssSampler() {
  let peak = 0
  const tick = () => {
    let kids
    try { kids = new Map(); for (const d of readdirSync('/proc')) { if (!/^\d+$/.test(d)) continue; try { const st = readFileSync(`/proc/${d}/stat`, 'utf8'); const pp = Number(st.slice(st.lastIndexOf(')') + 2).split(' ')[1]); if (!kids.has(pp)) kids.set(pp, []); kids.get(pp).push(Number(d)) } catch { /* gone */ } } } catch { return }
    let kb = 0
    const walk = (pid) => { try { kb += Number(/VmRSS:\s+(\d+)/.exec(readFileSync(`/proc/${pid}/status`, 'utf8'))?.[1] ?? 0) } catch { /* gone */ } for (const c of kids.get(pid) ?? []) walk(c) }
    walk(process.pid)
    if (kb > peak) peak = kb
  }
  const t = setInterval(tick, 1000); t.unref()
  return { stop: () => { clearInterval(t); tick(); return peak ? Math.round(peak / 1024) : null } }
}

async function main() {
  const dryFlag = process.argv.includes('--dry-run')
  const key = dryFlag ? 'dry' : process.argv[2]
  if (process.argv.includes('--list') || !key || key.startsWith('--')) { console.log(`steps: ${STEPS.join(' → ')}\nusage: run.mjs <key> [--only a,b] [--skip a,b] [--check] [--workers N] [--url U] [--no-cache] [--mapcheck|--no-mapcheck] [--serial] | --dry-run`); return 0 }
  const started = new Date()
  const sampler = rssSampler()
  const { configOf, CONFIGS } = await import('./lib/configs/index.mjs')
  const { autoWorkers } = await import('./lib/parallel.mjs')
  const C = await import('./lib/cache.mjs')
  const { engineOf } = await import('./lib/manifest.mjs')
  const cfg = configOf(key)
  // A dry config (`dry: true`, e.g. app-dry, J457) runs like --dry-run: checks, timings, no committed run file.
  const dry = dryFlag || Boolean(cfg.dry)
  const check = process.argv.includes('--check') || dry
  const child = arg('--child')
  const picked = arg('--workers') ? { workers: Number(arg('--workers')), why: 'given (--workers)' } : autoWorkers()
  const workers = picked.workers
  const url = arg('--url') ?? 'http://localhost:5173'
  const only = list('--only'), skip = list('--skip') ?? []
  const steps = STEPS.filter((s) => (!only || only.includes(s)) && !skip.includes(s))
  const useCache = !process.argv.includes('--no-cache')
  const serial = process.argv.includes('--serial') || Boolean(child)
  const scratch = resolve(here, 'lib/drafts', key)
  const mode = { check, dry, appCheck: process.argv.includes('--check') }
  const engine = engineOf().hash
  const timings = []
  const records = [] // one per step: the run log's rows
  const entries = [] // new cache entries
  const step = async (name, fn) => {
    if (!steps.includes(name)) return
    const t0 = Date.now()
    process.stdout.write(`\n▶ ${name}\n`)
    const rec = { step: name, status: 'ran', why: '', inputHash: null, seconds: null, ok: true, gate: null, outputs: {} }
    const cacheable = !NEVER_CACHE.has(name)
    let k = null
    if (cacheable) {
      const exclude = concurrentOutputs(name, cfg, { check })
      k = C.stepKey(name, { cfg, mode, engine, exclude })
      rec.inputHash = k.inputHash
      const hit = useCache ? C.readIndex().entries[k.key] : null
      if (hit && C.restoreOutputs(hit.outputs)) {
        for (const l of hit.log) console.log(l)
        Object.assign(rec, { status: 'reused', why: `inputs unchanged (${k.files} files, key ${k.key.slice(0, 12)}) since ${hit.at}${hit.runlog ? ` (${hit.runlog})` : ''}; ran in ${hit.seconds} s then`, ok: hit.ok, gate: hit.gate, outputs: hit.outputs })
        rec.seconds = Math.round((Date.now() - t0) / 100) / 10
        console.log(`(reused: ${rec.why})`)
        timings.push({ step: name, seconds: rec.seconds, ok: rec.ok, reused: true })
        records.push(rec)
        if (!rec.ok) throw new Error(`step ${name} failed (reused result)`)
        return
      }
      rec.why = !useCache ? 'forced (--no-cache)' : hit ? 'a stored output is gone and its blob is missing' : 'inputs changed or never run'
    }
    // Capture what the step prints, for the cache (a reuse prints the same lines) and the run log.
    const lines = []
    const orig = console.log
    console.log = (...a) => { const s = a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' '); lines.push(...s.split('\n')); orig(...a) }
    const watch = watchOf(name, cfg, { dry, scratch })
    const before = cacheable ? C.watchSnapshot(name, watch) : null
    const ctx = { gate: null, cacheable: true }
    let r
    try { r = await fn(ctx) } finally { console.log = orig }
    const s = (Date.now() - t0) / 1000
    rec.seconds = Math.round(s * 10) / 10
    rec.ok = r !== false
    rec.gate = ctx.gate
    if (cacheable) {
      const ex = new Set(concurrentOutputs(name, cfg, { check }))
      rec.outputs = Object.fromEntries(Object.entries(C.changedFiles(before, C.watchSnapshot(name, watch))).filter(([f]) => !ex.has(f)))
      if (ctx.cacheable) {
        C.storeBlobs(rec.outputs)
        entries.push({ key: k.key, step: name, run: cfg.key, mode, at: new Date().toISOString(), seconds: rec.seconds, ok: rec.ok, gate: rec.gate, inputHash: k.inputHash, outputs: rec.outputs, log: lines, runlog: null })
      } else rec.why += '; not stored (the step did not really run here)'
    } else rec.why = name === 'records' ? 'drafts are always rewritten' : rec.why || 'never cached'
    if (name === 'mapcheck' && ctx.skipped) { rec.status = 'skipped'; rec.why = ctx.skipped }
    timings.push({ step: name, seconds: rec.seconds, ok: rec.ok })
    records.push(rec)
    if (r === false) throw new Error(`step ${name} failed`)
  }

  const isNew = cfg.template === 'attempt-vs-best'
  const lock = async () => {
    const { createServer } = await import('vite')
    const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
    const m = await server.ssrLoadModule('/src/demo/siteLock.ts')
    await server.close()
    return m.SITE_PASSWORD // passed to the probe as an argument; never printed
  }
  const up = async () => { try { return (await fetch(url)).ok } catch { return false } }
  const S = {
    prereg: () => { const p = preregStatus(cfg); console.log(p.why); return p.ok },
    mapcheck: async (ctx) => {
      if (!cfg.app) { console.log('no app layer'); return true }
      if (process.argv.includes('--no-mapcheck')) { console.log('skipped on request (--no-mapcheck): the run says so in its records'); ctx.skipped = 'skipped on request (--no-mapcheck)'; return true }
      const U = await import('./lib/uihash.mjs')
      const need = U.mapcheckNeeded({ force: process.argv.includes('--mapcheck') })
      if (!need.run) { console.log(`skipped: ${need.why}`); ctx.skipped = `skipped: ${need.why}`; ctx.gate = 'map unchanged (UI hash)'; return true }
      console.log(`running: ${need.why}`)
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
      if (r.status !== 0) { console.log('the app has drifted from app-map.json: regenerate the map (map.mjs) before running'); ctx.gate = 'map drift'; return false }
      const rec = U.storeUiHash('map.mjs --check matched')
      console.log(`UI hash ${rec.hash} stored with the map (app-map.uihash.json)`)
      ctx.gate = 'map matches'
      return true
    },
    words: async (ctx) => {
      if (!isNew) { console.log('legacy run: its words are in phrasebook.json already'); return true }
      const { wordsCheck } = await import('./lib/words.mjs')
      const r = await wordsCheck(cfg, CONFIGS, { workers })
      console.log(`${r.templates} templates on ${r.seeds} seeds; on the board's seed ${r.unreviewed.length} not reviewed; ${r.banned.length} reviewed rewrite/delete but still said on some seed; ${r.otherSeedsUnread} lines seen only on other seeds (counted; the gate reads their shapes)`)
      ctx.gate = `${r.unreviewed.length} unreviewed, ${r.banned.length} banned`
      if (r.unreviewed.length || r.banned.length) {
        mkdirSync(scratch, { recursive: true })
        writeFileSync(resolve(scratch, 'words-to-review.json'), JSON.stringify(r, null, 1))
        console.log(`review them first (natural-conversation skill), then add them to phrasebook.json: ${resolve(scratch, 'words-to-review.json')}`)
        return false
      }
      return true
    },
    power: async () => {
      const { buildRun } = await import('./lib/build.mjs')
      if (!isNew || dry) { console.log(dry ? 'dry run: no power check (its seeds are named in the config)' : 'legacy run: its own power file'); return true }
      const r = await buildRun(key, { power: true, check, workers })
      return r.same !== false
    },
    run: async () => {
      const { buildRun } = await import('./lib/build.mjs')
      const r = await buildRun(key, { check: check && !dry, write: !check && !dry, workers })
      if (dry) { mkdirSync(scratch, { recursive: true }); writeFileSync(resolve(scratch, 'run.json'), r.json ?? '') }
      return r.same !== false
    },
    app: async (ctx) => {
      if (!cfg.app) { console.log('no app layer'); return true }
      const { runApp } = await import('./lib/app/run.mjs')
      const r = await runApp(cfg, { check: process.argv.includes('--check'), workers })
      if (r.skipped) { console.log(r.why); return true }
      ctx.gate = `A1–A7 + U1–U20: ${r.gateBad} finding(s)`
      return r.same !== false && !r.gateBad
    },
    manifest: () => {
      if (dry) return true
      const r = sh(process.execPath, [resolve(here, 'lib/manifest.mjs'), key, check ? '--check' : '--write'])
      console.log(r.stdout.trim())
      return r.status === 0
    },
    trend: () => {
      const r = sh('npx', ['vitest', 'run', 'src/admin/data/simulation/trend.test.ts', 'src/admin/data/simulation/progressSummary.test.ts'], check ? {} : { TREND_WRITE: '1' })
      console.log(r.stdout.split('\n').filter((l) => /Test Files|Tests /.test(l)).join('\n'))
      return r.status === 0
    },
    oracle: async () => {
      const { oracleReadings } = await import('./lib/oracle.mjs')
      const { ORACLE } = await import('./lib/snapshot.mjs')
      const o = await oracleReadings({ workers, only: dry ? ['8a1'] : null })
      const out = `${JSON.stringify(o)}\n`
      if (dry) return true
      if (check) { const same = existsSync(ORACLE) && readFileSync(ORACLE, 'utf8') === out; console.log(same ? 'oracle: identical' : 'oracle: DIFFERS'); return same }
      writeFileSync(ORACLE, out); return true
    },
    report: () => { const r = sh(process.execPath, [resolve(here, 'lib/snapshot.mjs'), check ? '--check' : '--write']); console.log(r.stdout.trim()); return r.status === 0 },
    gate: async (ctx) => {
      const { runGate } = await import('./lib/gate.mjs')
      const r = await runGate({ workers, log: () => {} })
      const rec = resolve(here, 'audit/seeds.json')
      console.log(`gate: ${Object.keys(r.result.iterations).length} runs, ${r.bad} findings, ${r.seconds.toFixed(1)} s`)
      ctx.gate = `naturalness: ${r.bad} finding(s) over ${Object.keys(r.result.iterations).length} runs`
      if (check) { const same = readFileSync(rec, 'utf8') === r.json; console.log(same ? 'seeds.json identical' : 'seeds.json DIFFERS'); return !r.bad && same }
      writeFileSync(rec, r.json)
      return !r.bad
    },
    audit: (ctx) => { const r = sh(process.execPath, [resolve(here, 'audit/audit.mjs'), '--check']); const tail = r.stdout.trim().split('\n').slice(-2).join('\n'); console.log(tail); ctx.gate = tail.split('\n').at(-1); return r.status === 0 },
    probe: async (ctx) => {
      if (!(await up())) { console.log(`no dev server at ${url}: start one (npm run dev) and run --only probe,shots`); ctx.cacheable = false; return true }
      const r = sh(process.execPath, [resolve(here, 'audit/page-probe.mjs'), url, await lock()])
      const tail = r.stdout.trim().split('\n').slice(-2).join('\n')
      console.log(tail); ctx.gate = tail.split('\n').at(-1)
      return r.status === 0
    },
    shots: async (ctx) => {
      if (!(await up())) { console.log(`no dev server at ${url}`); ctx.cacheable = false; return true }
      const out = arg('--shots') ?? (dry ? resolve(scratch, 'shots') : resolve(ROOT, 'docs/reports/simulation-iterations/shots'))
      const r = sh(process.execPath, [resolve(here, 'lib/shots.mjs'), url, await lock(), out, cfg.id])
      console.log(r.stdout.trim())
      return r.status === 0
    },
    panel: async (ctx) => {
      if (!cfg.app || !Array.isArray(cfg.app.seeds)) { console.log('no app layer'); return true }
      if (!(await up())) { console.log(`no dev server at ${url}: start one (npm run dev) and run --only panel`); ctx.cacheable = false; return true }
      const r = sh(process.execPath, [resolve(here, 'lib/app/panel.mjs'), url, cfg.key, await lock()])
      const tail = r.stdout.trim().split('\n').slice(-6).join('\n')
      console.log(tail); ctx.gate = tail.split('\n').filter((l) => /agreement|route|taps/i.test(l)).join(' ').slice(0, 200) || null
      return r.status === 0
    },
  }

  /** The parallel phase: each step its own process (`run.mjs <key> --only <step> --child <file>`), started when the
   *  steps it reads are done; output printed per step in pipeline order. */
  const parallelPhase = async () => {
    const todo = PARALLEL.filter((s) => steps.includes(s))
    if (!todo.length) return
    const tmp = resolve(tmpdir(), `simrun-${process.pid}-${Date.now()}`)
    mkdirSync(tmp, { recursive: true })
    const pass = process.argv.slice(2).filter((a, i, A) => !['--only', '--skip', '--workers', '--child'].includes(a) && !['--only', '--skip', '--workers', '--child'].includes(A[i - 1]))
    const done = new Map() // step → { ok, out, res }
    const runs = new Map()
    // Workers split between the two worker-heavy steps that overlap (oracle, gate); browser steps use none.
    const W = { gate: Math.max(1, workers), oracle: Math.max(1, Math.ceil(workers / 2)) }
    const launch = (s) => new Promise((resolveP) => {
      const file = resolve(tmp, `${s}.json`)
      const cp = spawn(process.execPath, [fileURLToPath(import.meta.url), ...pass, '--only', s, '--child', file, '--workers', String(W[s] ?? 1)], { cwd: ROOT, env: process.env })
      let out = ''
      cp.stdout.on('data', (d) => { out += d })
      cp.stderr.on('data', (d) => { out += d })
      cp.on('close', (code) => { let res = null; try { res = JSON.parse(readFileSync(file, 'utf8')) } catch { /* the child failed before writing */ } resolveP({ ok: code === 0, out, res }) })
    })
    const ready = (s) => DEPS[s].every((d) => !todo.includes(d) || done.has(d))
    const failedDep = (s) => DEPS[s].some((d) => done.get(d)?.ok === false)
    while (done.size < todo.length) {
      for (const s of todo) if (!runs.has(s) && !done.has(s) && ready(s)) {
        if (failedDep(s)) { done.set(s, { ok: false, out: `\n▶ ${s}\nnot run: a step it reads failed\n`, res: { records: [{ step: s, status: 'not run', why: 'a step it reads failed', ok: false, seconds: 0, outputs: {} }], timings: [] } }); continue }
        runs.set(s, launch(s).then((r) => { done.set(s, r); runs.delete(s) }))
      }
      if (runs.size) await Promise.race(runs.values())
    }
    rmSync(tmp, { recursive: true, force: true })
    for (const s of todo) {
      const r = done.get(s)
      process.stdout.write(r.out.replace(/\nstep timings[\s\S]*$/, '\n'))
      if (r.res) { records.push(...r.res.records); timings.push(...r.res.timings); entries.push(...(r.res.entries ?? [])) }
      else { records.push({ step: s, status: 'ran', why: 'the process failed', ok: false, seconds: null, outputs: {} }) }
    }
    const bad = todo.filter((s) => !done.get(s).ok)
    if (bad.length) throw new Error(`step ${bad.join(', ')} failed`)
  }

  let error = null
  try {
    let phase = false
    for (const s of STEPS) {
      if (s === 'records') break
      if (!serial && PARALLEL.includes(s)) { if (!phase) { phase = true; await parallelPhase() } continue }
      await step(s, S[s])
    }
  } catch (e) { error = e }
  if (child) {
    // The parent writes the cache index once for every child (no two processes write it at the same time).
    writeFileSync(child, JSON.stringify({ records, timings, entries }))
    console.log('\nstep timings (s):', timings.map((t) => `${t.step} ${t.seconds}`).join(' · '))
    if (error) throw error
    return 0
  }
  const peak = sampler.stop()
  const failed = records.filter((r) => !r.ok).map((r) => r.step)
  const log = {
    schema: 'aurelia.simulation.runlog/1', run: cfg.key, label: cfg.label, command: `node docs/simulation/board/series-b/run.mjs ${process.argv.slice(2).join(' ')}`,
    started: started.toISOString(), finished: new Date().toISOString(), wallSeconds: (Date.now() - started.getTime()) / 1000,
    commit: git('rev-parse', '--short', 'HEAD'), dirty: git('status', '--porcelain').length > 0, node: process.version,
    workers, workersWhy: picked.why, cache: useCache, parallel: !serial, mode, ok: !error, failed, error: error?.message ?? null,
    peakRssMb: peak, steps: records.sort((a, b) => STEPS.indexOf(a.step) - STEPS.indexOf(b.step)),
  }
  if (steps.includes('records')) {
    // Drafted after every other step so they read this run's log (and still drafted when a step failed).
    log.steps.push({ step: 'records', status: 'ran', why: 'drafts are always rewritten', seconds: null, ok: true, outputs: {} })
  }
  const files = C.writeRunLog(log)
  // The index, written once: each entry stored in this run points at the run log.
  if (entries.length) C.writeEntries(entries.map((e) => ({ ...e, runlog: files.md })))
  if (steps.includes('records')) {
    const t0 = Date.now()
    process.stdout.write('\n▶ records\n')
    const { draftRecords, draftPdfAsync } = await import('./lib/records.mjs')
    const { writeHighlights } = await import('./lib/highlights.mjs')
    const out = draftRecords(cfg, { out: scratch, timings, runlog: { file: files.json, ...log }, configs: CONFIGS })
    out.push(...(await draftPdfAsync(scratch)))
    writeHighlights(cfg); out.push('highlights.md', 'highlights.json')
    console.log(`drafts: ${out.join(', ')}`)
    timings.push({ step: 'records', seconds: Math.round((Date.now() - t0) / 100) / 10, ok: true })
  }
  console.log(`\nrun log: ${files.md} (and .json)`)
  console.log('\nstep timings (s):', timings.sort((a, b) => STEPS.indexOf(a.step) - STEPS.indexOf(b.step)).map((t) => `${t.step} ${t.seconds}${t.reused ? ' (reused)' : ''}`).join(' · '), `· total ${timings.reduce((a, t) => a + t.seconds, 0).toFixed(1)} · wall ${log.wallSeconds.toFixed(1)} · peak ${peak ?? '?'} MB`)
  if (error) throw error
  return 0
}

if (process.argv[1] && import.meta.url === new URL(`file://${resolve(process.argv[1])}`).href) main().then((c) => process.exit(c), (e) => { console.error(e.message); process.exit(1) })
