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
  /** J423: asleep from here until `wake` (may wrap midnight). A late reply never lands in this window. */
  bed: Clock
  /** A window when the persona cannot attend to the phone; a reminder inside it is a clash. */
  busy?: { from: Clock; to: Clock; label: string }
}

const t = (h: number, m = 0): Clock => h * 60 + m

/** Our assumption, written for each of the 10 personas from their job and traits. */
export const ROUTINES: Record<string, Routine> = {
  maya: { summary: 'Home from work ~19:30, in bed ~23:30, phone at 07:10', chat: t(21, 10), play: t(23, 15), wake: t(7, 10), reminder: t(21), bed: t(23, 45) },
  tomas: { summary: '16:00 slump at the office, so his chapter is a desk break; up at 06:30', chat: t(15, 45), play: t(16, 0), wake: t(6, 30), reminder: t(16), bed: t(23, 0) },
  siti: { summary: 'Kids to bed 20:30–21:30, her own time after 22:00, up at 05:45', chat: t(22, 5), play: t(22, 40), wake: t(5, 45), reminder: t(21), busy: { from: t(20, 30), to: t(21, 30), label: 'kids’ bedtime' }, bed: t(23, 15) },
  ken: { summary: 'Retired; dinner by 18:30, quiet evenings, in bed ~21:30, up at 06:00', chat: t(19, 0), play: t(21, 30), wake: t(6, 0), reminder: t(21), bed: t(22, 0) },
  lina: { summary: 'Rotating night shifts 19:00–07:30; sleeps after her shift, up ~15:00', chat: t(7, 55), play: t(8, 30), wake: t(15, 0), reminder: t(21), busy: { from: t(19), to: t(7, 30), label: 'night shift' }, bed: t(9, 15) },
  arjun: { summary: 'Codes late, winds down ~23:45, Oura says he wakes at 07:30', chat: t(22, 30), play: t(23, 45), wake: t(7, 30), reminder: t(21), bed: t(0, 20) },
  sofia: { summary: 'Marks papers 20:00–21:30, in bed ~22:30, up at 06:15', chat: t(21, 40), play: t(22, 30), wake: t(6, 15), reminder: t(21), busy: { from: t(20), to: t(21, 30), label: 'marking' }, bed: t(23, 15) },
  budi: { summary: 'Investor calls 20:00–22:00, on the phone until midnight, up at 08:00', chat: t(23, 20), play: t(23, 50), wake: t(8, 0), reminder: t(21), busy: { from: t(20), to: t(22), label: 'investor calls' }, bed: t(0, 40) },
  grace: { summary: 'Low energy after work; sofa from 20:00, in bed ~21:30, up at 07:00', chat: t(20, 5), play: t(21, 30), wake: t(7, 0), reminder: t(21), bed: t(22, 0) },
  hana: { summary: 'Library until 22:00, on her phone late, in bed ~23:50, up at 09:00', chat: t(23, 0), play: t(23, 50), wake: t(9, 0), reminder: t(21), busy: { from: t(18), to: t(22), label: 'library' }, bed: t(0, 30) },
}

const FALLBACK: Routine = { summary: 'Evenings ~21:00, bed ~23:00, up at 07:00', chat: t(21), play: t(23), wake: t(7), reminder: t(21), bed: t(23, 30) }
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

/** J423: the day a chapter was offered (its first attempt), which is when its chat happens. */
export const offerDay = (c: Pick<Chapter, 'play' | 'brain'>) => c.play.attempts[0]?.day ?? c.brain.day

/** True when `at` falls in the persona's sleep (from `bed` to `wake`, which may wrap midnight). */
export function asleep(r: Routine, at: Clock): boolean {
  const m = ((at % 1440) + 1440) % 1440
  return r.bed <= r.wake ? m >= r.bed && m < r.wake : m >= r.bed || m < r.wake
}

