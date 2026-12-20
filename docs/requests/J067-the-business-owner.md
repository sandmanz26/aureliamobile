# J067 · The business owner

| | |
| --- | --- |
| **Date** | 2026-11-11 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Report + Code |
| **Journal** | J067 in `docs/WORK-JOURNAL.md` |
| **Update** | U062 (`1ff0d04`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

The business owner: a PDF for the project manager on the two-month feedback group, linked to the admin as source of truth; Milestones and coaching log in admin

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Feedback group for the project manager: PM playbook (PDF + `/guide/playbook`), Version 2 → Milestones tab with computed gates, coaching log on every participant page, "not reached for 2 days" in This week. On production since U064.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. Not `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `1ff0d04` 2026-11-11 code / content commit recorded in the update log (U062)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-11 — PM playbook, Milestones and the coaching log (U062, J067)"
- `docs/update-log/patches/U062-1ff0d04.patch`
