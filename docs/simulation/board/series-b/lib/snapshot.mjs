// The ONE export (J444, the product owner: one data source for everything, no bias): Coverage, Why and Headroom for every
// run, oldest first, plus each step's trend numbers and the business owner's metrics copied verbatim from the trend
// snapshot, built from the committed run files, the power files and the oracle readings. The board's Coverage, Why and
// Headroom, the progress summary's coverage column and the PDF report read this file and nothing else for those numbers;
// src/admin/data/simulation/library.test.ts rebuilds it with `librarySnapshot()` and fails on any difference.
//   node docs/simulation/board/series-b/lib/snapshot.mjs --write | --check
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CONFIGS } from './configs/index.mjs'
import { coverage, catalogueIndex } from './reports/coverage.mjs'
import { why } from './reports/why.mjs'
import { headroom, HEADROOM_NOTE } from './reports/headroom.mjs'
import { COACH } from './coach/index.mjs'
import { pick } from './registry.mjs'
import { MANIFESTS, manifestSummary } from './manifest.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../../../..')
const SIM = resolve(ROOT, 'src/admin/data/simulation')
export const SNAPSHOT = resolve(SIM, 'seriesB-report.json')
export const ORACLE = resolve(here, 'reports/oracle.json')
const json = (p) => JSON.parse(readFileSync(p, 'utf8'))

/** The order the board and the summary list runs in (oldest first, attempts after their iteration). */
export const ORDER = ['1', '2', '3', '4', '5', '5b', '6', '7a1', '8a1']
export const SHORT = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', '5b': '5th·2', 6: '6th', '7a1': '7th', '8a1': '8th' }

/** One line: what this run changed against its baseline, from the config's changed modules. */
export function differentLine(cfg) {
  if (!cfg.baseline) return 'Baseline: the ten personas with their connected data.'
  const t = (cfg.changed ?? []).map((id) => pick(COACH, id).title)
  return `vs ${SHORT[cfg.baseline]}: ${t.join('; ')}.`
}

export function librarySnapshot({ read = json, reportCost = null, catalogue } = {}) {
  if (!catalogue) throw new Error('librarySnapshot needs the admin catalogue (loadAdmin())')
  const reg = readFileSync(resolve(ROOT, 'src/admin/data/sourceRegistry.ts'), 'utf8')
  const cat = catalogueIndex(read(resolve(ROOT, 'docs/akp/akps.json')), { sourcesRegistry: (reg.match(/^\s+id: '[a-z-]+', name:/gm) ?? []).length, admin: catalogue })
  const trend = read(resolve(SIM, 'seriesB-trend.json'))
  const oracle = existsSync(ORACLE) ? read(ORACLE) : { runs: {} }
  const runs = ORDER.map((key) => {
    const cfg = CONFIGS[key]
    const d = read(resolve(SIM, `seriesB-iteration${key}.json`))
    const step = trend.steps.find((s) => s.id === cfg.id) ?? null
    const power = cfg.power ? read(resolve(SIM, cfg.power)) : null
    return {
      id: cfg.id, key, short: SHORT[key], label: cfg.label, template: cfg.template, baseline: cfg.baseline ? CONFIGS[cfg.baseline].id : null,
      product: cfg.product, changed: cfg.changed, world: cfg.world,
      different: differentLine(cfg),
      step,
      coverage: coverage(d, cfg, cat),
      why: why(d, cfg, { step, power }),
      headroom: headroom(d, cfg, { oracle: oracle.runs[key] ?? null, owner: step?.owner ?? null }),
      // J447: the run's formula manifest (manifests/<key>.json), summarised; the board's Formula & variables drawer reads the file.
      manifest: existsSync(resolve(MANIFESTS, `${key}.json`)) ? manifestSummary(read(resolve(MANIFESTS, `${key}.json`))) : null,
    }
  })
  return {
    note: 'J444: the one export the board’s Coverage, Why and Headroom, the progress summary and the PDF report read. Built from the committed run files by docs/simulation/board/series-b/lib/snapshot.mjs; each step’s numbers copied from seriesB-trend.json. Simulated people, not real users.',
    headroomNote: HEADROOM_NOTE,
    // The Cost report's own numbers (ownerMetrics.ts reportCost), for the PDF's cost-against-target line.
    ...(reportCost ? { costReport: { planPerFlip: reportCost.planPerFlip, price: Math.round(reportCost.price * 100) / 100, perFlipToday: Math.round(reportCost.perFlip.today * 100) / 100 } } : {}),
    catalogue: { wellness: cat.wellnessTotal, all: cat.total, stateflips: cat.stateflips, sources: cat.sourcesRegistry },
    // Context only, never ours (the business owner's figures, EUGENE-CONTEXT A24 and A49): the prototype's AKP count,
    // the size he has talked of, and how many of ours came from his workbooks (none reviewed yet).
    context: { prototype: 10087, talkedOf: 120000, fromWorkbooks: 637, reviewed: 0, source: 'docs/briefs/EUGENE-CONTEXT.md A24, A49' },
    coachModules: Object.keys(COACH).length,
    runs,
  }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
/** The admin's AKP catalogue as ids (all, and the wellness strategies), from akps.ts `akps()`. */
export const adminCatalogue = (list) => ({ all: list.map((a) => a.id), wellness: list.filter((a) => a.uFunction === 'Wellness' && a.kind === 'strategy').map((a) => a.id) })
/** The Cost report's numbers and the admin catalogue, read through vite (the test passes the TS functions themselves). */
export async function loadTs() {
  const { createServer } = await import('vite')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  const m = await server.ssrLoadModule('/src/admin/data/simulation/ownerMetrics.ts')
  const k = await server.ssrLoadModule('/src/admin/data/akps.ts')
  await server.close()
  return { reportCost: m.reportCost(), catalogue: adminCatalogue(k.akps()) }
}
if (isMain) {
  const out = `${JSON.stringify(librarySnapshot(await loadTs()), null, 1)}\n`
  if (process.argv.includes('--check')) { const same = existsSync(SNAPSHOT) && readFileSync(SNAPSHOT, 'utf8') === out; console.log(same ? 'check: identical to seriesB-report.json' : 'check: DIFFERS from seriesB-report.json'); process.exit(same ? 0 : 1) }
  writeFileSync(SNAPSHOT, out)
  console.log('wrote', SNAPSHOT, out.length, 'bytes')
}
