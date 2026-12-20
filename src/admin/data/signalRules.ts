/**
 * What device and app signals change in the AI brain (data-sources brief,
 * 17 Dec 2026). A pure function: a person's recent daily summaries, their
 * consent and their bad state (option B, badStates.ts) in; the brain's
 * decisions out:
 *
 *   - insights        a pattern in the signals, tied to a bad-state trigger id;
 *   - already ok      the person says they are fine: compare with the signals,
 *                     then continue or offer the maintenance choice (never overrule);
 *   - adjustment      the next chapter: dose-down on low energy or poor recovery,
 *                     and the lead practice matched to the strongest trigger;
 *   - reminder        timing from late calendar events and sleep onset;
 *   - safety          device data never diagnoses; only the existing safety route applies;
 *   - missing         no or stale readings: ask, do not assume.
 *
 * Every threshold is our assumption (`needsReview: true`) with its source line.
 */
import { badStateProfile, triggerOf } from './badStates'
import { usableReadings, type ConsentMap } from './dataConsent'
import { sourceById, type SignalId } from './sourceRegistry'
import { resolveReadings, type Reading } from './signals'

export interface RuleDef { id: string; label: string; threshold: string; needsReview: boolean; source: string }

export const RULES: RuleDef[] = [
  { id: 'late-workout', label: 'Late workouts → slower sleep onset', threshold: 'A workout ending after 20:00 on ≥ 3 of the last 7 nights, and on those nights time to fall asleep ≥ 5 min longer than on the others (or no latency reading)', needsReview: true, source: 'Assumption; vigorous exercise close to bedtime can delay sleep onset in some people' },
  { id: 'late-tasks', label: 'Tasks still open at 23:00 → racing mind', threshold: '≥ 1 task still open at 23:00 on ≥ 3 of the last 7 nights, or ≥ 5 overdue tasks', needsReview: true, source: 'Assumption, from the brief: “late-night unfinished tasks commonly fuel midnight mental loops”' },
  { id: 'late-events', label: 'Late calendar → workload / body clock', threshold: '≥ 3 busy blocks ending after 21:00 in the last 7 days', needsReview: true, source: 'Assumption' },
  { id: 'high-stress', label: 'Sustained high stress level', threshold: 'Device stress level averaging ≥ 50 (of 100) over ≥ 3 days', needsReview: true, source: 'Assumption; Garmin labels 51–75 “medium” stress (per Garmin’s app; confirm)' },
  { id: 'low-energy', label: 'Low energy', threshold: 'Energy (Body Battery / energy score) < 30 on the latest morning', needsReview: true, source: 'Assumption' },
  { id: 'poor-recovery', label: 'Poor recovery', threshold: 'Latest HRV ≥ 20 % under the person’s own 7-day mean, or resting HR ≥ 5 bpm over it', needsReview: true, source: 'Assumption; personal baselines, never population norms' },
  { id: 'already-ok', label: '“I’m already ok” check', threshold: 'Signals “good” = mean sleep ≥ 420 min and (latency ≤ 20 min or no latency) and no poor-recovery flag, over the last 7 days with ≥ 4 nights', needsReview: true, source: 'Assumption; the business owner’s example of offering maintenance' },
  { id: 'dose-down', label: 'Dose-down', threshold: 'Low energy or poor recovery → next chapter at 60 % of its minutes (never under 3 min)', needsReview: true, source: 'Assumption' },
  { id: 'reminder', label: 'Reminder timing', threshold: '15 min after the last late event if it ends after the usual reminder, else 60 min before the median sleep onset; default 21:00', needsReview: true, source: 'Assumption' },
  { id: 'missing', label: 'Missing or stale data', threshold: 'No usable reading in the last 3 days → ask; a connected source silent for 3 days → stale', needsReview: true, source: 'Assumption' },
  { id: 'no-diagnosis', label: 'No diagnosis from devices', threshold: 'Every text the rules produce is checked against a list of condition words; device data never routes to safety on its own', needsReview: false, source: 'Product rule: only the existing safety route applies (safetyScreen.ts)' },
]
export const ruleById = (id: string) => RULES.find((r) => r.id === id) as RuleDef

/* ---------------------------------------------------------------- Safety guard */

