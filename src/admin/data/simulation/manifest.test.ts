import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { RULE, RULE3, RULE3_1 } from './verdict'
import { costModel } from './manifestTs'
import { OPTIMISM } from './personLearner3'
import { RESP_MOOD } from './learningLoop'
import { REPORT } from './libraryReport'
import TREND from './seriesB-trend.json'

/**
 * J447: every run of Series B has a formula manifest (docs/simulation/board/series-b/manifests/<key>.json), the manifest is
 * exactly what lib/manifest.mjs builds from the config, the run file and the registries, and its values are the ones the
 * run used (seeds, baseline, rule, reality, learner, run file hash, verdict). Regenerate: node …/lib/manifest.mjs --write.
 */
// oxlint-disable-next-line no-explicit-any
type Any = any
const root = resolve(__dirname, '../../../..')
const lib = async (p: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib', p)).href)
const json = (p: string): Any => JSON.parse(readFileSync(resolve(root, p), 'utf8'))
let M: Any, CONFIGS: Record<string, Any>
beforeAll(async () => {
  M = await lib('manifest.mjs')
  ;({ CONFIGS } = await lib('configs/index.mjs'))
}, 60000)

describe('formula manifests (J447)', () => {
  it('every run has a manifest, and each is exactly what the library builds', () => {
    const ts = { RULE, RULE3, RULE3_1, cost: costModel() }
    const engine = M.engineOf()
    expect(Object.keys(CONFIGS).sort()).toEqual([...M.ALL].sort())
    for (const key of Object.keys(CONFIGS)) {
      const f = resolve(M.MANIFESTS, `${key}.json`)
      expect(existsSync(f), `manifests/${key}.json`).toBe(true)
      expect(readFileSync(f, 'utf8'), `manifests/${key}.json is stale: run lib/manifest.mjs --write`).toBe(M.manifestJson(M.manifestOf(key, { ts, engine })))
    }
  })

  it('a manifest’s values are the ones its run used', () => {
    for (const key of Object.keys(CONFIGS)) {
      const m = json(`docs/simulation/board/series-b/manifests/${key}.json`)
      const runPath = `src/admin/data/simulation/seriesB-iteration${key}.json`
      const d = json(runPath)
      const it = d.iteration
      expect(m.schema).toBe('aurelia.simulation.manifest/1')
      expect(m.provenance.runSha256).toBe(createHash('sha256').update(readFileSync(resolve(root, runPath))).digest('hex'))
      expect(m.provenance.generated).toBe(d.generated)
      if (!it) { expect(m.baseline).toBeNull(); expect(m.rule.id).toBe('none'); continue }
      expect(m.variables.seeds.discovery.ids).toEqual(it.seeds.rows.map((r: Any) => r.seed))
      expect(m.variables.seeds.confirmation?.ids ?? null).toEqual(it.confirmation?.seeds ?? null)
      expect(m.baseline.id).toBe(it.baseline)
      expect(m.n).toBe(it.n)
      expect(m.variables.reality.judged.id === 'asIs' ? 'asIs' : 'assumed').toBe(it.defaultReality ?? 'asIs')
      if (m.variables.reality.judged.id === 'A-resp') expect(m.variables.reality.judged.values.RESP_MOOD).toBe(RESP_MOOD)
      if (it.rule) expect(m.rule.thresholds.careGuard).toBe(it.rule.careGuard)
      expect(m.rule.thresholds.p).toBe(m.rule.id === 'v2' ? RULE.p : RULE3_1.p)
      if (it.learner?.optimism !== undefined) expect(m.variables.learner.optimism).toBe(OPTIMISM)
      const step = TREND.steps.find((s) => s.id === m.id)
      expect(m.formula.verdict).toBe(step?.verdict)
      expect(m.variables.seeds.discovery.count).toBe(step?.seeds)
      for (const x of m.metrics) expect(x.formula && x.expr, `${key} ${x.id} formula`).toBeTruthy()
    }
  })

  it('the one export carries each run’s manifest summary', () => {
    for (const r of REPORT.runs) {
      const m = json(`docs/simulation/board/series-b/manifests/${r.key}.json`)
      expect(r.manifest).toEqual(M.manifestSummary(m))
    }
  })
})
