# J235 · Make the AKP proposal page much simpler

| | |
| --- | --- |
| **Date** | 2026-12-02 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J235 in `docs/WORK-JOURNAL.md` |
| **Update** | U177 (`cce64a7`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Make the AKP proposal page much simpler: Before → After at a glance for the business owner; staging only

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP proposal page made much simpler: header + Before → After blocks (structure, build steps, one AKP), what stays, D1–D7 checklist; the rest in one collapsed Details. Staging only (web_prod at b23b48a).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms` (not `web_prod`: it stays at b23b48a until the next requested push).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `cce64a7` 2026-12-02 code / content commit recorded in the update log (U177)
- `7c7b9d5` 2026-12-02 Logs U177/J235: simpler AKP proposal page

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-02 — AKP proposal made simpler (U177, J235)"
- `docs/update-log/patches/U177-cce64a7.patch`
