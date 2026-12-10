# J050 · Design-version picker on production too (default stays v4); web_prod fast-forwarded

| | |
| --- | --- |
| **Date** | 2026-10-28 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + Ops |
| **Journal** | J050 in `docs/WORK-JOURNAL.md` |
| **Update** | U054 (`e661073`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Design-version picker on production too (default stays v4); `web_prod` fast-forwarded

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Production gets the design-version bar and picker (default still v4); `web_prod` fast-forwarded, bringing v5 (U053) to production as an option.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (fast-forwarded from `c58a67a`).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `e661073` 2026-10-28 code / content commit recorded in the update log (U054)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-10-28 — Version picker on production (U054)"
- `docs/update-log/patches/U054-e661073.patch`
