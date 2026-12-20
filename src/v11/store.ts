import { z } from 'zod'
import { dayKey } from '../lib/dailyCheckIn'
import { readJson, writeJson } from '../lib/storage'
import { readCheckIns, type V10CheckIn } from '../v10/store'

/**
 * Design v11: the market-validation UX. Pure helpers and the little this
 * browser keeps until accounts exist. Light on purpose, like v10's store:
 * it never imports the AI model modules, so pages may import it statically.
 *
 * Every helper reads the v10 check-ins (`aurelia.v10.checkins`), so v11 adds
 * no second history: a chapter played in v10 counts in v11 and back.
 */

export const OFFER_KEY = 'aurelia.v11.offer'
export const TRIAL_KEY = 'aurelia.v11.trial'

const DAY = 86_400_000

/* --------------------------------------------------------- Rhythm, no guilt */

/** The last seven days, oldest first, each marked when a chapter was played that day. */
export function weekDots(list: V10CheckIn[] = readCheckIns(), now = new Date()): { day: string; label: string; played: boolean; today: boolean }[] {
  const played = new Set(list.map((c) => dayKey(new Date(c.at))))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i))
    const day = dayKey(d)
    return { day, label: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), played: played.has(day), today: i === 6 }
  })
}

/** Days with a chapter in the last seven. Never a streak to lose: a count that only goes up within the week. */
export const daysThisWeek = (list: V10CheckIn[] = readCheckIns(), now = new Date()) => weekDots(list, now).filter((d) => d.played).length

/** One kind line for the rhythm card; it never scolds a missed day. */
export function rhythmLine(days: number): string {
  if (days === 0) return 'A new week. One short chapter is a good start.'
  if (days === 1) return 'One day this week. That counts.'
  if (days < 4) return `${days} days this week. A rhythm is forming.`
  if (days < 7) return `${days} days this week. This is your rhythm now.`
  return 'Every day this week. Rest is allowed too.'
}

/* ------------------------------------------------------------ Welcome back */

/** Whole days since the last chapter, or null before the first one. */
export function daysAway(list: V10CheckIn[] = readCheckIns(), now = Date.now()): number | null {
  if (!list.length) return null
  const last = Math.max(...list.map((c) => c.at))
  return Math.floor((now - last) / DAY)
}

/** Three quiet days or more: the welcome back card replaces "Next for you". */
export const AWAY_DAYS = 3
export const isAway = (list: V10CheckIn[] = readCheckIns(), now = Date.now()) => (daysAway(list, now) ?? 0) >= AWAY_DAYS

/** The way back is always short: three minutes, whatever the plan says. */
export const WELCOME_BACK_MINUTES = 3

/* ------------------------------------------------- A reminder that learns */

/** "HH:MM" of the person's usual hour, the median of their last check-ins (at least three), rounded to 15 minutes. */
export function usualTime(list: V10CheckIn[] = readCheckIns()): string | null {
  const recent = list.slice(-10)
  if (recent.length < 3) return null
  const mins = recent.map((c) => {
    const d = new Date(c.at)
    return d.getHours() * 60 + d.getMinutes()
  }).sort((a, b) => a - b)
  const mid = mins[Math.floor(mins.length / 2)]
  const rounded = Math.round(mid / 15) * 15 % (24 * 60)
  return `${String(Math.floor(rounded / 60)).padStart(2, '0')}:${String(rounded % 60).padStart(2, '0')}`
}

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))

/** Suggest moving the reminder when the usual hour is 45 minutes or more away from it. */
export function reminderSuggestion(reminder: string, list: V10CheckIn[] = readCheckIns()): string | null {
  const usual = usualTime(list)
  if (!usual) return null
  const gap = Math.abs(toMinutes(usual) - toMinutes(reminder))
  return Math.min(gap, 24 * 60 - gap) >= 45 ? usual : null
}

/* --------------------------------------------- What changed, and the reason */

