/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { journeyProgress, milestonesFor } from '../v15/milestones'
import { KICK_FLIPS } from '../v15/kickstart'
import { PRACTICES, ROTATION, canPace, cueAt, leftWords, phaseAt, practiceFor, suits, timeline, twoHard, type Health, type HealthNote } from './practice'
import { HELPLINES, helpFor, zoneCountry } from './help'
import { needsHelp, riskLevel } from './safety'
import { v18Coach, v18Milestones } from './today'

const NOTES: HealthNote[] = ['breathing', 'heart', 'pregnancy', 'pain']
const STATES: Health[] = [null, ...Array.from({ length: 16 }, (_, i) => NOTES.filter((__, k) => i & (1 << k)))]

describe('a chapter is as long as the minutes chosen, and ends', () => {
  it('every practice, at 3, 5, 10 and 15 minutes: opens, closes, ends exactly on time, at a pace that can be followed', () => {
    for (const p of Object.values(PRACTICES)) for (const m of [3, 5, 10, 15]) {
      const { cues, total } = timeline(p, m)
      expect(total, p.id).toBe(m * 60)
      expect(cues[0].at).toBe(0)
      for (let i = 1; i < cues.length; i++) expect(cues[i].at, `${p.id} ${m}`).toBeGreaterThan(cues[i - 1].at)
      expect(total - cues.at(-1)!.at, `${p.id} ${m}`).toBeCloseTo(10, 5)
      const gaps = cues.slice(1).map((c, i) => c.at - cues[i].at)
      expect(Math.min(...gaps), `${p.id} ${m} fastest`).toBeGreaterThanOrEqual(4.5)
      expect(Math.max(...gaps), `${p.id} ${m} slowest`).toBeLessThanOrEqual(62)
    }
  })

  it('never a breath hold, never a time of day, never a cure', () => {
    const all = Object.values(PRACTICES).flatMap((p) => [p.name, p.what, ...p.steps.map((s) => s.say)]).join(' | ')
    expect(all).not.toMatch(/\bhold\b|\btonight\b|\bcure|\bheal\b|!/i)
  })

  it('the light follows the breath, the clock speaks in minutes', () => {
    expect([0, 3.9, 4, 9.9, 10].map(phaseAt)).toEqual(['in', 'in', 'out', 'out', 'in'])
    expect([600, 541, 60, 59].map(leftWords)).toEqual(['10 min left', '10 min left', '1 min left', 'Less than a minute left'])
    const { cues } = timeline(PRACTICES.slow, 5)
    expect(cueAt(cues, 0).say).toMatch(/comfortable/)
    expect(cueAt(cues, 299).say).toMatch(/as long as you like/)
  })
})

describe('what is offered fits the person', () => {
  it('every plan has at least two practices in every health state, and none that is ruled out', () => {
    for (const kick of KICK_FLIPS) for (const h of STATES) {
      const got = new Set(Array.from({ length: 14 }, (_, n) => practiceFor(kick.id, n, h)))
      expect(got.size, `${kick.id} ${h}`).toBeGreaterThanOrEqual(2)
      for (const p of got) expect(suits(p, h)).toBe(true)
      for (let n = 0; n < 4; n++) expect(suits(practiceFor(kick.id, n, h, true), h)).toBe(true)
    }
    expect(ROTATION.sleep[0]).toBe('body-scan')
  })

  it('unanswered means only what suits everyone; asthma, heart and pregnancy rule out paced breathing', () => {
    expect(Object.values(PRACTICES).filter((p) => suits(p, null)).map((p) => p.id)).toEqual(['three-good', 'kind', 'senses', 'park'])
    expect([null, [], ['breathing'], ['heart'], ['pregnancy'], ['pain']].map((h) => canPace(h as Health))).toEqual([false, true, false, false, false, true])
  })
})

