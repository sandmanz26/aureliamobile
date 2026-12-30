// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import raw from './brainPack.json'
import { ARC, BRAIN_VERSION, PACK_OK, PACK_SCHEMA, PRACTICE_TYPES, chapterFor19, currentType, kindsFor, minutesFor, packSchema, readPack, scriptOf, type Note19, type Played } from './brain'
import { addKind, addNo, history19, readKinds, readNos } from './store'
import { byId19 } from './tonight'
import { PLAN_SHAPE, type KickId } from '../v15/kickstart'

/**
 * J532: the brain's edges in the app. The picks themselves are held equal to the brain's by `brain.test.ts`; this file
 * is about what happens when something is not as expected: a pack that does not hold together, a plan or note the pack
 * does not know, a kind of practice a later pack renamed or dropped, minutes outside a script.
 */
const KICKS: KickId[] = ['sleep', 'stress', 'worry', 'mood']
const NOTES: Note19[] = ['breathing', 'heart', 'pregnancy', 'pain', 'mobility', 'panic', 'hearing', 'low-vision']
const copy = () => JSON.parse(JSON.stringify(raw))

describe('the pack is checked when it is read', () => {
  it('reads the bundled pack: schema 2, a content version, forty scripts', () => {
    expect(PACK_OK).toBe(true)
    expect(raw.schema).toBe(PACK_SCHEMA)
    expect(BRAIN_VERSION).toMatch(/^[0-9a-f]{16}$/)
    expect(PRACTICE_TYPES).toHaveLength(40)
  })
  it('refuses a pack that does not hold together, reports why, and offers nothing instead of throwing', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken: [string, (p: ReturnType<typeof copy>) => void][] = [
      ['an older schema', (p) => { p.schema = 'aurelia.brain-v6/1' }],
      ['a kind with no script', (p) => { p.plans.sleep.stages['1']['5'].asked.push('no-such-kind') }],
      ['a missing stage', (p) => { delete p.plans.mood.stages['3'] }],
      ['a missing note list', (p) => { delete p.plans.stress.stages['1']['3'].by.pain }],
      ['a missing plan', (p) => { delete p.plans.worry }],
      ['a note nobody knows on a script', (p) => { p.practices[PRACTICE_TYPES[0]].not.push('left-handed') }],
      ['a script with no stop line', (p) => { p.practices[PRACTICE_TYPES[0]].stop = '' }],
      ['not a pack at all', (p) => { for (const k of Object.keys(p)) delete p[k] }],
    ]
    for (const [name, breakIt] of broken) {
      const p = copy(); breakIt(p)
      expect(packSchema.safeParse(p).success, name).toBe(false)
      const r = readPack(p)
      expect(r.ok, name).toBe(false)
      for (const kick of KICKS) expect(kindsFor(kick, 1, 5, [], r.pack), name).toEqual([])
    }
    expect(err).toHaveBeenCalled()
    err.mockRestore()
  })
  it('gives nothing, and does not throw, for a plan or a note the pack does not know', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(kindsFor('grief' as KickId, 1, 5, [])).toEqual([])
    expect(chapterFor19({ kick: 'grief' as KickId, health: [], minutes: 5, shape: PLAN_SHAPE, history: [] })).toBeNull()
    // An unknown note alone is read as "not answered" (only what is fine for everyone); beside a known one it is ignored.
    expect(kindsFor('sleep', 1, 5, ['left-handed' as Note19])).toEqual(kindsFor('sleep', 1, 5, null))
    expect(kindsFor('sleep', 1, 5, ['pain', 'left-handed' as Note19])).toEqual(kindsFor('sleep', 1, 5, ['pain']))
    err.mockRestore()
  })
})

