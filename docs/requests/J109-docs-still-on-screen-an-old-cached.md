# J109 · Docs still on screen (an old cached build); gaps between the three 2025 backend sources an

| | |
| --- | --- |
| **Date** | 2026-11-17 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Analysis + Docs |
| **Journal** | J109 in `docs/WORK-JOURNAL.md` |
| **Update** | U084 (`e8ca69d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

"Docs" still on screen (an old cached build); gaps between the three 2025 backend sources and today, and what can be reused (they hold no code); every request and change now kept in HANDOFF.md §17

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

HANDOFF.md becomes the full record: a test fails the check when a request (J) or change (U) is missing from its ledger; CLAUDE.md states the rule. Staging.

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

- `e8ca69d` 2026-11-17 code / content commit recorded in the update log (U084)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-17 — HANDOFF.md holds every request and change (U084, J109)"
- `docs/update-log/patches/U084-e8ca69d.patch`
