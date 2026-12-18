/**
 * Admin → Simulation Board (U294): real time for the replay. The simulation only knows day numbers;
 * the clock times here come from a written daily routine per persona, which is OUR ASSUMPTION (the
 * business owner asked for the chat to read like real life: "Maya gets home around 19:30, then chats
 * to Aurelia"). Nothing here changes a simulated outcome or number: it only places each step that
 * already exists at a deterministic, seeded minute of the day it already has.
 */
import type { Chapter, Persona } from './simulation'
import type { SimStep } from './toThread'

/** Minutes after midnight. */
export type Clock = number

export interface Routine {
  /** One line for the persona header, in plain words. */
  summary: string
  /** Before-chapter chat starts here (the persona's evening window, or their slot). */
  chat: Clock
  /** The chapter plays here (bedtime, or the routine's slot). */
  play: Clock
  /** Morning: when the phone is first picked up. */
  wake: Clock
  /** The reminder time when the simulation does not state one (it does on some: "sent at 21:00"). */
  reminder: Clock
  /** A window when the persona cannot attend to the phone; a reminder inside it is a clash. */
  busy?: { from: Clock; to: Clock; label: string }
}

const t = (h: number, m = 0): Clock => h * 60 + m

/** Our assumption, written for each of the 10 personas from their job and traits. */
export const ROUTINES: Record<string, Routine> = {
  maya: { summary: 'Home from work ~19:30, in bed ~23:30, phone at 07:10', chat: t(21, 10), play: t(23, 15), wake: t(7, 10), reminder: t(21) },
  tomas: { summary: '16:00 slump at the office, so his chapter is a desk break; up at 06:30', chat: t(15, 45), play: t(16, 0), wake: t(6, 30), reminder: t(16) },
  siti: { summary: 'Kids to bed 20:30–21:30, her own time after 22:00, up at 05:45', chat: t(22, 5), play: t(22, 40), wake: t(5, 45), reminder: t(21), busy: { from: t(20, 30), to: t(21, 30), label: 'kids’ bedtime' } },
  ken: { summary: 'Retired; dinner by 18:30, quiet evenings, in bed ~21:30, up at 06:00', chat: t(19, 0), play: t(21, 30), wake: t(6, 0), reminder: t(21) },
  lina: { summary: 'Rotating night shifts 19:00–07:30; sleeps after her shift, up ~15:00', chat: t(7, 55), play: t(8, 30), wake: t(15, 0), reminder: t(21), busy: { from: t(19), to: t(7, 30), label: 'night shift' } },
  arjun: { summary: 'Codes late, winds down ~23:45, Oura says he wakes at 07:30', chat: t(22, 30), play: t(23, 45), wake: t(7, 30), reminder: t(21) },
  sofia: { summary: 'Marks papers 20:00–21:30, in bed ~22:30, up at 06:15', chat: t(21, 40), play: t(22, 30), wake: t(6, 15), reminder: t(21), busy: { from: t(20), to: t(21, 30), label: 'marking' } },
  budi: { summary: 'Investor calls 20:00–22:00, on the phone until midnight, up at 08:00', chat: t(23, 20), play: t(23, 50), wake: t(8, 0), reminder: t(21), busy: { from: t(20), to: t(22), label: 'investor calls' } },
  grace: { summary: 'Low energy after work; sofa from 20:00, in bed ~21:30, up at 07:00', chat: t(20, 5), play: t(21, 30), wake: t(7, 0), reminder: t(21) },
  hana: { summary: 'Library until 22:00, on her phone late, in bed ~23:50, up at 09:00', chat: t(23, 0), play: t(23, 50), wake: t(9, 0), reminder: t(21), busy: { from: t(18), to: t(22), label: 'library' } },
}

const FALLBACK: Routine = { summary: 'Evenings ~21:00, bed ~23:00, up at 07:00', chat: t(21), play: t(23), wake: t(7), reminder: t(21) }
export const routineOf = (p: Pick<Persona, 'id'>): Routine => ROUTINES[p.id] ?? FALLBACK

/** True when a reminder at `at` lands inside the persona's busy window (which may wrap midnight). */
export function clashes(r: Routine, at: Clock): boolean {
  if (!r.busy) return false
  const { from, to } = r.busy
  return from <= to ? at >= from && at < to : at >= from || at < to
}

