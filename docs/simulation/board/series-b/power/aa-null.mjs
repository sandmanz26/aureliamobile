// Simulation board (J440, step 0): why the 7th's A/A null was called Better in 24% of resamples at N = 100 (bar 5%).
// Three explanations, each with its own check, on fresh seeds never used anywhere else (`aa8-<pool>-001 … 200`):
//   (a) a finite-pool artifact: the power check resamples N seeds WITH replacement from one pool of 200, so a difference
//       that pool happens to show (the 7th's: the A/A arm played about 3 more chapters a run) is carried into every
//       resample. Check: the same bootstrap on five independent pools; its rate should swing with each pool's own split.
//   (b) a real asymmetry between the "identical" arms (the unsalted stream, ordering, a code path). Check: over all
//       1,000 fresh seeds the A/A difference must centre on 0 (sign test), and two salted streams (~aa vs ~ab) must
//       behave like the unsalted one against a salted one.
//   (c) an anti-conservative test. Check: the test's exact null, by randomisation: draw N seeds without replacement from
//       the 1,000 and swap each pair's arms with probability 1/2 (under A/A the arms are exchangeable), then rule v3.1;
//       and N = 100 on ten disjoint sets of 100 (no resampling at all).
// The 5th attempt 2 product (the 7th's baseline) and learner L-v2, A-resp, as the 7th's power check. Deterministic.
// From the repo root:
//   node docs/simulation/board/series-b/power/aa-null.mjs            (writes aa-null.json)
//   node docs/simulation/board/series-b/power/aa-null.mjs --check    (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const { makeArms } = await import('../iteration7/attempts.mjs')
const { personMeasures } = await import('../measures.mjs')
const { makeChain } = await import('../chain.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const L = await server.ssrLoadModule('/src/admin/data/simulation/learning.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const PL3 = await server.ssrLoadModule('/src/admin/data/simulation/personLearner3.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const M = makeArms({ E, A, PL, PL3 })
const r3 = (x) => Math.round(x * 1000) / 1000
const POOLS = 5, PER = 200, N = 100, RESAMPLES = 2000
const FIELDS = ['moodPerPerson', 'played', 'care', 'endScore']
const measure = (ps) => { const m = C.measure(ps); return { care: m.care, played: m.played, moodPerPerson: m.moodPerPerson, endScore: m.endScore, flip: m.flip, drop: m.drop } }
const pools = []
for (let k = 1; k <= POOLS; k++) {
  const rows = []
  for (let i = 1; i <= PER; i++) {
    const s = `aa8-${k}-${String(i).padStart(3, '0')}`
    E.setSeed(s)
    const base = M.base(true), aa = M.base(true, '~aa'), ab = M.base(true, '~ab')
    C.assertPaired(base, aa, s); C.assertPaired(base, ab, s)
    rows.push({ seed: s, base: measure(base), aa: measure(aa), ab: measure(ab) })
  }
  pools.push(rows)
  console.log('pool', k, 'done')
}
E.setSeed('iter1')
// The 7th's own pool (pw7a1-*), as its power check stored it: base vs the ~aa stream.
const P7 = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-power7a1.json'), 'utf8')).rows.map((r) => ({ seed: r.seed, base: r.base, aa: r.null }))

let state = 0x2545f491
const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let x = state; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
const split = (rows, a, b, f) => { let up = 0, down = 0, s = 0; for (const r of rows) { const d = r[b][f] - r[a][f]; s += d; if (d > 0) up++; else if (d < 0) down++ } return { up, down, mean: r3(s / rows.length), p: L.signTest(up, down) } }
const describe = (rows, a, b) => Object.fromEntries(FIELDS.map((f) => [f, split(rows, a, b, f)]))
/** The 7th's method: N seeds resampled with replacement from one pool, rule v3.1. */
function bootstrap(rows, a, b) {
  let better = 0
  for (let i = 0; i < RESAMPLES; i++) {
    const idx = Array.from({ length: N }, () => Math.floor(rnd() * rows.length))
    if (V.judge31(idx.map((j) => ({ first: rows[j][a], second: rows[j][b] }))).improved) better++
  }
  return r3(better / RESAMPLES)
}
/** The test's exact null: N seeds without replacement, each pair's arms swapped with probability 1/2 (exchangeable under A/A). */
function swapped(rows, a, b, n = N) {
  let better = 0
  for (let i = 0; i < RESAMPLES; i++) {
    const pick = [...rows.keys()]
    for (let j = 0; j < n; j++) { const k = j + Math.floor(rnd() * (pick.length - j)); [pick[j], pick[k]] = [pick[k], pick[j]] }
    const pairs = pick.slice(0, n).map((j) => (rnd() < 0.5 ? { first: rows[j][a], second: rows[j][b] } : { first: rows[j][b], second: rows[j][a] }))
    if (V.judge31(pairs).improved) better++
  }
  return r3(better / RESAMPLES)
}
const all = pools.flat()
const out = {
  generated: 'Step 0 of Iteration 8th (J440): the A/A null of the 7th’s power check, three explanations checked; deterministic',
  product: '5th attempt 2 (the 7th’s baseline), learner L-v2, A-resp, as the 7th’s power check',
  seeds: `aa8-1-001 … aa8-${POOLS}-${PER} (${POOLS} fresh pools of ${PER})`,
  n: N, resamples: RESAMPLES, rule: '3.1',
  seventh: (() => {
    // The 7th's adoption re-read with the test's exact null (its own A/A rows, swapped), beside its pre-registered bootstrap.
    const pw = JSON.parse(readFileSync(resolve(root, 'src/admin/data/simulation/seriesB-power7a1.json'), 'utf8'))
    const byN = Object.fromEntries(pw.ns.map((n) => [n, { attempt: pw.table[n].t.better, nullBootstrap: pw.table[n].null.better, nullSwapped: swapped(P7, 'base', 'aa', n) }]))
    const first = pw.ns.find((n) => byN[n].attempt >= 0.8 && byN[n].nullSwapped <= 0.05)
    return { pool: 'pw7a1-001 … 200', split: describe(P7, 'base', 'aa'), bootstrap: bootstrap(P7, 'base', 'aa'), byN, adoptedExact: first ?? null, adoptedAsRun: pw.adopted }
  })(),
  pools: pools.map((rows, i) => ({ pool: i + 1, split: describe(rows, 'base', 'aa'), bootstrap: bootstrap(rows, 'base', 'aa'), bootstrapSalted: bootstrap(rows, 'aa', 'ab') })),
  overall: { seeds: all.length, unsaltedVsSalted: describe(all, 'base', 'aa'), saltedVsSalted: describe(all, 'aa', 'ab') },
  exact: {
    swapped: swapped(all, 'base', 'aa'),
    swappedSalted: swapped(all, 'aa', 'ab'),
    disjoint: Array.from({ length: all.length / N }, (_, i) => V.judge31(all.slice(i * N, (i + 1) * N).map((r) => ({ first: r.base, second: r.aa }))).verdict),
  },
  rows: all.map((r) => ({ seed: r.seed, base: r.base, aa: r.aa, ab: r.ab })),
}
const json = JSON.stringify(out)
const target = resolve(here, 'aa-null.json')
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to aa-null.json' : 'check: DIFFERS from aa-null.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(target, json)
console.log('7th pool', JSON.stringify(out.seventh))
for (const p of out.pools) console.log('pool', p.pool, 'played', JSON.stringify(p.split.played), 'mood', JSON.stringify(p.split.moodPerPerson), 'bootstrap', p.bootstrap, 'salted', p.bootstrapSalted)
console.log('overall', JSON.stringify(out.overall))
console.log('exact', JSON.stringify(out.exact))
