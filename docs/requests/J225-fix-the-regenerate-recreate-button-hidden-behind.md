# J225 · Fix the Regenerate (Recreate) button hidden behind the tab bar on session details (mobile

| | |
| --- | --- |
| **Date** | 2026-12-01 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J225 in `docs/WORK-JOURNAL.md` |
| **Update** | U169 (`7116117`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Fix the Regenerate (Recreate) button hidden behind the tab bar on session details (mobile, v5); remove the Challenge section from the MVP

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Session details: the Recreate bar no longer hides behind the v4/v5 tab bar on phones (portalled bar now offset by 64px + safe area, page padded). Challenges removed from the MVP: `RELEASES.challenges` = false hides Explore's Monthly Challenge card and challenge notifications in every version. Staging only.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.challenges`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `7116117` 2026-12-01 code / content commit recorded in the update log (U169)
- `d5ad8e4` 2026-12-01 Logs U169/J225

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-01 — Recreate above the tab bar; challenges hidden for the MVP (U169, J225)"
- `docs/update-log/patches/U169-7116117.patch`
