# J119 · User journey flow simplified as head of product (one page, one panel), and the desktop sid

| | |
| --- | --- |
| **Date** | 2026-11-18 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J119 in `docs/WORK-JOURNAL.md` |
| **Update** | U091 (`cb7c21b`), U092 (`01e0e78`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

User journey flow simplified as head of product (one page, one panel), and the desktop sidebar that folds to an icon rail (the business owner)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Desktop sidebar folds to an 88px icon rail and expands again, remembered per browser; fixed bars follow `--app-sidebar`. Staging only (`RELEASES.sidebarRail`).

User journey reworked after user feedback: Journey tags merged in as tabs, a map that fits, one side panel per moment (details + tags + review), Add moment + More, one export file. Staging.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. The user journey rework is not flagged and
- Flag(s) in `src/versions/releases.ts`: `RELEASES.sidebarRail`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `cb7c21b` 2026-11-18 code / content commit recorded in the update log (U091)
- `01e0e78` 2026-11-18 code / content commit recorded in the update log (U092)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-18 — Sidebar rail; a simpler user journey (U091, U092, J119)"
- `docs/update-log/patches/U091-cb7c21b.patch`
- `docs/update-log/patches/U092-01e0e78.patch`
