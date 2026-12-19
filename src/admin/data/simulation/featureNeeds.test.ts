import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { NEED_DEFS, PRIORITY_FORMULA, confidenceOf, featureNeeds, needsSummary, personaMessages, priorityOf } from './featureNeeds'
import type { SimData } from './simulation'

const load = (f: string) => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8')) as SimData
const d4 = load('seriesB-iteration4.json')
const ROOT = resolve(__dirname, '../../../..')

describe('feature needs (U314, J421)', () => {
  const r = featureNeeds(d4)

  it('every status is checked against the code: the file exists, holds what it should and lacks what it should', () => {
    for (const def of NEED_DEFS) {
      expect(def.code.length).toBeGreaterThan(0)
      for (const c of def.code) {
        const p = resolve(ROOT, c.path)
        expect(existsSync(p), c.path).toBe(true)
        const src = readFileSync(p, 'utf8')
        if (c.has) expect(src.includes(c.has), `${c.path} has ${c.has}`).toBe(true)
        if (c.lacks) expect(src.toLowerCase().includes(c.lacks.toLowerCase()), `${c.path} lacks ${c.lacks}`).toBe(false)
      }
    }
  })

  it('every quote is a real persona line of the run, verbatim', () => {
    const all = new Set(personaMessages(d4).map((m) => m.text))
    const quotes = r.needs.flatMap((n) => n.quotes)
    expect(quotes.length).toBeGreaterThan(0)
    for (const q of quotes) expect(all.has(q.text), q.text).toBe(true)
  })

  it('the priority follows the pre-written formula; safety needs go to the clinical lead', () => {
    expect(PRIORITY_FORMULA).toBe('priority = round(100 × reach × severity ÷ 3 × confidence)')
    for (const n of r.needs) {
      expect(n.reach).toBe(n.people.length / d4.personas.length)
      expect(n.confidence).toBe(confidenceOf(n.people.length, n.instances, n.basis))
      expect(n.priority).toBe(priorityOf(n.reach, n.severity, n.confidence))
      if (n.metrics.includes('Safety') && n.severity === 3) expect(n.review).toBe('Clinical lead')
      expect(n.line.length).toBeGreaterThan(0)
    }
    for (let i = 1; i < r.needs.length; i++) expect(r.needs[i - 1].priority).toBeGreaterThanOrEqual(r.needs[i].priority)
    // Basis caps: our own persona rule is never above low; simulated people never above medium.
    expect(confidenceOf(10, 50, 'rule')).toBe('low')
    expect(confidenceOf(10, 50, 'run')).toBe('medium')
    expect(confidenceOf(10, 50, 'system')).toBe('high')
    expect(confidenceOf(1, 1, 'system')).toBe('low')
  })

  it('Iteration 4th: the needs it finds (a snapshot of the ranking, so a change shows in review)', () => {
    expect(r.needs.map((n) => [n.id, n.status, n.priority, n.confidence, n.people.length])).toMatchSnapshot()
    expect(needsSummary(r)).toMatch(/— top need: /)
    expect(r.checked.length + r.needs.length).toBe(NEED_DEFS.length)
  })

  it('generic: runs on any iteration’s file without throwing; data it lacks reads as no evidence', () => {
    for (const f of ['seriesB-iteration1.json', 'seriesB-iteration2.json', 'seriesB-iteration3.json']) {
      const x = featureNeeds(load(f))
      expect(x.needs.length + x.checked.length).toBe(NEED_DEFS.length)
      expect(x.needs.find((n) => n.id === 'thin-catalogue')).toBeUndefined()
    }
  })
})
