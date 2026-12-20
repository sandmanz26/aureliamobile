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
/** The rate checks (a share or a median over many messages): judged on the iteration's cohort of seeds, as the research
 *  defines them ("measured at the cohort level, a set of dialogues, not one"); every other check on every seed. The
 *  per-seed spread of each rate is recorded beside it (`rates`). J438, the lead's decision on O83, as head of product. */
const RATE = new Set(['N1', 'N2', 'N3', 'N12', 'N13', 'N16', 'N18', 'N19', 'N22', 'N23', 'N24', 'N28'])
/** Measured on the cohort and not met, kept at its threshold and reported (as J429 did for N20, N21, N25 on the board's
 *  seed). Each with its reason; the lead decides. */
// J439 (step 0): N18 is met on every cohort now. It was a rendering defect, not a property of people: a check-in note that
// opens with a no (“no change really”, “meh”, “not really”) was timed as a quick yes (the tap's own rule), though the gate
// reads it as a no; 112 of the 198 “no” replies on Iteration 1st's cohort were such notes, all at the yes speed. The engine
// now gives them the beat a no takes (natural.mjs NO_START, the gate's own reading); outcome-identical.
export const COHORT_NOT_MET = {}
const T = G.NTHRESH
const SHARE = { N1: (v) => v <= T.N1, N2: (v) => v >= T.N2, N3: (v) => v >= T.N3, N12: (v) => v >= T.N12, N16: (v) => v <= T.N16, N19: (v) => v <= T.N19, N22: (v) => v >= T.N22[0] && v <= T.N22[1], N23: (v) => v >= T.N23, N28: (v) => v <= T.N28 }
const only = (() => { const i = process.argv.indexOf('--only'); return i > 0 ? process.argv[i + 1].split(',').map(String) : null })()
const ITERS = Object.keys(ARMS).filter((n) => existsSync(fileOf(n)) && (!only || only.includes(n)))
const verbose = process.argv.includes('--verbose')
const result = { note: 'J438: the naturalness gate (J423’s 15 checks and N1–N52) on every seed each iteration shows or summarises, on the arm its file shows (as our rules are). Written by audit/seeds.mjs --write; all 0 when the gate passes.', engine: null, gate: null, iterations: {} }
let bad = 0
const t0 = Date.now()
for (const n of ITERS) {
  const committed = JSON.parse(readFileSync(fileOf(n), 'utf8'))
  const seeds = seedsOf(n)
  const totals = {}, perSeed = {}, rates = {}, pooled = [], shares = {}
  for (const seed of seeds) {
    E.setSeed(seed)
    const ps = JSON.parse(JSON.stringify(ARMS[n]()))
    if (seed === 'iter1' && !process.argv.includes('--no-verify') && JSON.stringify(ps) !== JSON.stringify(committed.personas)) throw new Error(`Iteration ${n}: the arm rebuilt at seed iter1 differs from the committed file: this gate would lint something else`)
    const d = { personas: ps }
    const r1 = G.lintRun(d, h, { examplesPerCheck: verbose ? 6 : 2 })
    const r2 = G.lintNatural(d, hn, { examplesPerCheck: verbose ? 6 : 2 })
    const found = {}
    for (const [k, v] of Object.entries(r2.checks)) if (typeof v.value === 'number' && !Number.isInteger(v.value) && Number.isFinite(v.value)) { const r = (rates[k] ??= [Infinity, -Infinity]); r[0] = Math.min(r[0], v.value); r[1] = Math.max(r[1], v.value) }
    for (const [k, v] of Object.entries(r1.counts)) if (v) { found[k] = v; for (const e of r1.examples[k]) console.log(`  it${n} ${seed} ${k}: ${e}`) }
    pooled.push(...ps)
    for (const [k, v] of Object.entries(r2.checks)) if (SHARE[k] && typeof v.value === 'number' && Number.isFinite(v.value)) (shares[k] ??= []).push(v.value)
    // N23's other half (Ken, Tomás, Arjun never split a message) is a zero rule, read on every seed.
    if ((r2.examples.N23 ?? []).some((e) => /bubbles in a row/.test(e))) { found.N23z = 1; for (const e of r2.examples.N23) console.log(`  it${n} ${seed} N23: ${e}`) }
    for (const [k, v] of Object.entries(r2.checks)) if (!v.pass && !G.NOT_MET[k] && !RATE.has(k)) { found[k] = typeof v.value === 'number' ? v.value : 1; for (const e of r2.examples[k] ?? []) console.log(`  it${n} ${seed} ${k}: ${e}`) }
    for (const [k, v] of Object.entries(found)) totals[k] = (totals[k] ?? 0) + (Number.isInteger(v) ? v : 1)
    const nFound = Object.keys(found).length
    if (nFound) { bad += nFound; perSeed[seed] = found }
    if (verbose || nFound) console.log(`it${n} ${seed}: ${nFound ? JSON.stringify(found) : 'pass'}`)
  }
  E.setSeed('iter1')
  // The rate checks, on the iteration's cohort: every seed's people together (each person's messages across the seeds).
  const rp = G.lintNatural({ personas: pooled }, hn, { examplesPerCheck: verbose ? 6 : 2 })
  const cohort = {}
  // Shares (a rate inside one run of ten people): the mean over the seeds against the same threshold. Per person (N13,
  // N18, N24): each person's messages pooled over the seeds.
  for (const k of RATE) {
    const v = rp.checks[k]
    if (!v) continue
    const m = SHARE[k] && shares[k]?.length ? shares[k].reduce((a, b) => a + b, 0) / shares[k].length : null
    const pass = m === null ? v.pass : SHARE[k](m)
    cohort[k] = { value: m === null ? (typeof v.value === 'number' ? Math.round(v.value * 1000) / 1000 : v.value) : Math.round(m * 1000) / 1000, how: m === null ? 'pooled per person' : 'mean of the seeds', pass }
    if (!pass && COHORT_NOT_MET[k]) { cohort[k].notMet = COHORT_NOT_MET[k]; console.log(`  it${n} cohort ${k}: ${cohort[k].value} NOT MET (reported, never loosened)`); continue }
    if (!pass) { bad++; totals[k] = 1; console.log(`  it${n} cohort ${k}: ${cohort[k].value} (${cohort[k].how})`); if (m === null) for (const e of rp.examples[k] ?? []) console.log(`    ${e}`) }
  }
  result.iterations[n] = { seeds: seeds.length, first: seeds[1], last: seeds.at(-1), findings: totals, failingSeeds: perSeed, cohort, rates: Object.fromEntries(Object.entries(rates).sort().map(([k, [a, b]]) => [k, [Math.round(a * 1000) / 1000, Math.round(b * 1000) / 1000]])) }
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
