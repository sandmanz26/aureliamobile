/**
 * Simulation readiness for data sources (U299): a seeded, plausible series of
 * daily signal summaries per persona, from their written routine (timeline.ts)
 * and their bad state. SIMULATED: every reading carries `simulated: true` and
 * no number here is a measurement. Nothing runs an iteration; this only gives
 * a future iteration inputs for decideFromSignals.
 */
import type { Reading } from '../signals'
import type { SignalId } from '../sourceRegistry'
import type { Persona } from './simulation'
import { routineOf } from './timeline'

/** Small deterministic PRNG (mulberry32) seeded from a string. */
export function seeded(seed: string): () => number {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Default sources per persona when none are given: a wearable hub, plus Todoist and Calendar for workload-type triggers. Assumption. */
export function defaultSources(p: Pick<Persona, 'id' | 'badState'>): string[] {
  const rnd = seeded(`${p.id}:sources`)
  const hub = rnd() < 0.55 ? 'apple-health' : 'health-connect'
  const trig = p.badState?.trigger ?? ''
  const extra = ['racing-mind', 'rumination', 'workload', 'worry-spiral', 'always-on'].includes(trig) ? ['todoist', 'google-calendar'] : []
  return [hub, ...(rnd() < 0.3 ? ['garmin'] : []), ...extra]
}

const SEVERITY_SHIFT = { mild: 0, moderate: 1, severe: 2 } as const

/**
 * `days` daily summaries ending on `end` (YYYY-MM-DD). Worse severity means
 * shorter, later sleep; the trigger shapes the pattern (racing mind → tasks
 * open late, body clock → late workouts, workload → late events).
 */
export function simulatedSignals(p: Pick<Persona, 'id' | 'badState' | 'sources'>, end: string, days = 14): Reading[] {
  const rnd = seeded(`${p.id}:${end}:${days}`)
  const sources = p.sources ?? defaultSources(p)
  const r = routineOf(p)
  const sev = SEVERITY_SHIFT[p.badState?.severity ?? 'moderate']
  const trig = p.badState?.trigger ?? ''
  const out: Reading[] = []
  const endMs = Date.parse(`${end}T00:00:00Z`)
  const jitter = (n: number) => (rnd() - 0.5) * 2 * n
  const has = (id: string) => sources.includes(id)
  const hub = sources.find((s) => s === 'apple-health' || s === 'health-connect' || s === 'garmin')
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(endMs - i * 86400000).toISOString().slice(0, 10)
    const syncedAt = `${day}T08:00:00Z`
    const add = (source: string, signal: SignalId, value: number, clock?: number) => out.push({ signal, value: Math.round(value * 10) / 10, day, source, syncedAt, simulated: true, ...(clock === undefined ? {} : { clock }) })
    if (hub) {
      const onset = (r.play + 15 + sev * 20 + jitter(25) + 1440) % 1440
      const dur = 450 - sev * 45 + jitter(35)
      add(hub, 'sleep.duration', dur, Math.round(onset))
      add(hub, 'sleep.deep', dur * (0.17 - sev * 0.02) + jitter(8))
      add(hub, 'sleep.rem', dur * 0.21 + jitter(8))
      add(hub, 'sleep.wakings', Math.max(0, Math.round(1 + sev * 1.5 + jitter(1.5))))
      add(hub, 'hr.resting', 60 + sev * 3 + jitter(3))
      add(hub, 'activity.steps', Math.max(800, 7000 - sev * 1200 + jitter(2500)))
      if (hub !== 'apple-health') add(hub, 'hrv.rmssd', 48 - sev * 7 + jitter(8))
      add(hub, 'training.late_workout', trig === 'body-clock' || trig === 'physical-panic' ? (rnd() < 0.5 ? 1 : 0) : rnd() < 0.1 ? 1 : 0)
    }
    if (has('garmin')) {
      add('garmin', 'stress.level', Math.min(100, 30 + sev * 10 + (trig === 'always-on' || trig === 'workload' ? 12 : 0) + jitter(10)))
      add('garmin', 'energy.bodyBattery', Math.max(5, 70 - sev * 15 + jitter(15)))
    }
    if (has('todoist')) {
      add('todoist', 'tasks.overdue', Math.max(0, Math.round(1 + sev + jitter(2))))
      add('todoist', 'tasks.late_open', ['racing-mind', 'rumination', 'worry-spiral'].includes(trig) ? (rnd() < 0.6 ? 1 + Math.round(rnd() * 2) : 0) : rnd() < 0.15 ? 1 : 0, 23 * 60)
    }
    if (has('google-calendar')) {
      const late = r.busy && r.busy.to >= 21 * 60 ? 1 : trig === 'workload' && rnd() < 0.5 ? 1 : 0
      add('google-calendar', 'calendar.late_events', late, late ? (r.busy?.to ?? 21 * 60 + 30) : undefined)
    }
  }
  return out
}

/** A persona with sources and signals filled in (a copy; the input is not changed). */
export function withSimulatedSignals<P extends Pick<Persona, 'id' | 'badState' | 'sources'>>(p: P, end: string, days = 14): P & { sources: string[]; signals: Reading[] } {
  const sources = p.sources ?? defaultSources(p)
  return { ...p, sources, signals: simulatedSignals({ ...p, sources }, end, days) }
}
