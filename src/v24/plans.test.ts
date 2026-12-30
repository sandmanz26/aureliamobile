// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { addCheckIn, readJourney } from '../lib/journey'
import { planStartV24 } from './chapter'
import { allPlans, goalOfWords, keptPlans, openPlan, plansWithChats, switchPlan } from './plans'

beforeEach(() => localStorage.clear())

describe('v24 (J533): one plan for each need', () => {
  it('keeps the plan a person was on when a chat opens another need, each with its own check-ins', () => {
    openPlan(planStartV24('sleep', 'Sleep better'))
    addCheckIn(2)
    addCheckIn(4)
    openPlan(planStartV24('calm', 'Feel calmer'))
    expect(readJourney()).toMatchObject({ goal: 'calm', checkIns: [] })
    addCheckIn(3)
    expect(allPlans().map((p) => [p.goal, p.checkIns.length])).toEqual([['calm', 1], ['sleep', 2]])
    expect(keptPlans().map((p) => p.goal)).toEqual(['sleep'])
  })
  it('goes back to a kept plan with its history, and never makes two plans for one need', () => {
    openPlan(planStartV24('sleep', 'Sleep better'))
    addCheckIn(5)
    openPlan(planStartV24('energy', 'More energy'))
    openPlan(planStartV24('sleep', 'Sleep better'))
    expect(readJourney()).toMatchObject({ goal: 'sleep' })
    expect(readJourney()!.checkIns).toHaveLength(1)
    openPlan(planStartV24('sleep', 'Sleep better'))
    expect(allPlans().map((p) => p.goal)).toEqual(['sleep', 'energy'])
    expect(switchPlan('energy')).toMatchObject({ goal: 'energy' })
    expect(allPlans().map((p) => p.goal)).toEqual(['energy', 'sleep'])
    expect(switchPlan('focus')).toBeNull()
  })
  it('reads the need from the person’s own words, the newest first, and falls back to the goal from Welcome', () => {
    expect(goalOfWords(['I can’t sleep well.'], 'calm')).toBe('sleep')
    expect(goalOfWords(['I’m stressed.'], 'sleep')).toBe('calm')
    expect(goalOfWords(['I feel anxious.'], 'sleep')).toBe('regulate')
    expect(goalOfWords(['My mind keeps racing and I feel tense.'], 'sleep')).toBe('regulate')
    expect(goalOfWords(['I can’t focus.'], 'sleep')).toBe('focus')
    expect(goalOfWords(['I have no energy.'], 'sleep')).toBe('energy')
    expect(goalOfWords(['I can’t sleep well.', 'make it longer', 'I’m stressed.'], null)).toBe('calm')
    expect(goalOfWords(['make it longer'], 'sleep')).toBe('sleep')
    expect(goalOfWords([], null)).toBeNull()
  })
  it('J537: shows a need the person only talked about as a plan not started, and writes nothing until it is opened', () => {
    openPlan(planStartV24('sleep', 'Sleep better'))
    const plans = plansWithChats(allPlans(), ['calm', 'sleep', null, 'calm', 'energy'], (g) => planStartV24(g, g))
    expect(plans.map((p) => [p.goal, p.checkIns.length])).toEqual([['sleep', 0], ['calm', 0], ['energy', 0]])
    expect(keptPlans()).toHaveLength(0)
    openPlan(plans[1])
    expect(readJourney()).toMatchObject({ goal: 'calm' })
    expect(keptPlans().map((p) => p.goal)).toEqual(['sleep'])
  })
})
