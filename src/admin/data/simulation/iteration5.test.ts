import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { iterationVerdict, judge } from './verdict'
import { DEFAULT_ITERATION, ITERATIONS, hasModule, thread, type SimData } from './simulation'
import { nextFor, expectedVsActual } from './nextIteration'
import { chapterCost, chapterPrice } from './sessionScore'
import { MECHANISM_POWER } from './mechanismPower'

const read = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d5 = read('seriesB-iteration5.json')
const d4 = read('seriesB-iteration4.json')
const pre = JSON.parse(readFileSync(resolve(__dirname, '../../../../docs/simulation/board/series-b/prereg/J431.json'), 'utf8'))

describe('Iteration 5th: a way back after missed days (J431)', () => {
  it('is registered against 3rd, as pre-registered, with its own Results section and no Learning tab', () => {
    const it5 = ITERATIONS.find((x) => x.id === 'series-b-iteration-5')!
    expect(it5.label).toBe('Iteration 5th')
    expect(d5.iteration!.baseline).toBe('series-b-iteration-3')
    expect(it5.changes.baseline).toBeFalsy()
    expect(hasModule(it5, 'wayBack')).toBe(true)
    expect(hasModule(it5, 'learningVariant')).toBe(false)
    expect(it5.variant).toBeUndefined()
    expect(ITERATIONS.findIndex((x) => x.id === 'series-b-iteration-5')).toBeLessThan(ITERATIONS.findIndex((x) => x.id === 'series-b-iteration-4'))
    expect(DEFAULT_ITERATION.id).toBe(ITERATIONS[0].id)
  })

  it('the control at seed iter1 is 4th’s re-run control (hooks inert); the verdict is rule v2 as our rules are', () => {
    const a = d4.iteration!.asIs.first as unknown as Record<string, unknown>, b = d5.iteration!.asIs.first as unknown as Record<string, unknown>
    for (const k of Object.keys(a)) expect(b[k], k).toEqual(a[k])
    expect(d5.iteration!.defaultReality).toBe('asIs')
    const v = iterationVerdict(d5.iteration!)
    expect(v.judgement.verdict).toBe(judge(d5.iteration!.seeds.rows.map((r) => r.asIs)).verdict)
    expect(d5.iteration!.seeds.seeds).toEqual(Array.from({ length: MECHANISM_POWER[0].file.adopted }, (_, i) => `it5-${String(i + 1).padStart(3, '0')}`))
    expect(pre.change.minutes).toBe(3)
  })

  it('a way back on every third day and only there, in place of that day’s reminder; no question, length once', () => {
    let n = 0
    for (const p of d5.personas) for (const c of p.chapters) {
      const k = c.play.attempts.findIndex((x) => x.wayBack)
      if (c.play.attempts.length > 2) expect(k, `${p.id} ch${c.n}`).toBe(2)
      if (k < 0) { expect(c.reminders.some((r) => r.kind === 'wayback')).toBe(false); continue }
      n++
      const r = c.reminders[k - 1]
      expect(r.kind).toBe('wayback')
      const body = r.text.replace(/\s*\((?:sent at [\d:]+, )?day \d+\)$/, '')
      expect(body).not.toMatch(/\?|!|missed|it.s been/i)
      expect(body.match(/\b\d+(-minute| minutes?\b)/g)?.length).toBe(1)
      expect(c.play.minutes).toBe(Math.min(3, c.brain.minutes))
      expect(c.label).toMatch(new RegExp(`\\b${c.play.minutes} min\\b`))
      expect(thread(p, c).some((s) => s.k === 'reminder' && s.wayBack === c.play.minutes)).toBe(true)
    }
    expect(n).toBe(d5.iteration!.wayBack!.rows.length)
  })

  it('prices both builds when the way back made a shorter version', () => {
    const c = d5.personas.flatMap((p) => p.chapters).find((x) => x.play.built)!
    expect(chapterCost(c).usd).toBeCloseTo(c.play.built!.reduce((t, m) => t + chapterPrice(m), 0), 9)
  })

  it('expected vs actual reads its pre-registered expectations; the Next tab proposes 6th', () => {
    expect(expectedVsActual(d5.iteration!).map((x) => x.id)).toEqual(['wayback', 'mood', 'played', 'end'])
    expect(nextFor('series-b-iteration-5').target).toBe('Iteration 6th')
    expect(nextFor('series-b-iteration-4').ran).toMatch(/Iteration 5th/)
  })
})
