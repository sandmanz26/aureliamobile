# J328 · Simulation quality on the Dashboard

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J328 in `docs/WORK-JOURNAL.md` |
| **Update** | U239 (`dacf27e`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: a third Dashboard number, "Simulation quality", scored from how satisfied the simulated persona agents are with Aurelia, with an "i" breakdown, no double counting, in the readiness history; and on AKP 3.0 a clear "What is better than before" comparing 2.1 with 3.0 like for like that answers the business owner's earlier concerns and says what is still open.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Simulation quality on the Dashboard and "What is better than before" on AKP 3.0 (J328), product owner.

Journal record:

Done as U239 (staging only): simulation quality 66 (deterministic scorer, no satisfaction signal existed), AKP comparison with the backend score 84 and eight concerns.

## Files and pages touched

`src/admin/data/simulationQuality.ts`, `src/admin/data/akp3/better.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `dacf27e` 2026-12-09 code / content commit recorded in the update log (U239)
- `fd0fbc9` 2026-12-09 Merge origin/web_app (keep both logs; U239 / J328)
- `cd749bd` 2026-12-09 Renumber to U239 / J328

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Simulation quality on the Dashboard; AKP 3.0 "What is better than before" (U239, J328)"
- `docs/update-log/patches/U239-dacf27e.patch`
