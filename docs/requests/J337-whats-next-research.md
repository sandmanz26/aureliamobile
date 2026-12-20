# J337 · What's next: internal analysis, competitors and recommendations

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code + research |
| **Journal** | J337 in `docs/WORK-JOURNAL.md` |
| **Update** | U248 (`ec767f3`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: internal research analysis from existing data plus competitors; define what's next with detailed features and script ideas from the AI brain.

## Interpretation and assumptions

findings read live from readiness (thinking 67 / production 2), simulation quality (66; weakest types fail on fit), the feature review, StateFlips (1 of 125 with a chapter plan) and v9; 12 competitors with sources; an 8-capability parity heatmap and four whitespace gaps; seven Now/Next/Later features with full specs; nine draft scripts built from `simulate()` / `simulateMedia()` and hand-edited.

## What was done

What's next (J337), product owner, staging only.

Journal record:

Product owner: as head of product and research, an internal analysis of our data plus competitors, and what's next: features with detailed specs and script ideas generated from the AI brain. Done as U248 (staging): `docs/research/whats-next-2026-12.md` and Admin → Overview → What's next (`RELEASES.whatsNext`).

## Files and pages touched

`src/admin/data/whatsNext.ts` (+test), `src/admin/pages/WhatsNextPage.tsx`, `src/versions/releases.ts`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `docs/research/whats-next-2026-12.md`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.whatsNext`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** no next-features synthesis → one page and report.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `ec767f3` 2026-12-09 code / content commit recorded in the update log (U248)
- `fb9acd8` 2026-12-09 Logs U248 / J337: What's next research page and report

Revert: `git revert --no-commit ec767f3 && git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U248-ec767f3.patch`.

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — What's next: research, competitors, feature specs and draft scripts (U248, J337)"
- `docs/research/whats-next-2026-12.md`
- `docs/update-log/patches/U248-ec767f3.patch`
