// Simulation board (J430): can the learner now find a better practice? The proof test of learner L-v2, pre-registered
// in ../prereg/J430.json (section learner.test) before it ran. L-v1 (the learner of Iterations 1st to 4th) against L-v2
// (src/admin/data/simulation/personLearner.ts), on fresh seeds lrn-001 … lrn-100, Iteration 3rd's product and reality
// under A-resp, with a planted "gold" AKP per plan and stage that responds +g for everyone (g = 0, 0.5, 1), in two pools:
// attempt 2's shortlist of 7 (gold always inside) and attempt 1's wide pool.
// Pass (pre-registered):
//   (a) no novelty bias: on the null (gold 0, wide pool) the share of tried AKPs whose final estimate is below the prior
//       is within 0.40–0.60 for L-v2, and L-v2's first-try share of choices is lower than L-v1's;
//   (b) finds a planted better practice: gold +1 in the shortlist, L-v2's share of second-half choices on gold ≥ 2 × the
//       chance share and above L-v1's; gold +0.5 in the shortlist, above L-v1's.
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/power/learner.mjs           (writes learner.json and the src copy)
//   node docs/simulation/board/series-b/power/learner.mjs --check   (reruns and compares byte for byte)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-learner.json')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const AW = await server.ssrLoadModule('/src/brain/akpWeights.ts')
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
await server.close()

const r3 = (x) => Math.round(x * 1000) / 1000
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }
const P = A.makePools({ E, akps, akp3ByLegacy, UNFIT })
const SHORT = 7
const POOLS = { short: (Pp, pl, c) => P.shortlistOf(pl, c.layer, SHORT), wide: (Pp, pl, c) => P.poolFor(pl, c.layer) }
POOLS.short.label = POOLS.wide.label = 'x'
const GOLDS = [0, 0.5, 1]
const SEEDS = Array.from({ length: 100 }, (_, i) => `lrn-${String(i + 1).padStart(3, '0')}`)

// Sanity: L-v1 replicated here equals the engine's own lab (same picks, plays and ends) on the first seed.
E.setSeed(SEEDS[0])
{
  E.setMode(THIRD)
  const { run1 } = E.lab({ choose: true, reality: true, pool: POOLS.wide })
  const a = E.PERSONAS.map((Pp) => { const b = E.BAD_STATES[Pp.id]; return { ...E.persona(Pp, true), ...run1(Pp, E.PLANS[E.shapeKey(b)], E.dataOf(Pp, b)) } })
  E.setMode(OFF)
  const m = A.runArmV1(E, AW, THIRD, OFF, { pool: POOLS.wide }).ps
  const key = (ps) => JSON.stringify(ps.map((p) => [p.end, p.chapters.map((c) => [c.play.ok, c.choice?.pick ?? null])]))
  if (key(a) !== key(m)) throw new Error('the replicated L-v1 differs from the engine’s lab')
}

function stats(ps, learner, kind) {
  let n = 0, gold = 0, chance = 0, n2 = 0, gold2 = 0, chance2 = 0, first = 0, stayed = 0, switches = 0, pairs = 0
  const tried = new Set()
  for (const p of ps) {
    const ch = p.chapters.filter((c) => c.choice?.pool && c.choice.pool.length >= 2)
    ch.forEach((c, i) => {
      const x = c.choice
      const g = x.pool.filter((id) => P.GOLD.has(id)).length / x.pool.length
      n++; chance += g; if (P.GOLD.has(x.pick)) gold++
      if (i >= ch.length / 2) { n2++; chance2 += g; if (P.GOLD.has(x.pick)) gold2++ }
      if (!tried.has(x.pick)) first++
      tried.add(x.pick)
      if (x.stayed) stayed++
    })
    const played = p.chapters.filter((c) => c.play.ok && c.choice?.pick)
    for (let i = 1; i < played.length; i++) { pairs++; if (played[i].choice.pick !== played[i - 1].choice.pick) switches++ }
  }
  // Novelty bias: the share of tried AKPs whose final estimate sits below the prior (L-v1: weight < 0.5; L-v2: shared
  // estimate < 0, the prior mean of an effect).
  const below = kind === 'v1'
    ? (() => { const ws = learner.akps.all().filter((w) => w.n >= 1); return ws.length ? ws.filter((w) => AW.mean(w) < 0.5).length / ws.length : null })()
    : (() => { const ids = learner.tried(); return ids.length ? ids.filter((id) => learner.sharedMean(id) < 0).length / ids.length : null })()
  // EXPLORATORY (added after the pre-registered pass result was seen; not a pass criterion): does the learner's own
  // estimate rank the gold AKP high among every AKP it tried? Share of tried AKPs estimated above a tried gold AKP,
  // averaged over the gold AKPs tried (0 = gold estimated best, 0.5 = no better than chance).
  const est = kind === 'v1' ? new Map(learner.akps.all().filter((w) => w.n >= 1).map((w) => [w.id, AW.mean(w)])) : new Map(learner.tried().map((id) => [id, learner.sharedMean(id)]))
  const gs = [...est].filter(([id]) => P.GOLD.has(id))
  const goldRank = gs.length && est.size > 1 ? gs.reduce((t, [, v]) => t + [...est.values()].filter((x) => x > v).length / (est.size - 1), 0) / gs.length : null
  return { goldRank, choices: n, goldShare: n ? gold / n : 0, chance: n ? chance / n : 0, goldShare2: n2 ? gold2 / n2 : 0, chance2: n2 ? chance2 / n2 : 0, firstTries: n ? first / n : 0, stayed: n ? stayed / n : 0, switchRate: pairs ? switches / pairs : 0, below }
}

