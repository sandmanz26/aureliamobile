# J252 · Minor improvements so a new user is not confused by admin elements, using a drawer for det

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J252 in `docs/WORK-JOURNAL.md` |
| **Update** | U189 (`0bbb37a`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: minor improvements so a new user is not confused by admin elements, using a drawer for detail.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin Help drawer, staging only (`RELEASES.adminHelp`): a "?" Help button in the admin header opens a drawer for the current page (what it is for, how to use it, words on the page, what is sample) plus the admin's general terms; 24 pages written in `src/admin/data/pageHelp.ts`, others fall back to their sidebar hint. Checked at 402px. Revert: `git revert 0bbb37a`.

Journal record:

Done as U189 on staging (Help drawer per page). Production waits for a request.

## Files and pages touched

`src/admin/data/pageHelp.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (flag on since U200, J276).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.adminHelp`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `0bbb37a` 2026-12-04 code / content commit recorded in the update log (U189)
- `0977b3a` 2026-12-03 Logs U189/J252

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Admin Help drawer (U189, J252)"
- `docs/update-log/patches/U189-0bbb37a.patch`
