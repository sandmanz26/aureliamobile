# J145 · Something went wrong on staging (build ecbd3f6)

| | |
| --- | --- |
| **Date** | 2026-11-19 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J145 in `docs/WORK-JOURNAL.md` |
| **Update** | U106 (`a9feb6a`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

"Something went wrong" on staging (build ecbd3f6)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

A screen from an older build whose code is gone after a deploy now reloads once into the new build (`vite:preloadError`, and the error boundary on a failed dynamic import), with a 30 s guard against loops. Off production, the error screen shows the route and the error message. Not flagged: it is a fix.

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

- `a9feb6a` 2026-11-19 code / content commit recorded in the update log (U106)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-19 — Recover from a stale build (U106, J145)"
- `docs/update-log/patches/U106-a9feb6a.patch`
