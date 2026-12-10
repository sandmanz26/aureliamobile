# J210 · Yes

| | |
| --- | --- |
| **Date** | 2026-11-28 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J210 in `docs/WORK-JOURNAL.md` |
| **Update** | U154 (`5870a4b`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Yes: rename Healing Map / How Aurelia heals, and update production

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Renamed "Healing Map" → "Wellness Map" and the wiki page "How Aurelia heals" → "How Aurelia works" (wellness wording, claims policy); routes /admin/healing-map and /wiki/heals unchanged. Released U150–U154 to production on request.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `5870a4b` 2026-11-28 code / content commit recorded in the update log (U154)
- `d3553bf` 2026-11-28 Logs U154/J210

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-28 — Wellness Map rename; production release (U154, J210)"
- `docs/update-log/patches/U154-5870a4b.patch`
