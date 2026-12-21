// The oracle readings for the headroom report (J444): per run judged under A-resp, the oracle arm (./tasks/oracle.mjs) on
// the verdict's own discovery seeds; per run judged under our rules, the oracle on the board's seed under our rules, to
// show the ceiling equals the run there. Workers in parallel; deterministic. Never a verdict.
//   node docs/simulation/board/series-b/lib/oracle.mjs --write | --check [--workers N]
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ROOT } from './engine.mjs'
import { CONFIGS } from './configs/index.mjs'
import { ORDER, ORACLE } from './snapshot.mjs'
import { mapSeeds, defaultWorkers } from './parallel.mjs'
import { r3, mean } from './stats.mjs'

export async function oracleReadings({ workers = defaultWorkers(), only = null, log = console.log } = {}) {
  const runs = {}
  for (const key of ORDER) {
    if (only && !only.includes(key)) continue
    const cfg = CONFIGS[key]
    const d = JSON.parse(readFileSync(resolve(ROOT, `src/admin/data/simulation/seriesB-iteration${key}.json`), 'utf8'))
    const it = d.iteration
    if (!it?.seeds?.rows) continue
    const k = it.defaultReality ?? 'asIs'
    const learner = cfg.product.find((id) => id.startsWith('learner-'))
    if (learner === 'learner-v1') { runs[key] = { reality: k, rows: [], note: 'No learner chooses in this run’s shown arm (the playbook leads); under our rules nothing reads the lead.' }; continue }
    const product = [cfg.product.filter((id) => id !== 'catalogue-pool' && id !== 'population-prior'), cfg.world, ...(cfg.psych ? [{ psych: cfg.psych }] : [])]
    const cands = cfg.product.includes('catalogue-pool') ? 'pool' : 'own'
    const seeds = k === 'assumed' ? it.seeds.seeds ?? it.seeds.rows.map((r) => r.seed) : ['iter1']
    const t0 = Date.now()
    const rows = await mapSeeds({ task: 'tasks/oracle.mjs', fn: 'oracleSeed', items: seeds.map((seed) => ({ seed })), args: { product, cands, asIs: k === 'asIs' }, workers })
    log(`oracle ${key}: ${seeds.length} seed(s) in ${((Date.now() - t0) / 1000).toFixed(1)} s`)
    const entry = { reality: k, cands, seeds: seeds.length, rows }
    if (k === 'asIs') {
      const now = it.asIs.second
      entry.asIs = { seed: 'iter1', moodOracle: rows[0].asIs.moodPerPerson, moodRun: now.moodPerPerson, playedOracle: rows[0].asIs.played, playedRun: now.played, same: rows[0].asIs.moodPerPerson === now.moodPerPerson && rows[0].asIs.played === now.played }
    } else entry.mean = { moodPerPerson: r3(mean(rows.map((r) => r.assumed.moodPerPerson))), leadResp: r3(mean(rows.map((r) => r.assumed.leadResp))) }
    runs[key] = entry
  }
  return { note: 'J444: oracle readings for the headroom report: the coach always leads with each person’s truly best practice (A-resp’s hidden response). A ceiling of the simulation’s own assumptions; never a verdict.', runs }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const wi = process.argv.indexOf('--workers')
  const r = await oracleReadings({ workers: wi > 0 ? Number(process.argv[wi + 1]) : defaultWorkers() })
  const out = `${JSON.stringify(r)}\n`
  if (process.argv.includes('--check')) { const same = existsSync(ORACLE) && readFileSync(ORACLE, 'utf8') === out; console.log(same ? 'check: identical to oracle.json' : 'check: DIFFERS from oracle.json'); process.exit(same ? 0 : 1) }
  writeFileSync(ORACLE, out)
  console.log('wrote', ORACLE)
}
