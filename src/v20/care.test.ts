import { describe, expect, it } from 'vitest'
import { KICK_FLIPS } from '../v15/kickstart'
import { journeyProgress, milestonesFor } from '../v15/milestones'
import { PRACTICE_TYPES, scriptOf } from '../v19/brain'
import { NOW, NOW_FOR, NOW_MINUTES, REMINDER_TIMES, askNight, feelingWords, nightsInAWeek, nowPractice, sayTime, thisWeek, v20Milestones, v20Progress } from './care'

/** Design v20 (J506): the rules behind the reminder, right now, the word, the night, the week and the second light. */
const DAY = 86_400_000
const at = (day: number, hour = 22) => new Date(2026, 11, day, hour).getTime()
const sleep = KICK_FLIPS[0]

describe('design v20: care', () => {
  it('offers four reminder times per plan, said the way people say them', () => {
    for (const k of KICK_FLIPS) expect(REMINDER_TIMES[k.id]).toHaveLength(4)
    expect(REMINDER_TIMES.sleep.every((t) => Number(t.slice(0, 2)) >= 21)).toBe(true)
    expect([sayTime('21:30'), sayTime('07:30'), sayTime('12:30'), sayTime('21:00'), sayTime('00:15')]).toEqual(['9:30 pm', '7:30 am', '12:30 pm', '9 pm', '12:15 am'])
  })
  it('right now: every help is a script the brain has, three minutes or less, and stays inside the health notes', () => {
    for (const n of NOW) for (const t of n.types) { expect(PRACTICE_TYPES, t).toContain(t); expect(scriptOf(t)!.minutes[0]).toBeLessThanOrEqual(NOW_MINUTES) }
    for (const k of KICK_FLIPS) expect(NOW_FOR[k.id]).toHaveLength(3)
    expect(nowPractice('tense', [])).toBe('cyclic-sigh')
    // The sigh is a breathing exercise: not with asthma, a heart condition, pregnancy or panic attacks.
    for (const note of ['breathing', 'heart', 'pregnancy', 'panic'] as const) expect(nowPractice('tense', [note])).toBe('pmr')
    // Not answered: only what is fine for everyone.
    expect(nowPractice('tense', null)).toBe('grounding')
    expect(nowPractice('awake', null)).toBe('relaxation')
    for (const n of NOW) for (const h of [null, [], ['breathing', 'heart', 'pregnancy', 'pain', 'mobility', 'panic', 'hearing', 'low-vision']] as const) {
      const t = nowPractice(n.id, h as never)
      expect(t, `${n.id} ${JSON.stringify(h)}`).not.toBeNull()
      if (h) for (const note of h) expect(scriptOf(t!)!.not.includes(note)).toBe(false)
    }
  })
  it('a word after the scale: six that fit the answer, never a diagnosis', () => {
    for (const m of [1, 2, 3, 4, 5]) { const w = feelingWords(m); expect(w).toHaveLength(6); expect(new Set(w).size).toBe(6); expect(w.join(' ')).not.toMatch(/depress|anxi|insomni|disorder|panic/i) }
    expect(feelingWords(1)).toContain('Sad')
    expect(feelingWords(5)).toContain('Calm')
  })
  it('asks about the night once, in the morning after a sleep chapter, and never for another plan', () => {
    const base = { kick: 'sleep' as const, hour: 8, now: at(25, 8), played: [at(24, 22)], answered: [] as number[] }
    expect(askNight(base)).toBe(true)
    expect(askNight({ ...base, hour: 14, now: at(25, 14) })).toBe(false)
    expect(askNight({ ...base, kick: 'stress' })).toBe(false)
    expect(askNight({ ...base, played: [at(23, 22)] })).toBe(false)
    expect(askNight({ ...base, played: [at(25, 1)] })).toBe(true)
    expect(askNight({ ...base, answered: [Math.floor((at(25, 8) - new Date(at(25, 8)).getTimezoneOffset() * 60_000) / DAY)] })).toBe(false)
  })
  it('the second light is three nights in a week: a missed night does not reset it', () => {
    const ms = v20Milestones(milestonesFor(sleep))
    expect(ms[1].name).toBe('Three nights in a week')
    const played = [at(20), at(22), at(24)] // every other night: never two in a row
    const ins = played.map((t) => ({ at: t, mood: 4 }))
    const old = journeyProgress(ins, ms, at(25, 9))
    expect(old.reached).not.toContain('m2')
    const p = v20Progress(old, ms, played, at(25, 9))
    expect(p.reached).toContain('m2')
    const two = v20Progress(journeyProgress(ins.slice(0, 2), ms, at(23, 9)), ms, played.slice(0, 2), at(23, 9))
    expect(two.next).toMatchObject({ milestone: { id: 'm2' }, remaining: '1 more night this week' })
    expect(v20Progress(journeyProgress(ins.slice(0, 1), ms, at(21, 9)), ms, played.slice(0, 1), at(21, 9)).next!.remaining).toBe('2 more nights this week')
    // Two nights, then nothing for two weeks: the count for this week starts again, without a word about a break.
    expect(v20Progress(journeyProgress(ins.slice(0, 2), ms, at(31 + 6, 9)), ms, played.slice(0, 2), at(31 + 6, 9)).next!.remaining).toBe('3 more nights this week')
    expect(nightsInAWeek(played, at(25, 9))).toEqual({ best: 3, thisWeek: 3 })
  })
  it('this week, in words: plain when quiet, the person’s own words, and what helped only when it did twice', () => {
    const now = at(25, 9)
    expect(thisWeek({ now, checkIns: [], unanswered: [], words: [], nights: [], kinds: [] }).lines).toEqual(['A quiet week. The plan is where you left it.'])
    const ins = [{ at: at(20), mood: 4 }, { at: at(22), mood: 2 }, { at: at(24), mood: 5 }, { at: at(1), mood: 5 }]
    const day = (d: number) => Math.floor((at(d, 8) - new Date(at(d, 8)).getTimezoneOffset() * 60_000) / DAY)
    const w = thisWeek({ now, checkIns: ins, unanswered: [at(23)], words: [{ at: at(20), word: 'Calm' }, { at: at(24), word: 'Calm' }, { at: at(22), word: 'Tense' }], nights: [{ day: day(21), night: 3 }, { day: day(23), night: 1 }, { day: day(25), night: 0 }], kinds: [{ at: at(20), type: 'pmr' }, { at: at(24), type: 'pmr' }, { at: at(22), type: 'body-scan' }] })
    expect(w).toMatchObject({ chapters: 4, lighter: 2, answered: 3, words: ['Calm', 'Tense'], nights: { good: 1, okay: 0, rough: 1 }, helped: 'Tense and let go' })
    expect(w.lines).toEqual(['4 chapters in the last seven days, 2 of 3 left you lighter.', 'Nights: 1 good, 1 rough.', 'Your words: calm, tense.', 'Tense and let go left you lighter more than once.'])
  })
})
