/**
 * The unified signal model: one canonical set of signals the AI brain reads,
 * whatever device or app they came from (data-sources brief, 17 Dec 2026).
 *
 * Every source is normalised to daily summaries (`Reading`): a signal id, a
 * number in the signal's unit, the day it belongs to and the source. Raw
 * samples never leave the normaliser, and task titles, event titles or
 * message text are never read (the privacy promise: summaries only).
 *
 * The example payloads below are shaped after each platform's public
 * documentation where we know it (HealthKit sleep categories, Health Connect
 * sleep stages, the Fitbit sleep log, Strava activities, the Todoist task,
 * Whoop recovery). Garmin's and Samsung's are illustrative: their field names
 * must be confirmed against the partner documentation before the backend
 * builds on them. All are examples, not live data.
 */
import { SIGNAL_IDS, sourceById, type SignalId } from './sourceRegistry'

export interface SignalDef {
  id: SignalId
  label: string
  unit: string
  /** The values the brain accepts; anything outside is dropped as a bad reading. */
  range: [number, number]
  /** How each source provides it (registry id → field or rule). */
  mapping: Record<string, string>
}

export const SIGNALS: SignalDef[] = [
  { id: 'sleep.duration', label: 'Sleep duration', unit: 'min', range: [0, 960], mapping: { 'apple-health': 'Σ asleep* category samples', 'health-connect': 'Σ sleeping stages (light, deep, REM, sleeping)', garmin: 'sleeps.durationInSeconds ÷ 60 (illustrative)', fitbit: 'main sleep minutesAsleep', 'samsung-health': 'sleep duration (illustrative)', whoop: 'total sleep time', oura: 'total_sleep_duration ÷ 60' } },
  { id: 'sleep.deep', label: 'Deep sleep', unit: 'min', range: [0, 480], mapping: { 'apple-health': 'Σ asleepDeep', 'health-connect': 'Σ STAGE_TYPE_DEEP (5)', garmin: 'deepSleepDurationInSeconds ÷ 60 (illustrative)', fitbit: 'levels.summary.deep.minutes', 'samsung-health': 'deep stage (illustrative)', whoop: 'slow-wave sleep', oura: 'deep_sleep_duration ÷ 60' } },
  { id: 'sleep.rem', label: 'REM sleep', unit: 'min', range: [0, 480], mapping: { 'apple-health': 'Σ asleepREM', 'health-connect': 'Σ STAGE_TYPE_REM (6)', garmin: 'remSleepInSeconds ÷ 60 (illustrative)', fitbit: 'levels.summary.rem.minutes', 'samsung-health': 'REM stage (illustrative)', whoop: 'REM sleep', oura: 'rem_sleep_duration ÷ 60' } },
  { id: 'sleep.latency', label: 'Time to fall asleep', unit: 'min', range: [0, 240], mapping: { fitbit: 'minutesToFallAsleep' } },
  { id: 'sleep.wakings', label: 'Wakings', unit: 'count', range: [0, 60], mapping: { 'apple-health': 'awake samples inside the night', 'health-connect': 'awake stages (1, 7) inside the session', garmin: 'awake periods (illustrative)', fitbit: 'levels.summary.wake.count', whoop: 'disturbance count' } },
  { id: 'sleep.score', label: 'Sleep score', unit: '0–100', range: [0, 100], mapping: { garmin: 'overallSleepScore.value (illustrative)', 'samsung-health': 'sleep score (illustrative)' } },
  { id: 'hr.resting', label: 'Resting heart rate', unit: 'bpm', range: [30, 130], mapping: { 'apple-health': 'restingHeartRate', 'health-connect': 'RestingHeartRateRecord', garmin: 'restingHeartRateInBeatsPerMinute (illustrative)', fitbit: 'activities-heart restingHeartRate', whoop: 'recovery.score.resting_heart_rate', oura: 'lowest_heart_rate' } },
  { id: 'hrv.rmssd', label: 'Heart rate variability (RMSSD)', unit: 'ms', range: [5, 250], mapping: { 'health-connect': 'HeartRateVariabilityRmssdRecord', fitbit: 'hrv dailyRmssd', whoop: 'recovery.score.hrv_rmssd_milli', oura: 'average_hrv' } },
  { id: 'stress.level', label: 'Stress level', unit: '0–100', range: [0, 100], mapping: { garmin: 'averageStressLevel (illustrative)' } },
  { id: 'energy.bodyBattery', label: 'Energy', unit: '0–100', range: [0, 100], mapping: { garmin: 'Body Battery, the morning value (illustrative)', 'samsung-health': 'energy score (illustrative)' } },
  { id: 'activity.steps', label: 'Steps', unit: 'count', range: [0, 100000], mapping: { 'apple-health': 'stepCount', 'health-connect': 'StepsRecord', garmin: 'steps (illustrative)', fitbit: 'summary.steps', 'samsung-health': 'step count (illustrative)' } },
  { id: 'activity.active_min', label: 'Active minutes', unit: 'min', range: [0, 1440], mapping: { 'apple-health': 'appleExerciseTime', 'health-connect': 'ExerciseSessionRecord duration', fitbit: 'fairly + very active minutes', strava: 'Σ moving_time ÷ 60' } },
  { id: 'training.load', label: 'Training load', unit: 'relative', range: [0, 1000], mapping: { garmin: 'training load (illustrative)', strava: 'Σ suffer_score (relative effort)', whoop: 'day strain × 10' } },
  { id: 'training.late_workout', label: 'Late workout', unit: '0 or 1', range: [0, 1], mapping: { 'apple-health': 'a workout ending after 20:00', 'health-connect': 'an exercise session ending after 20:00', strava: 'an activity ending after 20:00 local' } },
  { id: 'tasks.overdue', label: 'Overdue tasks', unit: 'count', range: [0, 500], mapping: { todoist: 'open tasks with a due date before today' } },
  { id: 'tasks.late_open', label: 'Tasks still open at 23:00', unit: 'count', range: [0, 500], mapping: { todoist: 'open tasks due today, counted at 23:00' } },
  { id: 'calendar.late_events', label: 'Late events', unit: 'count', range: [0, 50], mapping: { 'google-calendar': 'busy blocks ending after 21:00' } },
  { id: 'env.weather', label: 'Daylight', unit: 'h', range: [0, 24], mapping: { weather: 'hours of daylight' } },
]

