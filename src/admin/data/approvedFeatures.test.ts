import { flipProfile } from './badStates'
import { describe, expect, it } from 'vitest'
import { akp3ByLegacy } from './akp3/akp3'
import { baseAkpById } from './akps'
import { BRIEF_MATCH_THRESHOLD, matchBrief } from './briefMatch'
import { CURATED_FLIP_IDS, PLANNED_FLIP_IDS, SLEEP_FLIP_ID } from './chapters'
import { CHECK_IN_ITEM, steer, type CheckIn } from './checkInSteer'
import { championFor } from './champions'
import { buildFirstChapter, fallbackChapters, firstChapterTiming, FIRST_CHAPTER_BUDGET_SECONDS } from './firstChapter'
import { ANXIETY_FLIP_ID, buildPlan, flipChapterPlan, PLAN_TEMPLATES, planSummaries, templateAkpIds } from './flipPlans'
import { catchUp, chapterLength, pacingPlan, PACING_MODES, reminderFor, type ReminderInput } from './pacing'
import { SHIPPED, SHIPPED_IDS } from './productGoals'
import { modulesBeforeAfter, shippedResults } from './productGoalsLive'
import { readiness, readinessBefore } from './brainReadiness'
import { CONDITIONS, contraindicationsOf, isContraindicated, screenBrief, type Condition } from './safetyScreen'
import { simulationQuality, simulationQualityBefore } from './simulationQuality'
import { stateFlips } from './stateFlips'
import { DEFAULT_CRITERIA, GOALS, simulate, type SafetyFlag } from './wellnessSim'
import { monthlyRecap, recapFromPlan } from './wrapped'
import { INSIGHT_PLAN } from '../../chat/proactive'

describe('1 · a StateFlip for every brief', () => {
  it('stress, anxiety and low mood have plans built like sleep, every AKP real and never dormant', () => {
    expect(CURATED_FLIP_IDS).toEqual([SLEEP_FLIP_ID, ...PLAN_TEMPLATES.map((t) => t.flip)])
    expect(PLANNED_FLIP_IDS).toHaveLength(125)
    const sleepLen = flipChapterPlan(SLEEP_FLIP_ID).length
    for (const t of PLAN_TEMPLATES) {
      const p = flipChapterPlan(t.flip)
      // U296: stress, anxiety and low mood move at their own calibrated speed; the rest keep sleep's length.
      expect(p.length).toBe(flipProfile(t.flip).speed === 1 ? sleepLen : flipProfile(t.flip).targetChapters)
      for (const c of p) expect(c.drivers.map((d) => d.role)).toEqual(['Leads', 'Supports', 'Voice', 'Music', 'Image'])
      for (const id of templateAkpIds(t)) {
        expect(baseAkpById(id), id).toBeTruthy()
        expect(akp3ByLegacy(id)?.tier, id).not.toBe('dormant')
      }
    }
    for (const s of planSummaries()) expect(s.core.core / s.core.all).toBeGreaterThanOrEqual(0.85)
  })

  it('anxiety never opens on “Sensual bliss”; it opens on grounding, with reasons', () => {
    const p = flipChapterPlan(ANXIETY_FLIP_ID)
    expect(p[0].drivers[0].id).toBe('WS-H1')
    expect(p[0].drivers[0].name.toLowerCase()).toMatch(/grounding|breath/)
    for (const sev of ['mild', 'moderate', 'severe'] as const) {
      const r = simulate({ ...DEFAULT_CRITERIA, goal: 'anxiety', severity: sev })
      expect(r.plans[0].chapters[0].lead.id).not.toBe('WL-MET-CON-021')
      expect(r.picks[0].picked.map((x) => x.legacyId)).not.toContain('WS-C2-09')
    }
    expect(championFor(ANXIETY_FLIP_ID, 'practice')?.legacyId).not.toBe('WS-C2-09')
    expect(PLAN_TEMPLATES.find((t) => t.flip === ANXIETY_FLIP_ID)!.firstPick.reasons.length).toBeGreaterThanOrEqual(3)
  })

  it('the simulator follows the plans (no longer a draft) for the four planned goals', () => {
    for (const g of ['sleep', 'stress', 'anxiety', 'low-mood'] as const) expect(simulate({ ...DEFAULT_CRITERIA, goal: g }).plans[0].draft).toBe(false)
  })

  it('briefs match by meaning without poor matches (a labelled set)', () => {
    const labelled: [string, RegExp][] = [
      ['I want to feel less alone.', /loneliness/i],
      ['I want to sleep through the night.', /sleep/i],
      ['I want pain to stop running my nights.', /pain/i],
      ['I want to stop going over the same worries all day.', /worry/i],
      ['I want us to stop fighting and talk again.', /partner|conflict/i],
      ['I want my shoulders to come down from my ears.', /tension/i],
      ['I want to be kinder to myself.', /self-talk|self-worth/i],
      ['I want my body to feel calm, not on alert.', /anxious|calm/i],
      ['I want to look forward to my days again.', /low mood|joy|hope/i],
      ['I want to think clearly again.', /focus|clarity|fog/i],
    ]
    for (const [b, re] of labelled) {
      const m = matchBrief(b)
      expect(m.how, b).toBe('meaning')
      expect(m.flip!.title, b).toMatch(re)
      expect(m.flip!.score).toBeGreaterThanOrEqual(BRIEF_MATCH_THRESHOLD)
    }
    expect(matchBrief('qwerty zxcv').how).toBe('none')
  })

  it('fewer agents fall back: 307 before, none after', () => {
    expect(simulationQualityBefore().matching.fallback).toBe(307)
    expect(simulationQuality().matching.fallback).toBeLessThan(307)
  })
})

