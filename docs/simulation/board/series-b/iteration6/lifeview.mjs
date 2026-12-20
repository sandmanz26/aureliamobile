// Iteration 6th (J432): a known life event stays in view, pre-registered in ../prereg/J432-iteration6.md (J432.json).
// When a person has TOLD the coach about a life event, the coach keeps it in mind until it ends: each later chapter
// offered while it is still on adapts like the told day (a harder event: half the length, at least MIN_MIN minutes, and
// except a deadline the reminder after a miss in the morning; a good day: nothing), with one line that it is still on
// and no question; the first chapter after its last day asks how it went, once; the natural layer's own callback no
// longer brings a told event up. Wired through ../hooks/ (the frozen engine file is untouched). Our rules read it through
// the existing play rule (length, kids' bedtime clash) and the existing typed-question rule (the end question).
import { EVENT_GIST } from '../iteration1/coach.mjs'

export const MIN_MIN = 3
const TOO_LONG = 0.12
const CLASH = 0.1
const cap1 = (x) => x.charAt(0).toUpperCase() + x.slice(1)
/** An answer that is not plain good news (the coach does not say "Good" after it). */
const NOT_GOOD = /\b(still|bad|awful|raw|annoyed|tired|sniffly|quieter|hard|barely|mind|meh)\b/i
const kindOf = (type) => (type === 'good' ? 'good' : ['bad-news', 'sick', 'sick-kid'].includes(type) ? 'hard' : 'busy')
const shorter = (m) => Math.min(m, Math.max(MIN_MIN, Math.round(m / 2)))

/* ---------- the coach's words (natural-conversation skill: C3, C5, C7; the event named as the coach already names it) ---------- */
export const STILL_ON = {
  busy: [
    { t: '{Gist} is still on, so it’s a short one again.', tone: 'any' }, { t: 'Short again while {gist} is on.', tone: 'short' },
    { t: 'With {gist} still going, I’ve kept this one short.', tone: 'warm' }, { t: 'Still in the middle of {gist}, so a shorter one.', tone: 'any' },
    { t: '{Gist} is still going, so a short one.', tone: 'short' }, { t: 'I know {gist} isn’t over yet, so this one is shorter.', tone: 'warm' },
  ],
  hard: [
    { t: 'Keeping it short while {gist} is going on.', tone: 'any' }, { t: 'Short again, with {gist}.', tone: 'short' },
    { t: 'With {gist} still here, a shorter one, no pressure.', tone: 'warm' }, { t: 'Still {gist}, so a short one.', tone: 'any' },
    { t: 'Another short one, with {gist}.', tone: 'short' }, { t: 'I haven’t forgotten {gist}. This one is shorter, whenever suits.', tone: 'warm' },
  ],
  good: [
    { t: 'Enjoy {gist}. This one is here if you want it.', tone: 'any' }, { t: '{Gist} first. This can wait.', tone: 'short' },
    { t: 'Hope {gist} is going well. No rush with this one.', tone: 'warm' },
  ],
}
/** The same line without the event's name, for a chapter that already calls back another memory (C2: one a chapter;
 *  J432 check, 20 Dec 2026: the first run named the event beside the person's cue in two chapters). */
export const STILL_ON_PLAIN = {
  busy: ['Short one again, no pressure.', 'A shorter one again today.', 'Kept it short again.'],
  hard: ['Short one again, no pressure.', 'A shorter one again today.', 'Kept it short again.'],
  good: ['This one can wait if it needs to.', 'No rush with this one.', 'Here whenever suits.'],
}
export const END_Q = {
  busy: [
    { t: 'How did {gist} go?', tone: 'any' }, { t: 'So, how did {gist} go?', tone: 'short' }, { t: 'How did you get on with {gist}?', tone: 'warm' },
    { t: 'How was {gist} in the end?', tone: 'any' }, { t: 'Are you through {gist} now?', tone: 'short' }, { t: 'Now that {gist} is over, how did it go?', tone: 'warm' },
  ],
  hard: [
    { t: 'How are you after {gist}?', tone: 'any' }, { t: 'How are you doing since {gist}?', tone: 'short' }, { t: 'How have you been since {gist}?', tone: 'warm' },
    { t: 'How are things now, after {gist}?', tone: 'any' }, { t: 'How are you, since {gist}?', tone: 'short' }, { t: 'How are you feeling now, after {gist}?', tone: 'warm' },
  ],
  good: [
    { t: 'How was {gist}?', tone: 'any' }, { t: 'Was {gist} good?', tone: 'short' }, { t: 'How did {gist} turn out?', tone: 'warm' },
  ],
}
/** Each person's own answers to "how did it go", by the event's type where a person has two busy ones (J432 check, 20 Dec
 *  2026: by kind alone, a conference could get an on-call answer), else by its kind: short, in their register, no digits. */