describe('what this browser keeps survives a later pack', () => {
  beforeEach(() => localStorage.clear())
  it('follows a renamed kind, drops a removed one, and keeps what the pack still has', () => {
    const known = (t: string) => t === 'slow-breathing' || t === 'new-name'
    expect(currentType('slow-breathing', {}, known)).toBe('slow-breathing')
    expect(currentType('old-name', { 'old-name': 'new-name' }, known)).toBe('new-name')
    expect(currentType('older', { older: 'old-name', 'old-name': 'new-name' }, known)).toBe('new-name')
    expect(currentType('gone', { gone: null }, known)).toBeNull()
    expect(currentType('never-heard-of', {}, known)).toBeNull()
    // A loop in the table ends, as "not known".
    expect(currentType('a', { a: 'b', b: 'a' }, known)).toBeNull()
  })
  it('stamps the brain’s version on what it writes, and still reads rows written before there was one', () => {
    localStorage.setItem('aurelia.v19.kinds', JSON.stringify([{ at: 1, type: 'slow-breathing' }]))
    localStorage.setItem('aurelia.v19.nos', JSON.stringify([{ type: 'body-scan', done: 2 }]))
    addKind(2, 'body-scan')
    addNo('pmr', 3)
    expect(readKinds()).toEqual([{ at: 1, type: 'slow-breathing' }, { at: 2, type: 'body-scan', v: BRAIN_VERSION }])
    expect(readNos()).toEqual([{ type: 'body-scan', done: 2 }, { type: 'pmr', done: 3, v: BRAIN_VERSION }])
  })
  it('reads a stored kind the pack no longer has as nothing, without losing it from storage', () => {
    localStorage.setItem('aurelia.v19.kinds', JSON.stringify([{ at: 1, type: 'retired-kind' }, { at: 2, type: 'slow-breathing' }, { at: 3, type: 'old-name' }]))
    expect(readKinds().map((k) => k.type)).toEqual(['slow-breathing'])
    expect(readKinds({ 'old-name': 'body-scan' }).map((k) => k.type)).toEqual(['slow-breathing', 'body-scan'])
    expect(history19([{ at: 2, mood: 4 }])).toEqual([{ type: 'slow-breathing', mood: 4 }])
    expect(byId19('retired-kind')).toBeNull()
    addKind(4, 'pmr')
    expect(JSON.parse(localStorage.getItem('aurelia.v19.kinds')!).map((k: { type: string }) => k.type)).toEqual(['retired-kind', 'slow-breathing', 'old-name', 'pmr'])
  })
})

describe('minutes stay inside the script', () => {
  it('holds any minutes asked for to the script’s own range, and takes no number that is not one', () => {
    for (const t of PRACTICE_TYPES) {
      const [lo, hi] = scriptOf(t)!.minutes
      for (const asked of [0, 1, 3, 5, 10, 15, 100]) { const m = minutesFor(t, asked)!; expect(m).toBeGreaterThanOrEqual(lo); expect(m).toBeLessThanOrEqual(hi) }
      expect(minutesFor(t, Number.NaN)).toBeNull()
      expect(minutesFor(t, Number.POSITIVE_INFINITY)).toBeNull()
    }
    expect(minutesFor('no-such-kind', 5)).toBeNull()
  })
})

describe('never an empty night', () => {
  it('has something to offer for every one of the 256 combinations of health notes, in every plan, stage and length', () => {
    let lists = 0, fewest = 99
    for (let mask = 0; mask < 256; mask++) {
      const h = NOTES.filter((_, i) => mask & (1 << i))
      for (const kick of KICKS) for (const stage of [1, 2, 3]) for (const minutes of [3, 5, 10, 15]) {
        const l = kindsFor(kick, stage, minutes, h)
        fewest = Math.min(fewest, l.length)
        expect(l.length, `${kick} ${stage} ${minutes} ${h.join('+')}`).toBeGreaterThan(0)
        for (const t of l) expect(scriptOf(t)!.not.filter((n) => h.includes(n)), `${t} with ${h.join('+')}`).toEqual([])
        lists++
      }
    }
    expect(lists).toBe(256 * 4 * 3 * 4)
    // The floor today. A change that leaves someone with fewer than this is a change to look at.
    expect(fewest).toBeGreaterThanOrEqual(6)
  })
  it('walks 200 seeded plans of made-up answers, minutes from 1 to 100, with no empty night and no chapter outside its script', () => {
    // A small fixed generator (mulberry32): the same walks on every run.
    let a = 0x5eed1234
    const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
    let picks = 0
    for (let w = 0; w < 200; w++) {
      const kick = KICKS[Math.floor(rnd() * 4)]
      const health = rnd() < 0.15 ? null : NOTES.filter(() => rnd() < 0.2)
      const history: Played[] = [], nos: { type: string; done: number }[] = []
      // Past the plan's end too (60 chapters of a 42-chapter plan): the arc keeps answering.
      for (let i = 0; i < 60; i++) {
        const minutes = 1 + Math.floor(rnd() * 100)
        const c = chapterFor19({ kick, health, minutes, shape: PLAN_SHAPE, history, nos })
        expect(c, `walk ${w} chapter ${i + 1}`).not.toBeNull()
        const [lo, hi] = scriptOf(c!.type)!.minutes
        expect(c!.minutes).toBeGreaterThanOrEqual(lo)
        expect(c!.minutes).toBeLessThanOrEqual(hi)
        expect(scriptOf(c!.type)!.not.filter((n) => (health ?? []).includes(n))).toEqual([])
        if (rnd() < 0.08) nos.push({ type: c!.type, done: history.length })
        history.push({ type: c!.type, mood: rnd() < 0.2 ? null : 1 + Math.floor(rnd() * 5) })
        picks++
      }
    }
    expect(picks).toBe(200 * 60)
    expect(ARC.repeat).toBeGreaterThan(0)
  })
})
