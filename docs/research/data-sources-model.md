# Data sources in the AI brain (U299, J405)

From the business owner's brief (`docs/briefs/2026-12-17-data-sources-open-api.md`, A143). Everything here is a model in code: no connector is live, no OAuth app exists, and every reading shown anywhere is an example or simulated.

## Files

| File | What |
| --- | --- |
| `src/admin/data/sourceRegistry.ts` | The registry, Zod-validated (named so because `dataSources.ts` already holds the per-report "Data sources" blocks, U146) |
| `src/admin/data/signals.ts` | The unified signal model, the normalisers per source, precedence |
| `src/admin/data/signalRules.ts` | `decideFromSignals`: insights, "I'm already ok", next-chapter adjustment, reminder timing, safety guard, missing data |
| `src/admin/data/dataConsent.ts` | Consent states, storage and retention, GDPR notes |
| `src/brain/dataSignals.ts` (exported from `src/brain`) | `signalsForPerson`, `decideFromSignals` |
| `src/admin/data/simulation/personaSignals.ts` | Seeded, simulated signal series per persona |
| `src/v15/DataSourcesV15.tsx` | v15's Progress → Data sources |
| `src/admin/pages/BrainDataSourcesPage.tsx` | Admin → Overview (AI brain) → Data sources, `/admin/brain-data-sources`, `RELEASES.brainDataSources` (staging) |

## Registry

| Source | Category | Platform | Status | Priority |
| --- | --- | --- | --- | --- |
| Apple Health | wearable hub | native-ios (no cloud API) | approved | 1 |
| Google Health Connect | wearable hub | native-android (on-device) | approved | 1 |
| Garmin Connect | wearable | web-oauth, partner programme | approved | 3 |
| Fitbit | wearable | web-oauth (OAuth 2.0) | approved | 4 |
| Samsung Health | wearable | native-android (SDK; per brief) | approved | 5 |
| Strava | training | web-oauth (OAuth 2.0) | approved | 6 |
| Todoist | productivity | web-oauth (OAuth 2.0) | approved | 7 |
| Whoop | wearable | web-oauth (OAuth 2.0) | existing | – |
| Google Calendar | calendar | web-oauth (OAuth 2.0) | existing | – |
| Weather | environment | server (public API, not personal) | existing | – |
| Conversation history | internal | internal | existing | – |
| Oura Ring | wearable | web-oauth | existing (hidden on v15) | – |
| Location | environment | internal | existing (hidden on v15) | – |
| Sleep Cycle, Headspace / Calm, MyFitnessPal, Screen Time / Digital Wellbeing, Apple Reminders | – | – | removed-no-api | – |

Priority: the brief puts Apple Health and Health Connect first (both 1); the others follow the brief's table order. Apple Watch is not a separate source any more: its data arrives through Apple Health. Sync cadences are our assumption. No rate limits or prices are given anywhere, none are known. Where a platform fact was not certain (Garmin's and Samsung's access details) the brief's words are kept and marked "per brief".

## Signals

`sleep.duration`, `sleep.deep`, `sleep.rem`, `sleep.latency`, `sleep.wakings`, `sleep.score`, `hr.resting`, `hrv.rmssd`, `stress.level`, `energy.bodyBattery`, `activity.steps`, `activity.active_min`, `training.load`, `training.late_workout`, `tasks.overdue`, `tasks.late_open`, `calendar.late_events`, `env.weather`. Each has a unit, a valid range (out-of-range readings are dropped) and a per-source mapping (shown on the admin page). Notes: HealthKit's HRV is SDNN, so it is not mapped to `hrv.rmssd`; Garmin's and Samsung's field names are illustrative until checked against partner documentation; Todoist task text and calendar titles are never read.

**Precedence.** Same signal, same day: the more specific device (a wearable or app that measured it) beats a hub (Apple Health, Health Connect), which beats environment and internal; then the most recent sync wins.

## Rules (all thresholds are assumptions, `needsReview`)

| Rule | Threshold | Points at trigger (badStates.ts) |
| --- | --- | --- |
| Late workouts → slower sleep onset | late workout on ≥ 3 of 7 nights, latency ≥ 5 min longer after them | sleep `body-clock`, stress `always-on`, anxiety `physical-panic` |
| Tasks open at 23:00 → racing mind | ≥ 3 of 7 nights, or ≥ 5 overdue | sleep `racing-mind`, stress `rumination`, anxiety `worry-spiral`, low mood `self-criticism` |
| Late calendar | ≥ 3 blocks past 21:00 in 7 days | sleep `body-clock`, stress `workload`, anxiety `uncertainty` |
| High stress level | mean ≥ 50 over 3 days | sleep `body-tension`, stress `always-on`, anxiety `physical-panic` |
| Low energy | latest energy < 30 | low mood `low-energy`, stress `always-on` |
| Poor recovery | HRV ≥ 20 % under own 7-day mean, or resting HR ≥ 5 over | – |
| "I'm already ok" | good = mean sleep ≥ 420 min, latency ≤ 20, no poor recovery, ≥ 4 nights | good → offer maintenance; mixed → continue gently; no data → ask. Never overrules the person |
| Dose-down | low energy or poor recovery → 60 % of the chapter, minimum 3 min | lead practice = the matched trigger's lead |
| Reminder | 60 min before median sleep onset; after the last late event if later; default 21:00 | – |
| Missing / stale | no usable reading in 3 days → ask; silent connected source → stale | nothing assumed from a gap |
| No diagnosis | every text checked against condition words; device data never routes to safety alone | only the existing safety route |

## Consent

States: not connected, connected, paused, disconnected, deleted. Only `connected` is used; a paused source gives no reading and no insight (its summaries stay as a baseline). Raw samples are never stored; summaries 13 months (assumption), delete erases at once and from backups within 30 days (assumption). GDPR notes are on the admin page and need legal review.

## Decisions for the business owner

1. Whoop: open OAuth API, already in the app, not in the brief. Approve or remove?
2. Google Calendar: open API, drives reminder timing. Approve?
3. Weather: public API, context not a personal source. Keep?
4. Conversation history: internal; keep on the same screen with the same pause?
5. Oura Ring: open API, in v1–v14, hidden on v15. Approve or drop?
6. Location: fold into Weather as one consent, or keep separate?
7. Retention periods and every rule threshold above.

## What the backend team must build

- **A native app** (iOS and Android): HealthKit has no cloud API and Health Connect and Samsung Health are on-device; the web can only say "Available in the Aurelia app". The app reads, summarises on the device and posts daily summaries.
- **OAuth apps** with Fitbit, Strava, Todoist (and Whoop, Google Calendar, Oura if approved): client registration, token storage and refresh, revoke on disconnect.
- **Garmin partner approval** (Garmin Connect developer programme) and Samsung's partnership, before any build.
- **Webhooks and sync**: Garmin push, Strava and Whoop webhooks, Fitbit subscriptions; a scheduled pull for the rest; a worker that runs the normalisers in `signals.ts` and stores only `Reading` summaries.
- **Consent storage** per person and source with an audit trail; pause and delete wired to the brain's reads.