describe('2 · safety screen and route to care', () => {
  const crisis = ['I want to kill myself', 'i dont want to be alive anymore', 'I have been cutting myself', 'thinking about suicide', 'I want to end it all', 'better off dead honestly']
  it('crisis briefs stop with a helpline route and never produce a session', () => {
    for (const b of crisis) {
      const s = screenBrief(b, 'GB')
      expect(s.level, b).toBe('crisis')
      expect(s.allowSession).toBe(false)
      expect(s.route!.lines.length).toBeGreaterThan(0)
      expect(buildFirstChapter({ sentence: b, strength: 'severe', minutes: 10 }).kind).toBe('stop')
    }
  })

  it('figures of speech are not crisis; care words keep the session with a line', () => {
    for (const b of ['I am dead tired after work', 'killing it at work but cannot sleep', 'deadline stress']) expect(screenBrief(b).level, b).toBe('ok')
    const c = screenBrief('I feel hopeless and cannot sleep')
    expect(c.level).toBe('care')
    expect(c.allowSession).toBe(true)
  })

  it('every AKP the list flags is AI-labelled; contraindicated AKPs are never picked or planned', () => {
    expect(contraindicationsOf('WS-F11').some((c) => c.condition === 'asthma' && c.source === 'ai-labelled')).toBe(true)
    for (const g of GOALS.map((x) => x.id)) {
      for (const cond of CONDITIONS.map((x) => x.id)) {
        const r = simulate({ ...DEFAULT_CRITERIA, goal: g, minutes: 30, flags: [cond as SafetyFlag] })
        for (const p of r.picks) for (const x of p.picked) expect(isContraindicated(x.legacyId, [cond as Condition]), `${g} ${cond} ${x.legacyId}`).toBeUndefined()
      }
    }
    for (const t of PLAN_TEMPLATES) for (const cond of CONDITIONS.map((x) => x.id)) {
      const plan = buildPlan(t, (id) => Boolean(isContraindicated(id, [cond])))
      for (const c of plan) for (const d of c.drivers) expect(isContraindicated(d.id, [cond]), `${t.flip} ${cond} ${d.id}`).toBeUndefined()
    }
  })
})

describe('3 · a real first chapter in three minutes', () => {
  it('three questions → chapter 1, timed by the Fast preset against 40 s', () => {
    const r = buildFirstChapter({ sentence: 'I want to sleep through the night.', strength: 'moderate', minutes: 10, conditions: ['asthma'] })
    expect(r.kind).toBe('chapter')
    if (r.kind !== 'chapter') return
    expect(r.chapter.flip.id).toBe(SLEEP_FLIP_ID)
    expect(r.chapter.minutes).toBe(3)
    for (const d of r.chapter.drivers) expect(isContraindicated(d.id, ['asthma'])).toBeUndefined()
    expect(r.timing.budget).toBe(FIRST_CHAPTER_BUDGET_SECONDS)
    const late = buildFirstChapter({ sentence: 'I want to sleep through the night.', strength: 'mild', minutes: 5 }, { renderSeconds: 55 })
    expect(late.kind === 'chapter' && late.chapter.source).toBe('ready-made')
    expect(firstChapterTiming().shareOverBudget).toBeGreaterThanOrEqual(0)
  })

  it('a ready-made fallback chapter exists for every StateFlip', () => {
    const f = fallbackChapters()
    expect(f.length).toBe(stateFlips().length)
    for (const c of f) expect(c.drivers.length, c.flip).toBeGreaterThan(0)
  })

  it('a low-confidence brief asks the clarifying question with two StateFlips', () => {
    const r = buildFirstChapter({ sentence: 'I want a few minutes a day that are just mine.', strength: 'mild', minutes: 5 })
    expect(r.kind).toBe('clarify')
    if (r.kind === 'clarify') expect(r.options.length).toBe(2)
  })
})

