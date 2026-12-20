// Simulation board, Iteration 8th (J440): each attempt's own power check, as its pre-registration says
// (../prereg/J440-iteration8-attempt<n>.json, section power), run after the pre-registration was pushed and before any
// discovery or confirmation seed. The attempt's arm against the baseline (the 7th's attempt 1) on fresh power seeds in the
// judged reality, and an A/A null (the baseline against itself with an independent stream of Thompson draws); rule v3.1.
// The attempt: N seeds resampled with replacement (fixed PRNG), as the 7th. The null (J440 step 0, ../power/aa-null.mjs):
// the test's exact null, N seeds drawn without replacement and each pair's arms swapped with probability 1/2 (under A/A
// the arms are exchangeable), because a bootstrap from one finite pool carries that pool's chance A/A difference into every
// resample (the 7th's 24%); the bootstrap null is reported beside it. Adopted N: the smallest of the pre-registered list
// where the attempt is called Better in at least the target share and the exact null in at most the null bar; else the
// last, labelled underpowered. Deterministic. From the repo root:
//   node docs/simulation/board/series-b/iteration8/power.mjs --attempt 1           (writes power-a1.json and the src copy)
//   node docs/simulation/board/series-b/iteration8/power.mjs --attempt 1 --check   (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const { ATTEMPTS, makeArms } = await import('./attempts.mjs')
const { personMeasures } = await import('../measures.mjs')
const { makeChain } = await import('../chain.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const n = Number(process.argv[process.argv.indexOf('--attempt') + 1])
const AT = ATTEMPTS[n]
if (!AT) throw new Error('usage: power.mjs --attempt <n>')
const PRE = JSON.parse(readFileSync(resolve(here, `../prereg/${AT.prereg}.json`), 'utf8'))
const PW = PRE.power
const target = resolve(root, `src/admin/data/simulation/seriesB-power${AT.key}.json`)
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const PL3 = await server.ssrLoadModule('/src/admin/data/simulation/personLearner3.ts')
const LL = await server.ssrLoadModule('/src/admin/data/simulation/learningLoop.ts')
await server.close()
const C = makeChain({ E, A, PL, personMeasures })
const M = makeArms({ E, A, PL, PL3, LL })
const r3 = (x) => Math.round(x * 1000) / 1000
const reality = PRE.reality.judged === 'assumed'
const TOTAL = Number(/(\d+) \(fresh\)/.exec(PW.seeds)?.[1] ?? 200)
const prefix = /^(\S+?)-001/.exec(PW.seeds)[1]
const seeds = Array.from({ length: TOTAL }, (_, i) => `${prefix}-${String(i + 1).padStart(3, '0')}`)
const measure = (ps) => { const m = C.measure(ps); return { flip: m.flip, care: m.care, drop: m.drop, played: m.played, moodPerPerson: m.moodPerPerson, endScore: m.endScore, usd: m.usd, leadResp: m.leadResp } }
const rows = []
for (const s of seeds) {
  E.setSeed(s)
  const base = M.base(reality), t = M.attempt(n, reality), aa = M.base(reality, '~aa')
  C.assertPaired(base, t, s); C.assertPaired(base, aa, s)
  rows.push({ seed: s, base: measure(base), t: measure(t), null: measure(aa) })
}
E.setSeed('iter1')
let state = 0x9e3779b9
const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let x = state; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
/** The test's exact null (J440 step 0): N seeds without replacement, each pair's arms swapped with probability 1/2. */
function swapped(k, N) {
  let better = 0
  for (let b = 0; b < PW.resamples; b++) {
    const pick = [...rows.keys()]
    for (let j = 0; j < N; j++) { const x = j + Math.floor(rnd() * (pick.length - j)); [pick[j], pick[x]] = [pick[x], pick[j]] }
    const pairs = pick.slice(0, N).map((i) => (rnd() < 0.5 ? { first: rows[i].base, second: rows[i][k] } : { first: rows[i][k], second: rows[i].base }))
    if (V.judge31(pairs).improved) better++
  }
  return r3(better / PW.resamples)
}
function rates(k, N) {
  let better = 0, moodUp = 0, retUp = 0, guardWorse = 0, moodNotHeld = 0
  for (let b = 0; b < PW.resamples; b++) {
    const idx = Array.from({ length: N }, () => Math.floor(rnd() * rows.length))
    const j = V.judge31(idx.map((i) => ({ first: rows[i].base, second: rows[i][k] })))
    const c = Object.fromEntries(j.checks.map((x) => [x.id, x]))
    if (j.improved) better++
    if (c.mood.ok) moodUp++
    if (c.played.ok) retUp++
    if (!c.mood.held) moodNotHeld++
    if (c.end.worse || c.care.worse) guardWorse++
  }
  const f = (x) => r3(x / PW.resamples)
  return { better: f(better), moodUp: f(moodUp), retentionUp: f(retUp), moodNotHeld: f(moodNotHeld), guardWorse: f(guardWorse) }
}
const table = {}
for (const N of PW.ns) { const t = rates('t', N), rn = rates('null', N); table[N] = { t, null: { ...rn, bootstrap: rn.better, better: swapped('null', N) } } }
const ok = (N) => table[N].t.better >= 0.8 && table[N].null.better <= 0.05
const first = PW.ns.find(ok)
const adopted = first ?? PW.ns.at(-1)
const mean = (k, f) => r3(rows.reduce((a, r) => a + r[k][f], 0) / rows.length)
const effect = Object.fromEntries(['t', 'null'].map((k) => [k, Object.fromEntries(['moodPerPerson', 'played', 'care', 'endScore', 'leadResp'].map((f) => [f, r3(mean(k, f) - mean('base', f))]))]))
const out = {
  generated: `Power check of Iteration 8th, attempt ${n} (J440), deterministic`,
  preregistered: `docs/simulation/board/series-b/prereg/${AT.prereg}.json, section power (pushed before it ran)`,
  attempt: n, change: AT.change, reality: PRE.reality.judged, rule: '3.1',
  seeds: `${seeds[0]} … ${seeds.at(-1)}`, seedsTotal: TOTAL, resamples: PW.resamples, ns: PW.ns, bars: PW.bars, adopt: PW.adopt,
  nullMethod: 'exact: N seeds without replacement, arms swapped with probability 1/2 (J440 step 0); table[N].null.bootstrap is the 7th’s method, reported', table, adopted, underpowered: first === undefined,
  baseMean: Object.fromEntries(['moodPerPerson', 'played', 'care', 'endScore', 'leadResp'].map((f) => [f, mean('base', f)])),
  effect,
  rows,
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? `check: identical to ${target.split('/').at(-1)}` : `check: DIFFERS from ${target.split('/').at(-1)}`)
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, `power-a${n}.json`), json)
writeFileSync(target, json)
for (const N of PW.ns) console.log(N, 'attempt', JSON.stringify(table[N].t), 'null', JSON.stringify(table[N].null))
console.log('adopted', adopted, first === undefined ? '(underpowered)' : '', 'effect', JSON.stringify(effect))
