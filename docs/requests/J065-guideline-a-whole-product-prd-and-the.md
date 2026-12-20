# J065 · Guideline, a whole-product PRD and the API contract readable on production at /guide; prod

| | |
| --- | --- |
| **Date** | 2026-11-11 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + Doc + Release |
| **Journal** | J065 in `docs/WORK-JOURNAL.md` |
| **Update** | U061 (`66207a7`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Guideline, a whole-product PRD and the API contract readable on production at `/guide`; production promoted

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Team documents in the app at `/guide`: admin guideline, PRD overview (new), API contract; admin sidebar link. **Promoted to production with everything since U055.**

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, **`web_prod`**.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `66207a7` 2026-11-11 code / content commit recorded in the update log (U061)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-11 — Team documents at /guide; production promoted (U061, J065)"
- `docs/update-log/patches/U061-66207a7.patch`