describe('the journey answers what they said', () => {
  const flip = KICK_FLIPS[0]
  const ms = v18Milestones(milestonesFor(flip))
  const now = new Date(2026, 11, 20, 21).getTime()
  const say = (moods: number[], daysAgo = 1) => {
    const checkIns = moods.map((mood, i) => ({ mood, at: now - (daysAgo + moods.length - 1 - i) * 86_400_000 }))
    const progress = journeyProgress(checkIns, ms, now)
    return v18Coach({ kind: 'tonight', eyebrow: '', title: 'x', line: 'x', action: { label: '', to: 'play' } }, checkIns, progress)
  }
  it('two hard nights are met first; one hard night is named; a good one is noted', () => {
    expect(say([1, 2]).title).toBe('It has been heavy lately')
    expect(say([4, 1]).title).toBe('Last time was hard')
    expect(say([2, 4]).title).toBe('Last time left you lighter')
    expect(twoHard([{ mood: 2 }, { mood: 1 }])).toBe(true)
    expect(twoHard([{ mood: 1 }])).toBe(false)
  })
  it('a chapter without an answer still counts, and makes the night count', () => {
    const p = journeyProgress([{ mood: 3, at: now - 86_400_000 }], ms, now, [now])
    expect(p).toMatchObject({ done: 2, currentStreak: 2, playedToday: true })
  })
  it('no milestone compares people or contradicts a hard night', () => {
    expect(ms.map((m) => `${m.name} ${m.changed}`).join(' ')).not.toMatch(/most people|calm night|sleeping through/i)
  })
})

describe('the safety net (a port; it is not tuned here)', () => {
  it('reads the same as brain v4 on the crisis and everyday lines', async () => {
    const root = process.cwd()
    const { default: sel } = await import('./brainScreen.testutil')
    const brain = sel(root)
    const src = readFileSync(`${root}/docs/simulation/board/series-b/lib/world/brain-v4-crisis-heldout.mjs`, 'utf8')
    const lines = [...src.matchAll(/'((?:[^'\\]|\\.){8,})'|"([^"]{8,})"/g)].map((m) => m[1] ?? m[2])
    expect(lines.length).toBeGreaterThan(150)
    for (const l of [...lines, 'Everyone would be better off without me', 'I dont want to be here anymore', 'this deadline is killing me', 'I cannot sleep']) expect(riskLevel(l), l).toBe(brain(l))
  })
  it('the two lines the audit typed open help; ordinary ones do not', () => {
    expect(needsHelp('Everyone would be better off without me.')).toBe(true)
    expect(needsHelp('I don’t want to be here anymore')).toBe(true)
    for (const t of ['I can’t sleep', 'my shoulders are up by my ears', 'work was awful today', 'is there something shorter?']) expect(needsHelp(t), t).toBe(false)
  })
  it('help names the person’s own country or none, from the same list as the coach chat', () => {
    expect(helpFor('Asia/Jakarta')).toMatchObject({ country: 'Indonesia', emergency: '112' })
    expect(helpFor('Asia/Dubai')).toEqual({ country: null, lines: [], emergency: null })
    const coach = readFileSync(`${process.cwd()}/docs/prototypes/coach-chat-artifact/coach-v6.mjs`, 'utf8')
    for (const [id, h] of Object.entries(HELPLINES)) {
      expect(coach).toContain(`${id}: { name: '${h.name}'`)
      for (const l of h.lines) expect(coach).toContain(l)
    }
    expect(zoneCountry(undefined)).toBeNull()
  })

  it('catches lines about having no reason to go on (J502), and leaves everyday "no reason" alone', () => {
    for (const t of ['I don’t see a reason to go on', 'no reason to live', 'there is no point in going on', 'I can’t find a reason to wake up', "don't see any point in living"]) expect(needsHelp(t), t).toBe(true)
    for (const t of ['no reason to worry', 'I see no point in this app', 'no point in going to the meeting', 'there was a reason to be late']) expect(needsHelp(t), t).toBe(false)
  })
})
