/**
 * App replay (U343, J450): the pure half of the Simulation Board's "App" phone.
 *
 * A replay is an ordered list of steps built from an event log in the click-insights schema
 * (src/api/clicks.ts): every `view` is a screen, every `click` a tap, and a long gap between two
 * events is a wait. The board plays the steps on its own clock; the frame (/__sim/app.html) drives
 * the real v15 app through them. Nothing here touches the DOM, so it is tested on its own.
 */

/** One event in the click-insights schema; only the fields the replay reads. */
export type ReplayEvent = {
  type: 'view' | 'click' | 'event'
  t: string
  page: string
  x?: number
  y?: number
  label?: string
  tag?: string
  kind?: string
  href?: string
  fx?: 'navigated' | 'changed' | 'nothing'
  to?: string
  ev?: string
}

/** Why the persona tapped what it tapped (the dry run's `decisions[]`). */
export type ReplayDecision = { step?: string; screen?: string; tapped?: string; why?: string; outcome?: string }

export type ReplayStep = {
  /** Position in the replay, 0-based. */
  i: number
  kind: 'open' | 'screen' | 'tap' | 'wait' | 'event'
  /** Milliseconds since the first event (the persona's virtual clock). */
  at: number
  /** The route the step happens on. */
  page: string
  /** A named view inside the route ("Data sources" on /wellness). */
  view?: string
  /** Tap: the element's accessible name, as the explorer read it. */
  label?: string
  /** Tap: the element's role ("button", "radio", "link"). */
  role?: string
  /** Tap: where it was, in document pixels of the 402px viewport (fallback when the name is not found). */
  x?: number
  y?: number
  /** Tap: what it did next, and where it went. */
  fx?: string
  to?: string
  /** Tap: the persona's reason, from decisions[]. */
  why?: string
  /** The journey step this belongs to ("onboarding", "player", …). */
  goal?: string
  /** Wait: how long the persona was away from the screen, in ms. */
  gap?: number
  /** One line for the log beside the phone. */
  line: string
}

/** The sample's own shape: persona, viewport, events and decisions. */
export type ReplayLog = {
  about?: string
  persona?: { id?: string; name?: string; need?: string }
  clock?: string
  uiVersion?: number
  viewport?: { width: number; height: number }
  events: ReplayEvent[]
  decisions?: ReplayDecision[]
}

/** A gap longer than this between two events is shown as a wait of its own. */
export const WAIT_FROM_MS = 60_000
/** On the board's 1× clock no single step waits longer than this (a 10-minute chapter is not watched in full). */
export const MAX_STEP_MS = 3_000
/** …and none is shorter than this, so a tap is always seen before the screen changes. */
export const MIN_STEP_MS = 700
export const REPLAY_SPEEDS = [0.5, 1, 2, 4] as const

/** Screen names for the log, by route. */
export function screenName(page: string): string {
  if (page.startsWith('/play/')) return 'Player'
  const names: Record<string, string> = {
    '/home': 'Create', '/login': 'Sign in', '/welcome': 'Onboarding', '/chat': 'Chat', '/start': 'Start your first StateFlip',
    '/wellness': 'Progress', '/profile': 'Me', '/explore': 'Discover', '/settings': 'Settings', '/sessions': 'Library', '/help-now': 'Get help now',
  }
  return names[page] ?? page
}

/** Views that live inside another route and are reached by a link of the same name. */
export const SUB_VIEWS = ['Data sources'] as const

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Splits the explorer's "button:Sign in" into role and name. */
export function splitTapped(tapped: string): { role: string; label: string } {
  const i = tapped.indexOf(':')
  return i < 0 ? { role: '', label: norm(tapped) } : { role: tapped.slice(0, i), label: norm(tapped.slice(i + 1)) }
}

/** Builds the replay's steps from a log. Deterministic: the same log always gives the same steps. */
export function buildSteps(log: ReplayLog): ReplayStep[] {
  const evs = log.events.filter((e) => e.type === 'view' || e.type === 'click' || e.type === 'event')
  if (!evs.length) return []
  const t0 = Date.parse(evs[0].t)
  const taps = (log.decisions ?? []).filter((d) => d.tapped)
  let tapIdx = 0
  const out: ReplayStep[] = []
  let prevAt = 0
  let prevPage: string | null = null
  for (const e of evs) {
    const at = Math.max(0, Date.parse(e.t) - t0)
    if (out.length && at - prevAt >= WAIT_FROM_MS) {
      const gap = at - prevAt
      out.push({ i: out.length, kind: 'wait', at: prevAt, page: prevPage ?? e.page, gap, line: `Away from the screen for ${Math.round(gap / 60_000)} min` })
    }
    if (e.type === 'view') {
      const first = out.length === 0
      const same = prevPage === e.page
      // A view inside a route (Me → Data sources opens on /wellness) is named after the link that opened it.
      const last = out[out.length - 1]
      const sub = last?.kind === 'tap' && last.to === e.page ? SUB_VIEWS.find((v) => last.label?.startsWith(v)) : undefined
      const name = sub ?? screenName(e.page)
      out.push({ i: out.length, kind: first ? 'open' : 'screen', at, page: e.page, view: sub, line: first ? `Opens the app on ${name}` : same && !sub ? `${name} changes` : `${name} opens` })
      prevPage = e.page
    } else if (e.type === 'click') {
      const d = taps[tapIdx]
      const fromDecision = d?.tapped ? splitTapped(d.tapped) : null
      const label = norm(e.label ?? fromDecision?.label ?? '')
      const matches = fromDecision && fromDecision.label === label
      if (matches) tapIdx++
      out.push({
        i: out.length, kind: 'tap', at, page: e.page, label, role: fromDecision?.role || e.tag || e.kind, x: e.x, y: e.y, fx: e.fx,
        to: e.to ?? (e.fx === 'navigated' ? e.href : undefined), why: matches ? d.why : undefined, goal: matches ? d.step : undefined,
        line: `Taps “${label}”`,
      })
      prevPage = e.page
    } else {
      out.push({ i: out.length, kind: 'event', at, page: e.page, line: e.ev ?? e.label ?? 'Journey event' })
    }
    prevAt = at
  }
  return out
}

/** How long the board waits after step `i` before showing the next one, at `speed`. */
export function stepDelay(steps: ReplayStep[], i: number, speed: number): number {
  const a = steps[i]
  const b = steps[i + 1]
  if (!a || !b) return 0
  const raw = a.kind === 'wait' ? MAX_STEP_MS : b.at - a.at
  return Math.round(Math.min(MAX_STEP_MS, Math.max(MIN_STEP_MS, raw)) / speed)
}

/** The persona's clock at a step, as "20:31" (UTC, the log's own zone). */
export function clockAt(log: ReplayLog, step: ReplayStep | undefined): string {
  const t0 = Date.parse(log.events[0]?.t ?? log.clock ?? '')
  if (!step || Number.isNaN(t0)) return '--:--'
  const d = new Date(t0 + step.at + (step.kind === 'wait' ? step.gap ?? 0 : 0))
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`
}

/** The accessible name the explorer gives an element (docs/simulation/app-explore/browser.mjs, readScreen). */
export function accessibleName(el: { getAttribute(n: string): string | null; innerText?: string; textContent: string | null }): string {
  return norm(el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.innerText || el.textContent || el.getAttribute('title') || '').slice(0, 80)
}
