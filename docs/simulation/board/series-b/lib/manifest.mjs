// The formula manifest of a run (J447). The product owner (21 Dec 2026, translated): "make sure everything uses a formula:
// each iteration has a formula and variables it carries; those must be stored in JSON so we can see them quickly at any
// time." One JSON per run, written into the repo (no backend yet: every generated record is a file in git):
//   docs/simulation/board/series-b/manifests/<key>.json
// It says, for one run: every metric's formula (plain words + expression), the verdict rule with its thresholds, every
// variable and parameter with its value (seeds and their ids, the world and its assumptions' numeric values, the coach
// modules on and their parameters, the learner's settings, the cost model's prices, the engine hash, the generator) and
// the baseline. Built from the config, the committed run file and the registries; nothing is retyped and no run changes.
// src/admin/data/simulation/manifest.test.ts rebuilds every manifest and checks its values against the run file.
//   node docs/simulation/board/series-b/lib/manifest.mjs --write | --check
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CONFIGS } from './configs/index.mjs'
import { COACH } from './coach/index.mjs'
import { WORLD } from './world/index.mjs'
import { METRICS } from './metrics/index.mjs'
import { RULES } from './rules/index.mjs'
import { pick } from './registry.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(here, '../../../../..')
const SERIES = resolve(here, '..')
const SIM = resolve(ROOT, 'src/admin/data/simulation')
export const MANIFESTS = resolve(SERIES, 'manifests')
export const SCHEMA = 'aurelia.simulation.manifest/1'
const ORDER = ['1', '2', '3', '4', '5', '5b', '6', '7a1', '8a1']
const SHORT = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', '5b': '5th·2', 6: '6th', '7a1': '7th', '8a1': '8th' }
const rel = (p) => p.replace(`${ROOT}/`, '')
const sha = (buf) => createHash('sha256').update(buf).digest('hex')

/** The engine hash exactly as the gate computes it (lib/gate.mjs): the frozen files' own hashes, sorted. */
export function engineOf(readText = (f) => readFileSync(resolve(ROOT, f))) {
  const E = JSON.parse(readFileSync(resolve(SERIES, 'prereg/ENGINE.json'), 'utf8'))
  const hash = sha(Object.keys(E.files).sort().map((f) => `${f}:${sha(readText(f))}`).join('\n')).slice(0, 16)
  return { frozen: E.frozen, refrozen: (E.refrozen ?? []).map((r) => r.ref), files: Object.keys(E.files).length, hash, file: 'docs/simulation/board/series-b/prereg/ENGINE.json' }
}

/** The knowledge graph version (J452): graph/graph.json's version, its catalogue snapshot and integrity. Runs 1st to 8th
 *  read plans from their own generators, not from this file (`usedByRun: false`); a run built on it says true. */
export function graphOf(read = (p) => JSON.parse(readFileSync(p, 'utf8')), usedByRun = false) {
  const g = read(resolve(SERIES, 'graph/graph.json'))
  return { version: g.version, schema: g.schema, file: 'docs/simulation/board/series-b/graph/graph.json', catalogue: g.catalogue, nodes: g.counts.nodes, edges: g.counts.edges, checks: `${g.integrity.passed}/${g.integrity.of}`, usedByRun }
}

/** The verdict rule a run is judged by, with every threshold, from verdict.ts's own constants (passed in). */
function ruleOf(id, ts) {
  if (id === 'none') return { id: 'none', title: 'Baseline: not judged', thresholds: null }
  const r = pick(RULES, id)
  const R = id === 'v2' ? ts.RULE : id === 'v3' ? ts.RULE3 : ts.RULE3_1
  const base = { id, title: r.title, judge: `${r.file} ${r.judge}`, preregistered: r.prereg, text: R.text }
  if (id === 'v2') {
    return { ...base, formula: 'Better ⇔ mood clearly better ∧ no guard worse. Worse ⇔ mood clearly worse ∨ a guard worse.', thresholds: { p: R.p, primary: R.primary, guards: R.secondaries, holm: 'across the guards', clearlyBetter: 'better > worse ∧ median Δ > 0 ∧ sign-test p < p', guardWorse: 'worse > better ∧ Holm-adjusted p < p' } }
  }
  return {
    ...base,
    formula: 'Better ⇔ (mood clearly better ∧ retention held) ∨ (retention clearly better ∧ mood held), and no guard worse. Mixed ⇔ one clearly better but the other not held or a guard worse.',
    thresholds: {
      p: R.p, coPrimaries: R.coPrimaries, guards: R.guards, moodMargin: R.moodMargin, careGuard: R.careGuard ?? 'count', from: R.from,
      holm: 'across the two co-primaries; separately across the two guards',
      clearlyBetter: 'better > worse ∧ median Δ > 0 ∧ Holm-adjusted p < p',
      held: 'not (worse > better ∧ unadjusted p < p); mood also median Δ ≥ −moodMargin',
      guardWorse: 'worse > better ∧ Holm-adjusted p < p',
    },
  }
}

