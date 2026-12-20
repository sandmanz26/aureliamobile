/**
 * Flexible pacing and one gentle reminder a day (U260, J349; What's next
 * feature "Flexible pacing and a gentle reminder"). Pure and deterministic,
 * built on the chapter repetition model (chapterRepetition.ts): its practice
 * days, its plan and its streak tolerance; nothing here changes that model.
 *
 * Modes (ours, labelled):
 *   - standard:    the repetition default (6 days a week, the person's minutes);
 *   - short-track: chapters fit the minutes the person has, from 3 up;
 *   - carer:       4 days a week, any time of day, a missed day folds forward;
 *   - shift:       5 days a week, timed from the shift's end, not the clock.
 * A missed day never shows as failure and never doubles the next day.
 * Reminder: at most one a day, never in quiet hours (22:30–07:30 unless the
 * chosen time is inside them), worded from tonight's chapter, and it stops
 * for a week after two dismissals in a row.
 */
import { applyMissedDays, DEFAULT_REP_MINUTES, practiceDays, repetitionPlan, type RepPlan } from './chapterRepetition'
import { BAD_SCORE } from './stateFlipSleep'

export type PacingMode = 'standard' | 'short-track' | 'carer' | 'shift'
export const PACING_MODES: { id: PacingMode; label: string; line: string; sessionsPerWeek: number }[] = [
  { id: 'standard', label: 'Standard', line: 'Most days, at your time.', sessionsPerWeek: 6 },
  { id: 'short-track', label: 'Short track', line: 'Chapters fit the minutes you have, from 3.', sessionsPerWeek: 6 },
  { id: 'carer', label: 'Carer', line: 'Four days a week, any time; a missed day folds forward.', sessionsPerWeek: 4 },
  { id: 'shift', label: 'Shift work', line: 'Five days a week, timed from the end of your shift.', sessionsPerWeek: 5 },
]
export const modeOf = (id: PacingMode) => PACING_MODES.find((m) => m.id === id)!

export interface PacingInput { mode: PacingMode; minutesPerDay?: number; start?: number; /** The StateFlip's speed (badStates.ts), 1 if left out. */ speed?: number }

export interface Pacing {
  mode: PacingMode
  sessionsPerWeek: number
  /** Weekday indices (0 = Monday) that are practice days. */
  days: number[]
  /** Minutes a sitting never exceeds. */
  maxMinutes: number
  plan: RepPlan
}

/** The pacing plan for a mode, on the repetition model. */
export function pacingPlan(i: PacingInput, baseChance = 0.5): Pacing {
  const m = modeOf(i.mode)
  const minutes = Math.max(3, i.minutesPerDay ?? DEFAULT_REP_MINUTES)
  const plan = repetitionPlan({ start: i.start ?? BAD_SCORE, minutesPerDay: minutes, sessionsPerWeek: m.sessionsPerWeek, speed: i.speed }, baseChance)
  return { mode: i.mode, sessionsPerWeek: m.sessionsPerWeek, days: [...practiceDays(m.sessionsPerWeek)].sort((a, b) => a - b), maxMinutes: minutes, plan }
}

/** A chapter's length in a mode: never more than the minutes set (short track trims to them). */
export function chapterLength(planned: number, mode: PacingMode, minutesPerDay: number): number {
  return mode === 'short-track' || planned > minutesPerDay ? Math.max(3, Math.min(planned, minutesPerDay)) : planned
}

/** What missed days cost on this plan (the repetition model's tolerance), worded without failure. */
export function catchUp(p: Pacing, missed: number[]): { score: number; planned: number; extraDays: number; line: string } {
  const r = applyMissedDays(p.plan, missed)
  return { score: r.score, planned: r.planned, extraDays: r.extraDays, line: missed.length ? 'No catching up needed. We’ll pick up where you left off, at the same length.' : 'On track.' }
}

/* ============================================================ Reminder */

export const QUIET_HOURS = { from: '22:30', to: '07:30' } as const
export const DISMISS_LIMIT = 2
export const PAUSE_DAYS = 7

const toMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
const toHHMM = (min: number) => `${String(Math.floor(((min % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((min % 60) + 60) % 60).padStart(2, '0')}`
const inQuiet = (m: number) => m >= toMin(QUIET_HOURS.from) || m < toMin(QUIET_HOURS.to)

export interface ReminderInput {
  mode: PacingMode
  /** The time the person chose, HH:MM. */
  preferred: string
  /** Shift end time (shift mode), HH:MM. */
  shiftEnd?: string
  /** Today is a practice day. */
  practiceDay: boolean
  /** A reminder was already sent today. */
  sentToday: boolean
  /** Dismissals in a row, and days since the last one. */
  dismissedInRow: number
  daysSinceDismiss: number
  /** Played yesterday (else the reminder uses the after-a-miss wording). */
  playedYesterday: boolean
  chapter: { minutes: number; practice: string }
}

export interface Reminder { send: boolean; at: string | null; text: string | null; why: string }

/** Whether to send today's one reminder, when, and its words. */
export function reminderFor(r: ReminderInput): Reminder {
  if (r.sentToday) return { send: false, at: null, text: null, why: 'At most one reminder a day.' }
  if (!r.practiceDay) return { send: false, at: null, text: null, why: 'Not a practice day in this mode.' }
  if (r.dismissedInRow >= DISMISS_LIMIT && r.daysSinceDismiss < PAUSE_DAYS) return { send: false, at: null, text: null, why: `Dismissed ${DISMISS_LIMIT} times in a row: paused for ${PAUSE_DAYS} days.` }
  let at = toMin(r.preferred)
  if (r.mode === 'shift' && r.shiftEnd) at = toMin(r.shiftEnd) + 90
  const chosenQuiet = inQuiet(toMin(r.preferred))
  if (inQuiet(at) && !(chosenQuiet && r.mode !== 'shift')) at = toMin(QUIET_HOURS.to)
  const text = r.playedYesterday
    ? `Tonight: ${r.chapter.minutes} minutes of ${r.chapter.practice.toLowerCase()}. Ready when you are.`
    : `No catching up needed. ${r.chapter.minutes} minutes of ${r.chapter.practice.toLowerCase()}, whenever suits.`
  return { send: true, at: toHHMM(at), text, why: r.mode === 'shift' ? '90 minutes after the shift ends, outside quiet hours.' : 'At the time you chose.' }
}
