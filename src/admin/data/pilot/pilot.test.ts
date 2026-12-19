import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { PilotData } from '../../../api/pilot'
import { engagementsOf } from '../simulation/predictionLoop'
import type { Persona } from '../simulation/simulation'
import { ASSUMED_SD, PILOT_PLAN, exportJson, feedLearning, participantsOf, pilotStats, toSimRuns } from './pilot'

/**
 * Admin → Real check-in pilot (U317, J424): the model over /api/pilot's answer. Synthetic participants only (made
 * here, labelled): no pilot data exists yet.
 */

const DAY = 86_400_000
const T0 = Date.UTC(2027, 0, 4, 20)
const LEADS = { sleep: 'Respiratory Awareness', stress: 'Breathing techniques' } as const

/** `people` synthetic participants, each with `chapters` chapters a day apart and a check-in after every one but the third. */
function synth(people: number, chapters: number, delta = (i: number, c: number) => ((i + c) % 3) - 0): PilotData {
  return {
    configured: true,
    codes: [{ code: 'ABCDEFGH', createdAt: new Date(T0 - DAY).toISOString(), label: 'Team 1' }, { code: 'HJKMNPQR', createdAt: new Date(T0).toISOString(), revokedAt: new Date(T0).toISOString() }],
    deleted: 1,
    participants: Array.from({ length: people }, (_, i) => {
      const flip = i % 2 ? 'stress' : 'sleep'
      const pid = `p-${'abcdefghijklmnopqrs'}${'abcdefghijklmnopqrstuvwxyz234567'[i]}`
      const events: Record<string, unknown>[] = [{ type: 'consent', at: T0, v: 1, code: 'ABCDEFGH', t: 'x' }]
      for (let c = 1; c <= chapters; c++) {
        const at = T0 + (c - 1) * DAY + 3600_000
        events.push({ type: 'chapter', at, ch: c, flip, lead: LEADS[flip], minutes: 10, listened: 540, code: 'ABCDEFGH', t: 'x' })
        if (c % 3 !== 0) {
          const before = 4
          events.push({ type: 'checkin', at: at + 60_000, ch: c, format: ['face', 'word', 'face', 'word', 'number'][c % 5], before, after: Math.max(0, Math.min(10, before + delta(i, c))), code: 'ABCDEFGH', t: 'x', ...(c === 2 && i === 0 ? { note: 'slept a bit better' } : {}), ...(c === 4 && i === 1 ? { safety: 'care' } : {}) })
        }
      }
      return { pid, events }
    }),
  }
}

describe('pilot stats', () => {
  it('counts people, chapters, check-ins, completion, formats, flags and codes', () => {
    const d = synth(4, 6)
    const s = pilotStats(d, T0 + 6 * DAY)
    expect(s).toMatchObject({ participants: 4, started: 4, chapters: 24, checkins: 16, notes: 1, safety: { crisis: 0, care: 1 } })
    expect(s.completion).toBeCloseTo(16 / 24, 3)
    expect(s.formats.face + s.formats.word + s.formats.number).toBe(16)
    expect(s.perCode).toEqual([{ code: 'ABCDEFGH', label: 'Team 1', revoked: false, people: 4 }, { code: 'HJKMNPQR', label: undefined, revoked: true, people: 0 }])
    expect(s.perDay.reduce((n, x) => n + x.checkins, 0)).toBe(16)
    expect(s.metrics.map((m) => m.id)).toEqual(['felt', 'activation', 'd7', 'chapters-week'])
  })

  it('drops a malformed row and anything that is not an event', () => {
    const d = synth(1, 1)
    d.participants[0].events.push({ type: 'checkin', at: T0, ch: 1, format: 'emoji', before: 1, after: 2, code: 'ABCDEFGH', t: 'x' }, { type: 'consent', at: T0, v: 1, email: 'a@b.c', code: 'ABCDEFGH', t: 'x' })
    expect(participantsOf(d)[0].dropped).toBe(2)
    expect(pilotStats(d).dropped).toBe(2)
  })

  it('calls felt better only with the board’s sign test', () => {
    expect(pilotStats(synth(1, 2, () => 1)).felt.verdict).toBe('early')
    expect(pilotStats(synth(10, 9, (_i, c) => (c % 2 ? 1 : -1))).felt.verdict).toBe('unclear')
    expect(pilotStats(synth(10, 9, () => 1)).felt.verdict).toBe('better')
    expect(pilotStats(synth(10, 9, () => -1)).felt.verdict).toBe('worse')
  })
})

