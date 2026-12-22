// The naturalness gate on EVERY seed, on worker threads (J444): the same gate, arms, seeds and record as
// ../audit/seeds.mjs (the serial reference, kept), with each seed linted on a worker and the cohort's rate checks run
// here on every seed's people pooled in seed order, so seeds.json comes out byte-identical (tested: lib.test.ts compares
// this with seeds.mjs on one iteration; `--check` compares the record).
//   node docs/simulation/board/series-b/lib/gate.mjs [--write] [--check] [--only 5,6] [--workers N] [--verbose]
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT, SERIES } from './engine.mjs'
import { mapSeeds, defaultWorkers } from './parallel.mjs'
import { collectGarbage } from './gc.mjs'

export async function runGate({ only = null, workers = defaultWorkers(), verbose = false, log = console.log } = {}) {
  const t0 = Date.now()
  const S = await import('../audit/seedArms.mjs')
  collectGarbage() // J463 (memory): the engine's load leaves garbage; no value changes
  // RATE, SHARE and COHORT_NOT_MET as ../audit/seeds.mjs has them (that file runs on import, so they are restated here;
  // lib.test.ts checks the two agree).
  const { E, G, ARMS, fileOf, seedsOf, hn } = S
  const RATE = new Set(['N1', 'N2', 'N3', 'N12', 'N13', 'N16', 'N18', 'N19', 'N22', 'N23', 'N24', 'N28'])
  const COHORT_NOT_MET = {}
  const T = G.NTHRESH
  const SHARE = { N1: (v) => v <= T.N1, N2: (v) => v >= T.N2, N3: (v) => v >= T.N3, N12: (v) => v >= T.N12, N16: (v) => v <= T.N16, N19: (v) => v <= T.N19, N22: (v) => v >= T.N22[0] && v <= T.N22[1], N23: (v) => v >= T.N23, N28: (v) => v <= T.N28 }
  const ITERS = Object.keys(ARMS).filter((n) => existsSync(fileOf(n)) && (!only || only.includes(n)))
  const result = { note: 'J438: the naturalness gate (J423’s 15 checks and N1–N52) on every seed each iteration shows or summarises, on the arm its file shows (as our rules are). Written by audit/seeds.mjs --write; all 0 when the gate passes.', engine: null, gate: null, iterations: {} }
  let bad = 0
  const items = ITERS.flatMap((n) => seedsOf(n).map((seed) => ({ n, seed })))
  // J463: results stream in seed order (mapSeeds onResult) and each iteration's people are dropped once its cohort is
  // linted, so the main thread holds one iteration's people, not all 400-odd seeds' (the same order, the same record).
  const seedsLeft = Object.fromEntries(ITERS.map((n) => [n, seedsOf(n).length]))
  const state = {}
  const begin = (n) => (state[n] ??= { seeds: seedsOf(n), i: 0, totals: {}, perSeed: {}, rates: {}, pooled: [], shares: {} })
  const onSeed = (r, at) => {
    const { n } = items[at]
    const st = begin(n)
    const seed = st.seeds[st.i++]
    const { totals, perSeed, rates, pooled, shares } = st
    const found = {}
    for (const [k, v] of Object.entries(r.checks)) if (typeof v.value === 'number' && !Number.isInteger(v.value) && Number.isFinite(v.value)) { const q = (rates[k] ??= [Infinity, -Infinity]); q[0] = Math.min(q[0], v.value); q[1] = Math.max(q[1], v.value) }
    for (const [k, v] of Object.entries(r.counts)) if (v) { found[k] = v; for (const e of r.examples1[k]) log(`  it${n} ${seed} ${k}: ${e}`) }
    pooled.push(...r.ps)
    for (const [k, v] of Object.entries(r.checks)) if (SHARE[k] && typeof v.value === 'number' && Number.isFinite(v.value)) (shares[k] ??= []).push(v.value)
    if ((r.examples2.N23 ?? []).some((e) => /bubbles in a row/.test(e))) { found.N23z = 1; for (const e of r.examples2.N23) log(`  it${n} ${seed} N23: ${e}`) }
    for (const [k, v] of Object.entries(r.checks)) if (!v.pass && !G.NOT_MET[k] && !RATE.has(k)) { found[k] = typeof v.value === 'number' ? v.value : 1; for (const e of r.examples2[k] ?? []) log(`  it${n} ${seed} ${k}: ${e}`) }
    for (const [k, v] of Object.entries(found)) totals[k] = (totals[k] ?? 0) + (Number.isInteger(v) ? v : 1)
    const nFound = Object.keys(found).length
    if (nFound) { bad += nFound; perSeed[seed] = found }
    if (verbose || nFound) log(`it${n} ${seed}: ${nFound ? JSON.stringify(found) : 'pass'}`)
    if (--seedsLeft[n] === 0) finish(n)
  }
  const finish = (n) => {
    const { seeds, totals, perSeed, rates, pooled, shares } = state[n]
    E.setSeed('iter1')
    const tc = Date.now()
    const rp = G.lintNatural({ personas: pooled }, hn, { examplesPerCheck: verbose ? 6 : 2 })
    const cohort = {}
    for (const k of RATE) {
      const v = rp.checks[k]
      if (!v) continue
      const m = SHARE[k] && shares[k]?.length ? shares[k].reduce((a, b) => a + b, 0) / shares[k].length : null
      const pass = m === null ? v.pass : SHARE[k](m)
      cohort[k] = { value: m === null ? (typeof v.value === 'number' ? Math.round(v.value * 1000) / 1000 : v.value) : Math.round(m * 1000) / 1000, how: m === null ? 'pooled per person' : 'mean of the seeds', pass }
      if (!pass && COHORT_NOT_MET[k]) { cohort[k].notMet = COHORT_NOT_MET[k]; continue }
      if (!pass) { bad++; totals[k] = 1; log(`  it${n} cohort ${k}: ${cohort[k].value} (${cohort[k].how})`) }
    }
    log(`  cohort ${n}: ${pooled.length} people in ${Date.now() - tc} ms`)
    result.iterations[n] = { seeds: seeds.length, first: seeds[1], last: seeds.at(-1), findings: totals, failingSeeds: perSeed, cohort, rates: Object.fromEntries(Object.entries(rates).sort().map(([k, [a, b]]) => [k, [Math.round(a * 1000) / 1000, Math.round(b * 1000) / 1000]])) }
    log(`Iteration ${n}: ${seeds.length} seeds, ${Object.keys(perSeed).length} failing${Object.keys(totals).length ? ` ${JSON.stringify(totals)}` : ''}`)
    delete state[n]
    collectGarbage() // J463 (memory): this iteration's people are no longer referenced
  }
  await mapSeeds({ task: 'tasks/gate.mjs', fn: 'gateSeed', items, args: { verify: !process.argv.includes('--no-verify'), verbose }, workers, onResult: onSeed })
  log(`gate: seeds linted on workers in ${Math.round((Date.now() - t0) / 1000)} s`)
  const sha = (f) => createHash('sha256').update(readFileSync(resolve(ROOT, f))).digest('hex')
  const ENGINE = JSON.parse(readFileSync(resolve(SERIES, 'prereg/ENGINE.json'), 'utf8'))
  result.engine = createHash('sha256').update(Object.keys(ENGINE.files).sort().map((f) => `${f}:${sha(f)}`).join('\n')).digest('hex').slice(0, 16)
  result.gate = createHash('sha256').update(['docs/simulation/board/series-b/audit/naturalness.mjs', 'docs/simulation/board/series-b/audit/phrasebook.json', 'src/admin/data/simulation/toThread.ts', 'src/admin/data/simulation/simulation.ts'].map(sha).join('\n')).digest('hex').slice(0, 16)
  log(`gate: ${items.length} seeds in ${Math.round((Date.now() - t0) / 1000)} s on ${workers} worker(s)`)
  return { result, json: `${JSON.stringify(result, null, 1)}\n`, bad, seconds: (Date.now() - t0) / 1000 }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const oi = process.argv.indexOf('--only'), wi = process.argv.indexOf('--workers')
  const only = oi > 0 ? process.argv[oi + 1].split(',') : null
  const r = await runGate({ only, workers: wi > 0 ? Number(process.argv[wi + 1]) : defaultWorkers(), verbose: process.argv.includes('--verbose') })
  const recFile = resolve(SERIES, 'audit/seeds.json')
  // --merge with --only: write only these runs' entries into seeds.json, allowed when the record's engine and gate hashes
  // are the current ones (nothing else the other runs' entries depend on has changed); otherwise run every run.
  if (only && process.argv.includes('--merge')) {
    const old = JSON.parse(readFileSync(recFile, 'utf8'))
    if (old.engine !== r.result.engine || old.gate !== r.result.gate) { console.log('merge refused: the engine or the gate changed since seeds.json; run every iteration (no --only)'); process.exit(1) }
    for (const [k, v] of Object.entries(r.result.iterations)) old.iterations[k] = v
    writeFileSync(recFile, `${JSON.stringify(old, null, 1)}\n`)
  }
  if (!only && process.argv.includes('--write')) writeFileSync(recFile, r.json)
  let same = true
  if (process.argv.includes('--check') && !only) { same = existsSync(recFile) && readFileSync(recFile, 'utf8') === r.json; console.log(same ? 'check: identical to seeds.json' : 'check: DIFFERS from seeds.json') }
  process.exit(r.bad || !same ? 1 : 0)
}
