// Template "power-attempt" (J444): an attempt's own power check, run after its pre-registration is pushed and before any
// discovery or confirmation seed (the 7th's and the 8th's power.mjs made config-driven: both regenerate byte for byte from
// ../configs/7a1.mjs and ../configs/8a1.mjs). The attempt against its baseline on fresh power seeds in the judged reality,
// and an A/A null (the baseline against itself with an independent stream of Thompson draws); rule v3.1. The attempt:
// N seeds resampled with replacement (fixed PRNG). The null: the test's exact null (D-null-exact, from the 8th: N seeds
// without replacement, each pair's arms swapped with probability 1/2), the bootstrap reported beside it; the 7th, run
// before that decision, read the bootstrap (`powerNull: 'bootstrap'` in its config). Adopted N: the smallest of the
// pre-registered list where the attempt is called Better in ≥ 80% and the null in ≤ 5%; else the last, underpowered.
// The seed count therefore follows the measured effect at this run's own scale (people, practices): a run with more
// people or practices is power-checked on that run, so it cannot be silently under-powered.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT, SERIES } from '../engine.mjs'
import { makeArms } from '../arms.mjs'
import { resolveProduct } from '../products.mjs'
import { mapSeeds } from '../parallel.mjs'

const r3 = (x) => Math.round(x * 1000) / 1000
const SIM = resolve(ROOT, 'src/admin/data/simulation')
export const targetOf = (cfg) => resolve(SIM, `seriesB-power${cfg.key}.json`)
export const docTargetOf = (cfg) => resolve(SERIES, cfg.folder, `power-a${cfg.attempt}.json`)

let armsCache = null
const pmeasure = (C) => (ps) => { const m = C.measure(ps); return { flip: m.flip, care: m.care, drop: m.drop, played: m.played, moodPerPerson: m.moodPerPerson, endScore: m.endScore, usd: m.usd, leadResp: m.leadResp } }
export function powerSeed(L, { seed }, args) {
  const key = JSON.stringify(args.products)
  if (armsCache?.key !== key) armsCache = { key, M: makeArms(L, { base: resolveProduct(...args.products.base), attempt: resolveProduct(...args.products.attempt) }) }
  const { M } = armsCache
  const { E, C } = L
  const measure = pmeasure(C)
  E.setSeed(seed)
  const base = M.base(args.reality), t = M.attempt(args.reality), aa = M.base(args.reality, '~aa')
  C.assertPaired(base, t, seed); C.assertPaired(base, aa, seed)
  return { seed, base: measure(base), t: measure(t), null: measure(aa) }
}

export async function run(cfg, configs, Lp, { workers, log = console.log } = {}) {
  const PRE = JSON.parse(readFileSync(resolve(SERIES, `prereg/${cfg.prereg}.json`), 'utf8'))
  const PW = PRE.power
  const reality = PRE.reality.judged === 'assumed'
  const TOTAL = Number(/(\d+) \(fresh\)/.exec(PW.seeds)?.[1] ?? 200)
  const prefix = /^(\S+?)-001/.exec(PW.seeds)[1]
  const seeds = Array.from({ length: TOTAL }, (_, i) => `${prefix}-${String(i + 1).padStart(3, '0')}`)
  const args = { products: { base: [configs[cfg.baseline].product, cfg.world, ...(cfg.psych ? [{ psych: cfg.psych }] : [])], attempt: [cfg.product, cfg.world, ...(cfg.psych ? [{ psych: cfg.psych }] : [])] }, reality }
  const t0 = Date.now()
  const pending = mapSeeds({ task: 'templates/power-attempt.mjs', fn: 'powerSeed', items: seeds.map((seed) => ({ seed })), args, workers })
  const L = await Lp
  const rows = await pending
  log(`power seeds: ${seeds.length} in ${((Date.now() - t0) / 1000).toFixed(1)} s on ${workers} worker(s)`)
  const V = L.V
  let state = 0x9e3779b9
  const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let x = state; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  /** The test's exact null: N seeds without replacement, each pair's arms swapped with probability 1/2. */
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
  const exact = (cfg.powerNull ?? 'exact') === 'exact'
  const table = {}
  for (const N of PW.ns) {
    if (exact) { const t = rates('t', N), rn = rates('null', N); table[N] = { t, null: { ...rn, bootstrap: rn.better, better: swapped('null', N) } } } else table[N] = { t: rates('t', N), null: rates('null', N) }
  }
  const ok = (N) => table[N].t.better >= 0.8 && table[N].null.better <= 0.05
  const first = PW.ns.find(ok)
  const adopted = first ?? PW.ns.at(-1)
  const mean = (k, f) => r3(rows.reduce((a, r) => a + r[k][f], 0) / rows.length)
  const effect = Object.fromEntries(['t', 'null'].map((k) => [k, Object.fromEntries(['moodPerPerson', 'played', 'care', 'endScore', 'leadResp'].map((f) => [f, r3(mean(k, f) - mean('base', f))]))]))
  const out = {
    generated: `Power check of ${cfg.label.replace(/, attempt \d+$/, '')}, attempt ${cfg.attempt} (${cfg.request}), deterministic`,
    preregistered: `docs/simulation/board/series-b/prereg/${cfg.prereg}.json, section power (pushed before it ran)`,
    attempt: cfg.attempt, change: cfg.change, reality: PRE.reality.judged, rule: '3.1',
    seeds: `${seeds[0]} … ${seeds.at(-1)}`, seedsTotal: TOTAL, resamples: PW.resamples, ns: PW.ns, bars: PW.bars, adopt: PW.adopt,
    ...(exact ? { nullMethod: 'exact: N seeds without replacement, arms swapped with probability 1/2 (J440 step 0); table[N].null.bootstrap is the 7th’s method, reported' } : {}),
    table, adopted, underpowered: first === undefined,
    baseMean: Object.fromEntries(['moodPerPerson', 'played', 'care', 'endScore', 'leadResp'].map((f) => [f, mean('base', f)])),
    effect,
    rows,
  }
  for (const N of PW.ns) log(`${N} attempt ${JSON.stringify(table[N].t)} null ${JSON.stringify(table[N].null)}`)
  log(`adopted ${adopted}${first === undefined ? ' (underpowered)' : ''}`)
  return { json: JSON.stringify(out), adopted, underpowered: first === undefined }
}
