import { describe, expect, it } from 'vitest'
import type { CheckIn } from '../lib/journey'
import { findSession } from '../lib/sessions'
import { whatGetsInTheWay, whatWasNoticed, whatWorks, whenItWorks } from './noticed'

const at = (day: number, hour = 12) => new Date(2026, 11, day, hour).getTime()
const ci = (day: number, hour: number, mood: number): CheckIn => ({ at: at(day, hour), mood })
const day = (d: number, helped: boolean | null, mood: number | null = 3) => ({ date: `2026-12-${String(d).padStart(2, '0')}`, mood, helped, note: '' })
const chat = (d: number, play: string) => ({ id: `c${d}`, title: 'x', at: at(d, 22), play, messages: [] })

describe('v13 What Aurelia noticed (U281)', () => {
  it('when: the kindest part of the day, only by comparison, with a reminder for it', () => {
    const list = [ci(1, 22, 5), ci(2, 23, 4), ci(3, 1, 5), ci(4, 8, 2), ci(5, 9, 3)]
    expect(whenItWorks(list)).toMatchObject({ title: 'You settle best after 9 pm', time: '21:00', action: 'Remind me at 9 pm' })
    expect(whenItWorks(list.slice(0, 4))).toBeNull()
    expect(whenItWorks([1, 2, 3, 4, 5].map((d) => ci(d, 22, 5)))).toBeNull()
  })

  it('what: joins "did yesterday’s session help?" with what was made yesterday', () => {
    const chats = [chat(1, 'ocean-breath'), chat(2, 'ocean-breath'), chat(3, 'night-rain-sleep'), chat(4, 'night-rain-sleep')]
    const got = whatWorks([day(2, true), day(3, true), day(4, false), day(5, true)], chats)
    expect(got).toMatchObject({ id: 'what', title: 'Calm sessions help you most', playTo: '/play/ocean-breath' })
    expect(whatWorks([day(2, true), day(3, true)], chats)).toBeNull()
    expect(whatWorks([day(2, null), day(3, null), day(4, null), day(5, null)], chats)).toBeNull()
  })

  it('hard: a weekday clearly below the person’s own usual', () => {
    // 2 and 9 December 2026 are Wednesdays.
    const moods = [[1, 4], [2, 1], [3, 4], [8, 4], [9, 2], [10, 4], [11, 4]].map(([d, mood]) => ({ at: at(d), mood }))
    const got = whatGetsInTheWay(moods)
    expect(got?.title).toBe('Wednesdays are often harder')
    expect(got?.bars.filter((b) => b.on).map((b) => b.name)).toEqual(['Wednesday'])
    expect(whatGetsInTheWay(moods.map((m) => ({ ...m, mood: 4 })))).toBeNull()
  })

  it('example first, then only what is known; every insight has evidence and an action that goes somewhere', () => {
    for (const state of ['active', 'rough'] as const) {
      const got = whatWasNoticed(state, [], [], [])!
      expect(got.example).toBe(true)
      expect(got.insights.map((i) => i.id)).toEqual(['when', 'what', 'hard'])
      for (const i of got.insights) {
        expect(i.bars.every((b) => b.label)).toBe(true)
        expect(i.bars.some((b) => b.on)).toBe(true)
        if (i.id === 'what') expect(findSession(i.playTo.replace('/play/', ''))).toBeTruthy()
        if (i.id === 'hard') expect(i.chatTo).toContain('state=empty')
      }
    }
    expect(whatWasNoticed('first_time', [], [], [])).toBeNull()
    expect(whatWasNoticed('active', [ci(1, 9, 3)], [], [])).toEqual({ insights: [], example: false })
  })
})
