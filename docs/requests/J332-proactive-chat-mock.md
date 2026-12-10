# J332 · Proactive chat mock (A94)

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Business owner's request A94, relayed by the product owner |
| **Kind** | Code |
| **Journal** | J332 in `docs/WORK-JOURNAL.md` |
| **Update** | U243 (`1f64755`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: when the chat opens Aurelia speaks first: a short summary of the latest Data-source insights with chips/sparklines and source marks, one sentence of meaning, 2–3 media cards from real AKP / StateFlip data with why and duration, quick replies; states no sources, one, several, dismissed.

## Interpretation and assumptions

readings are examples (marked "Example readings"), like the v6 synced rows; media are four catalogue sessions (Ocean Breath, Dream Drift, Slow Piano Drift, Body Scan, Slowly) each tied to sleep StateFlip chapter 1–2 AKPs (WS-LU-01, WS-LU-02, WS-F11, WS-BL-02, WN-PC03, WM-MM4, WM-MO101), checked by test against the catalogue and `sleepChapterPlan`; on an empty thread it replaces the greeting, on a filled thread it is the latest item; "Not now" hides it for the day; "Connect a source" opens Progress → Data sources.

## What was done

Proactive chat mock (J332; A94, business owner, product owner asked, mobile included), staging only: `RELEASES.proactiveChat`, design v8+ (`useUiVersion() >= 8`); v1–v7 unchanged.

Journal record:

Business owner request A94 (product owner asked, mobile included): a mock proactive chat. When the chat opens Aurelia speaks first from the connected Data sources (example readings), says what it means, recommends 2–3 sessions from the sleep StateFlip's AKPs, with quick replies; states no sources / one / several / dismissed; behind `RELEASES.proactiveChat`, design v8+. Endpoint note in API contract v2 Apps. Done as U243, staging only. → U243.

## Files and pages touched

`src/chat/proactive.ts` (+ test: pickInsights, rankMedia, buildProactive, dismissal), `src/components/chat/ProactiveMessage.tsx` (+ catalogue entry), `src/pages/ChatPage.tsx`, `src/pages/WellnessPage.tsx` (route state tab), `src/versions/releases.ts`, `src/versions/versions.ts` (a Chat group in v8's dialog), `docs/api/v2/apps.md` (`GET /me/proactive` shape).

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.proactiveChat`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** v8 chat opened on the greeting → opens on Aurelia's summary. Patch: [U243-1f64755](update-log/patches/U243-1f64755.patch). Revert: `git revert --no-commit 1f64755` then `git checkout HEAD -- docs/`.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `1f64755` 2026-12-09 code / content commit recorded in the update log (U243)
- `4aa6a54` 2026-12-09 Logs U243 / J332: proactive chat mock (A94)

## Open questions and follow-ups

- Business owner's asks referenced: A94 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Proactive chat mock (U243, J332; A94)"
- `docs/api/v2/apps.md`
- `docs/update-log/patches/U243-1f64755.patch`
