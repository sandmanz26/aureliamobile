import { describe, expect, it } from 'vitest'
import data from './seriesB-iteration1.json'
import type { Persona, SimData } from './simulation'
import { thread } from './simulation'
import { ROUTINES, clashes, dayLabel, gapDays, hhmm, jitter, routineOf, stampChapter, weekday } from './timeline'
import { withBuilds } from './toThread'

const d = data as unknown as SimData
const by = (id: string) => d.personas.find((p) => p.id === id) as Persona

describe('timeline', () => {
  it('has a written routine for every persona', () => {
    for (const p of d.personas) expect(ROUTINES[p.id]?.summary).toBeTruthy()
    expect(routineOf({ id: 'nobody' }).summary).toBeTruthy()
  })

  it('formats clock, weekday and day labels', () => {
    expect(hhmm(7 * 60 + 10)).toBe('07:10')
    expect(hhmm(1440 + 5)).toBe('00:05')
    expect(weekday(1)).toBe('Monday')
    expect(weekday(8)).toBe('Monday')
    expect(dayLabel(3)).toBe('Day 3 · Wed')
    expect(gapDays(2, 5)).toEqual([3, 4])
    expect(gapDays(null, 5)).toEqual([])
  })

  it('jitter is stable and small', () => {
    expect(jitter('maya:1')).toBe(jitter('maya:1'))
    expect(jitter('x')).toBeLessThan(7)
  })

  it('flags Siti’s 21:00 reminder during the kids’ bedtime, not Maya’s', () => {
    expect(clashes(ROUTINES.siti, 21 * 60)).toBe(true)
    expect(clashes(ROUTINES.maya, 21 * 60)).toBe(false)
    expect(clashes(ROUTINES.lina, 3 * 60)).toBe(true) // wraps midnight
  })

  it('stamps every step: evening chat on the day offered, the chapter at the slot (or right after “Ready”) on the day played, reminders on their day', () => {
    const p = by('siti')
    for (const c of p.chapters) {
      const steps = withBuilds(c, thread(p, c))
      const st = stampChapter(p, c, steps)
      expect(st).toHaveLength(steps.length)
      steps.forEach((s, i) => {
        if (s.k === 'player') {
          expect(st[i].day).toBe(c.play.attempts[c.play.attempts.length - 1]?.day ?? c.brain.day)
          // J423: started with “Ready” on the day offered, it plays right after the tap; otherwise at the slot.
          const ready = steps.findIndex((x, k) => k > 0 && x.k === 'user' && x.text === 'Ready' && steps[k - 1].k === 'ai')
          if (ready >= 0 && c.play.attempts.length === 1) expect(st[i].at - st[ready].at).toBe(1)
          else expect(st[i].at - ROUTINES.siti.play).toBeLessThan(7)
        }
        if (s.k === 'reminder') {
          // Series B: the brain can move a reminder, so the time is the one the reminder says it was sent at.
          const m = /sent at (\d\d):(\d\d)/.exec(s.text)
          if (m) expect(st[i].at).toBe(Number(m[1]) * 60 + Number(m[2]))
        }
      })
      // J423: the chat is on the day the chapter was offered (its first attempt), not the plan's day.
      expect(st[0].day).toBe(c.play.attempts[0]?.day ?? c.brain.day)
      // and every stamp runs forward
      for (let k = 1; k < st.length; k++) if (steps[k].k !== 'silent') expect((st[k].day - 1) * 1440 + st[k].at).toBeGreaterThanOrEqual((st[k - 1].day - 1) * 1440 + st[k - 1].at)
    }
  })

  it('puts the insight the next morning for an evening player', () => {
    const p = by('tomas')
    const c = p.chapters.find((x) => x.log.some((e) => e.ui === 'insight' && e.window === 'After'))!
    const steps = withBuilds(c, thread(p, c))
    const st = stampChapter(p, c, steps)
    const i = steps.findIndex((s) => s.k === 'ai' && s.e.ui === 'insight')
    expect(st[i].at - ROUTINES.tomas.wake).toBeGreaterThanOrEqual(0)
    expect(st[i].at - ROUTINES.tomas.wake).toBeLessThan(60)
  })
})

describe('reminder text', () => {
  it('reads the sent time and day the simulation states', async () => {
    const { reminderBody, reminderDay, reminderTime } = await import('./timeline')
    expect(reminderDay('Waiting. (sent at 21:00, day 3)')).toBe(3)
    expect(reminderTime('Waiting. (sent at 21:00, day 3)')).toBe(21 * 60)
    expect(reminderTime('Waiting. (day 3)')).toBeNull()
    expect(reminderBody('Waiting. (sent at 21:00, day 3)')).toBe('Waiting.')
    expect(reminderBody('Waiting. (day 3)')).toBe('Waiting.')
  })
})
