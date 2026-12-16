import { describe, expect, it } from 'vitest'
import { storyData } from '../lib/journeyStory'
import { progressModel } from '../lib/progressModel'
import { buildCalmOverview } from '../v13/calmOverview'
import { whatWasNoticed } from '../v13/noticed'
import { buildProgressV13Model, type ProgressDemoState } from '../v13/progressSessions'
import { progressHome } from './progressHome'

const homeOf = (state: ProgressDemoState) => {
  const m = progressModel([])
  return progressHome(buildCalmOverview(buildProgressV13Model(m, storyData([], m), [], state)), whatWasNoticed(state, [], [], []))
}

describe('v14 Progress: one answer, one thing to do (U284)', () => {
  it.each(['first_time', 'active', 'rough'] as const)('%s: a sentence, a step and a reason in under 25 words, with no figures', (state) => {
    const h = homeOf(state)
    const words = `${h.sentence} ${h.title} ${h.why}`
    expect(words.split(' ').length).toBeLessThan(25)
    expect(words).not.toMatch(/\d|%|score/i)
  })
  it('tonight’s reason is what Aurelia noticed', () => {
    expect(homeOf('active').why).toBe('Slow breathing helps you most')
    expect(homeOf('active').minutes).toMatch(/min$/)
    expect(homeOf('first_time').minutes).toBeNull()
  })
})
