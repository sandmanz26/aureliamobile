# J234 · Put the AKP proposal page on production on request; web_prod fast-forwarded

| | |
| --- | --- |
| **Date** | 2026-12-02 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Ops + code |
| **Journal** | J234 in `docs/WORK-JOURNAL.md` |
| **Update** | U176 (`b46ff8b`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Put the AKP proposal page on production on request; web_prod fast-forwarded

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin AKP proposal (/admin/akp-proposal) switched on for production (`RELEASES.akpProposal` = true), on request, so the business owner can review it.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akpProposal`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `b46ff8b` 2026-12-02 code / content commit recorded in the update log (U176)
- `b23b48a` 2026-12-02 Logs U176/J234: AKP proposal on production

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-02 — AKP proposal on production (U176, J234)"
- `docs/update-log/patches/U176-b46ff8b.patch`
