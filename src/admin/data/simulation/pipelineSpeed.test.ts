/**
 * J463: the iteration pipeline's speed-ups must never change a result. These guard the parts that can be checked
 * without running an iteration: streamed results come back in item order and equal the collected ones on any worker
 * count; a step's cache key moves when an input moves and not otherwise; the parallel steps leave out of their key
 * only what a step running at the same time writes and they do not read; the UI hash covers the consumer screens and
 * not the admin; the highlights never lower the reading minimums the skills set.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = resolve(__dirname, '../../../..')
const imp = async <T,>(p: string) => (await import(/* @vite-ignore */ pathToFileURL(resolve(root, p)).href)) as T
type Row = { seed: string; h: number }

describe('pipeline speed-ups (J463)', () => {
  it('streams results in item order, identical to collecting them, on 0, 1 and 3 workers', async () => {
    const { mapSeeds } = await imp<{ mapSeeds: (o: Record<string, unknown>) => Promise<Row[]> }>('docs/simulation/board/series-b/lib/parallel.mjs')
    const items = Array.from({ length: 9 }, (_, i) => ({ seed: `s${i}` }))
    const ref = await mapSeeds({ task: 'tasks/echo.mjs', fn: 'hash', items, workers: 0 })
    for (const workers of [0, 1, 3]) {
      const got: Row[] = []
      const idx: number[] = []
      const ret = await mapSeeds({ task: 'tasks/echo.mjs', fn: 'hash', items, workers, onResult: (r: Row, i: number) => { got.push(r); idx.push(i) } })
      expect(ret).toEqual([])
      expect(idx).toEqual(items.map((_, i) => i))
      expect(got).toEqual(ref)
    }
  }, 60_000)

  it('picks workers from free memory, never below 1 or above the cores', async () => {
    const { autoWorkers } = await imp<{ autoWorkers: (o?: { concurrent?: number }) => { workers: number; why: string } }>('docs/simulation/board/series-b/lib/parallel.mjs')
    const { availableParallelism } = await import('node:os')
    const a = autoWorkers({ concurrent: 2 })
    expect(a.workers).toBeGreaterThanOrEqual(1)
    expect(a.workers).toBeLessThanOrEqual(availableParallelism())
    expect(a.why).toMatch(/MB free|SIM_WORKERS/)
  })

  it('leaves out of a step’s key only the parallel steps’ outputs it does not read', async () => {
    const { concurrentOutputs, DEPS, PARALLEL } = await imp<{ concurrentOutputs: (s: string, c: unknown, o?: { check?: boolean }) => string[]; DEPS: Record<string, string[]>; PARALLEL: string[] }>('docs/simulation/board/series-b/run.mjs')
    const cfg = { key: 'x', app: { out: 'docs/reports/app-explore/x' } }
    expect(concurrentOutputs('gate', cfg).sort()).toEqual(['docs/reports/app-explore/x/panel.json', 'docs/simulation/board/series-b/lib/reports/oracle.json', 'src/admin/data/simulation/seriesB-report.json'])
    // report reads the oracle; audit, probe and panel read the report; the panel waits for the gate: never excluded
    expect(concurrentOutputs('report', cfg)).not.toContain('docs/simulation/board/series-b/lib/reports/oracle.json')
    for (const s of ['audit', 'probe', 'panel']) expect(concurrentOutputs(s, cfg)).not.toContain('src/admin/data/simulation/seriesB-report.json')
    expect(concurrentOutputs('panel', cfg)).not.toContain('docs/simulation/board/series-b/audit/seeds.json')
    // an output a step overwrites is not its input; one it compares (--check) is
    expect(concurrentOutputs('panel', cfg)).toContain('docs/reports/app-explore/x/panel.json')
    expect(concurrentOutputs('gate', cfg)).not.toContain('docs/simulation/board/series-b/audit/seeds.json')
    expect(concurrentOutputs('gate', cfg, { check: false })).toContain('docs/simulation/board/series-b/audit/seeds.json')
    // the steps before them read none of their outputs
    expect(concurrentOutputs('words', cfg)).toHaveLength(4)
    expect(PARALLEL.every((s) => Array.isArray(DEPS[s]))).toBe(true)
  })

  it('keys a step by its inputs: the same inputs give the same key, a changed config gives another', async () => {
    const C = await imp<{ stepKey: (s: string, o: Record<string, unknown>) => { key: string; files: number } }>('docs/simulation/board/series-b/lib/cache.mjs')
    const cfg = { key: 'k', label: 'L' }
    const mode = { check: true, dry: true }
    const a = C.stepKey('report', { cfg, mode, engine: 'e' })
    const b = C.stepKey('report', { cfg, mode, engine: 'e' })
    expect(a.key).toBe(b.key)
    expect(a.files).toBeGreaterThan(100)
    expect(C.stepKey('report', { cfg: { ...cfg, label: 'M' }, mode, engine: 'e' }).key).not.toBe(a.key)
    expect(C.stepKey('report', { cfg, mode: { ...mode, check: false }, engine: 'e' }).key).not.toBe(a.key)
    expect(C.stepKey('report', { cfg, mode, engine: 'f' }).key).not.toBe(a.key)
    expect(C.stepKey('gate', { cfg, mode, engine: 'e' }).key).not.toBe(a.key)
  }, 60_000)

  it('hashes the consumer UI the map reads, not the admin screens or the wiki', async () => {
    const { uiHash } = await imp<{ uiHash: () => { hash: string; files: string[] } }>('docs/simulation/board/series-b/lib/uihash.mjs')
    const { files } = uiHash()
    for (const f of ['src/App.tsx', 'src/pages/HomePage.tsx', 'docs/simulation/app-explore/map.mjs', 'package-lock.json']) expect(files, f).toContain(f)
    expect(files.some((f) => f.startsWith('src/v15/'))).toBe(true)
    expect(files.filter((f) => f.startsWith('src/admin/pages/') || f.startsWith('src/guides/') || f.startsWith('src/admin/data/simulation/') || /\.test\.tsx?$/.test(f))).toEqual([])
  })

  it('keeps the reading minimums in both skills; the highlights only set the order', () => {
    const conv = readFileSync(resolve(root, '.claude/skills/natural-conversation/SKILL.md'), 'utf8')
    const app = readFileSync(resolve(root, '.claude/skills/natural-app-use/SKILL.md'), 'utf8')
    expect(conv).toMatch(/Read at least 30 turns per iteration/)
    expect(conv).toMatch(/highlights[\s\S]{0,400}order[\s\S]{0,200}30 turns/)
    expect(app).toMatch(/Read 10 sessions like a human, one per persona/)
    expect(app).toMatch(/highlights[\s\S]{0,400}10 sessions, one per persona/)
  })
})
