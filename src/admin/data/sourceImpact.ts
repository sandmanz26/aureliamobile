/**
 * Admin → AI brain → Data sources · impact: for each data source, what it can
 * do (signals → rules in signalRules.ts), what that changes in a chapter (the
 * AKP side), and what it did for the personas of a simulation run (Series B).
 *
 * Static parts come from the registry and the rules; the run part is counted
 * from the run's own file. Nothing here is invented: a source no persona used
 * reports zero, and the outcome effect is the run against its control (same
 * everything, no data sources). Simulated personas, never real users.
 */
import type { BrainDecisionType, Outcome, SimData } from './simulation/simulation'
import { DATA_SOURCES, sourceDecisions, type DataSource, type SignalId } from './sourceRegistry'

/** The signals each rule reads (from decideFromSignals in signalRules.ts). */
export const RULE_SIGNALS: Record<string, SignalId[]> = {
  'late-workout': ['training.late_workout', 'sleep.latency'],
  'late-tasks': ['tasks.late_open', 'tasks.overdue'],
  'late-events': ['calendar.late_events'],
  'high-stress': ['stress.level'],
  'low-energy': ['energy.bodyBattery'],
  'poor-recovery': ['hrv.rmssd', 'hr.resting'],
  'already-ok': ['sleep.duration', 'sleep.latency', 'hrv.rmssd', 'hr.resting'],
  'dose-down': ['energy.bodyBattery', 'hrv.rmssd', 'hr.resting'],
  reminder: ['calendar.late_events', 'sleep.duration'],
}

/** What each kind of decision changes in the chapter (the AKP side), in plain words. */
export const DECISION_EFFECT: Record<BrainDecisionType, { label: string; akp: string }> = {
  insight: { label: 'Insight card', akp: 'Explains the likely trigger on an insight card; the chapter’s AKPs stay the same.' },
  'dose-down': { label: 'Shorter chapter', akp: 'Next chapter at 60 % of its minutes (never under 3 min): same AKPs, less time.' },
  reminder: { label: 'Reminder moved', akp: 'The chapter reminder moves to fit the person’s evening.' },
  missing: { label: 'Missing-data ask', akp: 'A short question is added before the chapter; nothing is assumed from the gap.' },
  'already-ok': { label: '“I’m ok” check', akp: 'Offers to keep going or switch to a lighter maintenance plan.' },
}

export const RULE_TYPE: Record<string, BrainDecisionType> = {
  'late-workout': 'insight', 'late-tasks': 'insight', 'late-events': 'insight', 'high-stress': 'insight', 'low-energy': 'insight', 'poor-recovery': 'insight',
  'already-ok': 'already-ok', 'dose-down': 'dose-down', reminder: 'reminder', missing: 'missing',
}

export type SourceStatusLabel = 'live' | 'planned' | 'decision'

export interface SourceImpact {
  source: DataSource
  status: SourceStatusLabel
  /** Rules this source can feed (any of the rule's signals is one the source gives). `missing` applies to every connected source. */
  rules: string[]
  /** The run: personas who had it connected, decisions it fed (fired / shown), by rule. */
  personas: string[]
  fired: number
  shown: number
  byRule: Record<string, { fired: number; shown: number }>
  /** Personas who used it whose outcome differs from the control run. */
  outcomesChanged: number
  outcomes: Record<Outcome, number>
}

export function rulesFor(s: Pick<DataSource, 'signals'>): string[] {
  const out = Object.entries(RULE_SIGNALS).filter(([, sig]) => sig.some((x) => s.signals.includes(x))).map(([id]) => id)
  return s.signals.length ? [...out, 'missing'] : out
}

/** live = approved and in the app; decision = waiting on the business owner; planned = approved but not built yet. */
export function statusOf(s: DataSource): SourceStatusLabel {
  if (s.decision) return 'decision'
  return s.status === 'approved' && s.inApp ? 'live' : 'planned'
}

export function sourceImpact(d: SimData | null): SourceImpact[] {
  const ctl = new Map((d?.control?.personas ?? []).map((p) => [p.id, p.end]))
  return DATA_SOURCES.filter((s) => s.status !== 'removed-no-api').map((source) => {
    const byRule: SourceImpact['byRule'] = {}
    const personas: string[] = []
    const outcomes: Record<Outcome, number> = { flip: 0, care: 0, drop: 0 }
    let fired = 0
    let shown = 0
    let outcomesChanged = 0
    for (const p of d?.personas ?? []) {
      if (!p.sources?.includes(source.id)) continue
      personas.push(p.name)
      outcomes[p.end.outcome]++
      const c = ctl.get(p.id)
      if (c && (c.outcome !== p.end.outcome || c.ch !== p.end.ch)) outcomesChanged++
      for (const ch of p.chapters) for (const x of ch.data?.decisions ?? []) {
        const fed = x.values.some((v) => v.source === source.id) || (x.stale ?? []).includes(source.id)
        if (!fed) continue
        const r = (byRule[x.rule] ??= { fired: 0, shown: 0 })
        r.fired++
        fired++
        if (x.shown) { r.shown++; shown++ }
      }
    }
    return { source, status: statusOf(source), rules: rulesFor(source), personas, fired, shown, byRule, outcomesChanged, outcomes }
  })
}

/** Totals for the header: personas in the run, outcomes changed by data sources, open decisions. */
export function impactTotals(d: SimData | null) {
  const ctl = new Map((d?.control?.personas ?? []).map((p) => [p.id, p.end]))
  const ps = d?.personas ?? []
  const changed = ps.filter((p) => { const c = ctl.get(p.id); return c && (c.outcome !== p.end.outcome || c.ch !== p.end.ch) }).length
  let fired = 0
  let shown = 0
  for (const p of ps) for (const ch of p.chapters) for (const x of ch.data?.decisions ?? []) { fired++; if (x.shown) shown++ }
  return { personas: ps.length, withSources: ps.filter((p) => p.sources?.length).length, changed, fired, shown, openDecisions: sourceDecisions().length }
}