export const signalDef = (id: SignalId) => SIGNALS.find((s) => s.id === id) as SignalDef

/** One daily summary. `clock` is minutes after midnight when the signal has a time (sleep onset, last late event). */
export interface Reading {
  signal: SignalId
  value: number
  /** The day it describes, YYYY-MM-DD. */
  day: string
  source: string
  /** When it was synced (ISO); the tie-break in precedence. */
  syncedAt: string
  clock?: number
  /** True for simulated example series (never real data). */
  simulated?: boolean
}

const inRange = (r: Reading) => {
  const [lo, hi] = signalDef(r.signal).range
  return Number.isFinite(r.value) && r.value >= lo && r.value <= hi
}
const round = (n: number) => Math.round(n * 10) / 10
const minutesBetween = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 60000
/** Local minutes after midnight of an ISO time with offset (the offset is the person's, so we read the clock as written). */
export const clockOf = (iso: string) => {
  const m = /T(\d{2}):(\d{2})/.exec(iso)
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0
}
const dayOf = (iso: string) => iso.slice(0, 10)
const LATE = 20 * 60

function make(source: string, day: string, syncedAt: string) {
  return (signal: SignalId, value: number | undefined | null, clock?: number): Reading[] =>
    value === undefined || value === null ? [] : [{ signal, value: round(value), day, source, syncedAt, ...(clock === undefined ? {} : { clock }) }]
}

/* ---------------------------------------------------------------- Apple Health (HealthKit) */

/** Example: HealthKit sleep-analysis category samples and quantity summaries, as the iOS app would post them. */
export interface AppleHealthPayload {
  sleep: { value: 'inBed' | 'asleepUnspecified' | 'asleepCore' | 'asleepDeep' | 'asleepREM' | 'awake'; start: string; end: string }[]
  restingHeartRate?: number
  stepCount?: number
  appleExerciseTime?: number
  workouts?: { start: string; end: string }[]
}