/** Words a device-driven text must never contain: device data does not label a medical condition. */
export const MEDICAL_LABELS = [/insomnia/i, /apn(o)?ea/i, /depress(ion|ed)/i, /anxiety disorder/i, /arrhythmia/i, /atrial fibrillation/i, /\bafib\b/i, /hypertension/i, /disorder/i, /diagnos/i, /burn-?out syndrome/i, /narcolepsy/i]

export function labelsMedicalCondition(text: string): boolean {
  return MEDICAL_LABELS.some((re) => re.test(text))
}

/** Throws in tests and development if a rule ever writes a diagnosis; the brain calls it on every text it returns. */
export function assertNoDiagnosis(text: string): string {
  if (labelsMedicalCondition(text)) throw new Error(`Device-driven text labels a medical condition: “${text}”`)
  return text
}

/* ---------------------------------------------------------------- Inputs and outputs */

export interface BadStateLike { flipId: string; severity?: 'mild' | 'moderate' | 'severe' | null; trigger?: string | null }

export interface SignalInput {
  /** The person's local now, ISO. */
  now: string
  readings: Reading[]
  consent: ConsentMap
  badState?: BadStateLike
  /** The person's own answer at the check-in, if they gave one. */
  selfReport?: { feeling: 'ok' | 'not-ok' }
  /** Minutes of the next planned chapter, to dose. */
  nextChapterMinutes?: number
  /** The usual reminder time in minutes after midnight (default 21:00). */
  usualReminder?: number
}

export interface Insight { rule: string; text: string; trigger: string | null; triggerLabel: string | null; sources: string[]; needsReview: boolean }

export interface Decision {
  insights: Insight[]
  alreadyOk: null | { signals: 'good' | 'mixed' | 'unknown'; action: 'offer-maintenance' | 'continue-gently' | 'ask'; text: string }
  adjustment: { doseDown: boolean; minutes: number | null; reasons: string[]; leadPractice: string | null; leadTrigger: string | null }
  reminder: { at: number; why: string }
  safety: { route: 'existing-only'; deviceDiagnosis: false; note: string }
  missing: { action: 'none' | 'ask'; staleSources: string[]; text: string | null }
  usedSources: string[]
  ignoredSources: string[]
}

/* ---------------------------------------------------------------- Helpers */