const TREND_METRIC = { mood: 'mood', retention: 'played', 'end-outcome': 'end', stopped: 'drop', stateflips: 'flip', 'owner-cost-chapter': 'perChapter' }

/** One run's manifest. `ts` carries verdict.ts's RULE/RULE3/RULE3_1 and the cost model (the test passes them itself). */
export function manifestOf(key, { ts, read = (p) => JSON.parse(readFileSync(p, 'utf8')), readBuf = (p) => readFileSync(p), engine = engineOf() } = {}) {
  const cfg = CONFIGS[key]
  if (!cfg) throw new Error(`no config ${key}`)
  const runFile = resolve(SIM, `seriesB-iteration${key}.json`)
  const d = read(runFile)
  const it = d.iteration ?? null
  const A = Object.fromEntries(read(resolve(SERIES, 'assumptions/ASSUMPTIONS.json')).assumptions.map((a) => [a.id, a]))
  const trend = read(resolve(SIM, 'seriesB-trend.json'))
  const step = trend.steps.find((s) => s.id === cfg.id) ?? null
  const power = cfg.power ? read(resolve(SIM, cfg.power)) : null
  const confirm = it?.confirmation?.seeds ?? null
  const discovery = it ? it.seeds.rows.map((r) => r.seed) : [/seed "([^"]+)"/.exec(d.generated)?.[1] ?? 'iter1']
  const seedSet = (ids) => ({ count: ids.length, first: ids[0], last: ids.at(-1), ids })
  const coach = cfg.product.map((id) => {
    const m = pick(COACH, id)
    const params = { ...(m.options ? { options: m.options } : {}), ...(m.hook ? { hook: m.hook } : {}), ...(m.learner ? { learner: m.learner } : {}), ...(m.assumption ? { assumption: m.assumption } : {}) }
    if (m.learner && A[m.learner]) params.values = A[m.learner].values
    if (m.record) params.record = m.record
    return { id, title: m.title, coachKind: m.coachKind, since: m.since, request: m.request ?? null, changed: (cfg.changed ?? []).includes(id), ...(Object.keys(params).length ? { params } : {}) }
  })
  const world = cfg.world.map((id) => {
    const w = pick(WORLD, id)
    const a = w.assumption ? A[w.assumption] : null
    return { id, title: w.title, worldKind: w.worldKind, ...(a ? { assumption: { id: a.id, since: a.since, where: a.where, what: a.what, values: a.values } } : {}) }
  })
  // The realities the run reads: the judged one and its other reading, with their assumptions' values.
  const realityAssumption = (r) => (r === 'A-resp' ? A['A-resp'] : r === 'A-card' ? A['A-card'] : null)
  const reality = Object.fromEntries(Object.entries(cfg.reality).map(([k, r]) => {
    const a = realityAssumption(r)
    return [k, { id: r, label: r === 'asIs' ? 'Our rules' : `+ assumption ${r}`, ...(a ? { values: a.values } : {}) }]
  }))
  const metrics = Object.values(METRICS).map((m) => ({ id: m.id, title: m.title, formula: m.formula, expr: m.expr, role: m.role, better: m.up === undefined ? null : m.up ? 'higher' : 'lower', digits: m.digits ?? null, ...(m.field ? { field: m.field } : {}), ...(m.owner ? { owner: m.owner } : {}), ...(step && TREND_METRIC[m.id] ? { value: { prev: step.points[TREND_METRIC[m.id]].prev, now: step.points[TREND_METRIC[m.id]].now, delta: step.points[TREND_METRIC[m.id]].delta, mark: step.points[TREND_METRIC[m.id]].mark } } : {}) }))
  const tests = ['sign-holm', ...(cfg.powerNull || cfg.prereg?.includes('iteration8') ? ['exact-null'] : []), ...(confirm ? ['confirmation'] : [])].map((id) => { const r = pick(RULES, id); return { id, title: r.title, file: r.file } })
  const cost = ts.cost
  return {
    schema: SCHEMA,
    key, id: cfg.id, short: SHORT[key], label: cfg.label, n: cfg.n, attempt: cfg.attempt ?? 1, request: cfg.request,
    baseline: cfg.baseline ? { key: cfg.baseline, id: CONFIGS[cfg.baseline].id, short: SHORT[cfg.baseline] } : null,
    change: cfg.change ?? it?.change ?? null,
    changed: cfg.changed ?? [],
    formula: {
      step: 'Δ(metric, seed) = metric(new arm, seed) − metric(previous arm, seed): the same ten people, the same seed, the same reality; then the rule below over the paired Δs.',
      verdict: step?.verdict ?? (cfg.baseline ? null : 'baseline'),
    },
    rule: ruleOf(cfg.rule, ts),
    tests,
    metrics,
    variables: {
      seeds: { discovery: seedSet(discovery), ...(confirm ? { confirmation: seedSet(confirm) } : {}), people: Array.isArray(d.personas) ? d.personas.length : null, pairing: 'every arm paired by seed (assertPaired)' },
      reality,
      world,
      coach,
      learner: it?.learner ?? coach.find((c) => c.coachKind === 'learner')?.params ?? null,
      ...(cfg.sensitivity ? { sensitivity: cfg.sensitivity } : {}),
      power: power ? { file: rel(resolve(SIM, cfg.power)), seeds: power.seeds ?? null, seedsTotal: power.seedsTotal ?? null, resamples: power.resamples ?? null, adopted: power.adopted ?? it?.power?.adopted ?? null, bars: power.bars ?? null, null: cfg.powerNull ?? (tests.some((t) => t.id === 'exact-null') ? 'exact' : 'resampled') } : null,
      cost: { source: cost.source, preset: cost.preset, stage: cost.stage, chatPriced: false, perChapterByMinutes: cost.perChapterByMinutes, reportPrice: cost.reportPrice, stageCostFactor: cost.stageCostFactor },
      graph: graphOf(read),
      engine: { ...engine, note: 'The engine every compared run uses; refrozen only outcome-identically (ENGINE.json). The hash is the current files’, the same one the gate records.' },
    },
    provenance: {
      config: `docs/simulation/board/series-b/lib/configs/${key === '1' ? '1st' : key === '2' ? '2nd' : key === '3' ? '3rd' : /^\d$/.test(key) ? `${key}th` : key}.mjs`,
      template: cfg.template,
      generator: cfg.template === 'legacy' ? `docs/simulation/board/series-b/${cfg.script}` : `docs/simulation/board/series-b/lib/templates/${cfg.template}.mjs`,
      generated: d.generated,
      prereg: cfg.prereg ? `docs/simulation/board/series-b/prereg/${cfg.prereg}.json` : null,
      run: rel(runFile),
      runSha256: sha(readBuf(runFile)),
    },
  }
}

