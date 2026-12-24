import { appSteps, type AppEvent } from '../../../sim/app/merged'
import type { ReplayStep } from '../../../sim/app/replay'
import { KIND_TEXT, stepsOfDay } from './aiBoard'
import type { Day, Entry } from './iterationAi'
import type { SimStep } from './toThread'

/**
 * J492 / U378: Iteration 11th moves its people through the whole app, not only the chat. One day of a person as one list
 * on one clock: the app's own steps (what they tapped, what they expected, what they got) and the chat's lines. Pure;
 * nothing here is invented, every step is an event of the saved run. At the same minute the app comes first.
 */
export interface AppEv {
  day: number
  ms: number
  type: 'open' | 'view' | 'tap' | 'wait' | 'back' | 'leave' | 'load' | 'interrupt' | 'skip' | 'refind'
  page: string
  path?: string
  label?: string
  role?: string
  fx?: 'navigated' | 'changed' | 'nothing'
  to?: string
  why?: string
  expect?: string
  got?: string
  match?: boolean
  feel?: string
  confused?: boolean
  gap?: number
  from?: string
}
export interface AppPerson { events: AppEv[]; sessions: number; early: number; screens: string[] }
export interface AppCount { what: string; n: number }
export interface AppData {
  /** The design the app model was read from. */
  version: number
  titles: Record<string, string>
  people: Record<string, AppPerson>
  totals: { sessions: number; taps: number; early: number; screensVisited: number; screensOnMap: number; interrupts: number; slowSessions: number }
  visited: { screen: string; people: number; views: number }[]
  detours: AppCount[]
  leftOn: AppCount[]
  leftWhy: AppCount[]
  neverOpened: string[]
  gate: { findings: number; bridge: string; notes: string[] }
  notes: { title: string; text: string }[]
}

export type DayItem =
  | { surface: 'app'; at: number; ev: AppEv; frame: number }
  | { surface: 'chat'; at: number; e: Entry; i: number }

const titleOf = (a: Pick<AppData, 'titles'>, p: string | undefined) => (p == null ? '' : a.titles[p] ?? p)

/** The steps the app phone plays for a day (it signs in first), and where each event sits among them. */
export function frameOf(events: AppEv[]): { steps: ReplayStep[]; index: Map<AppEv, number> } {
  if (!events.length) return { steps: [], index: new Map() }
  const r = appSteps(events as unknown as AppEvent[], true)
  // A person with a plan sees Home with a plan: the frame starts empty every time, so it loads the app's own example.
  const plan = events.some((e) => e.page === '/home') && !events.some((e) => e.page === '/home#new')
  const steps = plan ? [...r.steps.slice(0, 2), { i: 2, kind: 'screen' as const, at: r.steps[0].at, page: '/home?journey=tonight', line: 'Replay: an example plan' }, ...r.steps.slice(2).map((s) => ({ ...s, i: s.i + 1 }))] : r.steps
  return { steps, index: new Map([...r.index].map(([e, i]) => [e as unknown as AppEv, plan ? i + 1 : i])) }
}

/** App and chat of one day on one clock. */
export function dayItems(d: Day, events: AppEv[]): DayItem[] {
  const { index } = frameOf(events)
  let frame = -1
  const a: DayItem[] = events.map((ev) => { frame = index.get(ev) ?? frame; return { surface: 'app', at: ev.ms / 60000, ev, frame } })
  const out: DayItem[] = []
  let k = 0
  d.entries.forEach((e, i) => {
    while (k < a.length && Math.floor(a[k].at) <= e.at) out.push(a[k++])
    out.push({ surface: 'chat', at: e.at, e, i })
  })
  return [...out, ...a.slice(k)]
}

/** The same list as steps for the board's replay timer. */
export function itemSteps(d: Day, items: DayItem[]): SimStep[] {
  const chat = stepsOfDay(d)
  return items.map((x) => (x.surface === 'chat' ? chat[x.i] : ({ k: x.ev.type === 'wait' ? 'player' : 'steer' } as unknown as SimStep)))
}