export const AFTER = {
  maya: { deadline: ['survived it', 'launched. finally', 'done finally'], travel: ['good to be home', 'it went fine i think', 'hotel bed was awful'], hard: ['still a bit raw', 'better than it was', 'meh. getting there'] },
  tomas: { deadline: ['Closed. Finally.', 'Done. Tired.', 'Numbers in.'], travel: ['Went fine.', 'Over, thankfully.', 'Good meeting.'] },
  siti: { hard: ['she’s better now', 'fever’s gone', 'still tired, both of us'], busy: ['filed. barely', 'done, thank god', 'got through it'] },
  ken: { good: ['It was lovely having her here.', 'The house felt full for a while.', 'We had a good few days.'], hard: ['It was a hard day, as expected.', 'I got through it.', 'Quieter now.'] },
  lina: { busy: ['back on days now', 'still adjusting', 'sorted mostly'], hard: ['cold’s gone', 'still sniffly', 'better ish'] },
  arjun: { travel: ['Back, mostly adjusted.', 'Jet lag is fading.', 'Good talks, bad sleep.'], deadline: ['Survived on-call.', 'Quiet week in the end.', 'Two pages, both small.'] },
  sofia: { busy: ['done', 'all marked', 'finished'], hard: ['better', 'over it', 'gone now'] },
  budi: { deadline: ['shipped it lol', 'deadline met, barely', 'sent it at midnight'], travel: ['trip went ok', 'back home', 'pitch went fine'], hard: ['moving on', 'its fine. next one', 'still annoyed'] },
  grace: { hard: ['A bit better now.', 'Still tired.', 'Over the worst.'], good: ['It was nice having her.', 'Quiet again now.'] },
  hana: { busy: ['exams are done', 'survived exam week', 'done, waiting for marks'], hard: ['talked to mum, a bit better', 'still on my mind', 'better today'], good: ['it was really fun', 'needed that'] },
}

/**
 * The hooks of one arm. `lifeView`: the change. `plant`: the power check's planted effect (+r to every day's chance of a
 * chapter offered on a later day of a told event). `size`: an array the base arm fills with the mechanism's own size on
 * those chapters (what the change would lift), without changing anything. Combine with 5th's hooks via `combine`.
 */
