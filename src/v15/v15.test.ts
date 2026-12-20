import { describe, expect, it } from 'vitest'
import { flipChapterPlan } from '../admin/data/flipPlans'
import { PACING_MODES } from '../admin/data/pacing'
import { stateFlipById } from '../admin/data/stateFlips'
import { planLead } from '../brain/appHelpers'
import { findSession } from '../lib/sessions'
import { standInSlug } from '../v10/store'
import { isStalled, pickCoachMoment } from './coach'
import { EVENT_NAMES, coachConversions, featuresUsed, fmtEvent, kickstartFunnel, milestoneFunnel, parseEvent, screenTimes } from './events'
import { DAYS_A_WEEK, KICK_FLIPS, PLAN_SHAPE, flipName, layerOf, whatItTakes } from './kickstart'
import { journeyProgress, milestoneInsight, milestonesFor, unseenMilestones } from './milestones'
import { plainPracticeInline } from './plainNames'
import { SAMPLES, sampleCheckIns } from './store'

const NOW = new Date(2026, 11, 16, 20, 0).getTime()
const day = (d: number, mood = 3) => ({ at: new Date(2026, 11, 16 - d, 22, 0).getTime(), mood })

describe('v15 kickstart: every value matches the AI brain', () => {
  it('names, plan shape, stand-ins and pace', () => {
    for (const k of KICK_FLIPS) {
      const sf = stateFlipById(k.flip)!
      expect(sf.bad.toLowerCase(), k.id).toBe(k.bad)
      expect(sf.good.toLowerCase(), k.id).toBe(k.good)
      const plan = flipChapterPlan(k.flip)
      expect(plan.length, k.id).toBe(k.shape.chapters)
      expect(plan.find((r) => r.reaches === 'X')?.chapter, k.id).toBe(k.shape.x)
      expect(plan.find((r) => r.reaches === 'Y')?.chapter, k.id).toBe(k.shape.y)
      expect(k.slug).toBe(standInSlug(k.flip))
      expect(findSession(k.slug), k.slug).toBeTruthy()
    }
    expect(PACING_MODES.find((m) => m.id === 'standard')!.sessionsPerWeek).toBe(DAYS_A_WEEK)
    expect(KICK_FLIPS.find((k) => k.id === 'sleep')!.shape).toEqual(PLAN_SHAPE)
    expect(whatItTakes(10).line).toBe('About 10 min a night, about 7 weeks')
    expect(whatItTakes(10, KICK_FLIPS.find((k) => k.id === 'stress')!.shape).line).toBe('About 10 min a night, about 4 weeks')
  })

  it('the lead practice and its first alternate per layer are the plan’s own', () => {
    for (const k of KICK_FLIPS) {
      for (const ch of [1, k.shape.x + 1, k.shape.y + 3]) {
        const l = planLead(k.flip, ch)!
        const mine = k.leads[layerOf(ch, k.shape)]
        expect(mine.lead, `${k.id} ch${ch}`).toBe(l.name)
        expect(mine.alternate, `${k.id} ch${ch}`).toBe(l.names[l.alternates[0]])
      }
    }
  })
})

describe('v15 milestones', () => {
  const sleep = KICK_FLIPS[0]
  const ms = milestonesFor(sleep)
  it('five, from the plan, the last one is the StateFlip', () => {
    expect(ms.map((m) => m.name)).toEqual(['First calm night', 'Three nights in a row', 'It feels easier', 'Halfway', 'Arrived'])
    expect(ms.map((m) => m.chapter)).toEqual([1, null, 9, 22, 42])
    expect(ms[4].line).toBe(`${flipName(sleep)}.`)
  })

  it('reaches by chapters and by nights in a row; a gap never takes one back', () => {
    expect(journeyProgress([], ms, NOW)).toMatchObject({ done: 0, reached: [], daysSinceLast: null, next: { remaining: '1 more chapter' } })
    const three = [day(2), day(1), day(0)]
    const p = journeyProgress(three, ms, NOW)
    expect(p).toMatchObject({ done: 3, longestStreak: 3, currentStreak: 3, playedToday: true, reached: ['m1', 'm2'] })
    expect(p.next?.milestone.id).toBe('m3')
    expect(p.next?.remaining).toBe('6 more chapters')
    const gap = journeyProgress([...three.map((c) => ({ ...c, at: c.at - 5 * 86_400_000 })), day(0)], ms, NOW)
    expect(gap.reached).toEqual(['m1', 'm2'])
    expect(gap.currentStreak).toBe(1)
  })

  it('insights read the check-ins, and say Example on sample data', () => {
    expect(milestoneInsight('m1', [day(0, 4)], false)).toBe('After your first chapter you felt pleasant.')
    expect(milestoneInsight('m3', [2, 2, 3, 4, 4, 4].map((m, i) => day(6 - i, m)), true)).toBe('Example: Your evenings moved from unpleasant to pleasant.')
    expect(milestoneInsight('m3', [3, 3, 3, 3].map((m, i) => day(4 - i, m)), false)).toMatch(/held at neutral/)
    expect(unseenMilestones(['m1', 'm2'], ['m1'])).toEqual(['m2'])
  })
})

