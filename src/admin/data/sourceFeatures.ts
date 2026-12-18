/**
 * Admin → Data sources · impact → one source: what the platform can actually
 * give (its public features / data types), and for each one how it connects
 * to the AI brain: feature → signal → rule → chapter (AKP) change → wellness
 * area. The chain is derived from the registry (sourceRegistry.ts), the
 * signal map (signals.ts) and the rules (signalRules.ts); nothing is linked
 * by hand, so a feature we do not read shows "Not used yet".
 *
 * Feature lists are the platforms' public developer capabilities. Anything we
 * are not sure of carries `verify: true` and shows "to verify".
 */
import type { BrainDecisionType } from './simulation/simulation'
import { RULE_TRIGGER } from './signalRules'
import { ANXIETY_ID, LOW_MOOD_ID, SLEEP_ID, STRESS_ID } from './badStates'
import { DATA_SOURCES, type DataSource, type SignalId } from './sourceRegistry'
import { RULE_SIGNALS, RULE_TYPE } from './sourceImpact'

export type FeatureIcon = 'sleep' | 'heart' | 'hrv' | 'steps' | 'workout' | 'mind' | 'mood' | 'cycle' | 'lungs' | 'oxygen' | 'temp' | 'sun' | 'stress' | 'energy' | 'load' | 'calendar' | 'tasks' | 'map' | 'chat' | 'score'

export interface SourceFeature {
  name: string
  icon: FeatureIcon
  /** One short plain line. */
  text: string
  /** The platform's own name for it (API type / endpoint). */
  api: string
  /** Signals our brain takes from it (must be in the source's registry signals). */
  signals: SignalId[]
  /** We deliberately never read it (privacy). */
  never?: boolean
  /** Why it is not used, or a caveat. */
  note?: string
  /** Not certain from public docs; check before building. */
  verify?: boolean
}

const f = (name: string, icon: FeatureIcon, text: string, api: string, signals: SignalId[] = [], extra: Partial<SourceFeature> = {}): SourceFeature => ({ name, icon, text, api, signals, ...extra })
const SLEEP: SignalId[] = ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.wakings']

