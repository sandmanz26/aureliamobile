import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Persona set v3 (J501): v2's twenty people unchanged, six new ones, and a behaviour layer in which the runner decides and
 * the AI only writes the words. The files are what the builder writes; v2's gate passes on all twenty-six; the formulas
 * are deterministic; people really do stay away, stop, come back and leave check-ins open.
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const W = (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/personas', f)).href)

describe('persona set v3 (J501)', async () => {
  const { readFileSync } = await import('node:fs')
  const B = await W('v3/behaviour.mjs')
  const { PEOPLE_V3 } = await W('v3/people.mjs')
  const { gateV3 } = await W('v3/gate.mjs')
  const { files } = await W('v3/build.mjs')
  const { measure, summary, V2_IDS } = await W('v3/measure.mjs')
  const P = await W('v3/player.mjs')
  const V2 = await W('v2/lib.mjs')
  const m = measure()

  it('every file is what the builder writes today, and the gate has no finding', () => {
    for (const [k, v] of Object.entries(files())) expect(readFileSync(resolve(root, 'docs/simulation/personas/v3', k), 'utf8') === v, `${k} is stale: run personas/v3/build.mjs`).toBe(true)
    expect(gateV3().findings).toEqual([])
  }, 20000)
  it('keeps v2 as it is: the same twenty people, and the gate puts the list back', () => {
    expect(V2.PERSONAS_V2).toHaveLength(20)
    expect(B.PERSONAS_V3.slice(0, 20)).toEqual(V2.PERSONAS_V2)
    expect(PEOPLE_V3.map((p: Any) => p.id)).toEqual(['ingrid', 'priya', 'nadia', 'joseph', 'craig', 'camille'])
  })
  it('is deterministic', () => {
    expect(summary(['craig', 'bea'], 'v3', { seeds: 2 })).toEqual(summary(['craig', 'bea'], 'v3', { seeds: 2 }))
    const p = B.personOf('craig')
    expect(B.life(p, 'a', 30)).toEqual(B.life(p, 'a', 30))
  })
  it('people stay away, come back, leave check-ins open, and differ in what helps them', () => {
    expect(V2_IDS).toHaveLength(20)
    expect(m.v3same.came.mean).toBeLessThan(m.v2.came.mean - 0.2)
    expect(m.v3same.missed.mean).toBeGreaterThan(0.05)
    expect(m.v2.missed.mean).toBe(0)
    expect(m.v3same.back.mean).toBeGreaterThan(0)
    expect(m.v3same.better.spread).toBeGreaterThan(m.v2.better.spread * 3)
  })
  it('the player is told what to do this time, and never hears about the runner’s numbers', () => {
    const lines = Array.from({ length: 40 }, (_, d) => P.thisTime('craig', 'x', d + 1, 1, { chips: ['Play', 'Not now'] }))
    expect(lines.some((x: Any) => x === null)).toBe(true)
    for (const x of lines) if (x) expect(x.line).toMatch(/^This time:/)
    expect(P.playerPromptV3('camille')).toContain('anything about breathing')
    expect(P.playerPromptV3('camille')).not.toMatch(/0\.\d\d|seed|logit/)
  })
})
