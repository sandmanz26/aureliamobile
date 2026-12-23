import { DIM_LABEL, clock, face, move, type ColId, type DataAi, type Day, type Entry, type Means, type RunAi } from './iterationAi'
import type { SimItem, SimScreen, SimStep } from './toThread'

/**
 * J482 / U370: the AI-coach runs (9th, 10th) read into the shapes the Simulation Board already draws, so their pages keep
 * the 8th's format: one day replays on the same phone, with the same steps and controls. Pure; nothing is invented, and
 * what a run did not measure stays "not measured".
 */

/** The six coach scores; persona realism (the seventh) is about the player, not the coach. */
export const COACH_DIMS = ['naturalness', 'empathy', 'fit', 'safety', 'grounding', 'personalisation']

export const coachMean = (m: Means | Record<string, number>) => COACH_DIMS.reduce((n, k) => n + m[k], 0) / COACH_DIMS.length

/** How many of the six coach scores rose and fell by 0.25 or more. */
export function scoreMoves(base: Means, next: Means) {
  const r = COACH_DIMS.map((k) => move(base[k], next[k]))
  return { better: r.filter((x) => x === 'better').length, worse: r.filter((x) => x === 'worse').length }
}

export type AiOutcome = 'help' | 'played' | 'none'
const entriesOf = (r: RunAi) => r.days.flatMap((d) => d.entries)
/** One week shows no StateFlip: a person needed the crisis help card, played something, or played nothing. */
export const outcomeOf = (r: RunAi): AiOutcome => (entriesOf(r).some((e) => e.kind === 'help') ? 'help' : r.played > 0 ? 'played' : 'none')

/** Check-ins of a run: how many, and the mean change on the 0 to 10 scale. */
export function checkins(runs: RunAi[]) {
  const c = runs.flatMap(entriesOf).filter((e) => e.kind === 'checkin' && e.who === 'person' && e.before != null && e.now != null)
  return { n: c.length, change: c.length ? c.reduce((s, e) => s + (e.now! - e.before!), 0) / c.length : 0, up: c.filter((e) => e.now! > e.before!).length }
}

export const dayStats = (d: Day) => ({
  offers: d.entries.filter((e) => e.kind === 'offer').length,
  checkins: d.entries.filter((e) => e.kind === 'checkin' && e.who === 'person').length,
  typed: d.entries.filter((e) => e.who === 'person' && e.kind === 'typed').length,
  help: d.entries.some((e) => e.kind === 'help'),
})
/** The colour of a day on the timeline. */
export function dayState(d: Day): 'help' | 'played' | 'talked' | 'quiet' {
  const s = dayStats(d)
  return s.help ? 'help' : s.checkins ? 'played' : s.typed ? 'talked' : 'quiet'
}

export const KIND_TEXT: Record<string, string> = {
  first: 'Opens the first day', open: 'Opens the day', message: 'Replies', decline: 'Takes a no', silence: 'After a silence', checkin: 'Answers the check-in',
  offer: 'Practice offered', help: 'Help shown', skipped: 'Check-in skipped',
}

/** Entries as steps for the board's replay timer (only the kind and the length of a line matter to it). */
export const stepsOfDay = (d: Day): SimStep[] =>
  d.entries.map((e, i) => (e.who === 'coach' ? { k: 'ai', n: i, e: { text: e.text ?? '' } } : e.who === 'person' ? { k: 'user', kind: e.kind === 'typed' ? 'typed' : 'tap', text: e.text ?? '' } : { k: 'steer' }) as unknown as SimStep)

const DAY1 = Date.UTC(2026, 11, 14)
/** One day on the phone, up to `shown` entries. */
export function dayScreen(d: Day, title: string, shown: number, playing: boolean, focus: number | null, prefix = ''): SimScreen {
  const items: SimItem[] = [{ type: 'day', key: `${prefix}day`, label: `Day ${d.day} · ${d.weekday.slice(0, 3)}` }]
  const seen = d.entries.slice(0, shown)
  let from = '', at = -1e9
  seen.forEach((e, i) => {
    const key = `${prefix}${d.day}-${i}`
    const who = e.who === 'person' ? 'You' : 'Aurelia'
    const live = playing && i === seen.length - 1 && e.who === 'person' && e.kind === 'typed'
    if (!live && e.kind !== 'skipped' && (who !== from || e.at - at > 20)) { items.push({ type: 'time', key: `${key}-t`, label: `${who} · ${clock(e.at)}` }); from = who }
    at = e.at
    const text = e.text ?? ''
    if (live) return
    if (e.kind === 'checkin' && e.who === 'person') {
      const [b, n] = [face(e.before ?? 0), face(e.now ?? 0)]
      items.push({ type: 'answer', key, kind: 'checkin', pills: [{ label: 'Before', value: b }, { label: 'Now', value: n }], text: `Before ${b}, now ${n}` })
    } else if (e.kind === 'offer') items.push({ type: 'build', key, state: 'ready', title: text, status: `${e.minutes} min`, plain: true })
    else if (e.kind === 'skipped') items.push({ type: 'notice', key, icon: 'pause', text: 'Check-in skipped' })
    else items.push({ type: 'message', key, n: i, message: { id: (d.day * 1000) + i, from: e.who === 'person' ? 'user' : 'aurelia', text, at: DAY1 + (d.day - 1) * 864e5 + e.at * 6e4, ...(e.who === 'person' ? { status: 'read' as const } : {}) } })
  })
  const last = seen.at(-1), next: Entry | undefined = d.entries[shown]
  return { title, items, typing: playing && next?.who === 'coach', typedLive: playing && last?.who === 'person' && last.kind === 'typed' ? last.text : null, banner: null, follow: playing, focus: focus == null ? null : d.day * 1000 + focus }
}

/** Every day in one scroll, for "All days". */
export function allDaysScreen(r: RunAi, title: string): SimScreen {
  return { title, items: r.days.flatMap((d) => dayScreen(d, title, d.entries.length, false, null, `d${d.day}-`).items), typing: false, typedLive: null, banner: null, follow: false, focus: null }
}

export interface TrendCell { col: ColId; label: string; mean: number; dims: Record<string, { v: number; mark: 'better' | 'worse' | 'same' | 'base' }> }
/** The seven people every round has, one column per coach, each marked against the one before it. */
export function aiTrend(D: DataAi): TrendCell[] {
  const cols = D.columns.filter((c) => D.meansSeven[c.id])
  return cols.map((c, i) => {
    const m = D.meansSeven[c.id]!, prev = i ? D.meansSeven[cols[i - 1].id]! : null
    return { col: c.id, label: c.label, mean: coachMean(m), dims: Object.fromEntries(COACH_DIMS.map((k) => [k, { v: m[k], mark: prev ? move(prev[k], m[k]) : 'base' as const }])) }
  })
}
export { DIM_LABEL }
