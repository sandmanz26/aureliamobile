// Simulation board: does the iteration method work? The power check of the board's verdict rule on changes whose answer
// we know. J420 / U313 ran version 1 (pre-registered in docs/requests/J420-simulator-verdict-power-responsive.md); J430
// extends it for rule version 2, pre-registered in ../prereg/J430.json (section power) before this file first ran:
// a heterogeneous plant, Iteration 4th's own mechanism (a better practice the learner has to find), a fresh null on fresh
// seeds, and learner L-v2 in every arm.
//
// Base: Iteration 3rd's product and reality, the lead AKP chosen by L-v2 among the plan's own leads, under A-resp. Arms,
// each paired with the base on the same seed (same rolls, life events and hidden responses; only the arm differs):
//   null        the same arm with an independent stream of Thompson draws (salt): same product, different luck
//   plant r     every lead the arm plays responds +r better (+1.5 × r mood lift, +0.08 × r next play)
//   het r       +r for the leads of 3 of the 10 people only (maya, tomas, siti)
//   gold g      a gold AKP per plan and stage responds +g for everyone; the arm chooses from the wide pool and can reach
//               it, the base cannot (Iteration 4th's mechanism)
// Detection rate at N seeds = share of RESAMPLES resamples of N seeds (with replacement, fixed PRNG) the rule
// (src/admin/data/simulation/verdict.ts `judge`) calls better; also the disjoint blocks of 20.
// Adoption (pre-registered): the smallest N of 20, 30, 40, 50, 60, 80, 100 with het0.25 ≥ 80%, plant0.25 ≥ 80%, null
// better ≤ 5% and null flagged worse ≤ 10%; else 200 if it qualifies; else 200, labelled underpowered.
// Deterministic. Run from the repo root:
//   node docs/simulation/board/series-b/power/power.mjs           (writes power.json and the src copy)
//   node docs/simulation/board/series-b/power/power.mjs --check   (reruns and compares byte for byte)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const { lifeOf } = await import('../iteration3/life.mjs')
const A = await import('../iteration4/arms.mjs')
const { personMeasures } = await import('../measures.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-power.json')
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
const { akps } = await server.ssrLoadModule('/src/admin/data/akps.ts')
const { akp3ByLegacy } = await server.ssrLoadModule('/src/admin/data/akp3/akp3.ts')
const { UNFIT } = await server.ssrLoadModule('/src/admin/data/flipPlans.ts')
await server.close()

export const SEEDS_TOTAL = 400
export const RESAMPLES = 2000
export const NS = [20, 30, 40, 50, 60, 80, 100, 200]
export const TARGET = 0.25
const r3 = (x) => Math.round(x * 1000) / 1000
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }
const P = A.makePools({ E, akps, akp3ByLegacy, UNFIT })
const wide = A.poolCands((Pp, pl, c) => P.poolFor(pl, c.layer))
const HELPED = new Set(E.PERSONAS.slice(0, 3).map((x) => x.id))

const ARMS = {
  null: { cands: A.ownCands, salt: '~aa' },
  'plant0.1': { cands: A.ownCands, extra: () => 0.1 },
  'plant0.25': { cands: A.ownCands, extra: () => 0.25 },
  'plant0.5': { cands: A.ownCands, extra: () => 0.5 },
  'het0.25': { cands: A.ownCands, extra: (Pp) => (HELPED.has(Pp.id) ? 0.25 : 0) },
  'het0.833': { cands: A.ownCands, extra: (Pp) => (HELPED.has(Pp.id) ? 0.833 : 0) },
  'gold0.5': { cands: wide, extra: (Pp, id) => (P.GOLD.has(id) ? 0.5 : 0) },
  gold1: { cands: wide, extra: (Pp, id) => (P.GOLD.has(id) ? 1 : 0) },
}
const DESC = {
  null: 'A/A: the same arm, an independent stream of Thompson draws (fresh seeds)',
  'plant0.1': 'every lead played responds +0.1 better (+0.15 mood lift)',
  'plant0.25': 'every lead played responds +0.25 better (+0.375 mood lift)',
  'plant0.5': 'every lead played responds +0.5 better (+0.75 mood lift)',
  'het0.25': `+0.25 for 3 of 10 people only (${[...HELPED].join(', ')})`,
  'het0.833': 'the same 3 people, +0.833 (the same total as +0.25 for everyone)',
  'gold0.5': 'Iteration 4th’s mechanism: a gold AKP per plan and stage responds +0.5; only the wide pool can reach it',
  gold1: 'the same with +1.0',
}

const arm = (o) => A.runArm2(E, PL, THIRD, OFF, { reality: true, ...o }).ps
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  let felt = 0
  for (const p of ps) for (const c of p.chapters) for (const e of c.log) if (e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged') && c.play.ok) { const f = e.checkin.felt ?? e.checkin; felt += f.after - f.before }
  return { flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played, goal: s.goal, uplift: s.uplift, feltUplift: felt, usd: s.usd, brier: s.brier, ...personMeasures(ps) }
}
const lifeTable = () => E.PERSONAS.map((x) => lifeOf(x.id, (k) => E.roll(k)))
const respTable = () => E.PERSONAS.map((x) => Object.values(E.PLANS).flatMap((pl) => Object.values(pl.leadAkps).filter(Boolean).map((a) => E.respOf(x, a.id))))
const firstBefore = (p) => { const e = p.chapters[0]?.log.find((x) => x.ui === 'rating' && x.checkin); return e ? (e.checkin.felt ?? e.checkin).before : null }

