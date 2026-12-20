/**
 * The chapter model, explained (U211, J295): the numbers behind
 * /admin/next/chapters. Everything is read from the live data modules
 * (chapters.ts, sleepChapterPlan.ts, stateFlips.ts); nothing here changes
 * them. The one thing computed here is the repetitions PROPOSAL
 * (docs/research/chapter-repetition-model.md, rules R1–R6), deferred by the
 * product owner and not applied live: `proposalTime()` lays the same
 * chapters and the same listens out under those rules, so today and the
 * proposal compare like for like (same chapters, same minutes, different days).
 */

import {
  chaptersFor,
  chapterMinutes,
  DEFAULT_MINUTES_PER_DAY,
  flipTime,
  listensFor,
  PACING,
  SLEEP_FLIP_ID,
  sleepTime,
  type FlipTime,
  type Sitting,
  type TimeChapter,
  type TimeDay,
} from '../../data/chapters'
import { sleepChapterPlan, type DriverRole } from '../../data/sleepChapterPlan'
import { BAD_SCORE, GOOD_SCORE, LAYER_TEXT, MARKERS, type Layer } from '../../data/stateFlipSleep'
import { flipNumbers, stateFlipById } from '../../data/stateFlips'

/** VOC-1: the proposed word for Mood / Habit / Skill (not "layer", not "stage": Stage is kept for compute stages 1–3). */
export const PHASE_WORD = 'Phase'
export const PHASES: Layer[] = ['mood', 'habit', 'skill']

/* ----------------------------------------------------------- One chapter */

export interface Slot { role: DriverRole; what: string; akps: { id: string; name: string }[] }

export const SLOT_WHAT: Record<DriverRole, string> = {
  Leads: 'The technique the chapter is built on',
  Supports: 'A second technique that backs it up',
  Voice: 'Who speaks, and how',
  Music: 'The sound bed under the voice',
  Image: 'The picture on the screen',
}
const ROLES: DriverRole[] = ['Leads', 'Supports', 'Voice', 'Music', 'Image']

export function chapterAnatomy(n = 7) {
  const c = chaptersFor(SLEEP_FLIP_ID)[n - 1]
  const plan = sleepChapterPlan()[n - 1]
  const slots: Slot[] = ROLES.map((role) => ({ role, what: SLOT_WHAT[role], akps: plan.drivers.filter((d) => d.role === role).map((d) => ({ id: d.id, name: d.name })) }))
  return {
    number: c.number,
    of: chaptersFor(SLEEP_FLIP_ID).length,
    phase: c.causalLayer,
    minutes: c.minutes,
    listens: listensFor(c.causalLayer, c.scoreBefore),
    scoreBefore: c.scoreBefore,
    scoreAfter: c.scoreAfter,
    uplift: c.uplift,
    cost: c.totalCost,
    slots,
    checkIn: { when: c.checkIn.when, questions: MARKERS.map((m) => m.question), signal: c.checkIn.signal },
  }
}

/* ------------------------------------------------------- Phases, chained */

export interface PhaseRow {
  phase: Layer
  name: string
  pace: string
  plain: string
  from: number
  to: number
  chapters: number
  firstChapter: number
  lastChapter: number
  minutesEach: number
  listensEach: string
  aiMinutes: number
  listens: number
  listeningMinutes: number
}

export function phaseChain(t: FlipTime = sleepTime()): PhaseRow[] {
  return PHASES.map((phase) => {
    const rows = t.rows.filter((r) => r.layer === phase)
    const ls = [...new Set(rows.map((r) => r.listens))].sort()
    return {
      phase,
      name: LAYER_TEXT[phase].name,
      pace: LAYER_TEXT[phase].pace,
      plain: LAYER_TEXT[phase].plain,
      from: rows[0]?.scoreBefore ?? 0,
      to: rows[rows.length - 1]?.scoreAfter ?? 0,
      chapters: rows.length,
      firstChapter: rows[0]?.chapter ?? 0,
      lastChapter: rows[rows.length - 1]?.chapter ?? 0,
      minutesEach: chapterMinutes(phase, 2),
      listensEach: ls.join(' or '),
      aiMinutes: t.byLayer[phase].aiMinutes,
      listens: t.byLayer[phase].listens,
      listeningMinutes: t.byLayer[phase].totalMinutes,
    }
  })
}

/* -------------------------------------------- Repetitions proposal (R1–R6) */

export const REP_RULES: { id: string; rule: string; source: string; today: string }[] = [
  { id: 'R1', rule: 'Mood chapters: 1 listen', source: 'Minimum effective dose; CBT-I dose trial (Edinger 2007)', today: 'Same today' },
  { id: 'R2', rule: 'Habit chapters: 2 listens, the second the next day', source: 'Habit formation (Lally 2010)', today: 'Same today' },
  { id: 'R3', rule: 'Skill chapters: 2 listens, 3 from a score of 75; re-listens 1 day, then 3 days apart', source: 'Spaced repetition (Cepeda 2006)', today: 'Today: every re-listen the next day' },
  { id: 'R4', rule: 'One rest day a week (day 7, 14 …)', source: 'MBSR, 6 days a week; Lally 2010', today: 'Today: no rest day' },
  { id: 'R5', rule: 'Week 1 at two thirds of the minutes a day', source: 'Progressive overload', today: 'Today: full minutes from day 1' },
  { id: 'R6', rule: 'Every 4th week at half the minutes a day', source: 'Periodisation and deload (Evans 2019)', today: 'Today: the same every week' },
]

