# J243 · Chapter model with time (minutes, listens, days per StateFlip) and the Coach Planner in th

| | |
| --- | --- |
| **Date** | 2026-12-03 |
| **Requested by** | Business owner |
| **Kind** | Code |
| **Journal** | J243 in `docs/WORK-JOURNAL.md` |
| **Update** | U182 (`8294ceb`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Business owner: chapter model with time (minutes, listens, days per StateFlip) and the Coach Planner in the app (3 StateFlips in parallel, dynamic game plans from predictions vs check-ins); built as U182, design v7 staging only

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Chapter time model (AI-made minutes, listens per chapter, listening minutes, days to flip; sleep in full, all 125 as model estimates) on Admin → Chapters (Time) and the StateFlips list; design v7 = v6 + the Coach Planner (Progress → Plan: up to 3 StateFlips in parallel, game plans from the model, two-week calendar, daily check-in, re-plan from predicted vs actual); Admin → v7 before / after. Staging only.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `8294ceb` 2026-12-03 code / content commit recorded in the update log (U182)
- `d49f01a` 2026-12-03 Logs U182/J243: chapter time model and Coach Planner (design v7)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-03 — Chapter time model and the Coach Planner, design v7 (U182, J243)"
- `docs/update-log/patches/U182-8294ceb.patch`