/** The short form the one export (seriesB-report.json) carries per run. */
export const manifestSummary = (m) => ({
  file: `docs/simulation/board/series-b/manifests/${m.key}.json`,
  rule: m.rule.id, p: m.rule.thresholds?.p ?? null,
  seeds: m.variables.seeds.discovery.count, confirmation: m.variables.seeds.confirmation?.count ?? null,
  reality: m.variables.reality.judged.id, coach: m.variables.coach.length, world: m.variables.world.length,
  engine: m.variables.engine.hash, runSha256: m.provenance.runSha256,
})

/** verdict.ts's constants and the cost model, read through vite (the test imports them directly). */
export async function loadTs() {
  const { createServer } = await import('vite')
  const server = await createServer({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  const v = await server.ssrLoadModule('/src/admin/data/simulation/verdict.ts')
  const c = await server.ssrLoadModule('/src/admin/data/simulation/manifestTs.ts')
  await server.close()
  return { RULE: v.RULE, RULE3: v.RULE3, RULE3_1: v.RULE3_1, cost: c.costModel() }
}

export const manifestJson = (m) => `${JSON.stringify(m, null, 1)}\n`
export const ALL = ORDER

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const ts = await loadTs()
  const engine = engineOf()
  const check = process.argv.includes('--check')
  const keys = process.argv.slice(2).filter((a) => !a.startsWith('--'))
  mkdirSync(MANIFESTS, { recursive: true })
  let bad = 0
  for (const key of keys.length ? keys : ORDER) {
    const out = manifestJson(manifestOf(key, { ts, engine }))
    const f = resolve(MANIFESTS, `${key}.json`)
    if (check) { const same = existsSync(f) && readFileSync(f, 'utf8') === out; if (!same) bad++; console.log(`${key}: ${same ? 'identical' : 'DIFFERS'}`) } else { writeFileSync(f, out); console.log('wrote', rel(f), out.length, 'bytes') }
  }
  process.exit(bad ? 1 : 0)
}