/* ---------- the runs: 400 fresh seeds × (base + 8 arms) ---------- */
const seeds = Array.from({ length: SEEDS_TOTAL }, (_, i) => `pw2-${String(i + 1).padStart(3, '0')}`)
const rows = []
let pairedChecks = 0
for (const seed of seeds) {
  E.setSeed(seed)
  const base = arm({ cands: A.ownCands })
  const row = { seed, base: measure(base) }
  const life = JSON.stringify(lifeTable()), resp = JSON.stringify(respTable())
  for (const [k, o] of Object.entries(ARMS)) {
    const ps = arm(o)
    if (JSON.stringify(lifeTable()) !== life || JSON.stringify(respTable()) !== resp) throw new Error(`not paired: ${seed} ${k}`)
    for (let i = 0; i < ps.length; i++) if (firstBefore(ps[i]) !== firstBefore(base[i])) throw new Error(`not paired: ${seed} ${k} ${ps[i].id}`)
    pairedChecks++
    row[k] = measure(ps)
  }
  rows.push(row)
}
E.setSeed('iter1')

/* ---------- resampling (deterministic) ---------- */
let state = 0x9e3779b9
const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const pairsFor = (k, idx) => idx.map((i) => ({ first: rows[i].base, second: rows[i][k] }))
const CHECKS = ['mood', 'end', 'played']
function rates(k, n) {
  let improved = 0, worse = 0
  const per = Object.fromEntries(CHECKS.map((c) => [c, 0])), perW = Object.fromEntries(CHECKS.map((c) => [c, 0]))
  for (let b = 0; b < RESAMPLES; b++) {
    const idx = Array.from({ length: n }, () => Math.floor(rnd() * rows.length))
    const j = V.judge(pairsFor(k, idx))
    if (j.improved) improved++
    if (j.verdict === 'worse' || j.verdict === 'mixed') worse++
    for (const c of j.checks) { if (c.ok) per[c.id]++; if (c.worse) perW[c.id]++ }
  }
  return { improved: r3(improved / RESAMPLES), flaggedWorse: r3(worse / RESAMPLES), checks: Object.fromEntries(CHECKS.map((c) => [c, r3(per[c] / RESAMPLES)])), worseChecks: Object.fromEntries(CHECKS.map((c) => [c, r3(perW[c] / RESAMPLES)])) }
}
const blocks = (k, n) => { const out = []; for (let s = 0; s + n <= rows.length; s += n) out.push(V.judge(pairsFor(k, Array.from({ length: n }, (_, i) => s + i))).verdict); return { improved: out.filter((v) => v === 'better').length, worse: out.filter((v) => v === 'worse' || v === 'mixed').length, of: out.length } }

const armKeys = Object.keys(ARMS)
const corrected = Object.fromEntries(NS.map((n) => [n, Object.fromEntries(armKeys.map((k) => [k, rates(k, n)]))]))
const blocks20 = Object.fromEntries(armKeys.map((k) => [k, blocks(k, 20)]))

/* ---------- adoption (pre-registered) ---------- */
const qualifies = (n) => corrected[n]['het0.25'].improved >= 0.8 && corrected[n][`plant${TARGET}`].improved >= 0.8 && corrected[n].null.improved <= 0.05 && corrected[n].null.flaggedWorse <= 0.1
const qualified = Object.fromEntries(NS.map((n) => [n, qualifies(n)]))
const small = [20, 30, 40, 50, 60, 80, 100].find(qualifies)
const adopted = small ?? 200
const underpowered = !small && !qualifies(200)

/* ---------- effect sizes (what the plants did, median over all 400 seeds) ---------- */
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : r3((s[m - 1] + s[m]) / 2) }
const effect = Object.fromEntries(armKeys.map((k) => [k, Object.fromEntries(['moodPerPerson', 'endScore', 'played', 'feltUplift', 'goal', 'flip', 'care', 'usd'].map((f) => [f, med(rows.map((r) => r3((r[k][f] ?? 0) - (r.base[f] ?? 0))))]))]))

const out = {
  generated: 'Power check of the board’s verdict rule version 2 (J430), deterministic',
  preregistered: 'docs/simulation/board/series-b/prereg/J430.json, section power (committed before the first run)',
  base: 'Iteration 3rd’s product and reality, lead AKP chosen by learner L-v2 among the plan’s own leads, under A-resp',
  arms: DESC,
  target: TARGET, seedsTotal: SEEDS_TOTAL, seeds: `${seeds[0]} … ${seeds.at(-1)}`, resamples: RESAMPLES, ns: NS, pairedChecks, helped: [...HELPED], goldIds: [...P.GOLD].sort(),
  rule: V.RULE.text, ruleVersion: V.RULE.version, alpha: V.RULE.p,
  adoption: 'the smallest N of 20, 30, 40, 50, 60, 80, 100 with het0.25 ≥ 80%, plant0.25 ≥ 80%, null better ≤ 5% and null flagged worse ≤ 10%; else 200',
  corrected, blocks20, qualified, adopted, underpowered, effect,
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-power.json' : 'check: DIFFERS from seriesB-power.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'power.json'), json)
writeFileSync(target, json)
console.log(JSON.stringify({ adopted, underpowered, qualified, effect }, null, 1))
for (const n of NS) console.log(n, armKeys.map((k) => `${k} ${corrected[n][k].improved}/${corrected[n][k].flaggedWorse}`).join(' | '))
console.log('blocks20', JSON.stringify(blocks20))
