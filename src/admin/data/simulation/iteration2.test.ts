import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { attribution, compareRows, findingsVs, fmtCounts, slotOneRates } from './compare'
import { ITERATIONS, planLength, planOf, stagesFor, timeline, type SimData } from './simulation'

const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const it1 = read('iteration1.json')
const d = read('iteration2.json')
const P = (id: string) => d.personas.find((p) => p.id === id)!

describe('iteration 2 data', () => {
  it('is registered and loads', async () => {
    const entry = ITERATIONS.find((x) => x.id === 'iteration-2')!
    expect(entry.label).toBe('Series A (archived) · Iteration 2')
    const loaded = await entry.load()
    expect(loaded.personas.map((p) => p.id)).toEqual(it1.personas.map((p) => p.id))
  })

  it('gives every persona an explicit bad state with a severity', () => {
    for (const p of d.personas) {
      expect(['mild', 'moderate', 'severe']).toContain(p.badState?.severity)
      expect(p.badState?.flipId).toBe(planOf(d, p)!.flip)
      expect(p.badState?.trigger).toBeTruthy()
    }
    expect(P('maya').badState).toMatchObject({ flipId: 'SF-PHY-01', severity: 'moderate', trigger: 'racing-mind' })
    expect(P('grace').badState).toMatchObject({ flipId: 'SF-EMO-01', severity: 'severe' })
  })

  it('sizes each timeline by the persona’s own plan', () => {
    for (const p of d.personas) {
      expect(timeline(p)).toHaveLength(planOf(d, p)!.flipChapter)
      const st = stagesFor(d, p)
      expect(st[0].from).toBe(1)
      expect(st[st.length - 1].to).toBe(planLength(p))
    }
    expect(planLength(P('sofia'))).toBe(12) // stress, mild: the short plan
    expect(timeline(P('tomas')).at(-1)).toBe('flip')
  })

  it('places all 100 actions on every plan shape used', () => {
    const shapes = new Set(d.personas.map((p) => p.plan.key))
    expect(Object.keys(d.plans).sort()).toEqual([...shapes].sort())
    expect(d.coverage).toHaveLength(100)
    for (const k of shapes) expect(d.coverage.filter((c) => c.planned[k].length > 0)).toHaveLength(100)
  })

  it('turns only the four slot-1 typed questions into chips', () => {
    const ids = new Set(d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.filter((e) => e.sayMore).map((e) => e.id))))
    expect([...ids].sort()).toEqual(d.proposal!.actions.slice().sort())
    expect(d.personas.some((p) => p.chapters.some((c) => c.log.some((e) => e.ui === 'typed')))).toBe(false)
  })

  it('compares with iteration 1 and splits the deltas', () => {
    const rows = compareRows(it1, d)
    expect(rows).toHaveLength(10)
    expect(rows.find((r) => r.id === 'grace')).toMatchObject({ before: { outcome: 'drop' }, control: { outcome: 'drop' }, after: { outcome: 'flip' } })
    const a = attribution(it1, d)
    expect(fmtCounts(a.brain.from)).toBe('2/4/4')
    expect(a.brain.changed.map((x) => x.id)).toEqual(['siti', 'ken', 'lina', 'arjun'])
    expect(a.playbook.changed.map((x) => x.id)).toEqual(['grace'])
    expect(fmtCounts(a.total.to)).toBe('3/4/3')
    expect(slotOneRates(d)).toEqual({ typed: [13, 39], chips: [30, 43], saidMore: 8 })
    const f = findingsVs(it1, d)
    expect(f.findings.map((x) => x.value)).toEqual(['70%', '4 of 10', '11 of 36'])
    expect(f.findings[2].cites[0]).toEqual({ persona: 'lina', name: 'Lina', ch: 9 })
  })

  it('reruns to identical output with the same seed', () => {
    const root = resolve(__dirname, '../../../..')
    const out = execFileSync('node', ['docs/simulation/board/iteration2/simulate.mjs', '--check'], { cwd: root, encoding: 'utf8', timeout: 180_000 })
    expect(out).toContain('engine check: iteration 1 reproduced exactly')
    expect(out).toContain('check: identical to iteration2.json')
  }, 200_000)
})