export function hooks({ lifeView = false, plant = 0, size = null } = {}) {
  return {
    start: ({ P }) => {
      const told = new Map() // ev.i -> { ev, ch }
      const asked = new Set()
      const lined = new Set() // chapters with a while-on line or the end question (their one callback)
      const lines = new Map() // chapter -> { text, kind } of its while-on line
      let cur = null // { ch, minutes, from, lift, clash } for the chapter being offered, when a told event is still on
      const gist = (ev) => EVENT_GIST[P.id]?.[ev.type] ?? ev.what.toLowerCase()
      return {
        told({ ev, said, ch }) { if (said && !told.has(ev.i)) told.set(ev.i, { ev, ch }) },
        ongoing({ ev, ch, minutes, say1, NX }) {
          const t = told.get(ev.i)
          if (!t || t.ch >= ch) return null
          if (!cur || cur.ch !== ch) cur = { ch, from: minutes, lift: 0, clash: false, recorded: false }
          if (size && ev.type !== 'good' && minutes > P.maxMin && shorter(minutes) <= P.maxMin) cur.lift = TOO_LONG
          if (!lifeView) return null
          const hard = ev.type !== 'good'
          const m = hard ? shorter(minutes) : minutes
          const morning = hard && ev.type !== 'deadline'
          const k = kindOf(ev.type)
          const log = []
          if (!lined.has(ch)) {
            lined.add(ch)
            const text = NX ? say1(STILL_ON[k], ch, { gist: gist(ev), Gist: gist(ev) }) : STILL_ON[k][0].t.replace(/\{gist\}/gi, gist(ev))
            lines.set(ch, { text, kind: k })
            log.push({ id: 'LV-on', slot: 1, window: 'Before', agent: 'Insight agent', ui: 'say', text, akps: [], reply: { t: null, kind: 'n/a', rule: 'No reply expected: the coach keeps a told event in view.' }, sys: `life event still on (told in ch ${t.ch}): ${ev.type}${hard ? ` → ${minutes} → ${m} min` : ''}`, lifeView: { type: ev.type, from: ev.from, to: ev.to, told: t.ch } })
          }
          const acts = [{ action: 'plan', event: ev.type, why: `still on, told in chapter ${t.ch}: ${ev.what}`, effect: hard ? (m === minutes ? `already ${m} min` : `${minutes} → ${m} min`) : 'nothing to change on a good day' }]
          if (morning) acts.push({ action: 'reminder', event: ev.type, why: `still on: ${ev.what}`, effect: 'a reminder after a miss comes next morning, not in the evening' })
          return { minutes: m, morning, log, acts }
        },
        endAsk({ ch, day, say1 }) {
          if (!lifeView) return null
          const due = [...told.values()].find(({ ev, ch: c0 }) => c0 < ch && day > ev.to && !asked.has(ev.i))
          if (!due) return null
          const { ev } = due
          asked.add(ev.i)
          lined.add(ch)
          const k = kindOf(ev.type)
          const bank = AFTER[P.id]?.[ev.type] ?? AFTER[P.id]?.[k] ?? AFTER[P.id]?.busy ?? ['ok']
          return {
            id: 'LV-ask', key: `${P.id}|${ch}|lvask|${ev.i}`, what: `how a told life event went: ${ev.type}`,
            text: say1(END_Q[k], ch, { gist: gist(ev), Gist: gist(ev) }),
            answer: (r) => bank[Math.floor(r * bank.length) % bank.length],
            hook: { type: ev.type, from: ev.from, to: ev.to },
          }
        },
        noCallback: (ch) => lifeView && lined.has(ch),
        facts({ nx, ch, log }) {
          if (!lifeView) return
          for (const f of nx.facts) if (f.kind === 'event') f.done = f.done ?? -1
          // C8 (J432 check, 20 Dec 2026): the natural layer's short echo can add "Good." or "That works." to a short
          // answer; after an answer that is not good news ("still tired", "bad sleep") the echo stays neutral.
          for (const [i, e] of log.entries()) {
            if (e.id !== 'LV-ask' || !e.reply?.t || !NOT_GOOD.test(e.reply.t)) continue
            const S = cap1(e.reply.t.replace(/[.!?]+$/, '').replace(/^\W+/, ''))
            const nx1 = log.slice(i + 1).find((x) => x.text)
            if (nx1) for (const v of [`${S}. Good.`, `“${S}”. That works.`]) if (nx1.text.startsWith(v)) nx1.text = `${S}, then.${nx1.text.slice(v.length)}`
          }
          // One memory a chapter (C2): when the chapter's other lines already name the person's cue or phrase, the
          // while-on line keeps its point and drops the event's name. Words only.
          const ln = lines.get(ch)
          if (!ln) return
          const others = log.map((e) => (e.text ?? '').replace(ln.text, '')).join(' ').toLowerCase()
          const named = nx.facts.some((f) => f.kind !== 'event' && f.ch < ch && f.said && others.includes(f.said.toLowerCase()))
          // J438 (every seed, N5): the same when the chapter also asks how another told event went (two events named in
          // one bubble read as a list of everything the coach remembers).
          const asks = log.some((e) => e.id === 'LV-ask')
          if (!named && !asks) return
          const plain = STILL_ON_PLAIN[ln.kind][ch % STILL_ON_PLAIN[ln.kind].length]
          for (const e of log) if (e.text?.includes(ln.text)) e.text = e.text.replace(ln.text, plain)
        },
        attempt({ i, ch, pi, clash, r2, clamp }) {
          if (!cur || cur.ch !== ch) return null
          if (size && i >= 1 && clash && !cur.clashed) { cur.clashed = true; cur.lift = r2(cur.lift + CLASH) }
          if (size && i === 0 && !cur.recorded) { cur.recorded = true; size.push(cur) }
          if (plant) return { p: r2(clamp(pi + plant, 0.05, 0.97)), mark: { planted: plant } }
          return null
        },
      }
    },
  }
}

/** Several arms' hooks as one (5th's way back, then 6th's): each point calls each in turn; `attempt` chains the chance. */
export function combine(...hs) {
  return {
    start: (ctx) => {
      const ks = hs.filter(Boolean).map((h) => h.start(ctx))
      const all = (name) => ks.filter((k) => k[name])
      return {
        told: (a) => { for (const k of all('told')) k.told(a) },
        ongoing: (a) => { let out = null, m = a.minutes; for (const k of all('ongoing')) { const r = k.ongoing({ ...a, minutes: m }); if (r) { m = r.minutes; out = out ? { minutes: m, morning: out.morning || r.morning, log: [...out.log, ...r.log], acts: [...out.acts, ...r.acts] } : r } } return out },
        endAsk: (a) => { for (const k of all('endAsk')) { const q = k.endAsk(a); if (q) return q } return null },
        noCallback: (ch) => all('noCallback').some((k) => k.noCallback(ch)),
        facts: (a) => { for (const k of all('facts')) k.facts(a) },
        attempt: (a) => { let pi = a.pi, mark = null; for (const k of all('attempt')) { const r = k.attempt({ ...a, pi }); if (r) { pi = r.p; mark = { ...(mark ?? {}), ...(r.mark ?? {}) } } } return pi === a.pi && !mark ? null : { p: pi, mark: mark ?? {} } },
        end: (a) => { for (const k of all('end')) k.end(a) },
      }
    },
  }
}
