# J120 · Desktop sidebar still too big, and should start minimised

| | |
| --- | --- |
| **Date** | 2026-11-18 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J120 in `docs/WORK-JOURNAL.md` |
| **Update** | U093 (`db0b3a0`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Desktop sidebar still too big, and should start minimised: rail by default, tighter when expanded

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Desktop sidebar folded to the rail by default; the expanded sidebar tighter (232px, 44px rows). Phone drawer unchanged. Staging only (`RELEASES.sidebarRail`).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms` (staging only, `RELEASES.sidebarRail`).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.sidebarRail`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `db0b3a0` 2026-11-18 code / content commit recorded in the update log (U093)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-18 — Sidebar rail by default (U093, J120)"
- `docs/update-log/patches/U093-db0b3a0.patch`
