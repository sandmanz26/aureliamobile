// The Coach Planner, design v7 (U182, J241).
//
// The business owner: "user chooses 3 universal needs (3 StateFlips) .. 3
// sessions in parallel .. I need to see these predictions made by our AKP
// analysis AI brain .. Gameplan is dynamic, as we iterate on it via
// predictions vs actuals (users' feedback)".
//
// Every number comes from the admin's one model through
// admin/data/chapters.ts (`livePlan`, `flipTime`, `sleepTime`): chapters to
// flip from stateFlips.flipNumbers (sleep in full: the 42-chapter plan),
// minutes and listens per causal layer, days at a daily pace, and the re-plan
// after check-ins. What the person supplies is which needs, and their daily
// check-ins, kept in this browser (lib/storage). Pure apart from storage.

import { z } from 'zod'
import { DEFAULT_MINUTES_PER_DAY, SLEEP_FLIP_ID, livePlan, type LivePlan, type Sitting } from '../admin/data/chapters'
import { repetitionForecast, type RepForecast } from '../admin/data/chapterRepetition'
import { flipNumbers, stateFlipById, stateFlips, type StateFlip } from '../admin/data/stateFlips'
import { readJson, writeJson } from './storage'

export const PLANNER_KEY = 'aurelia.planner'
export const MAX_PLANS = 3

/** One colour per plan, in the order they were added. */
export const PLAN_COLOURS = ['#FF881B', '#4285F4', '#2F7A33'] as const

/** Needs offered first in the picker (the rest are a search away). */
export const FEATURED = ['SF-PHY-01', 'SF-EMO-12', 'SF-MEN-01', 'SF-MEN-25', 'SF-REL-11', 'SF-SPI-10']

const PlanEntry = z.object({ flipId: z.string(), startedAt: z.string(), minutesPerDay: z.number().default(DEFAULT_MINUTES_PER_DAY) })
const CheckInEntry = z.object({
  date: z.string(),
  feeling: z.number().min(1).max(5),
  helped: z.record(z.string(), z.boolean()),
  note: z.string().default(''),
})
const PlannerState = z.object({ plans: z.array(PlanEntry).max(MAX_PLANS), checkIns: z.array(CheckInEntry) })

export type PlanEntry = z.infer<typeof PlanEntry>
export type PlannerCheckIn = z.infer<typeof CheckInEntry>
export type PlannerState = z.infer<typeof PlannerState>

const EMPTY: PlannerState = { plans: [], checkIns: [] }

export function readPlanner(): PlannerState {
  return readJson(PLANNER_KEY, PlannerState, EMPTY)
}

export function writePlanner(state: PlannerState): void {
  writeJson(PLANNER_KEY, state)
}

/** Local calendar date, YYYY-MM-DD. */
export function isoDay(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + n)
  return isoDay(d)
}

export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 86_400_000)
}

export function addPlan(state: PlannerState, flipId: string, today = isoDay()): PlannerState {
  if (state.plans.length >= MAX_PLANS || state.plans.some((p) => p.flipId === flipId)) return state
  return { ...state, plans: [...state.plans, { flipId, startedAt: today, minutesPerDay: DEFAULT_MINUTES_PER_DAY }] }
}

export function removePlan(state: PlannerState, flipId: string): PlannerState {
  return { ...state, plans: state.plans.filter((p) => p.flipId !== flipId) }
}

/** Save today's check-in (one a day: a second one replaces it). */
export function saveCheckIn(state: PlannerState, c: PlannerCheckIn): PlannerState {
  return { ...state, checkIns: [...state.checkIns.filter((x) => x.date !== c.date), c].sort((a, b) => a.date.localeCompare(b.date)) }
}

export interface PlanView {
  entry: PlanEntry
  flip: StateFlip
  colour: string
  /** Short name for the card, e.g. "Bad sleep → good sleep". */
  title: string
  live: LivePlan
  /** Day of the plan today, 1 = the day it started. */
  today: number
  /** Check-ins that count for this plan (on or after its start, before today's plan day). */
  checkIns: number
  /** The next first listen, or the next re-listen, to start. */
  next: Sitting | null
  /** Sittings by calendar date (the plan now). */
  byDate: Map<string, Sitting[]>
  /** The forecast with chapter repetition (A76): days to flip and chance beside the linear model, at this plan's minutes a day. */
  repetition: RepForecast
}

/** A StateFlip's chapters to flip in the model; sleep uses the full 42-chapter plan. */
function chaptersOf(f: StateFlip): number {
  return flipNumbers(f).medianChapters
}

export function planView(entry: PlanEntry, index: number, all: PlannerCheckIn[], today = isoDay()): PlanView | null {
  const flip = stateFlipById(entry.flipId)
  if (!flip) return null
  const mine = all.filter((c) => c.date >= entry.startedAt && c.date <= today && c.helped[entry.flipId] !== undefined)
  const live = livePlan(chaptersOf(flip), mine.map((c) => ({ feeling: c.feeling, helped: c.helped[entry.flipId] })), { minutesPerDay: entry.minutesPerDay, sleep: flip.id === SLEEP_FLIP_ID })
  // The plan's days follow its check-ins: day k done = the date of the k-th
  // check-in; the days still to come start today (tomorrow if today is checked in).
  const byDate = new Map<string, Sitting[]>()
  const dayNow = Math.max(1, daysBetween(entry.startedAt, today) + 1)
  const doneToday = mine.some((c) => c.date === today)
  const from = doneToday ? addDays(today, 1) : today
  live.now.schedule.forEach((d, i) => {
    const date = i < mine.length ? mine[i].date : addDays(from, i - mine.length)
    byDate.set(date, [...(byDate.get(date) ?? []), ...d.sittings])
  })
  // Next sitting: the first of the plan day after the check-ins so far.
  const nextDay = live.now.schedule[Math.min(mine.length, live.now.schedule.length - 1)]
  const next = live.chaptersLeft > 0 ? (nextDay?.sittings.find((s) => s.listen === 1) ?? nextDay?.sittings[0] ?? null) : null
  const n = flipNumbers(flip)
  const repetition = repetitionForecast(chaptersOf(flip), n.meanChance, entry.minutesPerDay, flip.id === SLEEP_FLIP_ID)
  return { entry, flip, colour: PLAN_COLOURS[index % PLAN_COLOURS.length], title: flip.title, live, today: dayNow, checkIns: mine.length, next, byDate, repetition }
}

export function plannerViews(state: PlannerState, today = isoDay()): PlanView[] {
  return state.plans.map((p, i) => planView(p, i, state.checkIns, today)).filter((v): v is PlanView => v != null)
}

/** All 125 StateFlips for the picker, featured first. */
export function pickable(): StateFlip[] {
  const all = stateFlips()
  const first = FEATURED.map((id) => all.find((f) => f.id === id)).filter((f): f is StateFlip => f != null)
  return [...first, ...all.filter((f) => !FEATURED.includes(f.id))]
}
