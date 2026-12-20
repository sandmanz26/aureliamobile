# J121 · Desktop sidebar still too big, icons and text inconsistent

| | |
| --- | --- |
| **Date** | 2026-11-18 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J121 in `docs/WORK-JOURNAL.md` |
| **Update** | U094 (`1c2e0f4`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Desktop sidebar still too big, icons and text inconsistent: one icon size, one row height, a narrower rail

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Desktop sidebar consistent: every icon 20px, rail tiles 56px with 11px labels, rail 72px; the phone drawer unchanged. Staging only.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms` (staging only).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `1c2e0f4` 2026-11-18 code / content commit recorded in the update log (U094)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-18 — Sidebar sizes consistent (U094, J121)"
- `docs/update-log/patches/U094-1c2e0f4.patch`
