# J154 · The business owner's B2B2C ideation, plan, research

| | |
| --- | --- |
| **Date** | 2026-11-24 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Research + code |
| **Journal** | J154 in `docs/WORK-JOURNAL.md` |
| **Update** | U110 (`37f0d7b`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

The business owner's "B2B2C ideation, plan, research": deep research and analysis into the wiki, a summary linking detail pages so readers see the coverage, then a roast

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Wiki tab **B2B2C** (`/wiki/b2b2c`): a summary with a coverage table linking nine detail pages at `/wiki/b2b2c/:page` (Ideation, Creators and cohorts, Employers and insurers, Partners, Unit economics, Claims and regulation, Plan, Roast, Full report and sources), from a five-track deep research (notes and report in `docs/research/`). A pages strip on every page; a test checks every page file exists and every link resolves. Staging and production (wiki rule J076).

## Files and pages touched

`docs/research/`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.
- Route(s): `/wiki/b2b2c`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `37f0d7b` 2026-11-24 code / content commit recorded in the update log (U110)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-24 — B2B2C research in the wiki (U110, J154)"
- `docs/research/`
- `docs/update-log/patches/U110-37f0d7b.patch`