export function fromAppleHealth(p: AppleHealthPayload, day: string, syncedAt: string): Reading[] {
  const r = make('apple-health', day, syncedAt)
  const asleep = p.sleep.filter((s) => s.value.startsWith('asleep'))
  const sum = (v: string) => p.sleep.filter((s) => s.value === v).reduce((t, s) => t + minutesBetween(s.start, s.end), 0)
  const onset = asleep.map((s) => s.start).sort()[0]
  const total = asleep.reduce((t, s) => t + minutesBetween(s.start, s.end), 0)
  return [
    ...(asleep.length ? r('sleep.duration', total, onset ? clockOf(onset) : undefined) : []),
    ...(asleep.length ? r('sleep.deep', sum('asleepDeep')) : []),
    ...(asleep.length ? r('sleep.rem', sum('asleepREM')) : []),
    ...(asleep.length ? r('sleep.wakings', p.sleep.filter((s) => s.value === 'awake').length) : []),
    ...r('hr.resting', p.restingHeartRate),
    ...r('activity.steps', p.stepCount),
    ...r('activity.active_min', p.appleExerciseTime),
    ...(p.workouts ? r('training.late_workout', p.workouts.some((w) => clockOf(w.end) >= LATE) ? 1 : 0) : []),
    // HealthKit's HRV is SDNN, not RMSSD: it is not mapped to hrv.rmssd rather than mixed with it.
  ]
}

/* ---------------------------------------------------------------- Google Health Connect */

/** Health Connect sleep stage types (SleepSessionRecord). */
export const HC_STAGE = { AWAKE: 1, SLEEPING: 2, OUT_OF_BED: 3, LIGHT: 4, DEEP: 5, REM: 6, AWAKE_IN_BED: 7 } as const

/** Example: a SleepSessionRecord with stages, plus daily records, as the Android app would post them. */
export interface HealthConnectPayload {
  sleepSession?: { startTime: string; endTime: string; stages: { stage: number; startTime: string; endTime: string }[] }
  restingHeartRate?: number
  hrvRmssd?: number
  steps?: number
  exercise?: { startTime: string; endTime: string }[]
}

export function fromHealthConnect(p: HealthConnectPayload, day: string, syncedAt: string): Reading[] {
  const r = make('health-connect', day, syncedAt)
  const s = p.sleepSession
  const len = (types: number[]) => (s ? s.stages.filter((x) => types.includes(x.stage)).reduce((t, x) => t + minutesBetween(x.startTime, x.endTime), 0) : 0)
  return [
    ...(s ? r('sleep.duration', len([HC_STAGE.SLEEPING, HC_STAGE.LIGHT, HC_STAGE.DEEP, HC_STAGE.REM]), clockOf(s.startTime)) : []),
    ...(s ? r('sleep.deep', len([HC_STAGE.DEEP])) : []),
    ...(s ? r('sleep.rem', len([HC_STAGE.REM])) : []),
    ...(s ? r('sleep.wakings', s.stages.filter((x) => x.stage === HC_STAGE.AWAKE || x.stage === HC_STAGE.AWAKE_IN_BED).length) : []),
    ...r('hr.resting', p.restingHeartRate),
    ...r('hrv.rmssd', p.hrvRmssd),
    ...r('activity.steps', p.steps),
    ...(p.exercise ? r('activity.active_min', p.exercise.reduce((t, e) => t + minutesBetween(e.startTime, e.endTime), 0)) : []),
    ...(p.exercise ? r('training.late_workout', p.exercise.some((e) => clockOf(e.endTime) >= LATE) ? 1 : 0) : []),
  ]
}

/* ---------------------------------------------------------------- Garmin (illustrative field names) */

/** Example only: daily and sleep summaries; field names to confirm against Garmin's partner documentation. */
export interface GarminPayload {
  sleep?: { startTimeLocal: string; durationInSeconds: number; deepSleepDurationInSeconds: number; remSleepInSeconds: number; awakeCount?: number; overallSleepScore?: { value: number } }
  daily?: { restingHeartRateInBeatsPerMinute?: number; averageStressLevel?: number; bodyBatteryMorning?: number; steps?: number; trainingLoad?: number }
}

export function fromGarmin(p: GarminPayload, day: string, syncedAt: string): Reading[] {
  const r = make('garmin', day, syncedAt)
  const s = p.sleep
  const d = p.daily ?? {}
  // Garmin reports −1 for "not enough data" on stress; anything outside 0–100 is dropped by the range check.
  return [
    ...(s ? r('sleep.duration', s.durationInSeconds / 60, clockOf(s.startTimeLocal)) : []),
    ...(s ? r('sleep.deep', s.deepSleepDurationInSeconds / 60) : []),
    ...(s ? r('sleep.rem', s.remSleepInSeconds / 60) : []),
    ...(s ? r('sleep.wakings', s.awakeCount) : []),
    ...(s ? r('sleep.score', s.overallSleepScore?.value) : []),
    ...r('hr.resting', d.restingHeartRateInBeatsPerMinute),
    ...r('stress.level', d.averageStressLevel),
    ...r('energy.bodyBattery', d.bodyBatteryMorning),
    ...r('activity.steps', d.steps),
    ...r('training.load', d.trainingLoad),
  ].filter(inRange)
}

