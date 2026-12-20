# J334 · Daily check-in after the first message, and v9 fixes

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J334 in `docs/WORK-JOURNAL.md` |
| **Update** | U245 (`23688f9`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: (1) bug, every version: the Daily check-in sheet opened right after sign-in; it must open only after at least one message in the chat, once a day; (2) v9 Create: bring back v8's Recent and "For you, from the community" exactly as v8; (3) v9 Progress: analytics like the business owner's reference, but more modern and informative, from existing data, short copy, great at 402 and desktop.

## Interpretation and assumptions

"has sent a message" = a message sent in the chat today (`aurelia.chat.sentOn`, written by `ChatPage`'s `pushUserMessage`, so typed, voice, prompt and Home's ask all count); "once a day" = at most one automatic opening per day (`aurelia.daily.promptedOn`), which replaces the demo's "every sign-in" (J079); still only after a sign-in in this page. Recent was already in v9 for members; the community shelf was the removed part. Progress analytics: Coach Planner needs and check-ins first, then the journey's check-ins on sleep, else a fixed example labelled Example; sleep from the journey is read by `progressModel` so it agrees with the journey cover; the other StateFlips by `livePlan`; forecast = the model's `trajectory` from now at the person's pace, likely range at × 0.75 and × 1.35 (assumption).

## What was done

Daily check-in after the first message, v9 Create community back, v9 Progress analytics (J334; product owner, mobile included; A72 again).

Journal record:

Product owner (mobile included): (1) bug in every version, the Daily check-in popped up right after sign-in; now it waits for the first chat message of the day and opens once a day; (2) v9 Create gets v8's Recent and community shelf back, exactly as v8; (3) v9 Progress gains analytics in the spirit of the business owner's reference (A72): headline, weekly pill, state shifts with bars, a chart with past, forecast and likely range, What helped linking the session and techniques; read from the AI brain's model, example labelled. Done as U245. → U245.

## Files and pages touched

`src/lib/chatActivity.ts` (new), `src/components/daily/DailyCheckInGate.tsx` + `.test.tsx` (new), `src/pages/ChatPage.tsx`, `src/pages/HomePage.tsx`, `src/lib/progressV9.ts` + `.test.ts` (new), `src/components/wellness/ProgressInsightsV9.tsx` (new, catalogued), `src/components/wellness/JourneyV8.tsx` (`insights` slot), `src/pages/WellnessPage.tsx`, `src/designsystem/catalogue.ts`, `src/versions/versions.ts` (v9 dialog), `src/admin/data/v9Simplicity.ts`, `public/admin/versions/v9/after-{home,progress}.webp`, `docs/research/v9-simplicity.md`.

## Staging location

- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** sheet on sign-in → sheet after the first message of the day, once; v9 Create without → with Recent and the community shelf (identical to v8); v9 Progress journey card only → journey card + headline, weekly pill, four shifts, chart, What helped. Visible words at 402: Create 26 → 122, Progress 13 → 126 (all screens 224 → 433, v8 678). No horizontal scroll at 402 or 1280. Patch: [U245-23688f9](update-log/patches/U245-23688f9.patch). Revert: `git revert --no-commit 23688f9` then `git checkout HEAD -- docs/`.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `23688f9` 2026-12-09 code / content commit recorded in the update log (U245)
- `3d1579e` 2026-12-09 Logs U245 / J334: daily check-in after the first message, v9 community back, v9 Progress analytics

## Open questions and follow-ups

- Business owner's asks referenced: A72 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Daily check-in after the first message; v9 Create community back; v9 Progress analytics (U245, J334)"
- `docs/research/v9-simplicity.md`
- `docs/update-log/patches/U245-23688f9.patch`
