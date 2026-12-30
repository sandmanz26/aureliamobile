import { describe, expect, it } from 'vitest'
import type { Journey } from '../lib/journey'
import { overallV24 } from './overview'

const plan = (goal: string, moods: number[]): Journey => ({ goal, name: goal, slug: 's', href: '/play/s', checkIns: moods.map((mood, i) => ({ at: i + 1, mood })) })

describe('v24 (J537): Progress speaks for every plan, not for one', () => {
  it('counts the plans and says how many are under way, with no invented figure', () => {
    expect(overallV24([plan('sleep', [])])).toBe('Your path starts here.')
    expect(overallV24([plan('sleep', []), plan('calm', [])])).toBe('2 plans, none started yet.')
    expect(overallV24([plan('sleep', [2, 3]), plan('calm', [])])).toBe('2 plans, 1 under way.')
    expect(overallV24([plan('sleep', [2, 3]), plan('calm', [4]), plan('energy', [3])])).toBe('3 plans, all under way.')
  })
})