/* ---------------------------------------------------------------- Fitbit */

/** Example: the Fitbit Web API sleep log (stages type), plus the heart and activity summaries. */
export interface FitbitPayload {
  sleep: { isMainSleep: boolean; startTime: string; minutesAsleep: number; minutesToFallAsleep: number; levels: { summary: { deep?: { minutes: number }; rem?: { minutes: number }; light?: { minutes: number }; wake?: { minutes: number; count: number } } } }[]
  restingHeartRate?: number
  dailyRmssd?: number
  steps?: number
  activeMinutes?: number
}

export function fromFitbit(p: FitbitPayload, day: string, syncedAt: string): Reading[] {
  const r = make('fitbit', day, syncedAt)
  const main = p.sleep.find((s) => s.isMainSleep)
  const lv = main?.levels.summary
  return [
    ...(main ? r('sleep.duration', main.minutesAsleep, clockOf(main.startTime)) : []),
    ...(main ? r('sleep.latency', main.minutesToFallAsleep) : []),
    ...(lv ? r('sleep.deep', lv.deep?.minutes) : []),
    ...(lv ? r('sleep.rem', lv.rem?.minutes) : []),
    ...(lv ? r('sleep.wakings', lv.wake?.count) : []),
    ...r('hr.resting', p.restingHeartRate),
    ...r('hrv.rmssd', p.dailyRmssd),
    ...r('activity.steps', p.steps),
    ...r('activity.active_min', p.activeMinutes),
  ].filter(inRange)
}

/* ---------------------------------------------------------------- Samsung Health (illustrative) */

/** Example only: field names to confirm with Samsung's SDK documentation. */
export interface SamsungPayload { sleepMinutes?: number; deepMinutes?: number; remMinutes?: number; sleepScore?: number; energyScore?: number; steps?: number; sleepStart?: string }

export function fromSamsung(p: SamsungPayload, day: string, syncedAt: string): Reading[] {
  const r = make('samsung-health', day, syncedAt)
  return [
    ...r('sleep.duration', p.sleepMinutes, p.sleepStart ? clockOf(p.sleepStart) : undefined),
    ...r('sleep.deep', p.deepMinutes),
    ...r('sleep.rem', p.remMinutes),
    ...r('sleep.score', p.sleepScore),
    ...r('energy.bodyBattery', p.energyScore),
    ...r('activity.steps', p.steps),
  ].filter(inRange)
}

/* ---------------------------------------------------------------- Strava */

/** Example: Strava summary activities (only time, length and effort are read; never the map or the name). */
export interface StravaActivity { start_date_local: string; elapsed_time: number; moving_time: number; suffer_score?: number | null }

export function fromStrava(acts: StravaActivity[], day: string, syncedAt: string): Reading[] {
  const r = make('strava', day, syncedAt)
  const today = acts.filter((a) => dayOf(a.start_date_local) === day)
  if (!today.length) return []
  const endClock = (a: StravaActivity) => clockOf(a.start_date_local) + a.elapsed_time / 60
  return [
    ...r('activity.active_min', today.reduce((t, a) => t + a.moving_time / 60, 0)),
    ...r('training.load', today.some((a) => a.suffer_score != null) ? today.reduce((t, a) => t + (a.suffer_score ?? 0), 0) : undefined),
    ...r('training.late_workout', today.some((a) => endClock(a) >= LATE) ? 1 : 0),
  ].filter(inRange)
}

/* ---------------------------------------------------------------- Todoist */

/** Example: Todoist tasks. `content` exists in the API but is never read. */
export interface TodoistTask { content?: string; is_completed: boolean; due: { date: string; datetime?: string } | null }

