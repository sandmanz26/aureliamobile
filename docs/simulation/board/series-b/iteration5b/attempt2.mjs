// Simulation board, Iteration 5th, attempt 2 (J438): the 5th's change (a way back after missed days) plus the chat-engine
// feedback collected from the 4th to 6th runs, pre-registered in ../prereg/J438-5th-attempt-2.md (and .json) before any
// run. What the coach plans and when, in two parts, each acting only through rules that already exist:
//
//   pace     A reminder (or a way back) is never sent inside the person's busy window (routine.busy: Lina's night shift,
//            Siti's kids' bedtime, Sofia's marking, Budi's investor calls, Hana's library); it goes five minutes after it
//            (before it, the same day, for a window past midnight: Lina's shift; amendment 1). Our rules read a reminder in the busy window only for the person whose trait says so (Siti, the
//            persona rule's −0.10 "clash" on the day after a miss); moved out of it, that term no longer applies
//            (CLASH_LIFT, the existing term undone, labelled A-pace in the registry). Everyone else: display only.
//   oneADay  The plan never offers two chapters on one day: a chapter planned for the day the last one was played (or
//            earlier) is offered the next day (NEXT_DAY). No term of the play rule reads the calendar directly; days move
//            which life events and night-shift weeks a chapter meets (A-life, the night-shift week), as our rules are.
//
// Each part has its own switch, so the pre-registered ablations run each alone beside the way back. Words: a reminder that
// moved says its new time; nothing else is said differently.
import * as W from '../iteration5/wayback.mjs'

/** A-pace: the existing −0.10 clash term, undone on a retry day whose reminder moved out of the busy window. */
export const CLASH_LIFT = 0.1
/** One chapter a day: a chapter on the day the last one was played moves this many days on. */
export const NEXT_DAY = 1
/** The minute after a busy window a moved reminder is sent. */
export const AFTER_BUSY = 5
/** What a reminder moved to before a night shift says (natural-conversation skill: C7, C11; no evening or sleep words). */
export const BEFORE_SHIFT = [
  'Before your shift, if you want it.', 'A short one before work, if it suits.', 'Before you head in, if you like.',
  'Something short before the shift, only if you want.', 'Before work, whenever suits.', 'If there’s a minute before your shift.',
]

const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const inBusy = (busy, at) => !!busy && (busy.from <= busy.to ? at >= busy.from && at < busy.to : at >= busy.from || at < busy.to)

/**
 * The hooks of one arm: `pace` and `oneADay` are the two parts; `zeroPace` (the sensitivity reading) moves the reminder but
 * keeps the clash term, so the run shows what the verdict owes to A-pace. Combine with the 5th's way back via `arm2`.
 */
export function hooks({ pace = false, oneADay = false, zeroPace = false } = {}) {
  return {
    start: () => { const moved = new Map(); return {
      oneADay,
      chapterStart({ c, st, chapters }) {
        if (!oneADay) return
        const last = [...chapters].reverse().find((x) => x.play.ok)
        if (!last) return
        const playedOn = last.play.attempts[last.play.attempts.length - 1].day
        const offer = c.day + st.day
        if (offer <= playedOn) { st.day += playedOn - offer + NEXT_DAY; moved.set(c.n, { from: offer, to: c.day + st.day }) }
      },
      attempt({ i, pi, clash, r2, clamp }) {
        if (!pace || zeroPace || i < 1 || !clash) return null
        return { p: r2(clamp(pi + CLASH_LIFT, 0.05, 0.97)), mark: { paced: CLASH_LIFT } }
      },
      end({ rec, routine }) {
        if (moved.has(rec.n)) rec.oneADay = moved.get(rec.n)
        if (!pace) return
        const busy = routine?.busy ?? null
        if (!busy) return
        let n = 0
        const movedDays = new Set()
        for (const r of rec.reminders) {
          const m = /sent at (\d{1,2}):(\d{2}), day (\d+)\)$/.exec(r.text)
          if (!m) continue
          const at = Number(m[1]) * 60 + Number(m[2])
          if (!inBusy(busy, at)) continue
          // Five minutes after the window; for a window past midnight (Lina's night shift), five minutes before it starts,
          // the same day (dated fix, 20 Dec 2026: moving it to the next morning put the chapter on the next day on the
          // phone, before the next chapter's chat; amendment 1 in ../prereg/J438-5th-attempt-2.md).
          const overnight = busy.from > busy.to
          const to = overnight ? (busy.from - AFTER_BUSY + 1440) % 1440 : (busy.to + AFTER_BUSY) % 1440
          const day = Number(m[3])
          r.text = r.text.replace(/\(sent at [\d:]+, day \d+\)$/, `(sent at ${hhmm(to)}, day ${day})`)
          // Words that fit the new hour: before a night shift, not "before you sleep" (a way back keeps its own words).
          if (overnight && r.kind !== 'wayback') r.text = r.text.replace(/^.*?(?=\s*\(sent at)/, BEFORE_SHIFT[(rec.n + n) % BEFORE_SHIFT.length])
          r.paced = { from: hhmm(at), to: hhmm(to), busy: busy.label }
          if (overnight) movedDays.add(day)
          n++
        }
        if (n) rec.paced = n
        // Read of the run (J438, words only, outcome-identical; amendment 2): a chapter played from a reminder moved before
        // a night shift no longer carries "After your shift" in its name; the name drops the time of day ("3 min rest"),
        // true both when it was offered after one shift and when it was played before the next.
        const last = rec.play?.attempts?.[rec.play.attempts.length - 1]
        if (rec.play?.ok && last && movedDays.has(last.day) && typeof rec.label === 'string') rec.label = rec.label.replace(/^After your shift · /, '')
      },
    } },
  }
}

/** Several arms' hooks as one, in order (the way back first): every point calls each; `attempt` chains the chance. */
export function combine(...hs) {
  return {
    start: (ctx) => {
      const ks = hs.filter(Boolean).map((h) => h.start(ctx))
      const all = (name) => ks.filter((k) => k[name])
      return {
        oneADay: ks.some((k) => k.oneADay),
        chapterStart: (a) => { for (const k of all('chapterStart')) k.chapterStart(a) },
        noCallback: (ch) => all('noCallback').some((k) => k.noCallback(ch)),
        facts: (a) => { for (const k of all('facts')) k.facts(a) },
        attempt: (a) => { let pi = a.pi, mark = null; for (const k of all('attempt')) { const r = k.attempt({ ...a, pi }); if (r) { pi = r.p; mark = { ...(mark ?? {}), ...(r.mark ?? {}) } } } return pi === a.pi && !mark ? null : { p: pi, mark: mark ?? {} } },
        end: (a) => { for (const k of all('end')) k.end(a) },
      }
    },
  }
}

/** The arms of this iteration (the control has no hooks). */
export const ARM_HOOKS = {
  control: () => null,
  fifth: () => W.hooks({ wayback: true }),
  attempt2: () => combine(W.hooks({ wayback: true }), hooks({ pace: true, oneADay: true })),
  paceOnly: () => combine(W.hooks({ wayback: true }), hooks({ pace: true })),
  dayOnly: () => combine(W.hooks({ wayback: true }), hooks({ oneADay: true })),
  zeroPace: () => combine(W.hooks({ wayback: true }), hooks({ pace: true, oneADay: true, zeroPace: true })),
}
