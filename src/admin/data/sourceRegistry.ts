/**
 * External data sources for the AI brain (the business owner's Data Sources &
 * Open API Integrations brief, 17 Dec 2026; docs/briefs/data-sources-open-api.md).
 *
 * One registry, Zod-validated, with every source the product has ever listed:
 *   - approved:        the seven open-API platforms in the brief, in its priority;
 *   - existing:        sources already in the prototype but not in the brief's
 *                      approved list (Whoop, Google Calendar, Weather, Conversation
 *                      history, Oura, Location). Kept, flagged for the business owner;
 *   - removed-no-api:  the five the brief removed, kept here so the decision and
 *                      its reason stay on record. Never shown to users.
 *
 * Product rule (brief): every connector follows the privacy promise on screen,
 * "Summaries only, never raw messages. Pause any time."
 *
 * Platform facts are stated only where they are public and certain; anything
 * else keeps the brief's own wording and is marked "per brief". No rate limits
 * or prices are given: none are known here. Sync cadences are our assumption.
 */
import { z } from 'zod'

export const CATEGORIES = ['wearable-hub', 'wearable', 'training', 'productivity', 'calendar', 'environment', 'internal'] as const
export type SourceCategory = (typeof CATEGORIES)[number]

export const CATEGORY_LABEL: Record<SourceCategory, string> = {
  'wearable-hub': 'Wearable hub',
  wearable: 'Wearable',
  training: 'Training',
  productivity: 'Productivity',
  calendar: 'Calendar',
  environment: 'Environment',
  internal: 'Internal',
}

/** Where the connection has to be made: on an iPhone, on an Android phone, a web OAuth flow, our server, or inside Aurelia. */
export const PLATFORMS = ['native-ios', 'native-android', 'web-oauth', 'server', 'internal'] as const
export type Platform = (typeof PLATFORMS)[number]

export const STATUSES = ['approved', 'existing', 'removed-no-api'] as const
export type SourceStatus = (typeof STATUSES)[number]

export const SIGNAL_IDS = [
  'sleep.duration',
  'sleep.deep',
  'sleep.rem',
  'sleep.latency',
  'sleep.wakings',
  'sleep.score',
  'hr.resting',
  'hrv.rmssd',
  'stress.level',
  'energy.bodyBattery',
  'activity.steps',
  'activity.active_min',
  'training.load',
  'training.late_workout',
  'tasks.overdue',
  'tasks.late_open',
  'calendar.late_events',
  'env.weather',
] as const
export type SignalId = (typeof SIGNAL_IDS)[number]

const sourceSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  category: z.enum(CATEGORIES),
  /** The access type in the brief's words (or ours for sources outside it). */
  access: z.string().min(1),
  auth: z.string().min(1),
  platform: z.enum(PLATFORMS),
  status: z.enum(STATUSES),
  /** Why it has this status. */
  reason: z.string().min(1),
  /** 1 = first. Approved sources only; the brief puts Apple Health and Health Connect first. */
  priority: z.number().int().positive().nullable(),
  /** What the brief says it syncs (or ours for sources outside it). */
  data: z.string().min(1),
  signals: z.array(z.enum(SIGNAL_IDS)),
  /** How often a summary is pulled. Our assumption, labelled, until the backend sets it. */
  cadence: z.object({ text: z.string().min(1), assumption: z.literal(true) }).nullable(),
  /** What Aurelia keeps from it, in one line, for the person. */
  privacy: z.string().min(1),
  /** Shown on the app's Data sources screen (v15). Removed sources never are. */
  inApp: z.boolean(),
  /** A question the business owner has to answer. */
  decision: z.string().optional(),
})
export type DataSource = z.infer<typeof sourceSchema>