describe('v15 coach moments', () => {
  const sleep = KICK_FLIPS[0]
  const ms = milestonesFor(sleep)
  const pick = (checkIns: ReturnType<typeof day>[]) => pickCoachMoment({ flip: sleep, checkIns, progress: journeyProgress(checkIns, ms, NOW) })
  it('kickstart until a StateFlip has begun', () => {
    expect(pickCoachMoment({ flip: null, checkIns: [], progress: null }).kind).toBe('kickstart')
  })
  it('missed night first, without guilt', () => {
    const c = pick([day(5), day(4), day(3)])
    expect(c.kind).toBe('missed')
    expect(`${c.title} ${c.line}`).not.toMatch(/miss|broke|lost|streak/i)
  })
  it('stall suggests one change from the plan’s own alternates', () => {
    const checkIns = [3, 3, 4, 3, 3, 2].map((m, i) => day(6 - i, m))
    expect(isStalled(checkIns)).toBe(true)
    const c = pick(checkIns)
    expect(c.kind).toBe('stall')
    // In plain words (J436 / U336): never the catalogue's name.
    expect(c.ask).toContain(plainPracticeInline(sleep.leads.mood.alternate))
    expect(`${c.line} ${c.ask}`).not.toMatch(new RegExp(`${sleep.leads.mood.lead}|${sleep.leads.mood.alternate}`, 'i'))
  })
  it('a quiet celebration after three nights, otherwise why tonight matters', () => {
    expect(pick([day(2), day(1), day(0)]).kind).toBe('streak')
    expect(pick([day(2), day(1)]).kind).toBe('tonight')
    expect(pick([day(0)]).kind).toBe('done')
  })
  it('every review sample shows the moment it is named for', () => {
    const want: Record<string, string> = { first: 'done', tonight: 'tonight', streak: 'streak', missed: 'missed', stall: 'stall', easier: 'streak', halfway: 'streak' }
    for (const s of SAMPLES.filter((x) => x !== 'new')) expect(pick(sampleCheckIns(s, NOW)).kind, s).toBe(want[s])
  })
})

describe('v15 events, in system language', () => {
  it('format and parse; values are cut to safe ids', () => {
    expect(fmtEvent('ms.reached', { flip: 'sleep', m: 2 })).toBe('ms.reached flip=sleep m=2')
    expect(fmtEvent('feat.use', { f: 'I feel awful tonight!' })).toBe('feat.use f=i_feel_awful_tonight_')
    expect(parseEvent('coach.tap c=missed at=create')).toEqual({ name: 'coach.tap', props: { c: 'missed', at: 'create' } })
    expect(parseEvent('hello world')).toBeNull()
    expect(EVENT_NAMES).toContain('scr.time')
  })
  it('funnels count distinct sessions', () => {
    const ev = (sid: string, line: string) => ({ sid, ev: line })
    const events = [
      ev('a', 'kick.open'), ev('a', 'kick.step s=goal v=sleep'), ev('a', 'kick.step s=time v=10'), ev('a', 'kick.begin flip=sleep min=10'), ev('a', 'ch.play n=1 src=kick'),
      ev('b', 'kick.open'), ev('b', 'kick.step s=goal v=stress'),
      ev('a', 'ms.reached flip=sleep m=1'), ev('a', 'coach.shown c=tonight'), ev('a', 'coach.tap c=tonight'), ev('a', 'ch.play n=2 src=coach.tonight'),
      ev('b', 'coach.shown c=tonight'), ev('a', 'scr.time p=/home s=10'), ev('b', 'scr.time p=/home s=30'), ev('a', 'scr.time p=/home s=20'), ev('a', 'feat.use f=ask.dock m=home'),
    ]
    expect(kickstartFunnel(events).map((s) => s.people)).toEqual([2, 2, 1, 1, 1])
    expect(milestoneFunnel(events).map((s) => s.people)).toEqual([1, 1, 0, 0, 0, 0])
    expect(coachConversions(events)).toEqual([{ moment: 'tonight', steps: [expect.objectContaining({ people: 2 }), expect.objectContaining({ people: 1, share: 0.5 }), expect.objectContaining({ people: 1 })] }])
    expect(screenTimes(events)).toEqual([{ page: '/home', views: 3, medianSeconds: 20 }])
    expect(featuresUsed(events)).toEqual([{ feature: 'ask.dock', uses: 1 }])
  })
})
