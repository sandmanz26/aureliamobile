# J300 · Brand analysis in the API Hub (A88)

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Business owner (feedback relayed by the product owner) |
| **Kind** | Business owner feedback + code |
| **Journal** | J300 in `docs/WORK-JOURNAL.md` |
| **Update** | U215 (`7b9bf98`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

"Brand needs analysis too.. brand awareness across organic channels.. marketing, CACs + LTV" (22.01).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

API Hub "what each function uses": Brand × Analysis filled (brand awareness across organic channels: mentions, share of voice, search interest; marketing CAC, LTV, LTV:CAC per channel), Brand × Embeddings (group organic mentions by theme), Business analysis adds CAC/LTV by segment. Revert: `git revert 7b9bf98`.

Journal record:

Done as U215 on staging; production on request. A88 added.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `7b9bf98` 2026-12-05 code / content commit recorded in the update log (U215)
- `b78580b` 2026-12-05 Logs U215/J300

## Open questions and follow-ups

- Business owner's asks referenced: A88 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — Brand analysis in the API Hub (U215, J300)"
- `docs/update-log/patches/U215-7b9bf98.patch`
