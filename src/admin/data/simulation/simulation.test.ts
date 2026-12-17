import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { findings, outcomeCounts, reasonFor, thread, timeline, type SimData } from './simulation'

const d = JSON.parse(readFileSync(resolve(__dirname, 'iteration1.json'), 'utf8')) as SimData
const P = (id: string) => d.personas.find((p) => p.id === id)!

describe('simulation board selectors', () => {
  it('counts outcomes for the 10 personas', () => {
    expect(d.personas).toHaveLength(10)
    expect(outcomeCounts(d)).toEqual({ flip: 2, care: 4, drop: 4 })
  })

  it('maps every persona to a short reason', () => {
    expect(Object.fromEntries(d.personas.map((p) => [p.id, reasonFor(p)]))).toEqual({
      maya: 'Mood kept falling', tomas: 'Felt better', siti: 'Reminder clash', ken: 'Felt better', lina: 'Mood stayed low',
      arjun: 'Mood kept falling', sofia: 'Mood kept falling', budi: 'No reply to Q1', grace: 'No reply to Q1', hana: 'Missed 3 days',
    })
  })

  it('gives 40 timeline steps with the right end state', () => {
    const t = timeline(P('tomas'))
    expect(t).toHaveLength(40)
    expect(t[39]).toBe('flip')
    const s = timeline(P('siti'))
    expect(s[7]).toBe('missed')
    expect(s.slice(8).every((x) => x === 'future')).toBe(true)
    expect(timeline(P('budi'))[0]).toBe('missed')
  })

  it('computes the findings from the data', () => {
    const [typed, safety, rem] = findings(d)
    expect(typed.value).toBe('36%')
    expect(typed.line).toContain('14/39')
    expect(safety.value).toBe('4 of 10')
    expect(rem.value).toBe('31')
  })

  it('builds a numbered thread with the player and the end', () => {
    const p = P('budi')
    const t = thread(p, p.chapters[0])
    expect(t.filter((s) => s.k === 'ai').map((s) => (s.k === 'ai' ? s.n : 0))).toEqual([1, 2, 3])
    expect(t.some((s) => s.k === 'player' && !s.ok)).toBe(true)
    expect(t[t.length - 1]).toMatchObject({ k: 'end', outcome: 'drop' })
  })
})
