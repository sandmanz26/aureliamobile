// Progress analytics for design v9 (U245; A72 again, made simple).
//
// The business owner's reference: "Great Progress!" with a "+3% since last
// week" pill, one sentence ("you moved from anxious to calm by 35%"), state
// shifts with percentages, a chart of mood faces against chapters (solid past,
// dashed forecast) and "What helped me?". This adds no model. Every number is
// read from the one the admin shows:
//
// - per StateFlip: `livePlan` (admin/data/chapters.ts), the same predictions vs
//   actuals the Coach Planner (v7) uses, with chapters to flip from
//   `flipNumbers` (sleep: the full chapter plan);
// - the forecast: the model's own `trajectory` from the actual score at the
//   person's pace, as `livePlan` re-plans; the band is the same trajectory at
//   that pace × 0.75 and × 1.35 (our assumption, labelled "likely range");
// - what helped: the lead and supporting techniques of the sleep chapters done
//   (`sleepChapterPlan`, the only StateFlip with techniques per chapter).
//
// What the person supplies: their Coach Planner needs and check-ins if they
// have any, else their journey's check-ins (sleep, read by progressModel as
// the journey cover and v6 read them). Without
// either, a fixed example, and the screen says "Example". Pure, deterministic.

import { GOOD_SCORE, chapterMinutes, livePlan, type PlanCheckIn } from '../admin/data/chapters'
import { layerAt } from '../admin/data/stateFlipSleep'
import { sleepChapterPlan } from '../admin/data/sleepChapterPlan'
import { trajectory } from '../admin/data/stateFlipFormulas'
import { flipNumbers, stateFlipById } from '../admin/data/stateFlips'
import { PLAN_COLOURS, isoDay, type PlannerState } from './coachPlanner'
import type { CheckIn } from './journey'
import { progressModel } from './progressModel'

export const SLEEP_ID = 'SF-PHY-01'
/** The likely range around the forecast: the model's path at the person's pace × these (assumption). */
export const BAND = [0.75, 1.35] as const

/** The example, shown until there is a check-in: four needs, the last three check-ins of each this week. */
export const EXAMPLE_FLIPS: { id: string; checkIns: number; session: string }[] = [
  { id: 'SF-EMO-12', checkIns: 8, session: 'ocean-breath' },
  { id: SLEEP_ID, checkIns: 0, session: 'night-rain-sleep' },
  { id: 'SF-MEN-01', checkIns: 6, session: 'quiet-space' },
  { id: 'SF-MEN-25', checkIns: 5, session: 'morning-spark' },
]
export const EXAMPLE_THIS_WEEK = 3
/** The Coach Planner's three colours, and a fourth for the example's fourth need. */
const COLOURS = [...PLAN_COLOURS, '#8E5CD9']
const EXAMPLE_FEELINGS = [3, 4, 3, 4, 4, 5, 4, 4, 3, 4]

export interface FlipProgressV9 {
  id: string
  bad: string
  good: string
  colour: string
  /** Share of the way from start to 85, whole percent. */
  progress: number
  /** Change in that share over the last seven days, whole percent. */
  delta: number
  status: 'new' | 'better' | 'same' | 'worse'
  chaptersDone: number
  /** Chapters to the goal at the forecast pace. */
  totalChapters: number
  start: number
  now: number
  target: number
  /** Score after each chapter done, index 0 = start. */
  past: number[]
  /** Forecast from now (index 0 = now) to the target. */
  forecast: number[]
  low: number[]
  high: number[]
  /** The session that carried it. */
  session: string
  /** One entry per chapter, 1 … the goal chapter (U250). */
  chapters: ChapterV9[]
}

/** One bar of the v9 chapter chart (U250): what the bottom sheet / popover shows. */
export interface ChapterV9 {
  chapter: number
  /** `past`: done; `now`: the last one done; `forecast`: still to come, up to the goal. */
  kind: 'past' | 'now' | 'forecast'
  /** ISO day: the check-in's day; for a forecast, one chapter a day from today (assumption). */
  date: string
  /** Score after the chapter, whole number (forecast: the model's path). */
  score: number
  /** Change from the chapter before, whole number. */
  change: number
  /** The check-in's face, 1–5; null when there is none (forecast, or no check-in for it). */
  mood: number | null
  /** AKPs played (lead, support and the media), only where the StateFlip has a plan per chapter (sleep). */
  practices: { id: string; name: string; role: string }[]
  /** Minutes of the chapter (chapterMinutes, an assumption). */
  minutes: number
  /** Forecast only: the likely range (the model at pace × BAND). */
  range: [number, number] | null
  /** Forecast only: what to do for it. */
  todo: string[]
}

export interface TechniqueV9 {
  id: string
  name: string
  chapters: number
}

export interface ProgressV9 {
  example: boolean
  flips: FlipProgressV9[]
  lead: FlipProgressV9
  heading: string
  sentence: string
  techniques: TechniqueV9[]
}

