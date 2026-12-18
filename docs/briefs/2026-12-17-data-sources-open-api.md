# Brief: External data sources with open developer APIs (17 Dec 2026)

*Summary of the business owner's two-page brief "Data Sources & Open API Integrations" (A143). Built as U299 (J405).*

**Product rule.** Every external connector follows the privacy promise already on screen: "Summaries only, never raw messages. Pause any time." Apple Health (HealthKit) and Google Health Connect come first: they cover many wearables with fewer custom integrations.

**Current prototype screen.** Data sources with toggles for Apple Watch, Google Calendar, Conversation History, Weather Data and Whoop.

**Approved integrations (open API or SDK, over 1M users):**

| Platform | Access (brief) | What it syncs |
| --- | --- | --- |
| Apple Health (HealthKit) | On-device iOS SDK | Sleep stages, heart rate, HRV, workout summaries |
| Google Health Connect | Official Android API | Sleep, activity, recovery |
| Garmin Connect | Partner REST API | Sleep scores, Body Battery, stress, training load |
| Fitbit | Open Web API (OAuth 2.0) | Sleep duration, heart-rate trends, daily movement |
| Samsung Health | Developer SDK & API | Sleep, energy scores, daily activity |
| Strava | Public REST API | Workout timing, intensity, training load |
| Todoist | Public REST API | Overdue or late-night unfinished tasks |

**Removed (no open public developer API):** Sleep Cycle; Headspace / Calm; MyFitnessPal; Apple Screen Time / Android Digital Wellbeing; Apple Reminders (EventKit, local only).
