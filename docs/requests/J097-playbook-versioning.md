# J097 · Playbook versioning

| | |
| --- | --- |
| **Date** | 2026-11-15 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + Release |
| **Journal** | J097 in `docs/WORK-JOURNAL.md` |
| **Update** | U077 (`a6619b4`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Playbook versioning: v1 Original, v2 Mission guide, v3 Quick start (much shorter), on staging and production

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Feedback-group playbook in /guide gets versions: v1 Original, v2 Mission guide (plain and upbeat), v3 Quick start (one page). Staging and production (J076).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, **`web_prod`** (J076).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `a6619b4` 2026-11-15 code / content commit recorded in the update log (U077)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-15 — Playbook versions in /guide (U077, J096–J097)"
- `docs/update-log/patches/U077-a6619b4.patch`