const acc = {}
for (const seed of SEEDS) {
  E.setSeed(seed)
  for (const g of GOLDS) for (const [pk, pool] of Object.entries(POOLS)) {
    const extra = g ? (Pp, id) => (P.GOLD.has(id) ? g : 0) : null
    const v1 = A.runArmV1(E, AW, THIRD, OFF, { pool, extra })
    const v2 = A.runArm2(E, PL, THIRD, OFF, { cands: A.poolCands(pool), reality: true, extra })
    for (const [k, r] of [['v1', v1], ['v2', v2]]) {
      const s = stats(r.ps, r.L, k)
      const key = `${k}|${pk}|${g}`
      const a = (acc[key] ??= { n: 0, sums: {}, belowN: 0 })
      a.n++
      for (const [f, v] of Object.entries(s)) if (v !== null) { a.sums[f] = (a.sums[f] ?? 0) + v; if (f === 'below') a.belowN++; if (f === 'goldRank') a.rankN = (a.rankN ?? 0) + 1 }
    }
  }
}
E.setSeed('iter1')
const table = Object.fromEntries(Object.entries(acc).map(([k, a]) => [k, Object.fromEntries(Object.entries(a.sums).map(([f, v]) => [f, r3(v / (f === 'below' ? a.belowN : f === 'goldRank' ? a.rankN : a.n))]))]))
const T = (k, p, g) => table[`${k}|${p}|${g}`]
// The exploratory rank is averaged over the seeds where a gold AKP was tried ('below' and 'goldRank' skip nulls).
const pass = {
  a: { ok: T('v2', 'wide', 0).below >= 0.4 && T('v2', 'wide', 0).below <= 0.6 && T('v2', 'wide', 0).firstTries < T('v1', 'wide', 0).firstTries, detail: `below the prior: L-v1 ${T('v1', 'wide', 0).below}, L-v2 ${T('v2', 'wide', 0).below} (bar 0.40–0.60); first tries L-v1 ${T('v1', 'wide', 0).firstTries}, L-v2 ${T('v2', 'wide', 0).firstTries}` },
  b: { ok: T('v2', 'short', 1).goldShare2 >= 2 * T('v2', 'short', 1).chance2 && T('v2', 'short', 1).goldShare2 > T('v1', 'short', 1).goldShare2 && T('v2', 'short', 0.5).goldShare2 > T('v1', 'short', 0.5).goldShare2, detail: `gold +1, shortlist, second half: L-v2 ${T('v2', 'short', 1).goldShare2} vs chance ${T('v2', 'short', 1).chance2} (bar 2×) and L-v1 ${T('v1', 'short', 1).goldShare2}; gold +0.5: L-v2 ${T('v2', 'short', 0.5).goldShare2} vs L-v1 ${T('v1', 'short', 0.5).goldShare2}` },
}
const out = {
  generated: 'Learner proof test (J430), deterministic',
  preregistered: 'docs/simulation/board/series-b/prereg/J430.json, learner.test (committed before the first run)',
  seeds: `${SEEDS[0]} … ${SEEDS.at(-1)}`, seedsTotal: SEEDS.length, golds: GOLDS, shortlist: SHORT, goldIds: [...P.GOLD].sort(),
  table, pass: { ...pass, ok: pass.a.ok && pass.b.ok },
  exploratory: 'goldRank: share of tried AKPs the learner estimates above a tried gold AKP (0 = gold best, 0.5 = chance). Added after the pre-registered result was seen; not a pass criterion.',
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-learner.json' : 'check: DIFFERS from seriesB-learner.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'learner.json'), json)
writeFileSync(target, json)
for (const [k, v] of Object.entries(table)) console.log(k.padEnd(14), JSON.stringify(v))
console.log('pass', JSON.stringify(out.pass, null, 1))
