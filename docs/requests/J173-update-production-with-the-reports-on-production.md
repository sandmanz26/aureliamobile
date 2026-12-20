# J173 · Update production, with the reports on production too

| | |
| --- | --- |
| **Date** | 2026-11-24 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Release |
| **Journal** | J173 in `docs/WORK-JOURNAL.md` |
| **Update** | U118 (`e77935a`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Update production, with the reports on production too

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

`RELEASES.reports` is now on for both sites, so the buyer agent, combination and cost reports show on production. Production fast-forwarded with everything since U112.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Both sites (staging and production), as the log states.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.reports`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `e77935a` 2026-11-24 code / content commit recorded in the update log (U118)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-24 — Production updated; reports live (U118, J173)"
- `docs/update-log/patches/U118-e77935a.patch`
