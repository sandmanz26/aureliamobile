# J058 · What's New PDF for users (v5 / prod v2), changes marked on screenshots; Why?

| | |
| --- | --- |
| **Date** | 2026-10-30 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Report + Code |
| **Journal** | J058 in `docs/WORK-JOURNAL.md` |
| **Update** | U057 (`f390b95`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

What's New PDF for users (v5 / prod v2), changes marked on screenshots; Why? text fix

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

v5 Why? text fix (goal-only basis read "your goal and “Sleep better”"); user-facing What's New PDF for v5 / prod v2. Staging only.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. Not `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `f390b95` 2026-10-30 code / content commit recorded in the update log (U057)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-10-30 — v5 Why? text fix; What's New PDF for users (U057)"
- `docs/update-log/patches/U057-f390b95.patch`