const absOf = (day: number, at: Clock) => (day - 1) * 1440 + at
const playDayOf = (c: Chapter) => c.play.attempts[c.play.attempts.length - 1]?.day ?? c.brain.day
/** J423: a played chapter followed on the same day by the next one is that day's early chapter. */
const isEarly = (c: Chapter, next: Chapter) => c.play.ok && offerDay(next) <= playDayOf(c)
const earlyShift = (r: Routine) => -(r.play - r.chat + 40)
/** When a chapter's chat starts: the routine's chat time on the day it was offered, after the day's early chapter. */
function chatStart(p: Pick<Persona, 'id'>, chapters: Chapter[], c: Chapter): number {
  const r = routineOf(p)
  const next = chapters.find((x) => x.n === c.n + 1)
  const first = offerDay(c)
  const early = !!next && isEarly(c, next) && first === playDayOf(c)
  let at = absOf(first, r.chat + jitter(`${p.id}:${c.n}`) + (early ? earlyShift(r) : 0))
  const prev = chapters.find((x) => x.n === c.n - 1)
  if (prev && isEarly(prev, c)) {
    const pd = playDayOf(prev)
    at = Math.max(at, absOf(pd, r.play + jitter(`${p.id}:${prev.n}:play`) + earlyShift(r)) + prev.play.minutes + 25)
    for (const x of prev.reminders) if (reminderDay(x.text) === pd) at = Math.max(at, absOf(pd, reminderTime(x.text) ?? r.reminder) + prev.play.minutes + 25)
  }
  return at
}

/**
 * A time for every step of one chapter, in order. The rules (all our assumption):
 * before-chapter chat from the routine's chat time on the day the chapter was offered, two minutes a message; reminders
 * at the plan's reminder time on the day they say; the chapter at the routine's play slot on the day it was played;
 * the check-in right after it; anything after that (insight, next, a change of plan) the next morning at wake time.
 *
 * J423: every stamp is a real moment, so the phone reads like one person's day:
 * - times run forward only (a step never lands before the step above it) and a time past midnight is the next day;
 * - a late reply before the chapter lands at the latest ten minutes before the chapter's slot;
 * - a late reply after the chapter that would land after bedtime is read the next morning, and the morning messages
 *   come after it;
 * - the chat starts on the day the chapter was offered (its first attempt), not the plan's day;
 * - when the plan gives two chapters on one day, the first of them is that day's early one: its chat and slot move
 *   earlier (by the gap between chat and slot, plus 40 minutes), and what follows it is said that same evening instead
 *   of the next morning, so the second chapter of the day starts after it at the usual time.
 */