export const SOURCE_FEATURES: Record<string, SourceFeature[]> = {
  'apple-health': [
    f('Sleep stages', 'sleep', 'Time asleep, deep, REM, core and awake.', 'HKCategoryTypeIdentifier.sleepAnalysis (stages since iOS 16)', SLEEP),
    f('Resting heart rate', 'heart', 'Daily resting pulse.', 'HKQuantityTypeIdentifier.restingHeartRate', ['hr.resting']),
    f('Heart rate variability', 'hrv', 'Daily HRV from Apple Watch.', 'HKQuantityTypeIdentifier.heartRateVariabilitySDNN', [], { note: 'Apple gives SDNN; our recovery rule reads RMSSD. Needs its own baseline before use.' }),
    f('Steps', 'steps', 'Daily step count.', 'HKQuantityTypeIdentifier.stepCount', ['activity.steps']),
    f('Exercise minutes', 'workout', 'Minutes of brisk movement.', 'HKQuantityTypeIdentifier.appleExerciseTime', ['activity.active_min']),
    f('Workouts', 'load', 'Each workout with start and end time.', 'HKWorkout', ['training.late_workout']),
    f('Mindful minutes', 'mind', 'Meditation and breathing sessions.', 'HKCategoryTypeIdentifier.mindfulSession', [], { note: 'Could show practice outside Aurelia. No rule yet.' }),
    f('State of Mind', 'mood', 'Logged moods and emotions.', 'HKStateOfMind (iOS 18+)', [], { note: 'Close to our own check-ins. Not read yet.' }),
    f('Menstrual cycle', 'cycle', 'Period and cycle logs.', 'HKCategoryTypeIdentifier.menstrualFlow', [], { note: 'Sensitive. Not read.' }),
    f('Respiratory rate', 'lungs', 'Breaths per minute during sleep.', 'HKQuantityTypeIdentifier.respiratoryRate'),
    f('Blood oxygen', 'oxygen', 'SpO₂ readings.', 'HKQuantityTypeIdentifier.oxygenSaturation'),
    f('Wrist temperature', 'temp', 'Nightly change from baseline.', 'HKQuantityTypeIdentifier.appleSleepingWristTemperature'),
    f('Time in daylight', 'sun', 'Minutes outdoors in daylight.', 'HKQuantityTypeIdentifier.timeInDaylight (iOS 17+)', [], { note: 'Relevant to the body clock. No rule yet.' }),
  ],
  'health-connect': [
    f('Sleep stages', 'sleep', 'Sleep sessions with light, deep, REM, awake.', 'SleepSessionRecord', SLEEP),
    f('Resting heart rate', 'heart', 'Daily resting pulse.', 'RestingHeartRateRecord', ['hr.resting']),
    f('Heart rate variability', 'hrv', 'HRV (RMSSD).', 'HeartRateVariabilityRmssdRecord', ['hrv.rmssd']),
    f('Steps', 'steps', 'Daily step count.', 'StepsRecord', ['activity.steps']),
    f('Exercise sessions', 'workout', 'Workouts with start and end time.', 'ExerciseSessionRecord', ['activity.active_min', 'training.late_workout']),
    f('Mindfulness sessions', 'mind', 'Meditation sessions.', 'MindfulnessSessionRecord', [], { verify: true, note: 'Newer record type; check availability by Android version.' }),
    f('Menstruation', 'cycle', 'Period and cycle logs.', 'MenstruationFlowRecord / MenstruationPeriodRecord', [], { note: 'Sensitive. Not read.' }),
    f('Respiratory rate', 'lungs', 'Breaths per minute.', 'RespiratoryRateRecord'),
    f('Blood oxygen', 'oxygen', 'SpO₂ readings.', 'OxygenSaturationRecord'),
    f('Skin temperature', 'temp', 'Change from baseline.', 'SkinTemperatureRecord', [], { verify: true }),
  ],
  garmin: [
    f('Sleep stages + score', 'sleep', 'Deep, light, REM, awake and a sleep score.', 'Health API · sleeps', [...SLEEP, 'sleep.score']),
    f('Stress level', 'stress', 'All-day stress, 0–100.', 'Health API · dailies averageStressLevel / stressDetails', ['stress.level']),
    f('Body Battery', 'energy', 'Energy reserve, 0–100.', 'Health API · Body Battery in stressDetails', ['energy.bodyBattery'], { verify: true }),
    f('Resting heart rate + steps', 'heart', 'Daily summary.', 'Health API · dailies', ['hr.resting', 'activity.steps']),
    f('Training load', 'load', 'Effort of recent training.', 'per brief', ['training.load'], { verify: true, note: 'Named in the brief; confirm it is in the partner API.' }),
    f('HRV status', 'hrv', 'Overnight HRV.', 'Health API · hrv', [], { verify: true, note: 'Not mapped yet.' }),
    f('Activities', 'workout', 'Each workout with times.', 'Activity API', [], { note: 'Not mapped to the late-workout signal yet.' }),
    f('Pulse Ox + respiration', 'oxygen', 'SpO₂ and breathing rate.', 'Health API · pulseOx, respiration'),
  ],
  fitbit: [
    f('Sleep stages', 'sleep', 'Deep, light, REM, wake and time to fall asleep.', 'Web API · sleep log (levels.summary, minutesToFallAsleep)', [...SLEEP, 'sleep.latency']),
    f('Resting heart rate', 'heart', 'Daily resting pulse.', 'Web API · heart rate (restingHeartRate)', ['hr.resting']),
    f('Heart rate variability', 'hrv', 'Nightly HRV (RMSSD).', 'Web API · hrv (dailyRmssd)', ['hrv.rmssd']),
    f('Activity', 'steps', 'Steps and active minutes.', 'Web API · activity summary', ['activity.steps', 'activity.active_min']),
    f('Exercise log', 'workout', 'Each workout with start time.', 'Web API · activity log list', [], { note: 'Not mapped to the late-workout signal yet.' }),
    f('SpO₂, breathing, skin temp', 'oxygen', 'Nightly readings.', 'Web API · spo2, br, temp'),
  ],
  'samsung-health': [
    f('Sleep stages + score', 'sleep', 'Sleep stages and a sleep score.', 'Samsung Health Data SDK (per brief)', ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.score'], { verify: true }),
    f('Energy score', 'energy', 'Morning energy, 0–100.', 'per brief', ['energy.bodyBattery'], { verify: true, note: 'Named in the brief; confirm third-party access.' }),
    f('Steps', 'steps', 'Daily step count.', 'Samsung Health Data SDK', ['activity.steps'], { verify: true }),
    f('Heart rate', 'heart', 'Heart-rate readings.', 'Samsung Health Data SDK', [], { verify: true, note: 'Not mapped yet.' }),
    f('Blood oxygen, skin temp', 'oxygen', 'Readings from Galaxy Watch.', 'Samsung Health Data SDK', [], { verify: true }),
  ],
  strava: [
    f('Activities', 'workout', 'Each workout: start time and moving time.', 'GET /athlete/activities (start_date_local, moving_time)', ['training.late_workout', 'activity.active_min']),
    f('Relative Effort', 'load', 'How hard each workout was.', 'activity.suffer_score', ['training.load']),
    f('Heart-rate streams', 'heart', 'Second-by-second heart rate.', 'GET /activities/{id}/streams', [], { note: 'Too detailed; the summary is enough.' }),
    f('Routes, maps, photos', 'map', 'Where the person trained.', 'map.summary_polyline, photos', [], { never: true }),
  ],
  todoist: [
    f('Overdue tasks', 'tasks', 'How many tasks are past due.', 'REST API · tasks (due.date)', ['tasks.overdue']),
    f('Tasks open late', 'tasks', 'Tasks due today still open at 23:00.', 'REST API · tasks (due.date, is_completed)', ['tasks.late_open']),
    f('Task names, notes, projects', 'chat', 'What the tasks say.', 'content, description', [], { never: true }),
  ],
  whoop: [
    f('Sleep stages', 'sleep', 'Slow-wave, REM, light, awake, disturbances.', 'API v2 · sleep', SLEEP),
    f('Recovery', 'hrv', 'HRV, resting heart rate, recovery %.', 'API v2 · recovery (hrv_rmssd_milli, resting_heart_rate)', ['hrv.rmssd', 'hr.resting']),
    f('Strain', 'load', 'Daily strain, 0–21.', 'API v2 · cycle (strain)', ['training.load']),
    f('Workouts', 'workout', 'Each workout with times.', 'API v2 · workout', [], { note: 'Not mapped to the late-workout signal yet.' }),
  ],
  oura: [
    f('Sleep', 'sleep', 'Total, deep and REM sleep.', 'API v2 · sleep', ['sleep.duration', 'sleep.deep', 'sleep.rem']),
    f('Night heart + HRV', 'hrv', 'Lowest heart rate and average HRV.', 'API v2 · sleep (lowest_heart_rate, average_hrv)', ['hr.resting', 'hrv.rmssd']),
    f('Readiness score', 'score', 'Daily readiness, 0–100.', 'API v2 · daily_readiness', [], { note: 'Oura’s own score; we use the raw parts.' }),
    f('Daily activity', 'steps', 'Steps and activity.', 'API v2 · daily_activity', [], { note: 'Not mapped yet.' }),
    f('Daily stress', 'stress', 'Stress and recovery time.', 'API v2 · daily_stress', [], { verify: true, note: 'Not mapped yet.' }),
  ],
  'google-calendar': [
    f('Busy times', 'calendar', 'When the person is busy, late evenings included.', 'Calendar API · freeBusy', ['calendar.late_events']),
    f('Event titles, guests, places', 'chat', 'What the meetings are.', 'events (summary, attendees, location)', [], { never: true }),
  ],
  weather: [
    f('Daylight hours', 'sun', 'Sunrise to sunset for the area.', 'Public weather API', ['env.weather'], { note: 'Read, but no rule uses it yet.' }),
    f('Temperature, pressure', 'temp', 'Local conditions.', 'Public weather API'),
  ],
  'conversation-history': [
    f('What the person asked', 'chat', 'Briefs and chat with Aurelia.', 'Internal', [], { note: 'Shapes the chat and the plan, not the data rules.' }),
    f('Check-ins', 'mood', '“How do you feel now?” answers.', 'Internal', [], { note: 'Drives the journey; not a device signal.' }),
  ],
  location: [
    f('Rough area', 'map', 'City-level area only.', 'OS location (coarse)', [], { note: 'Only to find daylight for Weather.' }),
  ],
}

export type FeatureState = 'used' | 'collected' | 'not-used' | 'never'
export type WellnessArea = 'Sleep' | 'Stress' | 'Anxiety' | 'Low mood' | 'Any area'

const FLIP_AREA: Record<string, WellnessArea> = { [SLEEP_ID]: 'Sleep', [STRESS_ID]: 'Stress', [ANXIETY_ID]: 'Anxiety', [LOW_MOOD_ID]: 'Low mood' }

export interface FeatureChain {
  state: FeatureState
  rules: string[]
  decisions: BrainDecisionType[]
  areas: WellnessArea[]
}

/** Rules that read any of these signals. */
export const rulesForSignals = (signals: SignalId[]) => Object.entries(RULE_SIGNALS).filter(([, s]) => s.some((x) => signals.includes(x))).map(([id]) => id)

/** Wellness areas a rule speaks to: insight rules by the StateFlips they point at; chapter-wide rules apply to any area. */
export function areasForRule(rule: string): WellnessArea[] {
  const m = RULE_TRIGGER[rule]
  if (m) return Object.keys(m).map((k) => FLIP_AREA[k]).filter(Boolean)
  return ['Any area']
}

export function featureChain(ft: SourceFeature): FeatureChain {
  const rules = rulesForSignals(ft.signals)
  const state: FeatureState = ft.never ? 'never' : !ft.signals.length ? 'not-used' : rules.length ? 'used' : 'collected'
  const order: WellnessArea[] = ['Sleep', 'Stress', 'Anxiety', 'Low mood', 'Any area']
  const areas = [...new Set(rules.flatMap(areasForRule))].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  return { state, rules, decisions: [...new Set(rules.map((r) => RULE_TYPE[r]))], areas }
}

export const featuresFor = (s: Pick<DataSource, 'id'>) => SOURCE_FEATURES[s.id] ?? []

/** Sources with a detail page: every source that is not removed. */
export const detailSources = () => DATA_SOURCES.filter((s) => s.status !== 'removed-no-api')