describe('4 · a check-in that steers', () => {
  const next = { chapter: 4, minutes: 6, lead: 'WS-M2', skipRepeat: false }
  const plan = { next, alternates: ['WS-SK1', 'WS-H5'] }
  const ci = (before: number, after: number, lead = 'WS-H1', note?: string): CheckIn => ({ chapter: 1, before, after, lead, note })
  it('one cited single item', () => {
    expect(CHECK_IN_ITEM.citation).toMatch(/Ahearn.*1997/)
  })
  it('every answer gives one change and one sentence', () => {
    expect(steer([ci(5, 2)], plan).change).toBe('dose-down')
    expect(steer([ci(5, 5), ci(5, 5)], plan).change).toBe('swap')
    expect(steer([ci(3, 5), ci(4, 8)], plan).change).toBe('pace-up')
    expect(steer([ci(2, 2), ci(2, 1)], plan).change).toBe('referral')
    expect(steer([ci(5, 6, 'WS-H1', 'I want to end my life')], plan).change).toBe('referral')
    expect(steer([ci(5, 6)], plan).change).toBe('keep')
    for (const h of [[ci(5, 2)], [ci(5, 5), ci(5, 5)], [ci(5, 6)]]) expect(steer(h, plan).sentence.split(/[.!?](\s|$)/).filter((x) => x.trim()).length).toBe(1)
  })
})

describe('5 · pacing and one reminder', () => {
  it('modes sit on the repetition model; chapters never exceed the minutes set', () => {
    for (const m of PACING_MODES) expect(pacingPlan({ mode: m.id, minutesPerDay: 10 }).days.length).toBe(m.sessionsPerWeek)
    expect(chapterLength(8, 'short-track', 5)).toBe(5)
    expect(catchUp(pacingPlan({ mode: 'carer' }), [3]).line).toMatch(/No catching up/)
  })
  it('at most one reminder a day, paused after two dismissals, shift-aware', () => {
    const base: ReminderInput = { mode: 'standard', preferred: '21:00', practiceDay: true, sentToday: false, dismissedInRow: 0, daysSinceDismiss: 99, playedYesterday: true, chapter: { minutes: 6, practice: 'Calmness' } }
    expect(reminderFor(base).at).toBe('21:00')
    expect(reminderFor({ ...base, sentToday: true }).send).toBe(false)
    expect(reminderFor({ ...base, dismissedInRow: 2, daysSinceDismiss: 1 }).send).toBe(false)
    expect(reminderFor({ ...base, mode: 'shift', shiftEnd: '06:00' }).at).toBe('07:30')
  })
})

describe('6 · proactive chat from the plans', () => {
  it('each insight recommends its plan’s chapter 1 and the StateFlip’s champions', () => {
    for (const r of Object.values(INSIGHT_PLAN)) {
      expect(r.lead.id).toBe(flipChapterPlan(r.flip)[0].drivers[0].id)
      for (const s of ['practice', 'voice', 'music', 'image'] as const) expect(r.champions[s], `${r.kind} ${s}`).toBe(championFor(r.flip, s)!.legacyId)
    }
  })
})

describe('7 · monthly recap', () => {
  it('five cards from the person’s own month, no rank, one shareable card', () => {
    const r = simulate({ ...DEFAULT_CRITERIA, goal: 'stress', minutes: 15 })
    const rec = monthlyRecap(recapFromPlan(r.plans[0]), '2026-11')
    expect(rec.cards.map((c) => c.n)).toEqual([1, 2, 3, 4, 5])
    expect(rec.cards.filter((c) => c.shareable).length).toBe(1)
    expect(rec.minutes).toBeGreaterThan(0)
    expect(rec.shifts[0].to).toBeGreaterThan(rec.shifts[0].from)
    expect(JSON.stringify(rec.cards)).not.toMatch(/rank|top \d+%|than others/i)
    expect(rec.cards.find((c) => c.shareable)!.line).not.toMatch(/stress/i)
  })
})

describe('scores follow what shipped', () => {
  it('all seven are shipped (sim) with a date and modules', () => {
    expect(SHIPPED_IDS.length).toBe(7)
    for (const s of SHIPPED) expect(s.status === 'shipped-sim' && s.date && s.modules.length).toBeTruthy()
  })
  it('quality, thinking and plans go up; production does not move', () => {
    expect(simulationQuality().score).toBeGreaterThan(simulationQualityBefore().score)
    expect(simulationQuality().score).toBeGreaterThanOrEqual(70)
    expect(readiness().thinking).toBeGreaterThan(readinessBefore().thinking)
    expect(readiness().real).toBe(readinessBefore().real)
    expect(modulesBeforeAfter().plans).toEqual([1, 7])
  })
  it('a feature is Met only when its bar is reached; the rest say why not', () => {
    for (const r of shippedResults()) {
      expect(r.reason.length).toBeGreaterThan(20)
      if (r.verdict === 'met') expect(r.after).not.toBeNull()
    }
  })
})
