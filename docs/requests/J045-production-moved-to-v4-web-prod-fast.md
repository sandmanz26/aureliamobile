# J045 · Production moved to v4; web_prod fast-forwarded (U052)

| | |
| --- | --- |
| **Date** | 2026-10-27 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Release |
| **Journal** | J045 in `docs/WORK-JOURNAL.md` |
| **Update** | U052 (`399d87a`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Production moved to v4; `web_prod` fast-forwarded (U052)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Production moves to design v4 (`PRODUCTION_VERSION` 2 → 4) and `web_prod` is fast-forwarded to `web_app`; build badge on Me in v4.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (fast-forwarded from `1fa7d83`).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `399d87a` 2026-10-27 code / content commit recorded in the update log (U052)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-10-27 — Production moves to v4 (U052)"
- `docs/update-log/patches/U052-399d87a.patch`