/** Counts at `at` (ISO, the person's local time). Late-open is counted at 23:00 or later only. */
export function fromTodoist(tasks: TodoistTask[], at: string, syncedAt: string): Reading[] {
  const day = dayOf(at)
  const r = make('todoist', day, syncedAt)
  const open = tasks.filter((t) => !t.is_completed && t.due)
  const overdue = open.filter((t) => (t.due as { date: string }).date < day).length
  const lateOpen = clockOf(at) >= 23 * 60 ? open.filter((t) => (t.due as { date: string }).date === day).length : undefined
  return [...r('tasks.overdue', overdue), ...r('tasks.late_open', lateOpen, lateOpen === undefined ? undefined : clockOf(at))]
}

/* ---------------------------------------------------------------- Google Calendar, Weather, Whoop */

/** Example: busy blocks from the free/busy query (no titles, no guests). */
export function fromCalendar(busy: { start: string; end: string }[], day: string, syncedAt: string): Reading[] {
  const late = busy.filter((b) => dayOf(b.start) === day && clockOf(b.end) >= 21 * 60)
  const last = late.map((b) => clockOf(b.end)).sort((a, b) => b - a)[0]
  return make('google-calendar', day, syncedAt)('calendar.late_events', late.length, last)
}

export function fromWeather(p: { daylightHours: number }, day: string, syncedAt: string): Reading[] {
  return make('weather', day, syncedAt)('env.weather', p.daylightHours).filter(inRange)
}

/** Example: Whoop recovery and sleep. */
export interface WhoopPayload {
  recovery?: { score: { resting_heart_rate: number; hrv_rmssd_milli: number; recovery_score: number } }
  sleep?: { start: string; score: { stage_summary: { total_light_sleep_time_milli: number; total_slow_wave_sleep_time_milli: number; total_rem_sleep_time_milli: number; disturbance_count: number } } }
  strain?: number
}

export function fromWhoop(p: WhoopPayload, day: string, syncedAt: string): Reading[] {
  const r = make('whoop', day, syncedAt)
  const st = p.sleep?.score.stage_summary
  const min = (ms: number) => ms / 60000
  return [
    ...(st && p.sleep ? r('sleep.duration', min(st.total_light_sleep_time_milli + st.total_slow_wave_sleep_time_milli + st.total_rem_sleep_time_milli), clockOf(p.sleep.start)) : []),
    ...(st ? r('sleep.deep', min(st.total_slow_wave_sleep_time_milli)) : []),
    ...(st ? r('sleep.rem', min(st.total_rem_sleep_time_milli)) : []),
    ...(st ? r('sleep.wakings', st.disturbance_count) : []),
    ...r('hr.resting', p.recovery?.score.resting_heart_rate),
    ...r('hrv.rmssd', p.recovery?.score.hrv_rmssd_milli),
    ...r('training.load', p.strain === undefined ? undefined : p.strain * 10),
  ].filter(inRange)
}

/* ---------------------------------------------------------------- Precedence */

/**
 * When two sources give the same signal for the same day, one wins:
 *   1. the more specific device: a wearable or app that measured it itself
 *      (Garmin, Fitbit, Samsung, Whoop, Oura, Strava, Todoist, Calendar)
 *      beats a hub that aggregates others (Apple Health, Health Connect),
 *      which beats environment and internal sources;
 *   2. then the most recent sync.
 * A hub often re-carries the same device's numbers, sometimes rounded or
 * partial; the device's own summary is the closest to the measurement.
 */
export const SPECIFICITY: Record<string, number> = { 'wearable-hub': 2, wearable: 3, training: 3, productivity: 3, calendar: 3, environment: 1, internal: 1 }

export const specificityOf = (source: string) => {
  const cat = sourceById(source)?.category
  return cat ? SPECIFICITY[cat] : 0
}

/** One reading per signal and day after precedence; readings out of range are dropped. */
export function resolveReadings(readings: Reading[]): Reading[] {
  const best = new Map<string, Reading>()
  for (const r of readings.filter(inRange)) {
    const key = `${r.signal}|${r.day}`
    const cur = best.get(key)
    if (!cur) { best.set(key, r); continue }
    const a = specificityOf(r.source)
    const b = specificityOf(cur.source)
    if (a > b || (a === b && r.syncedAt > cur.syncedAt)) best.set(key, r)
  }
  return [...best.values()].sort((x, y) => (x.day === y.day ? x.signal.localeCompare(y.signal) : x.day.localeCompare(y.day)))
}

export const ALL_SIGNAL_IDS = SIGNAL_IDS
