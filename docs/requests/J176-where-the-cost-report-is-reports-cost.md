# J176 · Where the Cost report is (Reports → Cost report; not yet deployed because of the Vercel qu

| | |
| --- | --- |
| **Date** | 2026-11-24 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + answer |
| **Journal** | J176 in `docs/WORK-JOURNAL.md` |
| **Update** | U121 (`7bfc4e4`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Where the Cost report is (Reports → Cost report; not yet deployed because of the Vercel quota); a clearer, levelled Combination report graph

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Combination report graph in four levels: Sources (16) → Building blocks (10) → Stage readings (5) → Verdict (6). Click a node to highlight its path and see "Made of" and "Feeds"; a text version sits below the graph.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `7bfc4e4` 2026-11-24 code / content commit recorded in the update log (U121)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-24 — API contract in three pages; levelled combination graph (U120, U121, J175, J176)"
- `docs/update-log/patches/U121-7bfc4e4.patch`
