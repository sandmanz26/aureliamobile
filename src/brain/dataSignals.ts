/**
 * Data sources in the brain's public API (U299): turn each connected source's
 * payload into daily summaries the brain can use, honouring consent, and
 * decide from them. The app and the simulation call these; both are pure.
 */
import { usableReadings, type ConsentMap } from '../admin/data/dataConsent'
import {
  fromAppleHealth, fromCalendar, fromFitbit, fromGarmin, fromHealthConnect, fromSamsung, fromStrava, fromTodoist, fromWeather, fromWhoop,
  resolveReadings,
  type AppleHealthPayload, type FitbitPayload, type GarminPayload, type HealthConnectPayload, type Reading, type SamsungPayload, type StravaActivity, type TodoistTask, type WhoopPayload,
} from '../admin/data/signals'

/** One day's payloads per source, as a sync worker or the native app would deliver them (examples in signals.ts). */
export interface SourcePayloads {
  'apple-health'?: AppleHealthPayload
  'health-connect'?: HealthConnectPayload
  garmin?: GarminPayload
  fitbit?: FitbitPayload
  'samsung-health'?: SamsungPayload
  strava?: StravaActivity[]
  /** Todoist is counted at a moment (late-open at 23:00 or later). */
  todoist?: { tasks: TodoistTask[]; at: string }
  'google-calendar'?: { start: string; end: string }[]
  weather?: { daylightHours: number }
  whoop?: WhoopPayload
}

/**
 * A person's usable readings for one day: every payload normalised, paused or
 * unconnected sources dropped before anything is read, then precedence applied.
 */
export function signalsForPerson(payloads: SourcePayloads, consent: ConsentMap, day: string, syncedAt: string): Reading[] {
  const on = (id: keyof SourcePayloads) => payloads[id] !== undefined && consent[id] === 'connected'
  const out: Reading[] = []
  if (on('apple-health')) out.push(...fromAppleHealth(payloads['apple-health'] as AppleHealthPayload, day, syncedAt))
  if (on('health-connect')) out.push(...fromHealthConnect(payloads['health-connect'] as HealthConnectPayload, day, syncedAt))
  if (on('garmin')) out.push(...fromGarmin(payloads.garmin as GarminPayload, day, syncedAt))
  if (on('fitbit')) out.push(...fromFitbit(payloads.fitbit as FitbitPayload, day, syncedAt))
  if (on('samsung-health')) out.push(...fromSamsung(payloads['samsung-health'] as SamsungPayload, day, syncedAt))
  if (on('strava')) out.push(...fromStrava(payloads.strava as StravaActivity[], day, syncedAt))
  if (on('todoist')) out.push(...fromTodoist(payloads.todoist!.tasks, payloads.todoist!.at, syncedAt))
  if (on('google-calendar')) out.push(...fromCalendar(payloads['google-calendar']!, day, syncedAt))
  if (on('weather')) out.push(...fromWeather(payloads.weather!, day, syncedAt))
  if (on('whoop')) out.push(...fromWhoop(payloads.whoop as WhoopPayload, day, syncedAt))
  return resolveReadings(usableReadings(out, consent))
}

export { decideFromSignals, assertNoDiagnosis, labelsMedicalCondition, RULES as SIGNAL_RULES, type Decision, type SignalInput, type Insight } from '../admin/data/signalRules'
export { transition as consentTransition, usableReadings, CONSENT_STATES, type ConsentMap, type ConsentState } from '../admin/data/dataConsent'
export { DATA_SOURCES, appSources, approvedSources, isNativeOnly, PRIVACY_PROMISE, type DataSource } from '../admin/data/sourceRegistry'
export { SIGNALS, resolveReadings, type Reading } from '../admin/data/signals'