export function stampChapter(p: Persona | Pick<Persona, 'id'>, c: Chapter, steps: SimStep[]): Stamp[] {
  const r = routineOf(p)
  const lastTry = c.play.attempts[c.play.attempts.length - 1]
  const first = offerDay(c)
  const playDay = lastTry?.day ?? c.brain.day
  const seed = `${p.id}:${c.n}`
  const out: Stamp[] = []
  const A = (day: number, at: Clock) => (day - 1) * 1440 + at
  const chapters = 'chapters' in p ? p.chapters : []
  const next = chapters.find((x) => x.n === c.n + 1)
  const early = !!next && isEarly(c, next)
  const shift = early ? earlyShift(r) : 0
  const nextChat = next ? chatStart(p, chapters, next) : Infinity
  // `now` is the absolute minute of the newest step; every stamp is max(proposed, now).
  let now = chatStart(p, chapters, c)
  // J438 (every seed, N34): the person's next bedtime after this chapter's chat starts (a night-shift worker chatting in
  // her evening sleeps the next morning, not the morning already gone).
  const nextBed = (() => { let b = A(first, r.bed); while (b <= now) b += 1440; return b })()
  let phase: 'before' | 'after' | 'morning' = 'before'
  const playAt = A(playDay, r.play + jitter(`${seed}:play`) + shift)
  // A late reply before the chapter lands at the latest ten minutes before the slot on the day it was offered.
  const offerPlayAt = A(first, r.play + jitter(`${seed}:play`) + (first === playDay ? shift : 0))
  const morningAt = () => (early ? now : A(playDay + (r.wake < r.play ? 1 : 0), r.wake + jitter(`${seed}:wake`)))
  // Bedtime after the chapter (the routine's bed, the next day when it is past midnight); an early chapter's evening
  // ends before the day's second chapter starts.
  // J438 (every seed, time): an early chapter's evening also ends at the person's own bedtime.
  const bedAt = early ? Math.min(nextChat - 15, A(playDay, r.bed) + (r.bed < r.play ? 1440 : 0)) : A(playDay, r.bed) + (r.bed < r.play ? 1440 : 0)
  const stamp = (x: number, clash?: string): Stamp => {
    now = Math.max(now, x)
    return { day: Math.floor(now / 1440) + 1, at: now % 1440, ...(clash ? { clash } : {}) }
  }
  const toMorning = () => {
    if (phase !== 'morning') { phase = 'morning'; now = Math.max(now, morningAt()) }
  }
  let readyAt: number | null = null
  // J429: a chapter the natural layer ran on carries each reply's own timing (think and typing time, bubbles a minute or
  // so apart); the coach's second bubble is in the same minute as its first. Older files keep the two-minute rhythm.
  const natural = !!c.natural
  const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length
  steps.forEach((s, i) => {
    switch (s.k) {
      case 'reminder': {
        const d = reminderDay(s.text) ?? Math.floor(now / 1440) + 1
        const when = reminderTime(s.text) ?? r.reminder
        out.push(stamp(A(d, when), clashes(r, when) ? r.busy!.label : undefined))
        return
      }
      case 'player':
        // J423: a chapter started with "Ready" on the day it was offered starts right then, not at the routine's slot.
        phase = 'after'
        out.push(stamp(readyAt !== null && playDay === first ? readyAt + 1 : playAt))
        now += s.minutes + 1
        return
      case 'ai':
        if (phase === 'after' && s.e.window === 'After' && s.e.ui !== 'rating' && s.e.ui !== 'say' && !(natural && s.e.ui === 'flip')) toMorning()
        out.push(stamp(now))
        now += natural ? 0 : 2
        return
      case 'steer':
      case 'end':
        toMorning()
        out.push(stamp(now))
        now += 1
        return
      default:
        if (natural && s.k === 'user' && (s.lat !== undefined || s.part)) {
          // J438 (every seed, time): the rest of one message never runs past bedtime (it was typed in one go).
          if (s.part) now = phase === 'after' && now - 1 < bedAt ? Math.min(now + (s.gap ?? 0), Math.max(now - 1, bedAt - 1)) : now + (s.gap ?? 0)
          else {
            // The fastest it could have been typed (at a slow 20 words a minute), so a clamp never makes it instant.
            const floor = now + Math.min(s.lat ?? 1, 1 + (s.kind === 'typed' ? Math.ceil(words(s.text) / 20) : 0))
            const want = now + (s.lat ?? 1)
            if (phase === 'before') now = Math.max(floor, Math.min(want, offerPlayAt - 10))
            else if (phase === 'after') {
              // J438 (every seed, N17/time): the whole message (its later bubbles too) must be typed before bed, or it is
              // sent in the morning.
              let rest = 0
              for (let j = i + 1; j < steps.length; j++) { const x = steps[j]; if (x.k !== 'user' || !x.part) break; rest += Math.ceil(words(x.text) / 40) }
              if (want + rest < bedAt) now = want
              else if (early) now = Math.max(floor, bedAt)
              else { phase = 'morning'; now = Math.max(floor, morningAt() + ((s.lat ?? 0) % 40)) }
            } else now = want
          }
          out.push(stamp(now))
          if ((s.consent || s.text === 'Ready') && !s.part && phase === 'before' && steps[i - 1]?.k === 'ai') {
            const q = steps[i - 1]
            if (q.k === 'ai' && q.e.ui === 'confirm') readyAt = now
          }
          now += 1
          return
        }
        if (s.k === 'user' && s.late) {
          if (phase === 'before') now = Math.max(now, Math.min(now + s.late, offerPlayAt - 10))
          else if (phase === 'after') {
            if (now + s.late < bedAt) now += s.late
            else if (early) now = Math.max(now, bedAt)
            else { phase = 'morning'; now = Math.max(now, morningAt() + (s.late % 40)) }
          } else now += s.late
        }
        out.push(stamp(now))
        // J436 (N34): after a question the person leaves unanswered, the coach waits before its next bubble (the person
        // went quiet; the offer is not sent a minute later). Never later than 5 minutes before their next bedtime (J438).
        if (s.k === 'silent' && s.wait && phase === 'before') {
          now = Math.max(now, Math.min(now + s.wait, nextBed - 5))
        }
        if (s.k === 'user' && phase === 'before' && s.text === 'Ready' && steps[i - 1]?.k === 'ai') {
          const q = steps[i - 1]
          if (q.k === 'ai' && q.e.ui === 'confirm') readyAt = now
        }
        now += s.k === 'user' || s.k === 'build' ? 1 : 0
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
