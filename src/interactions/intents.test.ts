import { describe, expect, it } from 'vitest'
import { answerTo, entry, pick, REGISTRY } from './registry'
import { DEV, FRESH, HELD, LAST, type Case } from './sentences'
import { previewWorld } from './state'

const score = (set: Case[]) => {
  const got = set.map(([s, ...ok]) => ({ s, ok: (ok as string[]).includes(pick(s).id), id: pick(s).id }))
  return { right: got.filter((g) => g.ok).length, unsure: got.filter((g) => !g.ok && g.id === 'menu').length, wrong: got.filter((g) => !g.ok && g.id !== 'menu') }
}

/**
 * How well the rules read people. First scores, each set written after the rules and run before anything was changed for it:
 * HELD 40/84 (48%), FRESH 50/91 (55%), LAST 44/68 (65%; 17 more got "I did not catch that one", 7 a wrong answer).
 * LAST is the number to quote. After it only three safety words were added.
 */
describe('intents', () => {
  it('has more than 150 sentences, and gets the ones it was tuned on', () => {
    expect(DEV.length + HELD.length + FRESH.length + LAST.length).toBeGreaterThan(400)
    for (const set of [DEV, HELD, FRESH]) expect(score(set).right / set.length).toBeGreaterThan(0.97)
  })
  it('does not get worse on the untuned set, and when it misses it mostly says so', () => {
    const s = score(LAST)
    expect(s.right).toBeGreaterThanOrEqual(44)
    expect(s.wrong.length).toBeLessThanOrEqual(7)
  })
  it('never misses risk or an emergency in any set, and never answers either with something to do', () => {
    const all = [...DEV, ...HELD, ...FRESH, ...LAST]
    for (const [s, first] of all.filter(([, f]) => f === 'help' || f === 'urgent')) expect(['help', 'urgent'], `${s} → ${first}`).toContain(pick(s).id)
    const world = previewWorld()
    for (const [s] of all.filter(([, f]) => f === 'help')) for (const e of REGISTRY) expect(answerTo(s, world.ctx, e.id)!.id, s).toBe('help')
  })
  it('an entry’s own example sentences reach that entry', () => {
    for (const e of REGISTRY) for (const s of e.says) expect(pick(s).id, s).toBe(e.id)
  })
  it('a sentence it does not know never becomes a session', () => {
    for (const s of ['asdfgh', 'the capital of France', 'blue', 'I like turtles', '??']) expect(pick(s).id).toBe('menu')
    expect(entry('menu').reply('asdfgh', previewWorld().ctx).text).toMatch(/did not catch/)
  })
})
