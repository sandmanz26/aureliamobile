# Migration from localStorage

Today everything a person does lives in their browser (`src/lib/storage.ts` over `localStorage`). When the backend
exists, the stores below move to the account. **Default: nothing is uploaded automatically.** A person who already used
the app is asked once ("Bring your earlier check-ins into your account?"), and only after the `health_data` consent;
saying no leaves the browser copy where it is.

## Key → table

| Browser key | Shape (where) | Table(s) | Mapping | Moves? |
| --- | --- | --- | --- | --- |
| `aurelia.onboarding` | goal, feelings, length, voice, sounds, wearable (`src/lib/onboarding.ts`) | `users` (`pacing_minutes` from `length`), the first `plans` row (goal → need family) | length 5/10/20 → `pacing_minutes` (capped at 20); voice and sounds are media preferences for the media job | Yes, on consent |
| `aurelia.v10.flip` | `{id, title, bad, good}` (`src/v10/store.ts`) | `plans` | `id` → `stateflip_id` (must exist in the catalogue; otherwise dropped) | Yes |
| `aurelia.v15.flip` | `{kick, minutes, startedAt, example, seen}` (`src/v15/store.ts`) | `plans`, `users.pacing_minutes` | `kick` (sleep / stress / worry / mood) → need family; `example: true` → **not migrated** (review samples) | Yes, unless example |
| `aurelia.v10.conditions` | condition ids (`src/v10/store.ts`) | `users.health_notes_enc` | Same seven ids, encrypted (J475) | Yes, on consent |
| `aurelia.v10.pacing` | `{mode, time, minutes, shiftEnd?}` | `users.pacing_time`, `pacing_minutes` | `minutes` capped to 3–20; `mode` kept client-side | Yes |
| `aurelia.v10.checkins` | `[{chapter, before, after, lead, at}]` 0–10 | `chapters` + `checkins` (before and after rows) | `lead` → `practice_id` when it is a catalogue id, else a stand-in chapter with `source = virtual_brain`; `at` → `created_at` | Yes, on consent |
| `aurelia.journey` | `{goal, name, slug, href, checkIns[{at, mood 1–5, note?}], reminder?, notes?}` (`src/lib/journey.ts`) | a stand-in `chapters` row per check-in (`source = virtual_brain`) + `checkins` (`kind = after`, `format = face`, `score = mood × 2`, the band's top as the pilot records a face), notes to `checkins.note` | Notes pass the safety screen on upload; crisis or care notes are dropped, only the flag kept | Yes, on consent |
| `aurelia.daily` | `[{date, mood 1–5, helped, note}]` (`src/lib/dailyCheckIn.ts`) | `checkins` without a chapter is not allowed by the schema → **kept local** until a daily check-in table exists | — | No (later) |
| `aurelia.planner` | Coach Planner plans and check-ins (`src/lib/coachPlanner.ts`) | `plans` (first active one only) | One active plan per person (unique index) | First plan only |
| `aurelia.v13.recentChats` | Recent chat threads (`src/v13/recentChats.ts`) | — | Demo threads from the deterministic cockpit; not real coach conversations | No |
| `aurelia.sources.v6`, `aurelia.sources.v15` | Data-source toggles | — | Example readings only (CLAUDE.md, v5); no connector exists | No |
| `aurelia.pilot`, `aurelia.pilot.outbox` | The real check-in pilot's id and outbox (`src/pilot/store.ts`) | — | Already server-side in `/api/pilot` (KV); kept separate, different consent | No |
| `aurelia.chat.sentOn`, `aurelia.daily.promptedOn` | Last activity days | — | Recomputed from server timestamps | No |
| `aurelia.insights.*` | Click insights (demo tool) | `events` only with `analytics` consent | Not migrated; new events start fresh | No |
| `aurelia.demo.*`, `aurelia.admin.*`, `aurelia.ui.version`, `aurelia.site.unlocked`, `aurelia.proto.*`, `aurelia.playground.*` | Demo, admin and staging tools | — | Never personal coaching data | No |

## How the upload works

1. After the consents, the client reads the keys above with their own Zod schemas (they already validate on read) and
   sends **one** `POST /v1/me/import` (a later addition to the contract, not in this version's OpenAPI) with an
   idempotency key.
2. The server screens every note, drops unknown catalogue ids, caps values to the schema's ranges, and writes rows in one
   transaction. Imported rows carry `created_at` from the browser, never later than the import time.
3. On success the client marks the import done (`aurelia.backend.imported`) and reads from the API from then on; the
   browser copy is kept for 30 days as a fallback, then removed.
4. A failed import changes nothing on the server (transaction) and can be retried with the same key.
