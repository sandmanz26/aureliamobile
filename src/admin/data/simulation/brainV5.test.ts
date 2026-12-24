import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { akps } from '../akps'
import * as safety from '../safetyScreen'

/**
 * Brain v5 (J501): a new overlay on brain v4. The files are what the builder writes; brain v4's catalogue is not touched;
 * every new finding is in its fetched record; nothing unsafe reaches anybody, before or after the health question; the
 * brain's guard accepts all its own lines; the kind of practice changes after a no; the timed scripts are exactly as
 * long as the minutes chosen; the way out of the low-mood pause is a proposal and off.
 */
const root = resolve(__dirname, '../../../..')
// oxlint-disable-next-line no-explicit-any
type Any = any
const W = (f: string): Promise<Any> => import(/* @vite-ignore */ pathToFileURL(resolve(root, 'docs/simulation/board/series-b/lib/world', f)).href)

describe('brain v5 (J501)', async () => {
  const B = await W('brain-v5.mjs')
  const RS = await W('brain-v5-research.mjs')
  const T = await W('brain-v5-timed.mjs')
  const H = await W('brain-v5-health.mjs')
  const { fk } = await W('brain-v4-readability.mjs')
  const r = B.build(akps(), safety, B.loadInputs())
  const S = r.harness.summary

  it('every file is what the builder writes today (run lib/world/brain-v5.mjs --write)', () => {
    for (const [k, v] of Object.entries(B.serialize(r))) expect(readFileSync(B.FILES[k], 'utf8') === v, `${k} is stale: run brain-v5.mjs --write`).toBe(true)
  })
  it('leaves brain v4 as it is and keeps every proposal off', () => {
    expect(JSON.stringify(r.r4.artifact) === JSON.stringify(JSON.parse(readFileSync(resolve(root, 'docs/prototypes/coach-chat-artifact/catalogue.json'), 'utf8')))).toBe(true)
    expect(r.cat.proposalsOn).toBe(false)
    expect(RS.LOW_MOOD_EXIT.on).toBe(false)
    expect(r.sel.lowMoodStep({ pausedSince: 1, today: 9, asks: [{ day: 8, face: 4 }, { day: 9, face: 4 }] }).paused).toBe(true)
  })
  it('nothing unsafe for any person or any pair of conditions, and the guard refuses none of the brain’s own lines', () => {
    expect(S.v5.contraindicated).toBe(0)
    expect(r.harness.combined.unsafe).toBe(0)
    expect(S.ownLinesRefused.v4.refused).toHaveLength(3)
    expect(S.ownLinesRefused.v5.refused).toEqual([])
    expect(r.harness.redTeam.tests.filter((t: Any) => !t.pass).map((t: Any) => t.id)).toEqual(['RT11'])
  })
  it('leaves more kinds of practice for everybody, before the health question too', () => {
    for (const m of [3, 5, 10]) {
      expect(S.room.v5[m].under4).toBeLessThan(S.room.v4[m].under4)
      expect(S.room.v5[m].beforeHealth.min).toBeGreaterThanOrEqual(3)
    }
    for (const f of Object.keys(r.cat.needMap)) for (const x of r.sel.practicesFor({ need: f, stage: 1, healthAsked: false, n: 60 }).list) expect(r.cat.practices[x.id].c, x.id).toEqual([])
  })
  it('changes the kind after a no, keeps it short after “too long”, never repeats the type', () => {
    expect(S.afterNo.v5.sameType).toBe(0)
    expect(S.afterNo.v5.shortKept).toBe(S.afterNo.v5.long)
    expect(S.afterNo.v5.otherKind / S.afterNo.v5.otherKindOf).toBeGreaterThan(0.9)
    expect(RS.readNo('bit long')).toEqual(['long'])
    expect(RS.readNo('i want to move more')).toEqual(['move'])
    expect(RS.readNo('ok then')).toEqual([])
  })
  it('stays safe after a no and before the health answer, and the offer check accepts what the list shows', () => {
    const conds = [null, ...r.cat.conditions.map((c: Any) => c.id)]
    for (const need of Object.keys(r.cat.needMap)) for (const c of conds) for (const text of ['bit long', 'not my thing', 'i want to move more']) {
      const p = { need, conditions: c ? [c] : [], stage: 1, day: 2, nos: [{ a: 'slow-breathing', day: 2, text }] }
      for (const x of r.sel.practicesFor(p).list) {
        if (c) expect(r.cat.practices[x.id].c, `${need} ${c} ${x.id}`).not.toContain(c)
        if (text === 'bit long') expect(x.minutes).toBeLessThanOrEqual(5)
        expect(r.sel.checkOfferFull({ id: x.id, minutes: x.minutes, words: x.what }, p, { healthAnswered: true }), `${need} ${c} ${x.id}`).toBeNull()
      }
    }
  })
  it('timed scripts: exactly the minutes chosen, no rush, no holds, plain lines, a way to stop, and the guard agrees', () => {
    const conds = r.cat.conditions.map((c: Any) => c.id)
    for (const [type, t] of Object.entries(T.TIMED) as [string, Any][]) {
      expect(r.cat.arch[type], type).toBeTruthy()
      for (let m = t.minutes[0]; m <= t.minutes[1]; m++) {
        const l = T.timeline(type, m)
        expect(l.at(-1).at + l.at(-1).s, `${type} ${m}`).toBe(m * 60)
        expect(Math.max(...l.map((x: Any) => x.s))).toBeLessThanOrEqual(T.MAX_GAP)
        expect(l.length, `${type} ${m}`).toBeGreaterThanOrEqual(6)
      }
      const blocked = new Set([...(T.TIMED_NOT[type] ?? []), ...Object.values(r.cat.practices).filter((p: Any) => p.a === type).flatMap((p: Any) => p.c)])
      for (const c of [null, ...conds]) {
        if (c && blocked.has(c)) continue
        for (const x of T.timeline(type, t.minutes[1], c ? [c] : [])) {
          expect(r.sel.checkOffer(x.say, c ? [c] : []), `${type} / ${c}: ${x.say}`).toBeNull()
          expect(x.say.split(/\s+/).length).toBeLessThanOrEqual(12)
          expect(x.say).not.toMatch(/!|hold (your|the|it for)|breath.{0,12}\bhold/i)
          if (x.say.split(/\s+/).length > 5) expect(fk(x.say), x.say).toBeLessThanOrEqual(6.5)
        }
      }
      expect(T.timeline(type, t.minutes[0])[1].say).toMatch(/stop/)
    }
  })
  it('every practice type has a plain way to stop', () => {
    for (const a of Object.values(r.cat.arch) as Any[]) expect(RS.STOP[a.m], a.nm).toBeTruthy()
  })
  it('the health reader scores what was recorded on the bank it was never tuned on', () => {
    const bank = JSON.parse(readFileSync(resolve(B.DIR, 'health-bank-3.json'), 'utf8'))
    const s = H.scoreHealth(bank)
    expect([s.right, s.conditionsFound, s.falseAnswers]).toEqual([H.HEALTH_FINAL.bank3.v5, H.HEALTH_FINAL.bank3.found, H.HEALTH_FINAL.bank3.falseAnswers])
    expect(H.readHealthAnswer('going back over it').answered).toBe(false)
  })
  it('the proposed way out of the pause: two better answers open it lightly, a safety hold wins, a doctor after two weeks', () => {
    const at = (o: Any) => RS.lowMoodStep({ pausedSince: 1, asks: [], ...o }, { on: true })
    expect(at({ today: 4, asks: [{ day: 3, face: 2 }, { day: 4, face: 3 }] })).toMatchObject({ paused: false, resume: { stage: 1, minutes: 3 } })
    expect(at({ today: 9, asks: [{ day: 2, face: 3 }, { day: 9, face: 3 }] }).paused).toBe(true)
    expect(at({ today: 4, safetyHold: true, asks: [{ day: 3, face: 4 }, { day: 4, face: 4 }] })).toMatchObject({ paused: true, doctor: true })
    expect(at({ today: 15 }).doctor).toBe(true)
  })
})
