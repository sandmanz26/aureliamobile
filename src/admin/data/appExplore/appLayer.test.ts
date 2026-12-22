// J457 / U350: the app layer of the simulation library (docs/simulation/board/series-b/lib/app/). Fast: the model runs
// in this process (no workers, no browser). The committed run files must be what the code writes (one data source).
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any
const root = resolve(__dirname, '../../../..')
const lib = async (p: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib', p)).href)
const PEOPLE = ['maya', 'tomas', 'siti', 'ken', 'lina', 'arjun', 'sofia', 'budi', 'grace', 'hana']
let R: Any, policy: Any, gate: Any, world: Any, M: Any, cfg: Any

beforeAll(async () => {
  R = await lib('app/runner.mjs')
  policy = await lib('app/policy.mjs')
  gate = await lib('app/gate.mjs')
  world = await lib('app/world.mjs')
  M = await lib('metrics/app/index.mjs')
  cfg = (await lib('configs/index.mjs')).configOf('app-dry')
  R.prepare(null, { exportFile: resolve(root, cfg.app.chatExport) })
})

describe('the app layer (J457)', () => {
  it('a policy for each of the ten people, every weight in range, from the psychology file', () => {
    for (const id of PEOPLE) {
      const p = policy.policyOf(id)
      for (const v of Object.values(p.traits) as number[]) expect(v).toBeGreaterThanOrEqual(0.1)
      expect(p.use.misTap).toBeLessThanOrEqual(0.12)
      expect(p.use.patience).toBeGreaterThan(0)
    }
  })
  it('deterministic per seed, different across seeds', () => {
    const a = JSON.stringify(R.runPerson('devapp1', 'maya', 14)), b = JSON.stringify(R.runPerson('devapp1', 'maya', 14))
    expect(a).toBe(b)
    expect(JSON.stringify(R.runPerson('devapp2', 'maya', 14).events)).not.toBe(JSON.parse(a).events && JSON.stringify(JSON.parse(a).events))
  })
  it('A1–A7 are 0 on every seed (no invented words, never against the chat); J456’s U1–U8 are what gate.json records', () => {
    const W = world.loadAppWorld()
    const rec = JSON.parse(readFileSync(resolve(root, cfg.app.out, 'gate.json'), 'utf8'))
    for (const seed of cfg.app.seeds) {
      const P = PEOPLE.map((id) => R.runPerson(seed, id, cfg.app.days))
      const g = gate.appGate(P, W, null)
      expect(Object.values(g.checks).reduce((a: number, b) => a + (b as number), 0), g.examples.join('\n')).toBe(0)
      expect(g.j456.checks).toEqual(rec.seeds[seed].j456.checks)
      // Only U5 (a perfect path in too many sessions) is open: listed in the J457 request file as the model gap to close before the 9th.
      for (const [k, v] of Object.entries(g.j456.checks)) if (k !== 'U5') expect(v).toBe(0)
    }
  })
  it('the app metrics are registered with formulas', () => {
    for (const m of Object.values(M.APP_METRICS) as Any[]) { expect(m.formula).toBeTruthy(); expect(m.expr).toBeTruthy(); expect(typeof m.compute).toBe('function') }
    expect(Object.keys(M.APP_METRICS)).toHaveLength(17)
  })
  it('the committed dry-run metrics and board sample are what the code writes (one data source)', () => {
    const P = (seed: string) => PEOPLE.map((id) => R.runPerson(seed, id, cfg.app.days))
    const metrics = JSON.parse(readFileSync(resolve(root, cfg.app.out, 'metrics.json'), 'utf8'))
    const P1 = P(cfg.app.boardSeed)
    const round = (x: number) => Math.round(x * 1000) / 1000
    expect(metrics.seeds[cfg.app.boardSeed]['app-screens-per-session']).toBe(round(M.APP_METRICS['app-screens-per-session'].compute(P1, { days: cfg.app.days })))
    const sample = JSON.parse(readFileSync(resolve(root, 'src/sim/app/samples/app-dry.json'), 'utf8'))
    for (const p of P1) expect(JSON.stringify(sample.persons[p.pid].events)).toBe(JSON.stringify(p.events))
  })
})
