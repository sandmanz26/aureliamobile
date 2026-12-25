import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../admin/data/akps'
import * as safety from '../admin/data/safetyScreen'
import { KICK_FLIPS, PLAN_SHAPE, type KickId } from '../v15/kickstart'
import { cueAt, timeline } from '../v18/practice'
import { ARC, HEALTH_CHOICES_19, PRACTICE_TYPES, chapterFor19, flipState19, kindsFor, practice19, scriptOf, type Health19, type Note19, type Played } from './brain'
import { WHY } from './tonight'

/**
 * Design v19 (J504): the app's reading of the brain's pack is the brain's own. The pack is the builder's file; every
 * chapter the app picks is the one brain v6 picks, for no notes, before the health question and for each note; with
 * two or three notes the app stays inside what the brain allows for all of them; a chapter is exactly as long as it
 * says; every line the person can see passes the copy check.
 */
const root = resolve(__dirname, '../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const W = (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world', f)).href)
const NOTES = HEALTH_CHOICES_19.map((c) => c.id)
const KICKS = KICK_FLIPS.map((k) => k.id)

describe('design v19: the brain in the app', async () => {
  const B = await W('brain-v6.mjs')
  const C = await W('brain-v6-copy.mjs')
  const r = B.build(akps(), safety, B.loadInputs())
  const sel = r.sel
  const cond = (h: Health19) => (h ?? []).map((n) => B.APP_HEALTH[n] as string)
  const brainPick = (kick: KickId, h: Health19, minutes: number, history: Played[]) => sel.chapterFor({ need: B.APP_PLANS[kick], conditions: cond(h), healthAsked: h !== null, minutes, hour: B.APP_HOUR[B.APP_PLANS[kick]], shape: PLAN_SHAPE, history })

  it('the pack in src/ is the file the brain’s builder writes (node scripts/v19-brain.mjs)', () => {
    expect(readFileSync(resolve(root, 'src/v19/brainPack.json'), 'utf8')).toBe(B.serialize(r).pack)
    expect(PLAN_SHAPE).toEqual(B.SHAPE)
    expect(KICKS).toEqual(Object.keys(B.APP_PLANS))
    expect(NOTES).toEqual(Object.keys(B.APP_HEALTH))
  })

  it('picks the chapter brain v6 picks: 42 chapters, every plan, no notes, not asked, each note, four lengths, five answer patterns', () => {
    let n = 0
    for (const kick of KICKS) for (const h of [[], null, ...NOTES.map((x) => [x])] as Health19[]) for (const minutes of [3, 5, 10, 15]) for (const s of Object.keys(B.SCENARIOS)) {
      const history: Played[] = [], seen: string[] = []
      for (let i = 0; i < PLAN_SHAPE.chapters; i++) {
        const want = brainPick(kick, h, minutes, history), got = chapterFor19({ kick, health: h, minutes, shape: PLAN_SHAPE, history })
        expect([got?.type, got?.minutes, got?.kind, got?.stage, got?.why], `${kick} ${JSON.stringify(h)} ${minutes} ${s} chapter ${i + 1}`).toEqual([want.type, want.minutes, want.kind, want.stage, want.why])
        if (!seen.includes(want.type)) seen.push(want.type)
        history.push({ type: want.type, mood: B.SCENARIOS[s](i, want.type, seen) })
        n++
      }
    }
    expect(n).toBe(4 * 10 * 4 * 5 * 42)
  }, 120_000)

  it('with two or three notes the app offers only what the brain allows for all of them, and never an empty night', () => {
    const sets: Note19[][] = []
    NOTES.forEach((a, i) => NOTES.slice(i + 1).forEach((b, k) => { sets.push([a, b]); NOTES.slice(i + k + 2).forEach((c) => sets.push([a, b, c])) }))
    expect(sets.length).toBe(28 + 56)
    for (const kick of KICKS) for (const stage of [1, 2, 3]) for (const minutes of [3, 5, 10, 15]) for (const h of sets) {
      const allowed = new Set(sel.practicesFor({ need: B.APP_PLANS[kick], stage, conditions: cond(h), healthAsked: true, minutes, hour: B.APP_HOUR[B.APP_PLANS[kick]], n: 60 }).list.filter((x: Any) => sel.isTimed(x.type, cond(h), minutes)).map((x: Any) => x.type))
      const mine = kindsFor(kick, stage, minutes, h)
      expect(mine.filter((t) => !allowed.has(t)), `${kick} ${stage} ${minutes} ${h}`).toEqual([])
      expect(mine.length, `${kick} ${stage} ${minutes} ${h}`).toBeGreaterThan(0)
      for (const t of mine) for (const n of h) expect(scriptOf(t)!.not.includes(n)).toBe(false)
    }
  })

  it('a chapter is exactly as long as it says, opens with a way to stop, and says the line for the person’s note', () => {
    for (const type of PRACTICE_TYPES) {
      const T = scriptOf(type)!
      for (let m = T.minutes[0]; m <= T.minutes[1]; m++) {
        const p = practice19(type, [])!
        const { cues, total } = timeline(p, m)
        expect(total).toBe(m * 60)
        expect(cues[1].say).toMatch(/stop/)
        expect(cueAt(cues, total - 1).say).toBe(p.close!.at(-1)!.say)
        const gaps = cues.map((c, i) => (cues[i + 1]?.at ?? total) - c.at)
        expect(Math.max(...gaps), `${type} ${m}`).toBeLessThanOrEqual(52)
        expect(Math.min(...gaps), `${type} ${m}`).toBeGreaterThanOrEqual(3)
      }
    }
    expect(practice19('body-scan', ['mobility'])!.steps[0].say).toBe('Put your attention on your hands')
    expect(practice19('body-scan', [])!.steps[0].say).toBe('Put your attention on your feet')
    expect(practice19('grounding', ['low-vision'])!.steps[0].say).toBe('Name five things you know are near you')
    expect(practice19('movement', ['mobility'])!.open![0].say).toBe('Get comfortable in your chair')
  })

  it('“not for me” rests that kind for seven chapters, and it comes back after', () => {
    const ask = { kick: 'stress' as const, health: [] as Note19[], minutes: 10, shape: PLAN_SHAPE, history: [] as Played[] }
    const first = chapterFor19(ask)!
    expect(chapterFor19({ ...ask, nos: [{ type: first.type, done: 0 }] })!.type).not.toBe(first.type)
    const later = Array.from({ length: ARC.restChapters + 1 }, () => ({ type: 'none', mood: 3 }))
    expect(kindsFor('stress', 1, 10, [])).toContain(first.type)
    expect(chapterFor19({ ...ask, history: later, done: 8, nos: [{ type: first.type, done: 0 }] })).not.toBeNull()
  })

  it('the flip is read from answers: not by counting, not before the second step, and a heavy stretch holds the step', () => {
    const good = (n: number): Played[] => Array.from({ length: n }, () => ({ type: 'pmr', mood: 4 }))
    expect(flipState19(good(PLAN_SHAPE.y - 1), PLAN_SHAPE).flipped).toBe(false)
    expect(flipState19(good(PLAN_SHAPE.y), PLAN_SHAPE)).toMatchObject({ flipped: true, stage: 3, good: 7, of: 7 })
    expect(flipState19(Array.from({ length: 42 }, () => ({ type: 'pmr', mood: null })), PLAN_SHAPE)).toMatchObject({ flipped: false, complete: true })
    const heavy = [...good(PLAN_SHAPE.x - 2), { type: 'pmr', mood: 1 }, { type: 'pmr', mood: 2 }]
    expect(flipState19(heavy, PLAN_SHAPE)).toMatchObject({ stage: 1, heavy: true })
    // Check-ins from before this version kept the kind: the count says where the plan is.
    expect(flipState19([], PLAN_SHAPE, 12).stage).toBe(2)
  })

  it('every line a person can see passes the copy check', () => {
    const lines = [...Object.values(WHY).flatMap((f) => [1, 2, 3].map((s) => f(s as 1 | 2 | 3))), ...ARC.stages.map((s) => s.name), ...HEALTH_CHOICES_19.map((c) => c.label), ...PRACTICE_TYPES.map((t) => scriptOf(t)!.name)]
    expect(C.copyReport(lines).map((f: Any) => `${f.rule}: ${f.line}`)).toEqual([])
    expect(new Set(lines).size).toBeGreaterThan(50)
  })
})
