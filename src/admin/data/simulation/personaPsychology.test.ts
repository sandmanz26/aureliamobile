import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'

// J448: the persona psychology world module (MBTI label, Big Five, AI-interaction profile; assumption A-psych).
const root = resolve(__dirname, '../../../..')
const W = resolve(root, 'docs/simulation/board/series-b/lib')
// oxlint-disable-next-line no-explicit-any
type Any = any
const load = async (p: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(W, p)).href)
let M: Any, CONFIGS: Any, EXAMPLES: Any, resolveProduct: Any, PERSONAS: Any[]
beforeAll(async () => {
  M = await load('world/persona-psychology.mjs')
  ;({ CONFIGS, EXAMPLES } = await load('configs/index.mjs'))
  ;({ resolveProduct } = await load('products.mjs'))
  ;({ PERSONAS } = await import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/v4/personas.mjs')).href))
})
const FILE = resolve(W, 'world/persona-psychology.json')

describe('persona psychology (J448, A-psych)', () => {
  it('every one of the ten has an MBTI type, Big Five 0–100, an AI profile and a one-line reason', () => {
    const J = JSON.parse(readFileSync(FILE, 'utf8'))
    expect(Object.keys(J.people).sort()).toEqual(PERSONAS.map((p) => p.id).sort())
    for (const p of Object.values(J.people) as Any[]) {
      expect(p.mbti).toMatch(/^[EI][SN][TF][JP]$/)
      for (const k of ['O', 'C', 'E', 'A', 'N']) { expect(p.bigFive[k]).toBeGreaterThanOrEqual(0); expect(p.bigFive[k]).toBeLessThanOrEqual(100) }
      for (const k of ['trust', 'disclosure', 'repetition', 'writesFirst']) { expect(p.ai[k]).toBeGreaterThanOrEqual(0); expect(p.ai[k]).toBeLessThanOrEqual(1) }
      expect(p.ai.triggers.length).toBeGreaterThan(0)
      expect(p.why.length).toBeGreaterThan(20)
    }
  })

  it('the parameters and coverage in the JSON are current (persona-psychology-params.mjs)', () => {
    const J = JSON.parse(readFileSync(FILE, 'utf8'))
    for (const P of PERSONAS) {
      const r = M.paramsOf(P.id, P)
      expect(J.people[P.id].params).toEqual({ written: { talk: P.talk, tap: P.tap, maxMin: P.maxMin }, delta: r.delta, mapped: r.applied, derived: r.derived })
    }
    expect(J.coverage).toEqual(M.psychCoverage())
  })

  it('every mapping at zero leaves the engine personas untouched; the registered mapping moves them and restores', () => {
    const before = JSON.stringify(PERSONAS)
    const undo0 = M.applyPsych(PERSONAS, { beta: 'zero' })
    expect(JSON.stringify(PERSONAS)).toBe(before)
    undo0()
    const undo = M.applyPsych(PERSONAS, {})
    expect(JSON.stringify(PERSONAS)).not.toBe(before)
    undo()
    expect(JSON.stringify(PERSONAS)).toBe(before)
  })

  it('it is OFF in every run (1st to 8th); the bridge has it on at zero; the ready 9th config is not a run', () => {
    for (const c of Object.values(CONFIGS) as Any[]) {
      expect(c.world ?? []).not.toContain('persona-psychology')
      if (c.template !== 'legacy') expect(resolveProduct(c.product, c.world).psych).toBeNull()
    }
    expect(EXAMPLES['psych-bridge'].key).toBe('8a1')
    expect(resolveProduct(EXAMPLES['psych-bridge'].product, EXAMPLES['psych-bridge'].world, { psych: EXAMPLES['psych-bridge'].psych }).psych).toEqual({ beta: 'zero' })
    expect(EXAMPLES['9psych'].notRun).toBe(true)
    expect(EXAMPLES['9psych'].world).toContain('persona-psychology')
  })
})
