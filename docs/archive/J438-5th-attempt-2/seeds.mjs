// The naturalness gate on EVERY seed (J438, the lead's decision on open item O83, as head of product): every seed an
// iteration shows or summarises must pass the gate, not only the board's seed "iter1". J436 found that on other seeds
// J423's `time`, `reuse`, `title`, `ignored` and N5, N32, N33 still fired.
//
// For each iteration it rebuilds, seed by seed, the arm the board's file shows (its `personas`: the iteration's own
// product, as our rules are) on the frozen engine, exactly as the iteration's generator builds it; at seed "iter1" the
// rebuilt arm must equal the committed file's `personas` byte for byte (else this script refuses: it would be linting
// something the generator does not make). Then it runs the same gate as naturalness.mjs (lintRun + lintNatural, with the
// phrasebook's banned lines) on every seed.
//
//   node docs/simulation/board/series-b/audit/seeds.mjs            prints findings per iteration, seed and check
//   node docs/simulation/board/series-b/audit/seeds.mjs --write    also writes seeds.json (the record the test reads)
//   node docs/simulation/board/series-b/audit/seeds.mjs --check    exits 1 on any finding, or if seeds.json differs
//   ... --only 5,6                                                  only these iterations (no write, no compare)
//
// seeds.json records, per iteration, the seeds linted and the findings per check (all 0 when the gate passes), plus the
// hash of every frozen engine file and of this gate, so `naturalness.test.ts` can tell when the record is stale.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const { E, G, ARMS, fileOf, seedsOf, h, hn } = await import('./seedArms.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const only = (() => { const i = process.argv.indexOf('--only'); return i > 0 ? process.argv[i + 1].split(',').map(String) : null })()
const ITERS = Object.keys(ARMS).filter((n) => existsSync(fileOf(n)) && (!only || only.includes(n)))
const verbose = process.argv.includes('--verbose')
const result = { note: 'J438: the naturalness gate (J423’s 15 checks and N1–N51) on every seed each iteration shows or summarises, on the arm its file shows (as our rules are). Written by audit/seeds.mjs --write; all 0 when the gate passes.', engine: null, gate: null, iterations: {} }
let bad = 0
const t0 = Date.now()
for (const n of ITERS) {
  const committed = JSON.parse(readFileSync(fileOf(n), 'utf8'))
  const seeds = seedsOf(n)
  const totals = {}, perSeed = {}, rates = {}
  for (const seed of seeds) {
    E.setSeed(seed)
    const ps = JSON.parse(JSON.stringify(ARMS[n]()))
    if (seed === 'iter1' && JSON.stringify(ps) !== JSON.stringify(committed.personas)) throw new Error(`Iteration ${n}: the arm rebuilt at seed iter1 differs from the committed file: this gate would lint something else`)
    const d = { personas: ps }
    const r1 = G.lintRun(d, h, { examplesPerCheck: verbose ? 6 : 2 })
    const r2 = G.lintNatural(d, hn, { examplesPerCheck: verbose ? 6 : 2 })
    const found = {}
    for (const [k, v] of Object.entries(r2.checks)) if (typeof v.value === 'number' && !Number.isInteger(v.value) && Number.isFinite(v.value)) { const r = (rates[k] ??= [Infinity, -Infinity]); r[0] = Math.min(r[0], v.value); r[1] = Math.max(r[1], v.value) }
    for (const [k, v] of Object.entries(r1.counts)) if (v) { found[k] = v; for (const e of r1.examples[k]) console.log(`  it${n} ${seed} ${k}: ${e}`) }
    for (const [k, v] of Object.entries(r2.checks)) if (!v.pass && !G.NOT_MET[k]) { found[k] = typeof v.value === 'number' ? v.value : 1; for (const e of r2.examples[k] ?? []) console.log(`  it${n} ${seed} ${k}: ${e}`) }
    for (const [k, v] of Object.entries(found)) totals[k] = (totals[k] ?? 0) + (Number.isInteger(v) ? v : 1)
    const nFound = Object.keys(found).length
    if (nFound) { bad += nFound; perSeed[seed] = found }
    if (verbose || nFound) console.log(`it${n} ${seed}: ${nFound ? JSON.stringify(found) : 'pass'}`)
  }
  E.setSeed('iter1')
  result.iterations[n] = { seeds: seeds.length, first: seeds[1], last: seeds.at(-1), findings: totals, failingSeeds: perSeed, rates: Object.fromEntries(Object.entries(rates).sort().map(([k, [a, b]]) => [k, [Math.round(a * 1000) / 1000, Math.round(b * 1000) / 1000]])) }
  console.log(`rates it${n}: ${JSON.stringify(result.iterations[n].rates)}`)
  console.log(`Iteration ${n}: ${seeds.length} seeds, ${Object.keys(perSeed).length} failing${Object.keys(totals).length ? ` ${JSON.stringify(totals)}` : ''}`)
}
console.log(`(${Math.round((Date.now() - t0) / 1000)} s)`)

/* ---------- the record ---------- */
const sha = (f) => createHash('sha256').update(readFileSync(resolve(root, f))).digest('hex')
const ENGINE = JSON.parse(readFileSync(resolve(here, '../prereg/ENGINE.json'), 'utf8'))
result.engine = createHash('sha256').update(Object.keys(ENGINE.files).sort().map((f) => `${f}:${sha(f)}`).join('\n')).digest('hex').slice(0, 16)
result.gate = createHash('sha256').update(['docs/simulation/board/series-b/audit/naturalness.mjs', 'docs/simulation/board/series-b/audit/phrasebook.json', 'src/admin/data/simulation/toThread.ts', 'src/admin/data/simulation/simulation.ts'].map(sha).join('\n')).digest('hex').slice(0, 16)
const recFile = resolve(here, 'seeds.json')
const json = `${JSON.stringify(result, null, 1)}\n`
if (!only && process.argv.includes('--write')) writeFileSync(recFile, json)
if (process.argv.includes('--check')) {
  const same = only ? true : existsSync(recFile) && readFileSync(recFile, 'utf8') === json
  if (!only) console.log(same ? 'check: identical to seeds.json' : 'check: DIFFERS from seeds.json')
  process.exit(bad || !same ? 1 : 0)
}