const DAY = 86400000
const dayIndex = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / DAY)
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN)
const median = (xs: number[]) => {
  if (!xs.length) return NaN
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
export const hhmm = (min: number) => `${String(Math.floor(((min % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((min % 60) + 60) % 60).padStart(2, '0')}`

/** The trigger in this bad state's own profile that a rule points at, per StateFlip (ids from badStates.ts). */
export const RULE_TRIGGER: Record<string, Record<string, string>> = {
  'late-workout': { 'SF-PHY-01': 'body-clock', 'SF-EMO-11': 'always-on', 'SF-EMO-02': 'physical-panic' },
  'late-tasks': { 'SF-PHY-01': 'racing-mind', 'SF-EMO-11': 'rumination', 'SF-EMO-02': 'worry-spiral', 'SF-EMO-01': 'self-criticism' },
  'late-events': { 'SF-PHY-01': 'body-clock', 'SF-EMO-11': 'workload', 'SF-EMO-02': 'uncertainty' },
  'high-stress': { 'SF-PHY-01': 'body-tension', 'SF-EMO-11': 'always-on', 'SF-EMO-02': 'physical-panic' },
  'low-energy': { 'SF-EMO-01': 'low-energy', 'SF-EMO-11': 'always-on' },
}

function insight(rule: string, text: string, flip: string | undefined, sources: string[]): Insight {
  const id = flip ? RULE_TRIGGER[rule]?.[flip] : undefined
  const t = flip && id ? triggerOf(flip, id) : undefined
  return { rule, text: assertNoDiagnosis(text), trigger: t?.id ?? null, triggerLabel: t?.label ?? null, sources: [...new Set(sources)], needsReview: ruleById(rule).needsReview }
}

/* ---------------------------------------------------------------- The function */

export function decideFromSignals(input: SignalInput): Decision {
  const today = input.now.slice(0, 10)
  const t0 = dayIndex(today)
  const all = input.readings
  const usable = resolveReadings(usableReadings(all, input.consent))
  const usedSources = [...new Set(usable.map((r) => r.source))].sort()
  const ignoredSources = [...new Set(all.map((r) => r.source))].filter((s) => input.consent[s] !== 'connected').sort()
  const flip = input.badState?.flipId

  const lastN = (n: number) => usable.filter((r) => t0 - dayIndex(r.day) < n && t0 - dayIndex(r.day) >= 0)
  const week = lastN(7)
  const of = (id: SignalId, rs = week) => rs.filter((r) => r.signal === id)
  const srcs = (rs: Reading[]) => rs.map((r) => r.source)

  const insights: Insight[] = []

  // Late workouts → slower sleep onset.
  const late = of('training.late_workout').filter((r) => r.value >= 1)
  if (late.length >= 3) {
    const lateDays = new Set(late.map((r) => r.day))
    // Latency is the night after the workout: the sleep summary carries the next day's date.
    const nextDay = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) + DAY).toISOString().slice(0, 10)
    const lat = of('sleep.latency', usable)
    const afterDays = new Set([...lateDays].flatMap((d) => [d, nextDay(d)]))
    const after = lat.filter((r) => afterDays.has(r.day)).map((r) => r.value)
    const other = lat.filter((r) => !afterDays.has(r.day)).map((r) => r.value)
    const slower = !lat.length || !after.length || !other.length || mean(after) - mean(other) >= 5
    if (slower) {
      const delta = after.length && other.length ? ` (about ${Math.round(mean(after) - mean(other))} min longer to fall asleep)` : ''
      insights.push(insight('late-workout', `Late workouts on ${late.length} nights this week, and slower nights after them${delta}.`, flip, [...srcs(late), ...srcs(lat)]))
    }
  }

  // Tasks open at 23:00 → racing mind.
  const lateOpen = of('tasks.late_open').filter((r) => r.value >= 1)
  const overdue = of('tasks.overdue').sort((a, b) => b.day.localeCompare(a.day))[0]
  if (lateOpen.length >= 3 || (overdue && overdue.value >= 5)) {
    const text = lateOpen.length >= 3 ? `Tasks still open at 23:00 on ${lateOpen.length} nights this week: a common start of a busy mind at bedtime.` : `${overdue.value} overdue tasks: an open loop that can keep the mind busy at night.`
    insights.push(insight('late-tasks', text, flip, srcs([...lateOpen, ...(overdue ? [overdue] : [])])))
  }

  // Late calendar.
  const lateEv = of('calendar.late_events')
  const lateEvCount = lateEv.reduce((t, r) => t + r.value, 0)
  if (lateEvCount >= 3) insights.push(insight('late-events', `${lateEvCount} commitments ran past 21:00 this week.`, flip, srcs(lateEv)))

  // Stress.
  const stress = of('stress.level', lastN(3))
  if (stress.length >= 3 && mean(stress.map((r) => r.value)) >= 50) insights.push(insight('high-stress', `Your watch read a raised stress level on each of the last ${stress.length} days.`, flip, srcs(stress)))

  // Energy and recovery (latest values against the person's own week).
  const latestOf = (id: SignalId) => of(id).sort((a, b) => b.day.localeCompare(a.day))[0]
  const energy = latestOf('energy.bodyBattery')
  const lowEnergy = Boolean(energy && energy.value < 30)
  if (lowEnergy && energy) insights.push(insight('low-energy', `Energy was low this morning (${energy.value} of 100).`, flip, [energy.source]))

  const recoveryReasons: string[] = []
  const hrv = of('hrv.rmssd')
  const hrvLatest = latestOf('hrv.rmssd')
  if (hrvLatest && hrv.length >= 4) {
    const base = mean(hrv.filter((r) => r !== hrvLatest).map((r) => r.value))
    if (hrvLatest.value <= base * 0.8) recoveryReasons.push('HRV under your usual')
  }
  const rhr = of('hr.resting')
  const rhrLatest = latestOf('hr.resting')
  if (rhrLatest && rhr.length >= 4) {
    const base = mean(rhr.filter((r) => r !== rhrLatest).map((r) => r.value))
    if (rhrLatest.value >= base + 5) recoveryReasons.push('resting heart rate above your usual')
  }
  const poorRecovery = recoveryReasons.length > 0
  if (poorRecovery) insights.push(insight('poor-recovery', `Recovery looks lower today: ${recoveryReasons.join(' and ')}.`, flip, srcs([...(hrvLatest ? [hrvLatest] : []), ...(rhrLatest ? [rhrLatest] : [])])))

  // "I'm already ok".
  let alreadyOk: Decision['alreadyOk'] = null
  if (input.selfReport?.feeling === 'ok') {
    const nights = of('sleep.duration')
    const lat = of('sleep.latency')
    let signals: 'good' | 'mixed' | 'unknown' = 'unknown'
    if (nights.length >= 4) {
      const good = mean(nights.map((r) => r.value)) >= 420 && (!lat.length || mean(lat.map((r) => r.value)) <= 20) && !poorRecovery
      signals = good ? 'good' : 'mixed'
    }
    alreadyOk =
      signals === 'good'
        ? { signals, action: 'offer-maintenance', text: assertNoDiagnosis('Your nights agree with you: they have been steady this week. Keep going as planned, or move to a lighter maintenance rhythm?') }
        : signals === 'mixed'
          ? { signals, action: 'continue-gently', text: assertNoDiagnosis('Glad you feel ok. Your readings were a little uneven this week, so the plan stays as it is for now; you can still choose maintenance.') }
          : { signals, action: 'ask', text: assertNoDiagnosis('Glad you feel ok. There are not enough readings to compare, so it is your call: keep going, or switch to maintenance?') }
  }

  // Next-chapter adjustment.
  const doseDown = lowEnergy || poorRecovery
  const reasons = [...(lowEnergy ? ['low energy'] : []), ...recoveryReasons]
  const minutes = input.nextChapterMinutes === undefined ? null : doseDown ? Math.max(3, Math.round(input.nextChapterMinutes * 0.6)) : input.nextChapterMinutes
  // The lead: the person's own trigger first, else the first insight's trigger.
  const ownTrigger = flip && input.badState?.trigger ? triggerOf(flip, input.badState.trigger) : undefined
  const fromSignals = insights.find((i) => i.trigger)
  const leadTrig = fromSignals && flip ? triggerOf(flip, fromSignals.trigger as string) : ownTrigger
  const adjustment = { doseDown, minutes, reasons, leadPractice: leadTrig?.lead ?? null, leadTrigger: leadTrig?.id ?? null }

  // Reminder timing.
  const usual = input.usualReminder ?? 21 * 60
  const lastLate = lateEv.filter((r) => r.clock !== undefined).map((r) => r.clock as number)
  const onsets = of('sleep.duration').filter((r) => r.clock !== undefined).map((r) => ((r.clock as number) < 12 * 60 ? (r.clock as number) + 1440 : (r.clock as number)))
  let reminder: Decision['reminder'] = { at: usual, why: 'Your usual reminder time.' }
  if (onsets.length >= 3) {
    const at = median(onsets) - 60
    reminder = { at: ((at % 1440) + 1440) % 1440, why: `An hour before you usually fall asleep (${hhmm(median(onsets))}).` }
  }
  if (lastLate.length) {
    const latest = Math.max(...lastLate)
    if (latest + 15 > reminder.at) reminder = { at: (latest + 15) % 1440, why: `After your late commitments (they end around ${hhmm(latest)}).` }
  }

  // Missing or stale.
  const connected = Object.entries(input.consent).filter(([, s]) => s === 'connected').map(([id]) => id).filter((id) => (sourceById(id)?.signals.length ?? 0) > 0)
  const recent = lastN(3)
  const staleSources = connected.filter((id) => !recent.some((r) => r.source === id)).sort()
  const missing: Decision['missing'] =
    connected.length && !recent.length
      ? { action: 'ask', staleSources, text: assertNoDiagnosis('No readings for 3 days. How have your nights been? (Nothing is assumed from the gap.)') }
      : { action: 'none', staleSources, text: null }

  return {
    insights,
    alreadyOk,
    adjustment,
    reminder,
    safety: { route: 'existing-only', deviceDiagnosis: false, note: 'Device data never diagnoses and never routes to help on its own; only the person’s own words go through the existing safety screen.' },
    missing,
    usedSources,
    ignoredSources,
  }
}

/** Every trigger id this module may point at exists in badStates.ts (tested). */
export function ruleTriggerIds(): { flip: string; trigger: string; known: boolean }[] {
  return Object.values(RULE_TRIGGER).flatMap((m) => Object.entries(m).map(([flip, trigger]) => ({ flip, trigger, known: badStateProfile(flip).triggers.some((t) => t.id === trigger) })))
}
