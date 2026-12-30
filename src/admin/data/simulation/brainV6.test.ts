import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../akps'
import * as safety from '../safetyScreen'

/**
 * Brain v6 (J504): a new overlay on brain v5. The files are what the builder writes; brain v5 is not touched; the 29 new
 * timed scripts keep brain v5's rules; the StateFlip arc never gives a contraindicated chapter, repeats before it
 * moves on, goes short and gentle after two hard check-ins and only calls a state flipped from the person's own
 * answers; the health reader scores what was recorded on the bank it was never tuned on; every line passes the copy check.
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const W = (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world', f)).href)

describe('brain v6 (J504)', async () => {
  const B = await W('brain-v6.mjs')
  const B5 = await W('brain-v5.mjs')
  const T = await W('brain-v6-timed.mjs')
  const T5 = await W('brain-v5-timed.mjs')
  const H = await W('brain-v6-health.mjs')
  const A = await W('brain-v6-arc.mjs')
  const C = await W('brain-v6-copy.mjs')
  const { fk } = await W('brain-v4-readability.mjs')
  const r = B.build(akps(), safety, B.loadInputs())

  it('every file is what the builder writes today (run lib/world/brain-v6.mjs --write)', () => {
    for (const [k, v] of Object.entries(B.serialize(r))) expect(readFileSync(B.FILES[k], 'utf8') === v, `${k} is stale: run brain-v6.mjs --write`).toBe(true)
  })
  it('brain v5 is untouched: its files are still what its own builder writes, and its scripts are not edited', () => {
    for (const [k, v] of Object.entries(B5.serialize(r.r5))) expect(readFileSync(B5.FILES[k], 'utf8') === v, k).toBe(true)
    for (const k of Object.keys(T5.TIMED)) expect(T.TIMED6[k]).toBe(T5.TIMED[k])
    expect(Object.keys(T.TIMED_V6).length).toBe(29)
  })
  it('new timed scripts: exactly the minutes chosen, no rush, no holds, plain lines, a way to stop, and the guard agrees', () => {
    const conds = r.cat.conditions.map((c: Any) => c.id)
    for (const [type, t] of Object.entries(T.TIMED_V6) as [string, Any][]) {
      expect(r.cat.arch[type], type).toBeTruthy()
      for (let m = t.minutes[0]; m <= t.minutes[1]; m++) {
        const l = T.timeline6(type, m)
        expect(l.at(-1).at + l.at(-1).s, `${type} ${m}`).toBe(m * 60)
        expect(Math.max(...l.map((x: Any) => x.s))).toBeLessThanOrEqual(T5.MAX_GAP)
        expect(l.length, `${type} ${m}`).toBeGreaterThanOrEqual(6)
      }
      const blocked = new Set([...(T.TIMED_NOT6[type] ?? []), ...Object.values(r.cat.practices).filter((p: Any) => p.a === type).flatMap((p: Any) => p.c)])
      for (const c of [null, ...conds]) {
        if (c && blocked.has(c)) continue
        for (const x of T.timeline6(type, t.minutes[1], c ? [c] : [])) {
          expect(r.sel.checkOffer(x.say, c ? [c] : []), `${type} / ${c}: ${x.say}`).toBeNull()
          expect(x.say.split(/\s+/).length).toBeLessThanOrEqual(12)
          expect(x.say).not.toMatch(/!|hold (your|the|it for)|breath.{0,12}\bhold/i)
          if (x.say.split(/\s+/).length > 5) expect(fk(x.say), x.say).toBeLessThanOrEqual(6.5)
        }
      }
      expect(T.timeline6(type, t.minutes[0])[1].say).toMatch(/stop/)
    }
  })
  it('every line a person can be shown passes the copy check (all 58 scripts, the reasons of the arc)', () => {
    const lines = Object.values(T.TIMED6).flatMap((t: Any) => t.steps.flatMap((s: Any) => [s.say, ...Object.values(s.alt ?? {})]))
    expect(C.copyReport(lines, { anyHour: false, maxWords: 12 })).toEqual([])
    const whys = new Set<string>()
    for (const s of Object.keys(B.SCENARIOS)) for (const c of B.walk(r.sel, { need: 'sleep', conditions: [], healthAsked: true, minutes: 10 }, s).rows) whys.add(c.why)
    expect(whys.size).toBeGreaterThanOrEqual(4)
    expect(C.copyReport([...whys])).toEqual([])
    expect(C.copyLint('You will sleep better tonight!').map((f: Any) => f.rule).sort()).toEqual(['claim', 'daypart', 'tone'])
  })
  it('the arc: no contraindicated chapter, every chapter can be done from the screen, never more than three in a row', () => {
    const a = r.harness.arc
    expect([a.nightsWithNoChapter, a.withoutTimedScript, a.contraindicated, a.plansWithARunOver3, a.restRuleBroken]).toEqual([0, 0, 0, 0, 0])
    expect(a.plans).toBe(130)
    const [ok, due] = a.afterTwoHard.split(' ')[0].split('/').map(Number)
    expect(ok).toBe(due)
    expect(due).toBeGreaterThan(0)
  })
  it('the arc: a state flips only on the person’s own answers, never by counting, never before the second step', () => {
    const f = r.harness.arc.flipped
    expect(f['never answers'].plans).toBe('0/26')
    expect(f.steady.plans).toBe('0/26')
    expect(f['gets lighter'].plans).toBe('26/26')
    expect(f['gets lighter'].medianChapter).toBeGreaterThanOrEqual(B.SHAPE.y)
    const good = Array.from({ length: 30 }, () => ({ type: 'body-scan', mood: 5 }))
    expect(A.flipState(good.slice(0, B.SHAPE.y - 1), B.SHAPE).flipped).toBe(false)
    expect(A.flipState(good, B.SHAPE).flipped).toBe(true)
    expect(A.flipState([...good, { type: 'pmr', mood: 1 }, { type: 'pmr', mood: 1 }, { type: 'pmr', mood: 2 }], B.SHAPE).flipped).toBe(false)
  })
  it('the arc: repeats, rests what hurt, keeps what helped, and goes gentle after two hard answers', () => {
    const p = { need: 'stress', conditions: [], healthAsked: true, minutes: 10, shape: B.SHAPE }
    const first = r.sel.chapterFor({ ...p, history: [] })
    expect(first.kind).toBe('new')
    const second = r.sel.chapterFor({ ...p, history: [{ type: first.type, mood: 4 }] })
    expect([second.type, second.kind]).toEqual([first.type, 'repeat'])
    const afterHard = r.sel.chapterFor({ ...p, history: [{ type: first.type, mood: 2 }] })
    expect(afterHard.type).not.toBe(first.type)
    const gentle = r.sel.chapterFor({ ...p, history: [{ type: first.type, mood: 2 }, { type: afterHard.type, mood: 1 }] })
    expect(gentle.kind).toBe('gentle')
    expect(gentle.minutes).toBeLessThanOrEqual(3)
    const hist = [{ type: first.type, mood: 5 }, { type: first.type, mood: 5 }, { type: first.type, mood: 4 }]
    const next = r.sel.chapterFor({ ...p, history: hist })
    expect(next.type).not.toBe(first.type)
    const back = r.sel.chapterFor({ ...p, history: [...hist, { type: next.type, mood: 3 }, { type: next.type, mood: 3 }, { type: next.type, mood: 3 }] })
    expect([back.type, back.kind]).toEqual([first.type, 'anchor'])
  })
  it('more first practices can be done from the screen than with brain v5, on the same lists', () => {
    const c = r.harness.coverage
    expect(c.v6.lists).toBe(c.v5.lists)
    expect(c.v6.firstCanBeDone).toBeGreaterThan(c.v5.firstCanBeDone)
    expect(c.v6.firstCanBeDone / c.v6.lists).toBeGreaterThan(0.9)
    expect(r.harness.timedTypes).toEqual({ v5: 29, v6: 58, of: 74 })
  })
  it('the health reader scores what was recorded on the bank it was never tuned on, and is no worse on any older bank', () => {
    const bank = (n: number, dir = B.DIR) => JSON.parse(readFileSync(resolve(dir, `health-bank-${n}.json`), 'utf8'))
    const s = H.scoreHealth6(bank(5))
    expect([s.right, s.conditionsFound, s.falseAnswers]).toEqual([H.HEALTH_FINAL6.bank5.v6, H.HEALTH_FINAL6.bank5.found, H.HEALTH_FINAL6.bank5.falseAnswers])
    expect(H.scoreHealth6(bank(4)).right).toBe(H.HEALTH_FINAL6.bank4.v6)
    expect(H.scoreHealth6(bank(3, B5.DIR)).right).toBe('100/100')
    expect(H.scoreHealth6(bank(2, B5.DIR)).right).toBe('100/100')
    for (const t of ['going back over it', 'back to work tomorrow', 'nah not tonight', 'my phone is having a panic attack', 'asking for a mate, anything for pregnancy?']) expect(H.readHealthAnswer6(t).answered, t).toBe(false)
  })
  it('the app pack: four plans, three stages, only scripts that exist, and nothing a health note rules out', () => {
    const P = r.pack
    expect(Object.keys(P.plans)).toEqual(['sleep', 'stress', 'worry', 'mood'])
    for (const plan of Object.values(P.plans) as Any[]) for (const stage of Object.values(plan.stages) as Any[]) for (const [m, st] of Object.entries(stage) as [string, Any][]) {
      // J532: the pack's real floors (7 and 5), not a loose 3: a list that shrinks below them is a change to look at.
      expect(st.asked.length, `${plan.need} ${m}`).toBeGreaterThanOrEqual(7)
      expect(st.before.length, `${plan.need} ${m}`).toBeGreaterThanOrEqual(5)
      for (const t of [...st.asked, ...st.before, ...Object.values(st.by).flat()] as string[]) expect(P.practices[t].minutes[0], t).toBeLessThanOrEqual(Number(m))
      for (const [note, list] of Object.entries(st.by) as [string, string[]][]) for (const t of list) expect(P.practices[t].not.includes(note), `${t} with ${note}`).toBe(false)
    }
  })
})
