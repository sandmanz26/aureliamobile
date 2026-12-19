import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { outcomeCounts, reasonFor, thread, timeline, type SimData } from './simulation'

const d = JSON.parse(readFileSync(resolve(__dirname, 'seriesB-iteration1.json'), 'utf8')) as SimData
const P = (id: string) => d.personas.find((p) => p.id === id)!

describe('simulation board selectors', () => {
  it('counts outcomes for the 10 personas', () => {
    expect(d.personas).toHaveLength(10)
    expect(outcomeCounts(d)).toEqual({ flip: 2, care: 4, drop: 4 })
  })

  it('maps every persona to a short reason', () => {
    expect(Object.fromEntries(d.personas.map((p) => [p.id, reasonFor(p)]))).toEqual({
      maya: 'Mood kept falling', tomas: 'Felt better', siti: 'Mood stayed low', ken: 'Mood kept falling', lina: 'Missed 3 days',
      arjun: 'Felt better', sofia: 'Mood kept falling', budi: 'No reply to Q1', grace: 'No reply to Q1', hana: 'Missed 3 days',
    })
  })

  it('gives one timeline step per plan chapter with the right end state', () => {
    const t = timeline(P('tomas'))
    expect(t).toHaveLength(18)
    expect(t[17]).toBe('flip')
    const s = timeline(P('lina'))
    expect(s).toHaveLength(32)
    expect(s[8]).toBe('missed')
    expect(s.slice(9).every((x) => x === 'future')).toBe(true)
    expect(timeline(P('budi'))[0]).toBe('missed')
  })

  it('builds a numbered thread with the player and the end', () => {
    const p = P('budi')
    const t = thread(p, p.chapters[0])
    // J423: the plan card and one question; nothing more is asked after it goes unanswered (was nine messages).
    // J429 (B4): on a day Budi feels like talking, a short conversation comes first; it is not a playbook step.
    const ai = t.filter((s) => s.k === 'ai' && s.e.ui !== 'talk')
    expect(ai.length).toBe(2)
    expect(t.some((s) => s.k === 'player' && !s.ok)).toBe(true)
    expect(t[t.length - 1]).toMatchObject({ k: 'end', outcome: 'drop' })
  })
})
