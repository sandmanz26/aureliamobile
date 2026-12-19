/**
 * Design v15: journey events in "system language" (the business owner: keep
 * logs short; track screens, time on them, features used, milestones, and
 * "assisted feature conversions"). One short line per event, e.g.
 * `ms.reached flip=sleep m=2`, carried by click insights as `type: 'event'`.
 *
 * Privacy (the click-insights rule): ids, numbers and the names of choices
 * only. A value is cut to 40 characters of [a-z0-9./_-]; free text a person
 * typed can never be sent. Pure.
 */
export const EVENT_NAMES = ['scr.time', 'feat.use', 'kick.open', 'kick.step', 'kick.begin', 'coach.shown', 'coach.tap', 'ch.play', 'ms.reached', 'ms.seen'] as const
export type EventName = (typeof EVENT_NAMES)[number]
export type EventProps = Record<string, string | number>

const clean = (v: string | number) => String(v).toLowerCase().replace(/[^a-z0-9./_-]+/g, '_').slice(0, 40)

/** `fmtEvent('ms.reached', { flip: 'sleep', m: 2 })` → `ms.reached flip=sleep m=2`. */
export function fmtEvent(name: EventName, props: EventProps = {}): string {
  const parts = Object.entries(props).map(([k, v]) => `${clean(k)}=${clean(v)}`)
  return [name, ...parts].join(' ').slice(0, 160)
}

export function parseEvent(line: string): { name: EventName; props: Record<string, string> } | null {
  const [name, ...rest] = line.trim().split(/\s+/)
  if (!(EVENT_NAMES as readonly string[]).includes(name)) return null
  const props: Record<string, string> = {}
  for (const p of rest) {
    const i = p.indexOf('=')
    if (i > 0) props[p.slice(0, i)] = p.slice(i + 1)
  }
  return { name: name as EventName, props }
}

export interface FunnelStep {
  label: string
  /** Distinct sessions (browser tabs) that reached the step. */
  people: number
  /** Of the first step. */
  share: number
}

type Ev = { sid: string; ev?: string }
type Match = (e: { name: EventName; props: Record<string, string> }) => boolean

function funnel(events: Ev[], steps: { label: string; match: Match }[]): FunnelStep[] {
  const parsed = events.flatMap((e) => {
    const p = e.ev ? parseEvent(e.ev) : null
    return p ? [{ sid: e.sid, ...p }] : []
  })
  const counts = steps.map((s) => new Set(parsed.filter(s.match).map((p) => p.sid)).size)
  return steps.map((s, i) => ({ label: s.label, people: counts[i], share: counts[0] ? counts[i] / counts[0] : 0 }))
}

/** Kickstart → chapter 1: opened, chose a goal, chose the time, pressed Begin, played chapter 1. */
export const kickstartFunnel = (events: Ev[]) =>
  funnel(events, [
    { label: 'Opened the kickstart', match: (e) => e.name === 'kick.open' },
    { label: 'Chose what to change', match: (e) => e.name === 'kick.step' && e.props.s === 'goal' },
    { label: 'Chose the time', match: (e) => e.name === 'kick.step' && e.props.s === 'time' },
    { label: 'Pressed Begin', match: (e) => e.name === 'kick.begin' },
    { label: 'Played chapter 1', match: (e) => e.name === 'ch.play' && e.props.src === 'kick' },
  ])

export const MILESTONE_LABELS: Record<string, string> = { m1: 'First calm night', m2: 'Three nights in a row', m3: 'It feels easier', m4: 'Halfway', m5: 'Arrived' }

/** The MVP validation path: began, then each milestone reached. */
export const milestoneFunnel = (events: Ev[]) =>
  funnel(events, [
    { label: 'Began a StateFlip', match: (e) => e.name === 'kick.begin' },
    ...(['m1', 'm2', 'm3', 'm4', 'm5'] as const).map((m) => ({ label: MILESTONE_LABELS[m], match: ((e) => e.name === 'ms.reached' && e.props.m === m.slice(1)) as Match })),
  ])

/** Assisted feature conversions: the coach card shown → tapped → a chapter played from it, per moment. */
export function coachConversions(events: Ev[]): { moment: string; steps: FunnelStep[] }[] {
  const moments = ['missed', 'stall', 'streak', 'tonight', 'done', 'kickstart']
  return moments
    .map((c) => ({
      moment: c,
      steps: funnel(events, [
        { label: 'Shown', match: (e) => e.name === 'coach.shown' && e.props.c === c },
        { label: 'Tapped', match: (e) => e.name === 'coach.tap' && e.props.c === c },
        { label: 'Chapter played', match: (e) => e.name === 'ch.play' && e.props.src === `coach.${c}` },
      ]),
    }))
    .filter((m) => m.steps[0].people > 0)
}

/** Median seconds on each screen, from `scr.time` lines. */
export function screenTimes(events: Ev[]): { page: string; views: number; medianSeconds: number }[] {
  const by = new Map<string, number[]>()
  for (const e of events) {
    const p = e.ev ? parseEvent(e.ev) : null
    if (!p || p.name !== 'scr.time') continue
    const s = Number(p.props.s)
    if (!Number.isFinite(s)) continue
    by.set(p.props.p, [...(by.get(p.props.p) ?? []), s])
  }
  return [...by.entries()]
    .map(([page, xs]) => {
      const sorted = [...xs].sort((a, b) => a - b)
      const mid = Math.floor(sorted.length / 2)
      return { page, views: xs.length, medianSeconds: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2 }
    })
    .sort((a, b) => b.views - a.views)
}

/** Features used, most first, from `feat.use` lines. */
export function featuresUsed(events: Ev[]): { feature: string; uses: number }[] {
  const by = new Map<string, number>()
  for (const e of events) {
    const p = e.ev ? parseEvent(e.ev) : null
    if (p?.name === 'feat.use') by.set(p.props.f, (by.get(p.props.f) ?? 0) + 1)
  }
  return [...by.entries()].map(([feature, uses]) => ({ feature, uses })).sort((a, b) => b.uses - a.uses)
}
