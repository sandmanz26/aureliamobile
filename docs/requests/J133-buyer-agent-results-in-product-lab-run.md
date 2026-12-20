# J133 · Buyer agent results in Product lab; run the buyer agent on ten personas as a demo

| | |
| --- | --- |
| **Date** | 2026-11-19 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J133 in `docs/WORK-JOURNAL.md` |
| **Update** | U101 (`2494223`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Buyer agent results in Product lab; run the buyer agent on ten personas as a demo

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin → Product lab → Buyer agent results: the first demo run (ten personas, seed 2026, Aurelia Plus at $9.99), with tallies, a price band, objections, every answer in a drawer with its three test cases, and persona problems found. Staging only (`RELEASES.buyerAgent`).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.buyerAgent`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `2494223` 2026-11-19 code / content commit recorded in the update log (U101)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-19 — Buyer agent results (U101, J133)"
- `docs/update-log/patches/U101-2494223.patch`
