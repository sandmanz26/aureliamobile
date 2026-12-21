import { describe, expect, it } from 'vitest'
import { appSteps, daysOf, mergeTimeline, type AppEvent, type AppRunSample, type ChatMark } from './merged'
import sample from './samples/app-dry.json'
import appMap from '../../../docs/simulation/app-explore/app-map.json'

const S = sample as unknown as AppRunSample
const chat: ChatMark[] = [
  { ch: 1, i: 0, day: 1, at: 20 * 60 + 31, line: 'plan' },
  { ch: 1, i: 1, day: 1, at: 20 * 60 + 31, line: 'question' },
  { ch: 1, i: 2, day: 2, at: 21 * 60, line: 'reminder' },
]
const app: AppEvent[] = [
  { sid: 'x-1-0', day: 1, ms: (20 * 60 + 31) * 60000 + 5000, type: 'open', page: '/home', from: 'habit' },
  { sid: 'x-1-0', day: 1, ms: (20 * 60 + 31) * 60000 + 5000, type: 'view', page: '/home' },
  { sid: 'x-1-0', day: 1, ms: (20 * 60 + 32) * 60000, type: 'tap', page: '/home', label: 'Create', role: 'button', fx: 'changed' },
  { sid: 'x-1-0', day: 1, ms: (20 * 60 + 33) * 60000, type: 'leave', page: '/home' },
]

describe('the merged timeline (J457)', () => {
  it('bridge: with the app layer off it is the chat thread alone, in its own order', () => {
    const m = mergeTimeline([], chat)
    expect(m.map((x) => (x.surface === 'chat' ? `${x.ch}:${x.shown}` : 'app'))).toEqual(['1:1', '1:2', '1:3'])
  })
  it('app first at the same minute; each surface keeps its order; leave is not a step', () => {
    const m = mergeTimeline(app, chat)
    expect(m.map((x) => x.surface)).toEqual(['app', 'app', 'chat', 'chat', 'app', 'chat'])
    expect(appSteps(app).steps.map((s) => s.kind)).toEqual(['open', 'screen', 'tap'])
    expect(daysOf(m)).toEqual([1, 2])
  })
  it('the board sample: every person, every tap on a screen of the app map, every address concrete', () => {
    expect(Object.keys(S.persons)).toHaveLength(10)
    const routes = new Set((appMap as { screens: { pattern: string }[] }).screens.map((s) => s.pattern))
    for (const p of Object.values(S.persons)) {
      const { steps } = appSteps(p.events)
      expect(steps.length).toBeGreaterThan(5)
      for (const s of steps) expect(s.page.includes(':')).toBe(false)
      for (const e of p.events) expect(routes.has(e.page)).toBe(true)
    }
  })
})
