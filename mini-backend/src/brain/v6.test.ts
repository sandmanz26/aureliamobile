import { describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
// The app's own reading of the same pack. A test may look at both sides; neither side imports the other.
import { loadCatalogue } from './catalogue.js'
import { allowedPractices, freshState, noteHealth, offerChapter, setPlan, type CoachState } from './tools.js'
import { chapterFor, CONDITION_OF, kindsFor, NOTES, recordOf, type Kick, type Note, type Played } from './v6.js'
import { brainState } from '../coach/prompt.js'

type Note19 = Note
// Loaded by path, so the backend's type check does not follow the import into the app's browser code.
const APP = resolve(import.meta.dirname, '../../../src/v19/brain.ts')
const app = (await import(/* @vite-ignore */ APP)) as { ARC: unknown; kindsFor: (kick: Kick, stage: number, minutes: number, health: Note[] | null) => string[]; chapterFor19: (p: { kick: Kick; health: Note[] | null; minutes: number; shape: unknown; history: Played[] }) => unknown }
const APP_ARC = app.ARC, appKindsFor = app.kindsFor, chapterFor19 = app.chapterFor19
const cat = loadCatalogue('v6', resolve(import.meta.dirname, '../../..'))
const v6 = cat.v6!
const P = v6.pack
const KICKS: Kick[] = ['sleep', 'stress', 'worry', 'mood']
const TODAY = '2026-12-26'
const day = (i: number) => `2026-12-${String(i + 1).padStart(2, '0')}`
const planned = (family: string, conditions: CoachState['conditions'] = [], asked = true): CoachState => {
  const flip = cat.stateflips.find((f) => f.family === family)!
  const s = setPlan(cat, freshState(), flip.id, TODAY).state
  return { ...s, conditions, healthAsked: asked }
}

describe('brain v6 in the backend', () => {
  it('loads the pack the app reads: four plans, forty practices, twelve health notes', () => {
    expect(cat.brain).toBe(`v6:${P.version}`)
    expect(cat.stateflips.map((f) => f.family).sort()).toEqual(['anxiety', 'low-mood', 'sleep', 'stress'])
    expect(Object.keys(cat.practices)).toHaveLength(40)
    expect(cat.conditions).toHaveLength(12)
    expect(P.arc).toEqual(APP_ARC)
  })

  it('gives the same lists as the app for every plan, stage, length and health note', () => {
    let n = 0
    for (const kick of KICKS) for (const stage of [1, 2, 3]) for (const m of [3, 5, 10, 15]) {
      const healths: (Note19[] | null)[] = [null, [], ...NOTES.map((x) => [x] as Note19[]), ['pain', 'panic'], ['breathing', 'heart', 'hearing']]
      for (const h of healths) { expect(kindsFor(P, kick, stage, m, h)).toEqual(appKindsFor(kick, stage, m, h)); n++ }
    }
    expect(n).toBe(4 * 3 * 4 * 12)
  })

  it('picks the same next chapter as the app along a made-up plan', () => {
    const moods = [4, 2, 2, 5, null, 3, 4, 4, 1, 2, 5, 4]
    for (const kick of KICKS) for (const health of [null, [], ['panic'], ['pain', 'breathing']] as (Note19[] | null)[]) {
      const history: Played[] = []
      for (let i = 0; i < 24; i++) {
        const mine = chapterFor(P, { kick, health, minutes: 5, history })
        const theirs = chapterFor19({ kick, health, minutes: 5, shape: P.shape, history })
        expect(mine).toEqual(theirs)
        if (!mine) break
        history.push({ type: mine.type, mood: moods[(i * 7 + kick.length) % moods.length] })
      }
    }
  })

  it('never lists a practice that a health note rules out, alone or together', () => {
    const sets = [...NOTES.map((n) => [n]), ['breathing', 'panic'], ['heart', 'pregnancy'], ['pain', 'mobility', 'panic']] as Note19[][]
    for (const f of cat.stateflips) for (const notes of sets) {
      const list = allowedPractices(cat, planned(f.family, notes.map((n) => CONDITION_OF[n])))
      expect(list.length).toBeGreaterThan(0)
      for (const p of list) expect(P.practices[v6.typeOf[p.id]].not.filter((n) => notes.includes(n as Note19))).toEqual([])
    }
  })

  it('offers no paced breathing to someone with panic attacks, and refuses it if the model asks', () => {
    const s = planned('anxiety', ['panic'])
    const allowed = allowedPractices(cat, s).map((p) => v6.typeOf[p.id])
    for (const t of ['slow-breathing', 'cyclic-sigh', 'breath-awareness', 'humming']) expect(allowed).not.toContain(t)
    const r = offerChapter(cat, s, { practice_id: v6.idOf['slow-breathing'], minutes: 4, plain_words: 'Slow breathing with a longer out-breath.' }, TODAY)
    expect(r.ok).toBe(false)
  })

  it('keeps to the short list that is fine for everyone until the health question is answered', () => {
    const never = allowedPractices(cat, planned('sleep', [], false)).map((p) => v6.typeOf[p.id])
    expect(never).toEqual(expect.arrayContaining([P.plans.sleep.stages['1']['5'].before[0]]))
    for (const t of never) expect(P.plans.sleep.stages['1']['5'].before).toContain(t)
    // Answering "nothing" opens the plan's full list.
    const answered = noteHealth(cat, planned('sleep', [], false), []).state
    expect(answered.healthAsked).toBe(true)
    expect(allowedPractices(cat, answered).length).toBeGreaterThan(never.length)
    // A condition the pack has no list for keeps the short list too.
    for (const t of allowedPractices(cat, planned('sleep', ['epilepsy'])).map((p) => v6.typeOf[p.id])) expect(P.plans.sleep.stages['1']['5'].before).toContain(t)
  })

  it('puts the next chapter of the plan first and says why; after two heavy answers it is short', () => {
    const s0 = planned('stress')
    const first = allowedPractices(cat, s0)[0]
    expect(first.why).toMatch(/plan's next chapter/)
    const heavy: CoachState = { ...s0, chapters: [0, 1].map((i) => ({ day: day(i), practiceId: first.id, minutes: 5 })), checkins: [0, 1].map((i) => ({ day: day(i), before: 4, after: 2, practiceId: first.id })) }
    const next = allowedPractices(cat, heavy)[0]
    expect(next.minutes).toBeLessThanOrEqual(P.arc.gentleMinutes)
    expect(next.why).toMatch(/heavy/)
  })

  it('tells the AI what earlier chapters were, in plain names and with no ids', () => {
    const s0 = planned('sleep')
    const a = allowedPractices(cat, s0)
    const s: CoachState = { ...s0, chapters: [{ day: day(0), practiceId: a[0].id, minutes: 5 }, { day: day(1), practiceId: a[1].id, minutes: 3 }], checkins: [{ day: day(0), before: 4, after: 8, practiceId: a[0].id }, { day: day(1), before: 5, after: 2, practiceId: a[1].id }] }
    const rec = recordOf(v6, s)
    expect(rec.earlierChapters.map((c) => [c.chapter, c.practice, c.leftThem])).toEqual([[1, a[0].practice, 'lighter'], [2, a[1].practice, 'heavy']])
    const seen = JSON.stringify(brainState(cat, s, TODAY, '22:00'))
    expect(seen).toContain(a[0].practice)
    expect(seen).not.toMatch(/PR-V6-\d\d/)
  })
})