/** What the phone shows after `shown` steps: the app or the chat, the app step it is on and how much of the chat is up. */
export function phoneAt(items: DayItem[], shown: number): { surface: 'app' | 'chat'; frame: number; chat: number } {
  const seen = items.slice(0, Math.max(1, shown))
  const last = seen.at(-1)
  const frame = seen.reduce((n, x) => (x.surface === 'app' ? Math.max(n, x.frame) : n), -1)
  const chat = seen.reduce((n, x) => (x.surface === 'chat' ? x.i + 1 : n), 0)
  // On the app's chat screen the person sees their own conversation, so that is what the phone shows, once it has one.
  const onChat = last?.surface === 'chat' || (last?.surface === 'app' && last.ev.page === '/chat' && chat > 0)
  return { surface: onChat ? 'chat' : 'app', frame, chat: shown === 0 && last?.surface === 'chat' ? 0 : chat }
}

const WHY: Record<string, string> = {
  goal: 'It is on the way to what they came for', browsing: 'Having a look around', 'a look': 'Curious, having a look', 'a look, unsure what it is': 'Curious, not sure what it is',
  'wrong turn': 'Took the wrong way', 'mis-tap': 'Hit the wrong thing', 'slip, small target': 'A small button, the finger landed beside it', rage: 'Taps again, annoyed', 'impatient re-tap': 'It did not react fast enough',
  'left half-way': 'Gave up half-way', 'not what they were after': 'It was not what they were after', frustrated: 'Had enough for now', 'dead tap': 'A tap that did nothing',
  'slow network': 'It took too long to load', 'read it, did not answer': 'Read the message, did not answer', 'interrupted: did not come back': 'Was interrupted and did not come back',
}
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const whyOf = (w: string | undefined) => (w == null ? null : WHY[w] ?? cap(w.replace('the chapter', 'the practice')))
const resultOf = (a: Pick<AppData, 'titles'>, v: string | undefined) => (v == null ? null : v === 'nothing' ? 'nothing happened' : v === 'a change' ? 'something on the screen changes' : v === 'unsure' ? 'not sure' : titleOf(a, v))
const FROM: Record<string, string> = { 'first open': 'for the first time', habit: 'out of habit', reminder: 'from the reminder', 'the coach’s card': 'from the practice card', 'came back later': 'again, a little later', 'after the chat': 'after the chat' }

/** The map keeps digits as # ("#h ago · made a #-min session"); what is shown is the name without them. */
const labelOf = (l: string | undefined) => (l ?? '').split(' · ').filter((x, i) => i === 0 || !x.includes('#')).join(' · ').replace(/\s*#[a-z]? ago.*$/, '').replace(/#\s?/g, '')

export interface StepText { title: string; why: string | null; expect: string | null; got: string | null; match: boolean | null; feel: string | null }
/** One app step in plain words: what they did, why, what they expected and what they got. */
export function appText(a: Pick<AppData, 'titles'>, e: AppEv): StepText {
  const on = titleOf(a, e.page)
  const base = { why: whyOf(e.why), expect: null, got: null, match: null, feel: null }
  const secs = Math.round((e.gap ?? 0) / 1000)
  if (e.type === 'open') return { ...base, title: `Opens the app ${FROM[e.from ?? ''] ?? ''}`.trim(), why: `Lands on ${on}` }
  if (e.type === 'view') return { ...base, title: `Sees ${on}` }
  if (e.type === 'tap') return { title: `Taps “${labelOf(e.label)}”`, why: base.why, expect: resultOf(a, e.expect), got: resultOf(a, e.got ?? e.expect), match: e.match ?? true, feel: e.feel && e.feel !== 'calm' ? e.feel : null }
  if (e.type === 'wait') return { ...base, title: 'Plays the practice' }
  if (e.type === 'back') return { ...base, title: `Goes back to ${on}` }
  if (e.type === 'load') return { ...base, title: `Waits ${secs} seconds for the screen`, why: null }
  if (e.type === 'interrupt') return { ...base, title: 'Is interrupted' }
  if (e.type === 'skip') return { ...base, title: `Does not notice “${labelOf(e.label)}”`, why: null }
  if (e.type === 'refind') return { ...base, title: `Looks for ${titleOf(a, e.to) || 'something they saw before'} again` }
  return { ...base, title: 'Leaves the app' }
}
export { KIND_TEXT }
