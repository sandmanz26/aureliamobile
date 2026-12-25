import { dayIndex } from '../v15/milestones'
import { HEALTH_CHOICES, PRACTICES, type Health } from '../v18/practice'
import { FEEL_WORDS } from '../v18/today'
import type { Ctx } from './state'
import { atWork } from './words'

/**
 * J502: what the chat makes, as plain data. A page is a list of blocks; `paper.ts` draws it, and the preview is that same drawing,
 * so what is seen is what is saved. Nothing is written here that the person did not say or tap, except the headings.
 */
export type Block = { h: string } | { p: string } | { quote: string; from: string } | { feels: { day: string; mood: number }[] } | { steps: string[] }
export interface Doc { file: string; title: string; sub: string; size: 'a4' | 'card'; example: boolean; blocks: Block[]; foot: string }

const DAY = 86_400_000
export const dayName = (at: number) => new Date(at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
const longDay = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
const stamp = (at: number) => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const file = (ctx: Ctx, name: string) => `${ctx.example ? 'example-' : ''}${name}-${stamp(ctx.now)}`
export const EXAMPLE_LINE = 'Example. Not a real person’s answers.'

/** The last answer of each day: two on one day would read as two days. */
export function feelsSince(ctx: Ctx, days: number) {
  const by = new Map<number, { day: string; mood: number }>()
  for (const c of ctx.checkIns) if (dayIndex(ctx.now) - dayIndex(c.at) < days) by.set(dayIndex(c.at), { day: dayName(c.at), mood: c.mood })
  return [...by.values()]
}
export interface OwnLine { at: number; text: string }
/** Every line they wrote, oldest first: notes on a check-in and lines kept in the chat. */
export const linesSince = (ctx: Ctx, days: number): OwnLine[] =>
  [...ctx.checkIns.filter((c) => c.note?.trim()).map((c) => ({ at: c.at, text: c.note!.trim() })), ...ctx.things.kept]
    .filter((l) => ctx.now - l.at < days * DAY)
    .sort((a, b) => a.at - b.at)
export const feltWord = (mood: number) => FEEL_WORDS[Math.min(5, Math.max(1, mood)) - 1]

export function planDoc(ctx: Ctx): Doc | null {
  const p = ctx.plan
  if (!p) return null
  const chapters = p.flip.shape.chapters
  const next = p.tonight ?? PRACTICES[p.practice]
  return {
    file: file(ctx, 'my-plan'), title: p.name, sub: `Your plan. ${longDay(ctx.now)}`, size: 'a4', example: ctx.example,
    blocks: [
      { h: 'How it goes' },
      { p: `${chapters} short chapters, up to six a week, ${p.minutes} minutes each. You choose the days. You have played ${p.done}.` },
      { h: 'The next one' }, { p: `${next.name}. ${next.what}` },
      { h: 'Along the way' }, { p: `The first stretch ends at chapter ${p.flip.shape.x}. Chapter ${p.flip.shape.y} is about half-way, and ${chapters} is the last.` },
      { h: 'On a hard day' }, { p: 'Ask for a shorter one. Three minutes counts just the same. Miss a day and nothing is lost.' },
    ],
    foot: 'A plan of guided practices. Not medical treatment.',
  }
}

export function weekDoc(ctx: Ctx, own: string): Doc {
  const feels = feelsSince(ctx, 7)
  const lines = linesSince(ctx, 7)
  return {
    file: file(ctx, 'my-week'), title: 'My week, in my words', sub: `The seven days to ${longDay(ctx.now)}`, size: 'a4', example: ctx.example,
    blocks: [
      ...(feels.length ? [{ h: 'How I felt after a chapter' }, { feels }] : []),
      ...(lines.length ? [{ h: 'What I wrote' }, ...lines.map((l) => ({ quote: l.text, from: dayName(l.at) }))] : []),
      ...(own.trim() ? [{ h: 'What I want to remember' }, { p: own.trim() }] : []),
    ],
    foot: 'My own answers. Nothing here was scored or worked out.',
  }
}

export interface NoteParts { who: 'doctor' | 'therapist'; ask: string; feels: boolean; lines: number[]; health: boolean; plan: boolean }
export function noteDoc(ctx: Ctx, n: NoteParts): Doc {
  const feels = feelsSince(ctx, 14)
  const lines = linesSince(ctx, 30).filter((l) => n.lines.includes(l.at))
  const asks = n.ask.split('\n').map((s) => s.trim()).filter(Boolean)
  return {
    file: file(ctx, 'note-for-my-appointment'), title: `Notes for my ${n.who}`, sub: longDay(ctx.now), size: 'a4', example: ctx.example,
    blocks: [
      ...(asks.length ? [{ h: 'What I want to talk about' }, ...(asks.length > 1 ? [{ steps: asks }] : [{ p: asks[0] }])] : []),
      ...(n.feels && feels.length ? [{ h: 'How I said I felt, last two weeks' }, { feels }] : []),
      ...(lines.length ? [{ h: 'In my own words' }, ...lines.map((l) => ({ quote: l.text, from: dayName(l.at) }))] : []),
      ...(n.health && ctx.health?.length ? [{ h: 'About my health' }, { p: healthWords(ctx.health) }] : []),
      ...(n.plan && ctx.plan ? [{ h: 'What I have been doing' }, { p: `Short guided practices with an app: ${ctx.plan.done} so far, about ${ctx.plan.minutes} minutes each.` }] : []),
    ],
    foot: 'Written by me with the Aurelia app. These are my own answers, given after a practice. Not a test and not a diagnosis.',
  }
}
export const healthWords = (h: Health) => (h ?? []).map((id) => HEALTH_CHOICES.find((c) => c.id === id)!.label).join('. ') + '.'

/* ------------------------------------------------------------------ the night */
export const NIGHT = ['Do not look at the clock. It is just night.', 'Let my shoulders and jaw go. Long breath out.', 'If I am wide awake: get up, dim light, something dull.', 'Back to bed when my eyes are heavy.']
/** For anyone for whom getting up in the dark is not easy or not safe. */
export const NIGHT_IN_BED = [NIGHT[0], NIGHT[1], 'If I am wide awake: turn over, think of a place I know well, room by room.', 'Resting counts, asleep or not.']
export const nightDoc = (ctx: Ctx, lines: string[]): Doc => ({
  file: `${ctx.example ? 'example-' : ''}for-the-night`, title: 'If I wake in the night', sub: '', size: 'card', example: ctx.example, blocks: [{ steps: lines.filter((l) => l.trim()) }], foot: '',
})

/* ------------------------------------------------------------------ a message, for them to send */
export type Tone = 'light' | 'plain' | 'ask'
export const TONES: { id: Tone; label: string }[] = [{ id: 'light', label: 'Keep it light' }, { id: 'plain', label: 'Say it plainly' }, { id: 'ask', label: 'Ask for something' }]
export function draft(person: string | null, tone: Tone): string {
  if (atWork(person)) {
    return {
      light: 'Hi, quick heads-up: I need a slower day tomorrow. I will be back on it the day after.',
      plain: 'Hi, I am not well enough to do my best work this week. Can we talk about what can wait?',
      ask: 'Hi, I need to take a day off this week. Would Thursday or Friday be easier for the team?',
    }[tone]
  }
  return {
    light: 'Hey, bit of a long week here. Fancy a call or a walk soon?',
    plain: 'Hey. It has been a heavy week and I have not really told anyone. You don’t have to fix it, I just wanted you to know.',
    ask: 'Hey. I am having a hard time at the moment. Could you ring me tonight, even for ten minutes?',
  }[tone]
}

/* ------------------------------------------------------------------ the calendar */
const icsLocal = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`
/** The next time it is that o'clock: later today if there is still time, else tomorrow. */
export function firstAt(time: string, now: number): Date {
  const [h, m] = time.split(':').map(Number)
  const d = new Date(now)
  d.setHours(h, m, 0, 0)
  if (d.getTime() < now + 5 * 60_000) d.setDate(d.getDate() + 1)
  return d
}
/** Local time, so it stays nine in the evening after the clocks change. The title says nothing about why. */
export function quietIcs(o: { time: string; count: number; url: string; now: number }): string {
  const start = firstAt(o.time, o.now)
  const end = new Date(start.getTime() + 15 * 60_000)
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aurelia//Reminder//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:quiet-${o.now}@aurelia.care`, `DTSTAMP:${new Date(o.now).toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${icsLocal(start)}`, `DTEND:${icsLocal(end)}`, ...(o.count > 1 ? [`RRULE:FREQ=DAILY;COUNT=${o.count}`] : []), 'SUMMARY:A few minutes for you', `DESCRIPTION:${o.url}`, 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:A few minutes for you', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n'
}
export const clock = (time: string) => new Date(2026, 0, 1, ...(time.split(':').map(Number) as [number, number])).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