export const registrySchema = z
  .array(sourceSchema)
  .superRefine((list, ctx) => {
    const ids = new Set<string>()
    for (const s of list) {
      if (ids.has(s.id)) ctx.addIssue({ code: 'custom', message: `duplicate id ${s.id}` })
      ids.add(s.id)
      if (s.status === 'approved' && s.priority === null) ctx.addIssue({ code: 'custom', message: `${s.id}: approved needs a priority` })
      if (s.status !== 'approved' && s.priority !== null) ctx.addIssue({ code: 'custom', message: `${s.id}: only approved sources have a priority` })
      if (s.status === 'removed-no-api' && (s.inApp || s.signals.length > 0)) ctx.addIssue({ code: 'custom', message: `${s.id}: a removed source is not shown and provides no signals` })
      if (s.status === 'existing' && !s.decision) ctx.addIssue({ code: 'custom', message: `${s.id}: an existing source needs a decision for the business owner` })
    }
  })

export const PRIVACY_PROMISE = 'Summaries only, never raw messages. Pause any time.'
const cad = (text: string) => ({ text, assumption: true as const })
const SUMMARIES = 'Daily summaries only; never raw samples, messages or titles.'

const RAW: DataSource[] = [
  /* ------------------------------------------------------------ Approved (the brief, in its order) */
  {
    id: 'apple-health', name: 'Apple Health', category: 'wearable-hub',
    access: 'On-device iOS SDK (HealthKit)', auth: 'iOS permission sheet per data type; no cloud API', platform: 'native-ios',
    status: 'approved', reason: 'Approved in the brief; first priority because it covers iPhone and many compatible wearables (Apple Watch included).', priority: 1,
    data: 'Sleep stages, heart rate, HRV and workout summaries', signals: ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.wakings', 'hr.resting', 'activity.steps', 'activity.active_min', 'training.late_workout'],
    cadence: cad('When the app opens and once overnight (background delivery)'), privacy: SUMMARIES, inApp: true,
  },
  {
    id: 'health-connect', name: 'Google Health Connect', category: 'wearable-hub',
    access: 'Official Android API (on-device)', auth: 'Android permission per record type', platform: 'native-android',
    status: 'approved', reason: 'Approved in the brief; first priority alongside Apple Health, one hub for many Android apps and wearables.', priority: 1,
    data: 'Sleep, activity and recovery', signals: ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.wakings', 'hr.resting', 'hrv.rmssd', 'activity.steps', 'activity.active_min', 'training.late_workout'],
    cadence: cad('When the app opens and once overnight'), privacy: SUMMARIES, inApp: true,
  },
  {
    id: 'garmin', name: 'Garmin Connect', category: 'wearable',
    access: 'Partner REST API (per brief)', auth: 'OAuth, after acceptance into Garmin’s developer programme', platform: 'web-oauth',
    status: 'approved', reason: 'Approved in the brief: sleep score, Body Battery, stress and training load explain evening fatigue and recovery.', priority: 3,
    data: 'Sleep scores, Body Battery, stress, training load', signals: ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.wakings', 'sleep.score', 'hr.resting', 'stress.level', 'energy.bodyBattery', 'activity.steps', 'training.load'],
    cadence: cad('Pushed by Garmin when a summary is ready; we keep the daily summary'), privacy: SUMMARIES, inApp: true,
  },
  {
    id: 'fitbit', name: 'Fitbit', category: 'wearable',
    access: 'Open Web API', auth: 'OAuth 2.0', platform: 'web-oauth',
    status: 'approved', reason: 'Approved in the brief: baseline sleep duration, heart-rate trends and daily movement.', priority: 4,
    data: 'Sleep duration, heart-rate trends, daily movement', signals: ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.latency', 'sleep.wakings', 'hr.resting', 'hrv.rmssd', 'activity.steps', 'activity.active_min'],
    cadence: cad('Each morning after the main sleep, and on subscription notifications'), privacy: SUMMARIES, inApp: true,
  },
  {
    id: 'samsung-health', name: 'Samsung Health', category: 'wearable',
    access: 'Developer SDK & API (per brief)', auth: 'Samsung developer partnership and on-device permission (per brief; confirm with Samsung)', platform: 'native-android',
    status: 'approved', reason: 'Approved in the brief: sleep, energy score and daily activity on Android and Galaxy devices.', priority: 5,
    data: 'Sleep tracking, energy score, daily activity', signals: ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.score', 'energy.bodyBattery', 'activity.steps'],
    cadence: cad('When the app opens and once overnight'), privacy: SUMMARIES, inApp: true,
  },
  {
    id: 'strava', name: 'Strava', category: 'training',
    access: 'Public REST API', auth: 'OAuth 2.0', platform: 'web-oauth',
    status: 'approved', reason: 'Approved in the brief: workout timing, intensity and load affect night-time arousal and sleep drive.', priority: 6,
    data: 'Workout timing, intensity, training load', signals: ['training.load', 'training.late_workout', 'activity.active_min'],
    cadence: cad('On each new activity (webhook)'), privacy: 'Time, length and effort of each workout; never routes, maps, photos or comments.', inApp: true,
  },
  {
    id: 'todoist', name: 'Todoist', category: 'productivity',
    access: 'Public REST API', auth: 'OAuth 2.0', platform: 'web-oauth',
    status: 'approved', reason: 'Approved in the brief: overdue or late-night unfinished tasks often fuel midnight mental loops.', priority: 7,
    data: 'Overdue and late-night unfinished tasks', signals: ['tasks.overdue', 'tasks.late_open'],
    cadence: cad('Hourly in the evening, once by day'), privacy: 'Counts of open and overdue tasks only; never task names, notes or projects.', inApp: true,
  },

  /* ------------------------------------------------------------ Existing in the prototype, not in the brief */
  {
    id: 'whoop', name: 'Whoop', category: 'wearable',
    access: 'Public developer API', auth: 'OAuth 2.0', platform: 'web-oauth',
    status: 'existing', reason: 'Already in the prototype (one interviewed user wears one, U053). It has a public developer API but is not in the brief’s approved list.', priority: null,
    data: 'Sleep, recovery, HRV, strain', signals: ['sleep.duration', 'sleep.deep', 'sleep.rem', 'sleep.wakings', 'hr.resting', 'hrv.rmssd', 'training.load'],
    cadence: cad('Pushed on new sleep and recovery (webhook)'), privacy: SUMMARIES, inApp: true,
    decision: 'Add Whoop to the approved list, or remove it from the app? It has an open OAuth API; it was not in the brief.',
  },
  {
    id: 'google-calendar', name: 'Google Calendar', category: 'calendar',
    access: 'Public REST API (Google Calendar API)', auth: 'OAuth 2.0 (Google sign-in, read-only busy times)', platform: 'web-oauth',
    status: 'existing', reason: 'Already in the prototype. It has an open API; not in the brief’s list. Used for reminder timing and late evenings.', priority: null,
    data: 'Busy blocks only', signals: ['calendar.late_events'],
    cadence: cad('Every evening and before a reminder'), privacy: 'Busy blocks only; never titles, guests or places.', inApp: true,
    decision: 'Keep Google Calendar as an approved source? It has an open API and drives reminder timing.',
  },
  {
    id: 'weather', name: 'Weather', category: 'environment',
    access: 'Public weather API (not a personal account)', auth: 'Our server key; nothing for the person to sign in to', platform: 'server',
    status: 'existing', reason: 'Already in the prototype. A public API about the place, not a personal data source; it needs only a coarse area.', priority: null,
    data: 'Daylight, temperature, pressure', signals: ['env.weather'],
    cadence: cad('Once a day'), privacy: 'Your rough area only, to know daylight and weather.', inApp: true,
    decision: 'Keep Weather as context (not a personal source)? It needs a coarse location.',
  },
  {
    id: 'conversation-history', name: 'Conversation history', category: 'internal',
    access: 'Internal (Aurelia’s own chats)', auth: 'None: it is the person’s own use of Aurelia', platform: 'internal',
    status: 'existing', reason: 'Already in the prototype. Internal, not an external connector.', priority: null,
    data: 'What the person asked for and what helped', signals: [],
    cadence: null, privacy: 'What you asked Aurelia for and what helped; can be paused like any other source.', inApp: true,
    decision: 'Keep as an internal source on the same screen, with the same pause?',
  },
  {
    id: 'oura', name: 'Oura Ring', category: 'wearable',
    access: 'Public developer API', auth: 'OAuth 2.0', platform: 'web-oauth',
    status: 'existing', reason: 'Listed in v1–v14 Data sources; not in the brief. Not shown on the v15 screen until decided.', priority: null,
    data: 'Readiness, HRV, sleep', signals: ['sleep.duration', 'sleep.deep', 'sleep.rem', 'hr.resting', 'hrv.rmssd'],
    cadence: cad('Each morning'), privacy: SUMMARIES, inApp: false,
    decision: 'Oura has an open OAuth API and was in earlier designs. Approve or drop?',
  },
  {
    id: 'location', name: 'Location', category: 'environment',
    access: 'Device location (coarse)', auth: 'OS permission', platform: 'internal',
    status: 'existing', reason: 'Listed in v1–v14 Data sources for season and daylight. Weather needs a coarse area; not shown separately on v15.', priority: null,
    data: 'Coarse area', signals: [],
    cadence: cad('Once a day'), privacy: 'Your rough area only.', inApp: false,
    decision: 'Fold location into Weather (one consent), or keep it separate?',
  },

  /* ------------------------------------------------------------ Removed in the brief: no open public API */
  ...([
    ['sleep-cycle', 'Sleep Cycle', 'wearable', 'No open public API for third-party developers to pull user sleep logs directly.'],
    ['headspace-calm', 'Headspace / Calm', 'internal', 'Closed consumer ecosystems with no open public API for reading user session history.'],
    ['myfitnesspal', 'MyFitnessPal', 'productivity', 'No open public API for general developers (restricted to closed enterprise partnerships).'],
    ['screen-time', 'Apple Screen Time / Android Digital Wellbeing', 'productivity', 'OS-level privacy restrictions block remote third-party access to raw usage logs.'],
    ['apple-reminders', 'Apple Reminders', 'productivity', 'No open cloud or REST API; reachable only locally on iOS through EventKit.'],
  ] as const).map(([id, name, category, reason]): DataSource => ({
    id, name, category, access: 'No open public API (per brief)', auth: 'n/a', platform: 'internal',
    status: 'removed-no-api', reason, priority: null, data: 'Not integrated', signals: [], cadence: null,
    privacy: 'Not connected.', inApp: false,
  })),
]

