# J191 · Wiki and admin font hard to read and tiring; use a more comfortable font

| | |
| --- | --- |
| **Date** | 2026-11-27 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J191 in `docs/WORK-JOURNAL.md` |
| **Update** | U139 (`4522f7c`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Wiki and admin font hard to read and tiring; use a more comfortable font

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Wiki and admin switch to Source Sans 3 (self-hosted, scoped with :root:has(.adm-root, .gd) so portalled drawers follow; the consumer app keeps Mulish). Darker muted and secondary text (admin #6b6962, wiki #6e5f51), admin text sizes +1px, wiki body 17.5px.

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

- `4522f7c` 2026-11-27 code / content commit recorded in the update log (U139)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-27 — Reading font for wiki and admin (U139, J191)"
- `docs/update-log/patches/U139-4522f7c.patch`
