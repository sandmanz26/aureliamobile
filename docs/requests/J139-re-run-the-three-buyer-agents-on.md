# J139 · Re-run the three buyer agents on production v1, v2 and v3, with a summary for every report

| | |
| --- | --- |
| **Date** | 2026-11-19 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J139 in `docs/WORK-JOURNAL.md` |
| **Update** | U104 (`d229d88`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Re-run the three buyer agents on production v1, v2 and v3, with a summary for every report

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Buyer agent results → By production version: the three agent rule sets × production v1–v3 (staging v3–v5). That is nine reports, each with a written summary, the ten market-fit metrics (predicted or estimate), a step-by-step funnel, the leave reasons and every persona's walk, plus an overall summary. The rules are written as code and checked against the hand-played runs (21/36 and 20/36 the same, 0 opposite). Staging only.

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

- `d229d88` 2026-11-19 code / content commit recorded in the update log (U104)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-19 — Buyer agent re-run on production v1–v3 (U104, J139)"
- `docs/update-log/patches/U104-d229d88.patch`
