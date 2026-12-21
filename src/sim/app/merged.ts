/**
 * J457 / U350 (READINESS item 4): one timeline per person, app and chat on one clock, so the chat is one surface
 * among many. App events come from an app-exploration run (docs/simulation/board/series-b/lib/app/run.mjs, the
 * board seed's sample in ./samples/<key>.json); chat events are the iteration's own thread, stamped by the board's
 * timeline (stampChapter). At the same minute the app comes first (the person opens the app, then reads the coach).
 *
 * The bridge: with the app layer off (`app = []`) the timeline is the chat thread alone, in its own order: nothing
 * about the chat moves. Pure; tested in merged.test.ts.
 */
import type { ReplayStep } from './replay'

/** One app event as lib/app/runner.mjs writes it. */
export type AppEvent = {
  sid: string
  day: number
  /** Milliseconds since that day's midnight. */
  ms: number
  type: 'open' | 'view' | 'tap' | 'scroll' | 'wait' | 'back' | 'leave' | 'handoff'
  page: string
  path?: string
  label?: string
  role?: string
  fx?: 'navigated' | 'changed' | 'nothing'
  to?: string
  why?: string
  from?: string
  gap?: number
  feature?: string | null
}

export type AppRunPerson = { policy: { mbti?: string; traits: Record<string, number>; use: Record<string, number>; source: string }; sessions: { sid: string; day: number; from: string; ended: string; views: number }[]; events: AppEvent[] }
/** J458 (READINESS item 9): UI findings from the app model, held as notes (never app changes). Same object as `held-notes.json`. */
export type HeldNotes = { about: string; deadTapsByScreen: Record<string, number>; edgeOnly: { about: string; taps: Record<string, number> }; neverReached: string[] }
export type AppRunSample = { about: string; key: string; label: string; seed: string; days: number; chatIteration: string; persons: Record<string, AppRunPerson>; heldNotes?: HeldNotes }

/** One chat step of the iteration's thread, with its stamp. */
export type ChatMark = { ch: number; i: number; day: number; at: number; line: string }

export type MergedEntry =
  | { surface: 'app'; day: number; minute: number; ev: AppEvent; step: number; line: string }
  | { surface: 'chat'; day: number; minute: number; ch: number; shown: number; line: string }

const SHOW: AppEvent['type'][] = ['open', 'view', 'tap', 'wait', 'back']

/** The app events the phone plays, as replay steps (one per open, screen, tap, wait), concrete addresses. */
export function appSteps(events: AppEvent[], signIn = false): { steps: ReplayStep[]; index: Map<AppEvent, number> } {
  const steps: ReplayStep[] = []
  const index = new Map<AppEvent, number>()
  // The replay frame starts signed out every time (sign-in does not persist, on purpose); a day of a signed-in
  // person starts by signing in, labelled as the replay's, not the person's.
  const t0 = events.length ? (events[0].day - 1) * 86_400_000 + events[0].ms : 0
  if (signIn) {
    steps.push({ i: 0, kind: 'open', at: t0, page: '/login', line: 'Replay: signs in first (the app keeps no session)' })
    steps.push({ i: 1, kind: 'tap', at: t0, page: '/login', label: 'Continue with Google', role: 'button', line: 'Replay: Continue with Google' })
  }
  for (const e of events) {
    if (!SHOW.includes(e.type)) continue
    const page = e.path ?? e.page
    const at = (e.day - 1) * 86_400_000 + e.ms
    const i = steps.length
    if (e.type === 'tap') steps.push({ i, kind: 'tap', at, page, label: e.label, role: e.role, fx: e.fx, to: e.to, why: e.why, line: `Taps “${e.label}”${e.fx === 'nothing' ? ' (nothing happens)' : ''}` })
    else if (e.type === 'wait') steps.push({ i, kind: 'wait', at, page, gap: e.gap, why: e.why, line: e.why ?? 'Waits' })
    else steps.push({ i, kind: e.type === 'open' ? 'open' : 'screen', at, page, line: e.type === 'open' ? `Opens the app (${e.from ?? 'habit'})` : e.type === 'back' ? 'Goes back' : `Screen ${e.page}` })
    index.set(e, i)
  }
  return { steps, index }
}

/** App and chat on one clock: sorted by day and minute, app first at the same minute, each surface in its own order. */
export function mergeTimeline(app: AppEvent[], chat: ChatMark[]): MergedEntry[] {
  const { index } = appSteps(app)
  const a: MergedEntry[] = app.filter((e) => index.has(e)).map((e) => ({ surface: 'app', day: e.day, minute: Math.floor(e.ms / 60000), ev: e, step: index.get(e)!, line: '' }))
  for (const x of a) if (x.surface === 'app') x.line = lineOf(x.ev)
  const c: MergedEntry[] = chat.map((m) => ({ surface: 'chat', day: m.day, minute: m.at, ch: m.ch, shown: m.i + 1, line: m.line }))
  const out: MergedEntry[] = []
  let i = 0, j = 0
  const key = (x: MergedEntry) => x.day * 1440 + x.minute
  while (i < a.length || j < c.length) {
    if (j >= c.length || (i < a.length && key(a[i]) <= key(c[j]))) out.push(a[i++])
    else out.push(c[j++])
  }
  return out
}

function lineOf(e: AppEvent): string {
  if (e.type === 'open') return `Opens the app · ${e.from ?? 'habit'}`
  if (e.type === 'tap') return `Taps “${e.label}”${e.fx === 'nothing' ? ' · nothing happens' : ''}`
  if (e.type === 'wait') return e.why ?? 'Waits'
  if (e.type === 'back') return 'Goes back'
  return `Screen ${e.page}`
}

/** Days that have anything on either surface. */
export const daysOf = (m: MergedEntry[]) => [...new Set(m.map((x) => x.day))].sort((x, y) => x - y)
