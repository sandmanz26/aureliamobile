import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { iterationVerdict, judge } from './verdict'
import { ITERATIONS, hasModule, type SimData } from './simulation'
import { expectedVsActual, nextFor } from './nextIteration'
import { MECHANISM_POWER } from './mechanismPower'

const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d6 = read('seriesB-iteration6.json')
const pre = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J432.json'), 'utf8'))

describe('Iteration 6th: a known life event stays in view (J432)', () => {
  it('is registered against 5th, newest first, with its own Results section and not 5th’s way-back table', () => {
    const it6 = ITERATIONS.find((x) => x.id === 'series-b-iteration-6')!
    // J438: the 5th's attempt 2 was added after it, J439 the 7th's attempt 1 and J440 the 8th's, so 6th is fourth newest.
    expect(ITERATIONS.slice(0, 4).map((x) => x.id)).toEqual(['series-b-iteration-8a1', 'series-b-iteration-7a1', 'series-b-iteration-5b', 'series-b-iteration-6'])
    expect(d6.iteration!.baseline).toBe('series-b-iteration-5')
    expect(hasModule(it6, 'lifeView')).toBe(true)
    expect(hasModule(it6, 'wayBack')).toBe(false)
    expect(hasModule(ITERATIONS.find((x) => x.id === 'series-b-iteration-5')!, 'lifeView')).toBe(false)
  })

  it('verdict is rule v2 as our rules are on fresh seeds; power and seeds as pre-registered', () => {
    expect(iterationVerdict(d6.iteration!).judgement.verdict).toBe(judge(d6.iteration!.seeds.rows.map((r) => r.asIs)).verdict)
    const f = MECHANISM_POWER.find((m) => m.it === 6)!.file
    expect(f.adopted).toBe(20)
    expect(d6.iteration!.seeds.seeds).toEqual(Array.from({ length: f.adopted }, (_, i) => `it6-${String(i + 1).padStart(3, '0')}`))
    expect(pre.change.minMinutes).toBe(3)
  })

  it('keeps told events in view while they last, asks once after they end, and the while-on line asks nothing', () => {
    let kept = 0, asked = 0
    for (const p of d6.personas) {
      const seen = new Set<string>()
      for (const c of p.chapters) for (const e of c.log) {
        if (e.id === 'LV-on') { kept++; expect(e.text).not.toContain('?') }
        if (e.id === 'LV-ask') {
          asked++
          const k = JSON.stringify((e as unknown as { hook: unknown }).hook)
          expect(seen.has(k), `${p.id} asked twice`).toBe(false)
          seen.add(k)
        }
      }
    }
    expect(kept).toBeGreaterThan(0)
    expect(asked).toBe(d6.iteration!.lifeView!.rows.filter((r) => r.ask).length)
  })

  it('expected vs actual reads its pre-registered expectations; 5th’s Next tab says 6th ran', () => {
    expect(expectedVsActual(d6.iteration!).map((x) => x.id)).toEqual(['told', 'asked', 'mood', 'verdict'])
    expect(nextFor('series-b-iteration-5').ran).toMatch(/Iteration 6th/)
    expect(nextFor('series-b-iteration-6').target).toBe('After Iteration 6th')
  })
})