/** A small, stable jitter (0–6 min) from a string, so times look lived-in but never change between loads. */
export function jitter(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return (h >>> 0) % 7
}

export interface Stamp {
  /** Journey day (1 = the day of chapter 1). */
  day: number
  at: Clock
  /** Set on a reminder that landed in the busy window. */
  clash?: string
}

/** The weekday a journey day falls on. Day 1 is a Monday: our assumption, so the separators read like a calendar. */
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const weekday = (day: number) => WEEKDAYS[(((day - 1) % 7) + 7) % 7]
export const hhmm = (at: Clock) => {
  const m = ((Math.round(at) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
/** "Day 3 · Wed". */
export const dayLabel = (day: number) => `Day ${day} · ${weekday(day).slice(0, 3)}`

/** The day a reminder says it fired on ("… (day 4)" or "… (sent at 21:00, day 4)"), else null. */
export const reminderDay = (text: string) => {
  const m = /day (\d+)\)/.exec(text)
  return m ? Number(m[1]) : null
}
/** The time a reminder says it was sent at ("(sent at 21:00, day 4)"), from the simulation itself; else null. */
export const reminderTime = (text: string): Clock | null => {
  const m = /sent at (\d{1,2}):(\d{2})/.exec(text)
  return m ? Number(m[1]) * 60 + Number(m[2]) : null
}
/** The reminder's words without the bracketed day and time. */
export const reminderBody = (text: string) => text.replace(/\s*\((?:sent at [\d:]+, )?day \d+\)/, '')

/**
 * A time for every step of one chapter, in order. The rules (all our assumption):
 * before-chapter chat from the routine's chat time, two minutes a message; the build just before the
 * chapter is offered; reminders at the plan's reminder time on the day they say; the chapter at the
 * routine's play slot on the day it was played; the check-in right after it; anything after that
 * (insight, next, flip, a change of plan) the next morning at wake time.
 */
export function stampChapter(p: Persona, c: Chapter, steps: SimStep[]): Stamp[] {
  const r = routineOf(p)
  const lastTry = c.play.attempts[c.play.attempts.length - 1]
  const playDay = lastTry?.day ?? c.brain.day
  const seed = `${p.id}:${c.n}`
  const out: Stamp[] = []
  let day = c.brain.day
  let at = r.chat + jitter(seed)
  let phase: 'before' | 'after' | 'morning' = 'before'
  steps.forEach((s) => {
    switch (s.k) {
      case 'reminder': {
        const d = reminderDay(s.text) ?? day
        const when = reminderTime(s.text) ?? r.reminder
        out.push({ day: d, at: when, clash: clashes(r, when) ? r.busy!.label : undefined })
        return
      }
      case 'player':
        day = playDay
        at = r.play + jitter(`${seed}:play`)
        phase = 'after'
        out.push({ day, at })
        at += s.minutes + 1
        return
      case 'ai':
        if (phase === 'after' && s.e.window === 'After' && s.e.ui !== 'rating' && s.e.ui !== 'say') {
          phase = 'morning'
          day = playDay + (r.wake < r.play ? 1 : 0)
          at = r.wake + jitter(`${seed}:wake`)
        }
        out.push({ day, at })
        at += 2
        return
      case 'steer':
      case 'end':
        if (phase !== 'morning') {
          phase = 'morning'
          day = playDay + (r.wake < r.play ? 1 : 0)
          at = r.wake + jitter(`${seed}:wake`)
        }
        out.push({ day, at })
        at += 1
        return
      default:
        // U311: a late reply lands that many minutes later, and what follows waits for it.
        if (s.k === 'user' && s.late) at += s.late
        out.push({ day, at })
        at += s.k === 'user' || s.k === 'build' ? 1 : 0
    }
  })
  return out
}

/** Days between the end of one chapter and the start of the next with nothing played: shown as gaps. */
export function gapDays(prevEnd: number | null, nextStart: number): number[] {
  if (prevEnd == null) return []
  const out: number[] = []
  for (let d = prevEnd + 1; d < nextStart; d++) out.push(d)
  return out
}