/** The registry, validated once at load: a bad entry fails the tests, not a screen. */
export const DATA_SOURCES: DataSource[] = registrySchema.parse(RAW)

export const sourceById = (id: string) => DATA_SOURCES.find((s) => s.id === id)

/** Approved sources by the brief's priority (ties keep the brief's order). */
export const approvedSources = () => DATA_SOURCES.filter((s) => s.status === 'approved').sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
export const existingSources = () => DATA_SOURCES.filter((s) => s.status === 'existing')
export const removedSources = () => DATA_SOURCES.filter((s) => s.status === 'removed-no-api')
/** What the app may show: never a removed source. */
export const appSources = () => [...approvedSources(), ...existingSources()].filter((s) => s.inApp)
/** Connected on a phone only: the web cannot open these. */
export const isNativeOnly = (s: Pick<DataSource, 'platform'>) => s.platform === 'native-ios' || s.platform === 'native-android'
/** The business owner's open questions about sources. */
export const sourceDecisions = () => DATA_SOURCES.filter((s) => s.decision).map((s) => ({ id: s.id, name: s.name, question: s.decision as string }))

/** The prototype's v1–v14 source ids → the registry. Apple Watch arrives through Apple Health. */
export const LEGACY_SOURCE: Record<string, string> = {
  'apple-watch': 'apple-health',
  'oura-ring': 'oura',
  whoop: 'whoop',
  'google-calendar': 'google-calendar',
  'conversation-history': 'conversation-history',
  'weather-data': 'weather',
  'location-data': 'location',
}
