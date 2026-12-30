import { describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
// The app's own reading of the same pack. A test may look at both sides; neither side imports the other.
import { readFileSync } from 'node:fs'
import { fromPackV6, loadCatalogue, v6Id } from './catalogue.js'
import { allowedPractices, freshState, noteHealth, offerChapter, setPlan, type CoachState } from './tools.js'
import { chapterFor, CONDITION_OF, kindsFor, minutesInScript, NOTES, packSchema, recordOf, type Kick, type Note, type Played } from './v6.js'
import { brainState } from '../coach/prompt.js'

type Note19 = Note
// Loaded by path, so the backend's type check does not follow the import into the app's browser code.
const APP = resolve(import.meta.dirname, '../../../src/v19/brain.ts')
const app = (await import(/* @vite-ignore */ APP)) as { ARC: unknown; kindsFor: (kick: Kick, stage: number, minutes: number, health: Note[] | null) => string[]; chapterFor19: (p: { kick: Kick; health: Note[] | null; done?: number; nos?: { type: string; done: number }[]; minutes: number; shape: unknown; history: Played[] }) => unknown }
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

  // J532: the app's own matrix. Every length, five answer patterns, each note alone and some together, "not for me",
  // and a plan whose first chapters were played before their kind was kept (done is ahead of the history).
  it('picks the same next chapter as the app: every plan, length, note, five answer patterns, "not for me", and done ahead of the history', () => {
    const patterns: ((i: number) => number | null)[] = [
      () => 4, // gets lighter
      (i) => (i < 6 ? 2 : 4), // hard start
      () => null, // never answers
      (i) => [4, 2, 2, 5, null, 3, 4, 4, 1, 2, 5, 4][(i * 7) % 12], // mixed
      () => 1, // heavy all the way
    ]
    const healths: (Note19[] | null)[] = [null, [], ...NOTES.map((x) => [x] as Note19[]), ['pain', 'panic'], ['breathing', 'heart', 'hearing'], ['mobility', 'pregnancy', 'low-vision']]
    let n = 0
    for (const kick of KICKS) for (const health of healths) for (const minutes of [3, 5, 10, 15]) for (const [pi, mood] of patterns.entries()) for (const ahead of [0, 4]) {
      const history: Played[] = [], nos: { type: string; done: number }[] = []
      for (let i = 0; i < P.shape.chapters - ahead; i++) {
        const done = history.length + ahead
        const mine = chapterFor(P, { kick, health, minutes, history, done, nos })
        const theirs = chapterFor19({ kick, health, minutes, shape: P.shape, history, done, nos })
        expect(mine, `${kick} ${JSON.stringify(health)} ${minutes} pattern ${pi} ahead ${ahead} chapter ${i + 1}`).toEqual(theirs)
        if (!mine) break
        // Every ninth chapter the person says "not for me" to what was just offered.
        if (i % 9 === 4) nos.push({ type: mine.type, done })
        history.push({ type: mine.type, mood: mood(i) })
        n++
      }
    }
    expect(n).toBe(4 * 13 * 4 * 5 * (42 + 38))
  }, 120_000)

  it('gives every practice an id that is its own name, so adding a kind moves no id', () => {
    for (const [t, id] of Object.entries(v6.idOf)) { expect(id).toBe(v6Id(t)); expect(v6.typeOf[id]).toBe(t) }
    expect(v6.idOf['slow-breathing']).toBe('PR-V6-SLOW-BREATHING')
    const raw = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../docs/simulation/board/series-b/graph/brain-v6/app-pack.json'), 'utf8'))
    const first = Object.keys(raw.practices)[0]
    raw.practices['aaa-new-kind'] = raw.practices[first]
    const grown = fromPackV6(raw).v6!
    for (const t of Object.keys(v6.idOf)) expect(grown.idOf[t], t).toBe(v6.idOf[t])
    expect(Object.keys(grown.idOf)).toHaveLength(41)
  })

  it('refuses a pack that parses but does not hold together, and an older pack', () => {
    const raw = () => JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../docs/simulation/board/series-b/graph/brain-v6/app-pack.json'), 'utf8'))
    expect(packSchema.safeParse(raw()).success).toBe(true)
    const broken: [string, (p: ReturnType<typeof raw>) => void, RegExp][] = [
      ['a kind with no script', (p) => { p.plans.sleep.stages['1']['5'].asked.push('no-such-kind') }, /no-such-kind has no script/],
      ['a missing stage', (p) => { delete p.plans.mood.stages['3'] }, /no lists for stage 3/],
      ['a missing length', (p) => { delete p.plans.worry.stages['2']['10'] }, /no lists for stage 2, 10 minutes/],
      ['a missing note', (p) => { delete p.plans.stress.stages['1']['3'].by.pain }, /no list for pain/],
      ['a missing plan', (p) => { delete p.plans.sleep }, /sleep is missing/],
      ['a missing grade', (p) => { delete p.plans.sleep.evidence[p.plans.sleep.stages['1']['5'].asked[0]] }, /no evidence grade/],
      ['a note nobody knows', (p) => { p.practices[Object.keys(p.practices)[0]].not.push('left-handed') }, /unknown note left-handed/],
      ['minutes the wrong way round', (p) => { p.practices[Object.keys(p.practices)[0]].minutes = [5, 2] }, /minutes 5-2/],
    ]
    for (const [name, breakIt, why] of broken) {
      const p = raw(); breakIt(p)
      const r = packSchema.safeParse(p)
      expect(r.success, name).toBe(false)
      expect(JSON.stringify(r.error?.issues), name).toMatch(why)
    }
    expect(packSchema.safeParse({ ...raw(), schema: 'aurelia.brain-v6/1' }).success).toBe(false)
  })

  it('sends the evidence grade the catalogue gives each kind for the person’s need, never one grade for all', () => {
    const seen = new Set<string>()
    for (const f of cat.stateflips) for (const p of allowedPractices(cat, planned(f.family))) {
      const kick = KICKS.find((k) => P.plans[k].need === f.family || (k === 'worry' && f.family === 'anxiety') || (k === 'mood' && f.family === 'low-mood'))!
      expect(p.evidence, `${f.family} ${p.practice}`).toBe(P.plans[kick].evidence[v6.typeOf[p.id]])
      seen.add(p.evidence)
    }
    expect([...seen].sort()).toEqual(['emerging', 'moderate'])
  })

  it('holds an offer inside the script’s own minutes, and takes no number that is not one', () => {
    const short = Object.entries(P.practices).find(([, T]) => T.minutes[1] <= 3)!
    expect(minutesInScript(P, short[0], 10)).toBe(short[1].minutes[1])
    expect(minutesInScript(P, short[0], 1)).toBe(short[1].minutes[0])
    expect(minutesInScript(P, short[0], Number.NaN)).toBeNull()
    expect(minutesInScript(P, 'no-such-kind', 5)).toBeNull()
    for (const f of cat.stateflips) {
      const s = planned(f.family)
      for (const p of allowedPractices(cat, s)) for (const asked of [1, 4, 10, 99, Number.NaN, Number.POSITIVE_INFINITY, -3]) {
        const r = offerChapter(cat, s, { practice_id: p.id, minutes: asked, plain_words: 'A short practice.' }, TODAY)
        expect(r.ok, `${p.practice} ${asked}`).toBe(true)
        const [lo, hi] = P.practices[v6.typeOf[p.id]].minutes
        if (r.ok) { expect(r.value.minutes, `${p.practice} ${asked}`).toBeGreaterThanOrEqual(lo); expect(r.value.minutes, `${p.practice} ${asked}`).toBeLessThanOrEqual(hi) }
      }
    }
  })

  it('a need word the plans do not cover (a foggy head) never leaves a person with an empty list once a plan is set', () => {
    for (const f of cat.stateflips) {
      const s: CoachState = { ...planned(f.family), need: 'fog' }
      expect(allowedPractices(cat, s).length, f.family).toBeGreaterThan(0)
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
    expect(seen).not.toMatch(/PR-V6-/)
  })
})