/** ISO day `n` days after `day` (negative: before). */
function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00`)
  d.setDate(d.getDate() + n)
  const pad = (x: number) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * The per-chapter detail behind the chart: past chapters from the check-ins
 * (their day and face), the forecast from the model's path with its likely
 * range. AKPs per chapter only for sleep (the one StateFlip with a chapter
 * plan); the others carry their session and say so in the UI.
 */
export function chapterDetails(
  f: Omit<FlipProgressV9, 'chapters'>,
  checkIns: { date: string; mood: number | null }[],
  today: string,
): ChapterV9[] {
  const plan = f.id === SLEEP_ID ? sleepChapterPlan() : []
  const out: ChapterV9[] = []
  const done = f.chaptersDone
  const practicesAt = (c: number) =>
    (plan.find((r) => r.chapter === c)?.drivers ?? []).map((d) => ({ id: d.id, name: d.name, role: d.role }))
  for (let c = 1; c <= done; c++) {
    const before = f.past[c - 1] ?? f.start
    const score = f.past[c] ?? f.now
    const ci = checkIns[checkIns.length - done + c - 1]
    out.push({
      chapter: c,
      kind: c === done ? 'now' : 'past',
      date: ci?.date ?? addDays(today, c - done),
      score: Math.round(score),
      change: Math.round(score) - Math.round(before),
      mood: ci?.mood ?? null,
      practices: practicesAt(c),
      minutes: chapterMinutes(layerAt(before), c),
      range: null,
      todo: [],
    })
  }
  for (let k = 1; k < f.forecast.length; k++) {
    const c = done + k
    const before = f.forecast[k - 1]
    const score = Math.min(100, f.forecast[k])
    const minutes = chapterMinutes(layerAt(before), c)
    const practices = practicesAt(c)
    const lead = practices.find((p) => p.role === 'Leads')
    const lo = Math.round(Math.min(100, f.low[Math.min(k, f.low.length - 1)]))
    const hi = Math.round(Math.min(100, f.high[Math.min(k, f.high.length - 1)]))
    out.push({
      chapter: c,
      kind: 'forecast',
      date: addDays(today, k),
      score: Math.round(score),
      change: Math.round(score) - Math.round(before),
      mood: null,
      practices,
      minutes,
      range: [Math.min(lo, hi), Math.max(lo, hi)],
      todo: [`Play chapter ${c} (${minutes} min)`, ...(lead ? [`Practise ${lead.name.charAt(0).toLowerCase()}${lead.name.slice(1)}`] : []), 'Check in after it: how do you feel?'],
    })
  }
  return out
}

const pct = (n: number) => Math.max(0, Math.min(100, Math.round(n * 100)))

function flipProgress(
  id: string,
  colour: string,
  all: PlanCheckIn[],
  earlier: number,
  session: string,
  days: { date: string; mood: number | null }[],
  today: string,
): FlipProgressV9 | null {
  const flip = stateFlipById(id)
  if (!flip) return null
  const chapters = flipNumbers(flip).medianChapters
  const sleep = id === SLEEP_ID
  const live = livePlan(chapters, all, { sleep })
  const before = livePlan(chapters, all.slice(0, earlier), { sleep })
  const start = live.original.start
  const share = (score: number) => (score - start) / Math.max(1, GOOD_SCORE - start)
  const past = live.points.slice(0, live.chaptersDone + 1).map((p, i) => (i === 0 ? start : (p.actual ?? p.predicted)))
  const now = live.actual
  const pace = live.pace
  const forecast = now >= GOOD_SCORE ? [now] : trajectory(now, { speed: pace })
  const low = now >= GOOD_SCORE ? [now] : trajectory(now, { speed: pace * BAND[0] })
  const high = now >= GOOD_SCORE ? [now] : trajectory(now, { speed: pace * BAND[1] })
  return withChapters({
    id,
    bad: flip.bad,
    good: flip.good,
    colour,
    progress: pct(share(now)),
    delta: pct(share(now)) - pct(share(before.actual)),
    status: live.status,
    chaptersDone: live.chaptersDone,
    totalChapters: live.chaptersDone + forecast.length - 1,
    start,
    now,
    target: GOOD_SCORE,
    past,
    forecast,
    low,
    high,
    session,
  }, days, today)
}

function withChapters(f: Omit<FlipProgressV9, 'chapters'>, days: { date: string; mood: number | null }[], today: string): FlipProgressV9 {
  return { ...f, chapters: chapterDetails(f, days, today) }
}

/**
 * Sleep from the journey (and its example), read exactly as the journey cover
 * and v6 read it (lib/progressModel.ts: one check-in = one chapter of the
 * sleep chapter plan, three chapters as the example), so the two never
 * disagree on one screen. The forecast is the model's path from there.
 */
function sleepFromJourney(
  done: number,
  earlier: number,
  colour: string,
  session: string,
  days: { date: string; mood: number | null }[],
  today: string,
): FlipProgressV9 | null {
  const flip = stateFlipById(SLEEP_ID)
  if (!flip) return null
  const m = progressModel(Array.from({ length: done }, (_, i) => ({ at: i, mood: 3 })))
  const before = earlier ? progressModel(Array.from({ length: earlier }, (_, i) => ({ at: i, mood: 3 }))).now : m.start
  const share = (score: number) => pct((score - m.start) / (GOOD_SCORE - m.start))
  const now = m.now
  const forecast = now >= GOOD_SCORE ? [now] : trajectory(now)
  return withChapters({
    id: SLEEP_ID,
    bad: flip.bad,
    good: flip.good,
    colour,
    progress: share(now),
    delta: share(now) - share(before),
    status: 'same',
    chaptersDone: m.chaptersDone,
    totalChapters: m.chaptersDone + forecast.length - 1,
    start: m.start,
    now,
    target: GOOD_SCORE,
    past: m.path.slice(0, m.chaptersDone).concat(now),
    forecast,
    low: now >= GOOD_SCORE ? [now] : trajectory(now, { speed: BAND[0] }),
    high: now >= GOOD_SCORE ? [now] : trajectory(now, { speed: BAND[1] }),
    session,
  }, days, today)
}

function techniques(sleepChapters: number): TechniqueV9[] {
  const m = new Map<string, TechniqueV9>()
  for (const c of sleepChapterPlan().slice(0, sleepChapters))
    for (const d of c.drivers) {
      if (d.role !== 'Leads' && d.role !== 'Supports') continue
      const t = m.get(d.id) ?? { id: d.id, name: d.name, chapters: 0 }
      t.chapters += 1
      m.set(d.id, t)
    }
  return [...m.values()].sort((a, b) => b.chapters - a.chapters || a.name.localeCompare(b.name)).slice(0, 3)
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

function headingOf(lead: FlipProgressV9) {
  if (lead.status === 'worse') return 'A slower week'
  if (lead.delta > 0) return 'Great progress'
  return 'Holding steady'
}

/** ISO day `n` days before `today`. */
function daysBefore(today: string, n: number) {
  const d = new Date(`${today}T00:00:00`)
  d.setDate(d.getDate() - n)
  const pad = (x: number) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * The v9 analytics: the Coach Planner's needs and check-ins when there are any,
 * else the journey's check-ins on sleep, else the example.
 */
export function progressV9(planner: PlannerState, journey: CheckIn[], opts: { now?: number; today?: string; journeySession?: string } = {}): ProgressV9 {
  const nowMs = opts.now ?? Date.now()
  const today = opts.today ?? isoDay(new Date(nowMs))
  const weekStart = daysBefore(today, 6)
  let flips: FlipProgressV9[] = []
  let example = false
  if (planner.plans.length && planner.checkIns.length) {
    flips = planner.plans
      .map((p, i) => {
        const mine = planner.checkIns.filter((c) => c.date >= p.startedAt && c.date <= today && c.helped[p.flipId] !== undefined)
        const all = mine.map((c) => ({ feeling: c.feeling, helped: c.helped[p.flipId] }))
        const earlier = mine.filter((c) => c.date < weekStart).length
        const days = mine.map((c) => ({ date: c.date, mood: c.feeling }))
        return flipProgress(p.flipId, COLOURS[i % COLOURS.length], all, earlier, opts.journeySession ?? 'night-rain-sleep', days, today)
      })
      .filter((f): f is FlipProgressV9 => f != null)
  } else if (journey.length) {
    const earlier = journey.filter((c) => nowMs - c.at > 7 * 24 * 60 * 60_000).length
    const days = journey.map((c) => ({ date: isoDay(new Date(c.at)), mood: c.mood }))
    const f = sleepFromJourney(journey.length, earlier, PLAN_COLOURS[0], opts.journeySession ?? 'night-rain-sleep', days, today)
    flips = f ? [f] : []
  }
  if (!flips.length) {
    example = true
    flips = EXAMPLE_FLIPS.map((e, i) => {
      // Sleep is the journey cover's own example (three chapters), so they agree.
      // Example days: one check-in a day up to today, the example's faces.
      const exampleDays = (n: number) => EXAMPLE_FEELINGS.slice(0, n).map((mood, k) => ({ date: addDays(today, k - n + 1), mood }))
      if (e.id === SLEEP_ID) return sleepFromJourney(0, 0, COLOURS[i % COLOURS.length], e.session, exampleDays(progressModel([]).chaptersDone), today)
      const all = EXAMPLE_FEELINGS.slice(0, e.checkIns).map((feeling) => ({ feeling, helped: true }))
      return flipProgress(e.id, COLOURS[i % COLOURS.length], all, Math.max(0, e.checkIns - EXAMPLE_THIS_WEEK), e.session, exampleDays(e.checkIns), today)
    }).filter((f): f is FlipProgressV9 => f != null)
  }
  flips.sort((a, b) => b.progress - a.progress || a.id.localeCompare(b.id))
  const lead = flips[0]
  const sleep = flips.find((f) => f.id === SLEEP_ID)
  return {
    example,
    flips,
    lead,
    heading: headingOf(lead),
    sentence: `You moved from ${lower(lead.bad)} to ${lower(lead.good)} by ${lead.progress}%.`,
    techniques: sleep ? techniques(sleep.chaptersDone) : [],
  }
}
