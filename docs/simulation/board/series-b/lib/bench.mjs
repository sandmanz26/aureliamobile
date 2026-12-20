// Scale benchmarks (J444, the product owner: "more personas, more AKPs, more natural, still computable and fast"):
//   people     10, 100 and 1,000 people (cohorts of the ten profiles) through one arm of the current best product
//   practices  the coach choosing among 64, 152 and all 943 wellness strategies (the AKP graph), and what that does to
//              the learner's information (check-ins per practice per person: more practices dilute it, the 4th's lesson)
//   gate       the naturalness gate at 100 people (per cohort, then the cohort's rate checks pooled)
// on the worker-thread runner; wall time, CPU time and peak memory per worker, and an extrapolated iteration wall time.
//   node docs/simulation/board/series-b/lib/bench.mjs [--workers N] [--write]
import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { availableParallelism } from 'node:os'
import { mapSeeds, defaultWorkers } from './parallel.mjs'
import { EIGHTH_1, WORLD_3 } from './configs/products.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const wi = process.argv.indexOf('--workers')
const workers = wi > 0 ? Number(process.argv[wi + 1]) : defaultWorkers()
// The 8th's product without its prior (each cohort is the measured people here, not earlier ones).
const product = [EIGHTH_1.filter((x) => x !== 'population-prior'), WORLD_3]
const r1 = (x) => Math.round(x * 10) / 10
const mb = (x) => Math.round(x / 2 ** 20)
const out = { note: 'J444 scale benchmarks on the worker-thread runner; timings depend on the machine (cores below).', cores: availableParallelism(), workers, people: [], practices: [], gate: null }

for (const n of [10, 100, 1000]) {
  const t0 = Date.now()
  const rows = await mapSeeds({ task: 'tasks/bench.mjs', fn: 'cohortArm', items: Array.from({ length: n / 10 }, (_, k) => ({ seed: 'bench-001', cohort: k })), args: { product }, workers })
  const wall = (Date.now() - t0) / 1000
  const cpu = rows.reduce((a, r) => a + r.ms, 0) / 1000
  out.people.push({ people: n, arms: rows.length, wallS: r1(wall), armCpuS: r1(cpu), perPersonMs: Math.round((cpu * 1000) / n), processRssMb: mb(Math.max(...rows.map((r) => r.rss))), workerHeapMb: mb(Math.max(...rows.map((r) => r.heap))) })
  console.log('people', JSON.stringify(out.people.at(-1)))
}
// End to end: pools of 64 and 152 named practices (the engine refuses a practice without a reviewed plain name, so 943
// cannot run end to end until 791 more names are reviewed); the learner's choice step alone at 64, 152 and 943.
out.practicesNote = 'End to end only with named practices (coach.mjs PLAIN_NAME: 152 reviewed plain names); 943 measured on the choice step alone.'
for (const k of [64, 152]) {
  const t0 = Date.now()
  const rows = await mapSeeds({ task: 'tasks/bench.mjs', fn: 'poolArm', items: ['bench-001', 'bench-002', 'bench-003', 'bench-004'].map((seed) => ({ seed, k })), args: { product }, workers })
  const cpu = rows.reduce((a, r) => a + r.ms, 0) / 1000
  out.practices.push({ practices: k, arms: rows.length, wallS: r1((Date.now() - t0) / 1000), perArmS: r1(cpu / rows.length), workerHeapMb: mb(Math.max(...rows.map((r) => r.heap))), distinctLed: Math.round(rows.reduce((a, r) => a + r.distinct, 0) / rows.length), checkinsPerPractice: Math.round((rows.reduce((a, r) => a + (r.perPractice ?? 0), 0) / rows.length) * 100) / 100 })
  console.log('practices', JSON.stringify(out.practices.at(-1)))
}
out.choose = []
for (const k of [64, 152, 943]) {
  const [r] = await mapSeeds({ task: 'tasks/bench.mjs', fn: 'chooseOnly', items: [{ k, seed: 'bench-001' }], workers: 1 })
  out.choose.push({ practices: k, choices: r.choices, totalMs: Math.round(r.ms), perChoiceMs: Math.round((r.ms / r.choices) * 100) / 100 })
  console.log('choose', JSON.stringify(out.choose.at(-1)))
}
{
  const t0 = Date.now()
  const rows = await mapSeeds({ task: 'tasks/bench.mjs', fn: 'cohortArm', items: Array.from({ length: 10 }, (_, k) => ({ seed: 'bench-001', cohort: k })), args: { product, gate: true }, workers })
  const perCohort = (Date.now() - t0) / 1000
  const S = await import('../audit/seedArms.mjs')
  const pooled = rows.flatMap((r) => r.ps)
  const t1 = Date.now()
  S.G.lintNatural({ personas: pooled }, S.hn)
  out.gate = { people: pooled.length, cohortsWallS: r1(perCohort), lintCpuS: r1(rows.reduce((a, r) => a + r.lintMs, 0) / 1000), pooledRateChecksS: r1((Date.now() - t1) / 1000) }
  console.log('gate', JSON.stringify(out.gate))
}
// An iteration of the 8th's shape: 30 + 30 seeds, 14 arm runs a seed (base and attempt in both realities, the attempt
// warmed through 3 earlier cohorts, and the sensitivity arm), at N people; the per-person cost from the people benchmark,
// spread over the workers (the runner's startup, about 25 s, not included).
const per = out.people.at(-1).perPersonMs / 1000
out.extrapolated = [10, 100, 1000].map((n) => ({ people: n, seeds: 60, armRunsPerSeed: 14, wallMin: r1((60 * 14 * n * per) / workers / 60), at16cores: r1((60 * 14 * n * per) / 16 / 60) }))
console.log('extrapolated', JSON.stringify(out.extrapolated))
if (process.argv.includes('--write')) writeFileSync(resolve(here, 'bench.json'), `${JSON.stringify(out, null, 1)}\n`)
