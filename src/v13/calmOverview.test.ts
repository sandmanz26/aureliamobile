import { describe, expect, it } from 'vitest'
import { storyData } from '../lib/journeyStory'
import { progressModel } from '../lib/progressModel'
import { buildCalmOverview, quietTime, sourceNoteText } from './calmOverview'
import { buildProgressV13Model, type ProgressDemoState } from './progressSessions'

function calmFor(state: ProgressDemoState) {
  const model = progressModel([])
  return buildCalmOverview(buildProgressV13Model(model, storyData([], model), [], state))
}

describe('v13 calm Overview copy (U269)', () => {
  it('says quiet time in plain words', () => {
    expect(quietTime(100)).toBe('about 1h 40m')
    expect(quietTime(43)).toBe('about 45m')
    expect(quietTime(120)).toBe('about 2h')
  })

  it.each(['first_time', 'active', 'rough'] as const)('%s: no scores or analytics vocabulary, one next step', (state) => {
    const calm = calmFor(state)
    const words = [calm.greeting, calm.line, ...calm.facts, calm.gentleNote ?? '', calm.next.title, calm.next.cta].join(' ')
    expect(words).not.toMatch(/\bpts\b|synthesi|comfort scale|multi-chapter|\/100|\bW\d\b/i)
    expect(calm.greeting).not.toMatch(/\d/)
    expect(calm.next.cta.length).toBeGreaterThan(0)
  })

  it('draws four weeks to now with a goal, labels example data, and stays gentle on a rough week', () => {
    const active = calmFor('active')
    expect(active.curve.length).toBe(5)
    expect(active.goal).not.toBeNull()
    expect(active.example).toBe(true)
    const rough = calmFor('rough')
    expect(rough.gentleNote).toContain('shorter')
    expect(rough.line).toContain('okay')
    expect(calmFor('first_time').curve).toEqual([])
  })

  it('writes the source note as a sentence', () => {
    expect(
      sourceNoteText({ tone: 'checkin-only', headline: '', detail: '', pausedIds: [], staleIds: [], permissionIds: [] }),
    ).toBe('This is based on your daily check-ins.')
  })
})
