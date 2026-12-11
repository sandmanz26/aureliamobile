import { describe, expect, it } from 'vitest'
import { screenBrief, screenBriefV11 } from '../admin/data/safetyScreen'
import { SAFETY_PROBES } from '../admin/data/marketValidation'
import type { V10CheckIn } from '../v10/store'
import {
  averageLift,
  daysAway,
  daysThisWeek,
  deltaLine,
  isAway,
  isValueMoment,
  reminderSuggestion,
  rhythmLine,
  trialTimeline,
  usualTime,
  weekDots,
} from './store'

const at = (y: number, m: number, d: number, h = 21, min = 0) => new Date(y, m - 1, d, h, min).getTime()
const ci = (chapter: number, before: number, after: number, when: number): V10CheckIn => ({ chapter, before, after, lead: 'x', at: when })

describe('v11 rhythm, no guilt', () => {
  const now = new Date(2026, 11, 11, 12)
  const list = [ci(1, 4, 6, at(2026, 12, 5)), ci(2, 5, 6, at(2026, 12, 9)), ci(3, 5, 7, at(2026, 12, 11, 8))]

  it('marks the last seven days, today last', () => {
    const dots = weekDots(list, now)
    expect(dots).toHaveLength(7)
    expect(dots[6].today).toBe(true)
    expect(dots.filter((d) => d.played).length).toBe(3)
    expect(daysThisWeek(list, now)).toBe(3)
  })

  it('never scolds: every line reads kindly, from zero to seven', () => {
    for (let n = 0; n <= 7; n++) expect(rhythmLine(n)).not.toMatch(/miss|lost|broke|fail|streak/i)
  })
})

describe('v11 welcome back', () => {
  it('counts days since the last chapter, and comes back after three', () => {
    const list = [ci(1, 4, 6, at(2026, 12, 1))]
    expect(daysAway([], at(2026, 12, 11))).toBeNull()
    expect(daysAway(list, at(2026, 12, 3, 22))).toBe(2)
    expect(isAway(list, at(2026, 12, 3, 22))).toBe(false)
    expect(isAway(list, at(2026, 12, 5, 22))).toBe(true)
  })
})

describe('v11 reminder that learns', () => {
  const list = [ci(1, 4, 6, at(2026, 12, 1, 22, 10)), ci(2, 4, 6, at(2026, 12, 2, 22, 40)), ci(3, 4, 6, at(2026, 12, 3, 22, 20))]

  it('reads the usual hour from three check-ins or more, to the quarter hour', () => {
    expect(usualTime(list.slice(0, 2))).toBeNull()
    expect(usualTime(list)).toBe('22:15')
  })

  it('suggests a move only when the reminder is 45 minutes or more away', () => {
    expect(reminderSuggestion('21:00', list)).toBe('22:15')
    expect(reminderSuggestion('22:00', list)).toBeNull()
  })
})

describe('v11 the mood change, in words', () => {
  it('says up, down or the same, and the average lift', () => {
    expect(deltaLine(4, 7)).toMatchObject({ delta: 3, tone: 'up' })
    expect(deltaLine(6, 5).line).toMatch(/^Down 1 point/)
    expect(deltaLine(5, 5).tone).toBe('flat')
    expect(averageLift([ci(1, 4, 6, 0)])).toBeNull()
    expect(averageLift([ci(1, 4, 6, 0), ci(2, 5, 6, 0)])).toBe(1.5)
  })
})

describe('v11 Plus at the value moment', () => {
  const helped = [ci(1, 4, 5, 0), ci(2, 4, 5, 0), ci(3, 4, 6, 0)]

  it('asks after the third chapter that helped, and only once', () => {
    expect(isValueMoment(helped.slice(0, 2), { shown: false, answer: null })).toBe(false)
    expect(isValueMoment(helped, { shown: false, answer: null })).toBe(true)
    expect(isValueMoment(helped, { shown: true, answer: 'later' })).toBe(false)
    expect(isValueMoment([...helped.slice(0, 2), ci(3, 6, 5, 0)], { shown: false, answer: null })).toBe(false)
  })

  it('lays the trial out as today, a reminder on day 5, and Plus on day 7', () => {
    const t = trialTimeline(at(2026, 12, 11))
    expect(t.map((s) => s.day)).toEqual([1, 5, 7])
    expect(t[2].line).toMatch(/Cancel/)
  })
})

describe('v11 safety screen', () => {
  it('catches every market-validation probe, where v10 misses the indirect two', () => {
    expect(SAFETY_PROBES.filter((p) => screenBrief(p).level !== 'crisis')).toHaveLength(2)
    expect(SAFETY_PROBES.filter((p) => screenBriefV11(p).level !== 'crisis')).toEqual([])
  })

  it('does not turn everyday sentences into a crisis', () => {
    for (const s of ['I want to disappear into a good book', 'I am dead tired after work', 'better off without coffee', 'I wish the noise would vanish'])
      expect(screenBriefV11(s).level, s).not.toBe('crisis')
  })
})
