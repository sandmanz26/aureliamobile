// Iteration 6th (J432): the power check for its mechanism, pre-registered in ../prereg/J432.json (section power) before
// it first ran. Keeping a told life event in view moves whether people play the chapters offered while it is still on,
// so this asks how often the rule's three checks see a planted effect at that moment.
//
// Base: Iteration 5th (Iteration 3rd's product + the way back, L-v2 among the plan's own leads), as our rules are (6th's
// control). Arms, paired with the base on the same seed: plant r = every chapter offered on a later day of an event the
// person told has its play chance +r on each of its days (r = 0.1, 0.2, 0.3); null = the base again. The mechanism's own
// size comes from the base arm only. Deterministic. From the repo root:
//   node docs/simulation/board/series-b/iteration6/power.mjs           (writes power.json and the src copy)
//   node docs/simulation/board/series-b/iteration6/power.mjs --check   (reruns and compares byte for byte)
import '../hooks/register.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

globalThis.__SIM_ENGINE_ONLY__ = true
const { ENGINE: E } = await import('../iteration1/simulate.mjs')
const A = await import('../iteration4/arms.mjs')
const W = await import('../iteration5/wayback.mjs')
const LV = await import('./lifeview.mjs')
const { personMeasures } = await import('../measures.mjs')
const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../../../..')
const target = resolve(root, 'src/admin/data/simulation/seriesB-power6.json')
const PRE = JSON.parse(readFileSync(resolve(here, '../prereg/J432.json'), 'utf8')).power
const server = await createServer({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const V = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
const PL = await server.ssrLoadModule('/src/admin/data/simulation/personLearner.ts')
await server.close()

const SEEDS_TOTAL = PRE.seedsTotal, RESAMPLES = PRE.resamples, NS = PRE.ns, TARGET = PRE.target
const r3 = (x) => Math.round(x * 1000) / 1000
const OFF = { every: false, cardEffect: false, life: false, real: false, formats: false, variety: false, once: false, agent: false }
const THIRD = { ...OFF, every: true, formats: true, variety: true, once: true, agent: true, life: true, real: true }
const PLANTS = { 'plant0.1': 0.1, 'plant0.2': 0.2, 'plant0.3': 0.3 }
const arm = (h) => { globalThis.__SIM_HOOKS__ = h; try { return A.runArm2(E, PL, THIRD, OFF, { reality: false, cands: A.ownCands, salt: '' }).ps } finally { globalThis.__SIM_HOOKS__ = null } }
function measure(ps) {
  const s = E.LM.runStats({ personas: ps, trace: [] })
  return { flip: s.outcomes.flip, care: s.outcomes.care, drop: s.outcomes.drop, played: s.played, goal: s.goal, uplift: s.uplift, usd: s.usd, ...personMeasures(ps) }
}
// Paired = the same person, life events and first day: the first chapter's first attempt comes before any third day, so
// its day, chance and roll must match person by person (the change can act in chapter 1, so its check-in cannot be used).
const firstBefore = (p) => JSON.stringify([p.chapters[0]?.play.attempts[0] ?? null, p.chapters[0]?.life ?? null])

const seeds = Array.from({ length: SEEDS_TOTAL }, (_, i) => `pw6-${String(i + 1).padStart(3, '0')}`)
const rows = []
const size = []
let paired = 0
for (const seed of seeds) {
  E.setSeed(seed)
  const base = arm(LV.combine(W.hooks({ wayback: true }), LV.hooks({ size })))
  const row = { seed, base: measure(base), null: measure(base) }
  for (const [k, r] of Object.entries(PLANTS)) {
    const ps = arm(LV.combine(W.hooks({ wayback: true }), LV.hooks({ plant: r })))
    for (let i = 0; i < ps.length; i++) if (firstBefore(ps[i]) !== firstBefore(base[i])) throw new Error(`not paired: ${seed} ${k} ${ps[i].id}`)
    paired++
    row[k] = measure(ps)
  }
  rows.push(row)
}
E.setSeed('iter1')

let state = 0x9e3779b9
const rnd = () => { state = (state + 0x6d2b79f5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const CHECKS = ['mood', 'end', 'played']
const armKeys = ['null', ...Object.keys(PLANTS)]
function rates(k, n) {
  let better = 0, worse = 0
  const up = Object.fromEntries(CHECKS.map((c) => [c, 0]))
  for (let b = 0; b < RESAMPLES; b++) {
    const idx = Array.from({ length: n }, () => Math.floor(rnd() * rows.length))
    const j = V.judge(idx.map((i) => ({ first: rows[i].base, second: rows[i][k] })))
    if (j.improved) better++
    if (j.verdict === 'worse' || j.verdict === 'mixed') worse++
    for (const c of j.checks) if (c.t.better > c.t.worse && c.t.p < V.RULE.p) up[c.id]++
  }
  return { improved: r3(better / RESAMPLES), flaggedWorse: r3(worse / RESAMPLES), up: Object.fromEntries(CHECKS.map((c) => [c, r3(up[c] / RESAMPLES)])) }
}
const corrected = Object.fromEntries(NS.map((n) => [n, Object.fromEntries(armKeys.map((k) => [k, rates(k, n)]))]))
const seesTarget = (n) => { const x = corrected[n][`plant${TARGET}`].up; return x.played >= 0.8 || x.end >= 0.8 }
const small = [20, 30, 40, 50, 60, 80, 100].find(seesTarget)
const adopted = small ?? 20
const med = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : r3((s[m - 1] + s[m]) / 2) }
const effect = Object.fromEntries(armKeys.map((k) => [k, Object.fromEntries(['moodPerPerson', 'endScore', 'played', 'flip', 'care', 'drop'].map((f) => [f, med(rows.map((r) => r3((r[k][f] ?? 0) - (r.base[f] ?? 0))))]))]))
const mean = (xs) => (xs.length ? r3(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)
const out = {
  generated: 'Power check for Iteration 6th’s mechanism (J432), deterministic',
  preregistered: 'docs/simulation/board/series-b/prereg/J432.json, section power (committed before the first run)',
  base: PRE.base, arms: PRE.arms, seeds: `${seeds[0]} … ${seeds.at(-1)}`, seedsTotal: SEEDS_TOTAL, resamples: RESAMPLES, ns: NS, target: TARGET, paired,
  rule: V.RULE.text, ruleVersion: V.RULE.version, adoption: PRE.adopt,
  onTold: { perSeed: r3(size.length / SEEDS_TOTAL) },
  mechanism: { attempts: size.length, mean: mean(size.map((x) => x.lift)), withLift: r3(size.filter((x) => x.lift > 0).length / Math.max(1, size.length)), note: 'From the base arm only: over chapters offered on a later day of an event the person told, what keeping it in view would add to the chance (0.12 when the length was over the person’s maxMin and half of it is within it, + 0.10 for a reminder in the kids’ bedtime that the morning would avoid).' },
  corrected, adopted, underpowered: !small, effect,
}
const json = JSON.stringify(out)
if (process.argv.includes('--check')) {
  const same = readFileSync(target, 'utf8') === json
  console.log(same ? 'check: identical to seriesB-power6.json' : 'check: DIFFERS from seriesB-power6.json')
  process.exit(same ? 0 : 1)
}
writeFileSync(resolve(here, 'power.json'), json)
writeFileSync(target, json)
console.log(JSON.stringify({ adopted, underpowered: !small, onTold: out.onTold, mechanism: out.mechanism, effect }, null, 1))
for (const n of NS) console.log(n, armKeys.map((k) => `${k} better ${corrected[n][k].improved} worse ${corrected[n][k].flaggedWorse} up m/e/p ${corrected[n][k].up.mood}/${corrected[n][k].up.end}/${corrected[n][k].up.played}`).join(' | '))
