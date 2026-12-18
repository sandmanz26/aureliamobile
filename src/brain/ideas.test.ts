import { describe, expect, it } from 'vitest'
import { emptyKinds, mergeInputs, proposeIdeas, reasoningPlan, RULES, type IdeaInput } from './ideas'

const base = (): IdeaInput => ({ id: 'x', name: 'X', kinds: emptyKinds(), insights: { fired: 0, shown: 0, chapters: [] }, moodDown: { n: 0, score: 0, chapters: [] }, paused: false })

describe('the AI’s own ideas (U307 Stage B)', () => {
  it('proposes nothing when there is no repeated gap', () => {
    expect(proposeIdeas(base())).toEqual([])
  })
  it('turns a gap into a proposal with evidence and an expectation', () => {
    const x = base()
    x.kinds['reply-typed'] = { n: 5, yes: 1, score: -2.5, chapters: [1, 3] }
    const [i] = proposeIdeas(x)
    expect(i.rule).toBe('typed-silence')
    expect(i.evidence).toEqual({ metric: '1/5 typed answered (20%)', chapters: [1, 3], score: -2.5 })
    expect(i.expect).toMatch(/expectation/)
    expect(i.review).toBeNull()
  })
  it('flags anything touching the practice, dose or safety for a person to review', () => {
    const x = base()
    x.kinds.play = { n: 4, yes: 1, score: -6, chapters: [2] }
    x.moodDown = { n: 3, score: -3, chapters: [4, 5, 6] }
    x.paused = true
    const ideas = proposeIdeas(x)
    expect(ideas.map((i) => i.rule)).toEqual(['skipped-plays', 'mood-falling', 'referral-noise'])
    for (const i of ideas) expect(i.review).not.toBeNull()
    expect(ideas.find((i) => i.rule === 'referral-noise')!.review!.who).toBe('Clinical lead')
  })
  it('keeps at most three, most negative first, and is deterministic', () => {
    const x = base()
    x.kinds['reply-typed'] = { n: 5, yes: 0, score: -1, chapters: [] }
    x.kinds['reply-chips'] = { n: 6, yes: 1, score: -4, chapters: [] }
    x.kinds.suggestion = { n: 4, yes: 0, score: -0.5, chapters: [] }
    x.insights = { fired: 6, shown: 1, chapters: [] }
    expect(proposeIdeas(x).map((i) => i.rule)).toEqual(['chips-silence', 'typed-silence', 'sheet-unused'])
    expect(proposeIdeas(x)).toEqual(proposeIdeas(x))
    expect(RULES.every((r) => r.threshold.length > 0)).toBe(true)
  })
  it('merges people for the overall list', () => {
    const a = base(), b = base()
    a.kinds.play = { n: 2, yes: 1, score: -1, chapters: [1] }
    b.kinds.play = { n: 2, yes: 0, score: -2, chapters: [1] }
    expect(mergeInputs([a, b]).kinds.play).toEqual({ n: 4, yes: 1, score: -3, chapters: [] })
  })
})

describe('better reasoning plans (U309)', () => {
  it('every rule hands its idea to an agent with now → next, a signal to watch, a test, and the review gate', () => {
    const x = base()
    x.kinds['reply-typed'] = { n: 5, yes: 1, score: -2.5, chapters: [1, 3] }
    x.moodDown = { n: 4, score: -3, chapters: [2, 4, 6, 8] }
    x.paused = true
    const ideas = proposeIdeas(x, 9)
    expect(ideas.length).toBeGreaterThanOrEqual(3)
    for (const i of ideas) {
      const p = reasoningPlan(i)
      expect(p.agent).toBeTruthy()
      expect(p.now).not.toBe(p.next)
      expect(p.watch).toBeTruthy()
      expect(p.gate === null).toBe(i.review === null)
    }
    expect(reasoningPlan(ideas.find((i) => i.rule === 'referral-noise')!).agent).toBe('Safety & Scope')
    for (const r of RULES) expect(reasoningPlan({ ...ideas[0], rule: r.id }).rule).toBe(r.id)
  })
})