describe('the simulator’s shape', () => {
  it('turns each participant into chapters the prediction loop reads like a simulated persona', () => {
    const runs = toSimRuns(synth(1, 3))
    expect(runs[0].chapters).toHaveLength(3)
    const c1 = runs[0].chapters[0]
    expect(c1.akps).toEqual([{ dim: 'Script', id: 'Respiratory Awareness', name: 'Respiratory Awareness', src: 'lead' }])
    expect(c1.log.map((e) => e.ui)).toEqual(['confirm', 'rating'])
    const ev = engagementsOf(runs[0] as unknown as Persona)
    expect(ev.filter((e) => e.kind === 'checkin').map((e) => e.actual)).toEqual([true, true, false])
    expect(ev.filter((e) => e.kind === 'play')).toHaveLength(3)
    const json = JSON.stringify(exportJson(synth(2, 3)))
    expect(json).toContain('"source":"real-checkin-pilot"')
    expect(json).not.toMatch(/@|email/)
  })
})

describe('feed to the learning loop', () => {
  it('says too few to rank until the pre-registered thresholds are met', () => {
    const f = feedLearning(synth(3, 6), T0 + 20 * DAY)
    expect(f.met.all).toBe(false)
    expect(f.line).toBe(`n = ${f.n} check-ins, too few to rank`)
    expect(f.ranking).toEqual([])
    expect(f.draws).toEqual([])
    expect(f.leads.every((l) => l.row === null)).toBe(true)
  })

  it('needs the days too, not only the check-ins', () => {
    const f = feedLearning(synth(12, 20), T0 + 5 * DAY)
    expect(f.met).toMatchObject({ checkins: true, people: true, days: false, all: false })
  })

  it('ranks the leads that meet the per-lead threshold once everything is met, with a Thompson draw', () => {
    const f = feedLearning(synth(12, 20), T0 + 30 * DAY)
    expect(f.n).toBeGreaterThanOrEqual(PILOT_PLAN.rank.checkins)
    expect(f.met.all).toBe(true)
    expect(f.ranking.map((r) => r.id).sort()).toEqual([LEADS.sleep, LEADS.stress].sort())
    expect(f.draws.map((d) => d.flip).sort()).toEqual(['sleep', 'stress'])
    expect(f.line).toMatch(/^n = \d+ check-ins from 12 people: ranked/)
    expect(f.aResp.assumedSd).toBe(ASSUMED_SD)
    expect(f.aResp.realSd).not.toBeNull()
  })

  it('states A-resp’s assumed spread from the loop’s own constants', () => {
    expect(ASSUMED_SD).toBeCloseTo(0.61, 2)
  })
})

describe('the pre-registered plan', () => {
  const doc = readFileSync(resolve(__dirname, '../../../../docs/pilot/REAL-CHECKIN-PILOT.md'), 'utf8')
  it('states the same thresholds as the page', () => {
    const P = PILOT_PLAN
    for (const s of [
      `${P.rank.checkins} answered check-ins`,
      `${P.rank.people} participants`,
      `${P.rank.perPerson} or more`,
      `${P.rank.days} days`,
      `${P.perLead.checkins} answered check-ins from at least ${P.perLead.people} participants`,
      `${P.people.min} to ${P.people.max} people`,
      `${P.weeks.min} to ${P.weeks.max} weeks`,
      `p < ${P.p}`,
      `once ${P.feltFrom} check-ins are in`,
    ]) expect(doc, s).toContain(s)
  })
})