/** Minutes a day the proposal allows on day `d` (0 = rest day). */
export function proposalCap(d: number, perDay: number): number {
  if (d % 7 === 0) return 0
  const week = Math.ceil(d / 7)
  const base = Math.max(3, perDay)
  if (week === 1) return Math.round((base * 2) / 3)
  if (week % 4 === 0) return Math.round(base / 2)
  return base
}

/** Gap in days before the next listen (R2, R3): habit +1; skill +1 then +3. */
const gapAfter = (layer: Layer, listen: number) => (layer === 'skill' && listen >= 2 ? 3 : 1)

/** The same listens as today, laid out under R3–R6. Pure; same fill order as scheduleListens. */
export function scheduleProposal(rows: TimeChapter[], perDay: number = DEFAULT_MINUTES_PER_DAY): TimeDay[] {
  const listensOf = new Map(rows.map((r) => [r.chapter, r.listens]))
  const due: { s: Sitting; from: number }[] = []
  const days: TimeDay[] = []
  let next = 0
  for (let d = 1; (next < rows.length || due.length) && d < 3000; d++) {
    const day: TimeDay = { day: d, sittings: [], minutes: 0 }
    const cap = proposalCap(d, perDay)
    if (cap === 0) {
      days.push(day)
      continue
    }
    const fits = (m: number) => day.sittings.length < PACING.maxPerDay && (day.minutes + m <= cap || day.sittings.length === 0)
    const later: { s: Sitting; from: number }[] = []
    for (let i = 0; i < due.length; ) {
      const q = due[i]
      if (q.from <= d && fits(q.s.minutes)) {
        day.sittings.push(q.s)
        day.minutes += q.s.minutes
        due.splice(i, 1)
        if (q.s.listen < (listensOf.get(q.s.chapter) ?? 1)) later.push({ s: { ...q.s, listen: q.s.listen + 1 }, from: d + gapAfter(q.s.layer, q.s.listen) })
      } else i++
    }
    while (next < rows.length && fits(rows[next].minutes)) {
      const r = rows[next]
      const s: Sitting = { chapter: r.chapter, listen: 1, layer: r.layer, minutes: r.minutes }
      day.sittings.push(s)
      day.minutes += s.minutes
      if (r.listens > 1) later.push({ s: { ...s, listen: 2 }, from: d + 1 })
      next++
    }
    due.push(...later)
    days.push(day)
  }
  return days
}

export interface ModelSide {
  label: string
  chapters: number
  aiMinutes: number
  listens: number
  listeningMinutes: number
  days: number
  restDays: number
  schedule: TimeDay[]
}

const side = (label: string, t: FlipTime, schedule: TimeDay[]): ModelSide => ({
  label,
  chapters: t.chapters,
  aiMinutes: t.aiMinutes,
  listens: t.listens,
  listeningMinutes: schedule.reduce((s, d) => s + d.minutes, 0),
  days: schedule.length,
  restDays: schedule.filter((d) => d.sittings.length === 0).length,
  schedule,
})

/** Today vs the proposal for one score path: same chapters and listens, different days. */
export function compareModels(t: FlipTime = sleepTime()): { today: ModelSide; proposal: ModelSide } {
  return { today: side('Today', t, t.schedule), proposal: side('Repetitions proposal', t, scheduleProposal(t.rows, t.minutesPerDay)) }
}

/* ------------------------------------------------------- Per StateFlip */

export const FLIP_EXAMPLES = ['SF-PHY-01', 'SF-MEN-01', 'SF-EMO-12', 'SF-REL-11', 'SF-SPI-10']

export interface FlipRow { id: string; title: string; who: string; chapters: number; listeningMinutes: number; daysToday: number; daysProposal: number; byPhase: Record<Layer, number> }

export function flipTable(perDay: number = DEFAULT_MINUTES_PER_DAY): FlipRow[] {
  const row = (id: string, title: string, who: string, t: FlipTime): FlipRow => {
    const c = compareModels(t)
    return { id, title, who, chapters: t.chapters, listeningMinutes: t.totalMinutes, daysToday: c.today.days, daysProposal: c.proposal.days, byPhase: { mood: t.byLayer.mood.chapters, habit: t.byLayer.habit.chapters, skill: t.byLayer.skill.chapters } }
  }
  const sleep = stateFlipById(SLEEP_FLIP_ID)
  const out: FlipRow[] = [row(SLEEP_FLIP_ID, sleep?.title ?? 'Sleep', `In full, from the worst start (${BAD_SCORE})`, sleepTime(perDay))]
  for (const id of FLIP_EXAMPLES) {
    const f = stateFlipById(id)
    if (!f) continue
    const n = flipNumbers(f)
    out.push(row(id, f.title, 'The middle person of its group', flipTime(n.medianChapters, perDay)))
  }
  return out
}

export { BAD_SCORE, GOOD_SCORE, DEFAULT_MINUTES_PER_DAY }