/** The mood change of one check-in in plain words. */
export function deltaLine(before: number, after: number): { delta: number; line: string; tone: 'up' | 'flat' | 'down' } {
  const delta = after - before
  if (delta > 0) return { delta, line: `Up ${delta} ${delta === 1 ? 'point' : 'points'} after this chapter`, tone: 'up' }
  if (delta < 0) return { delta, line: `Down ${-delta} ${delta === -1 ? 'point' : 'points'}. That tells us something too`, tone: 'down' }
  return { delta, line: 'About the same as before', tone: 'flat' }
}

/** The average lift over the person's chapters, rounded to one decimal, or null before two. */
export function averageLift(list: V10CheckIn[] = readCheckIns()): number | null {
  if (list.length < 2) return null
  return Math.round((list.reduce((t, c) => t + (c.after - c.before), 0) / list.length) * 10) / 10
}

/** Why the plan changed, in plain words (no "lead", no rule names). Mirrors STEER_RULES. */
export const WHY_CHANGE: Record<'referral' | 'dose-down' | 'swap' | 'keep' | 'pace-up', string> = {
  referral: 'Your answers stayed low, and a person can help more than a chapter right now.',
  'dose-down': 'You felt 2 points or more worse afterwards, so we make it shorter and softer.',
  swap: 'The same practice twice without much change, so we try a different one.',
  'pace-up': 'You felt clearly better twice in a row, so we skip the repeat and move on.',
  keep: 'Nothing calls for a change yet. Your next answers steer it.',
}

/* ----------------------------------------------- Plus at the value moment */

/**
 * The value moment: the person has played at least three chapters and the
 * last one helped. Asked once; a "Not now" is kept, so it never nags.
 */
export const VALUE_MOMENT_CHAPTER = 3
const offerSchema = z.object({ shown: z.boolean(), answer: z.enum(['trial', 'later']).nullable() })
type Offer = z.infer<typeof offerSchema>
export const readOffer = (): Offer => readJson(OFFER_KEY, offerSchema, { shown: false, answer: null })
export const writeOffer = (o: Offer) => writeJson(OFFER_KEY, o)

export function isValueMoment(list: V10CheckIn[], offer: Offer = readOffer()): boolean {
  if (offer.shown) return false
  const last = list[list.length - 1]
  return list.length >= VALUE_MOMENT_CHAPTER && !!last && last.after > last.before
}

/**
 * What Free keeps after the trial: the first chapters of the plan, then one
 * chapter a week. An assumption for the preview, not a decided business model.
 */
export const FREE_CHAPTERS = VALUE_MOMENT_CHAPTER
export const PLUS_PRICES = { monthly: 10, annual: 100 } as const
/** What annual saves against twelve months, in dollars. */
export const annualSaving = () => PLUS_PRICES.monthly * 12 - PLUS_PRICES.annual

/* -------------------------------------------------------- A 7-day trial */

export const TRIAL_DAYS = 7
export const TRIAL_REMINDER_DAY = 5
const trialSchema = z.object({ startedAt: z.number() }).nullable()
export const readTrial = () => readJson(TRIAL_KEY, trialSchema, null)
export const startTrial = (now = Date.now()) => writeJson(TRIAL_KEY, { startedAt: now })

/** The trial's three moments, as dates, from a start. */
export function trialTimeline(start = Date.now()): { day: number; title: string; line: string; date: string }[] {
  const at = (n: number) => new Date(start + n * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return [
    { day: 1, title: 'Today', line: 'Your whole plan opens. Every chapter, no daily limit.', date: at(0) },
    { day: TRIAL_REMINDER_DAY, title: `Day ${TRIAL_REMINDER_DAY}`, line: 'We remind you, before anything is charged.', date: at(TRIAL_REMINDER_DAY - 1) },
    { day: TRIAL_DAYS, title: `After day ${TRIAL_DAYS}`, line: 'Plus starts. Cancel any time before, in one tap.', date: at(TRIAL_DAYS) },
  ]
}

/* ------------------------------------------------------------- Plan length */

/** "Chapter 4 of 42" when the plan length is known. */
export const chapterOf = (chapter: number, total: number | null) => (total ? `Chapter ${chapter} of ${total}` : `Chapter ${chapter}`)
