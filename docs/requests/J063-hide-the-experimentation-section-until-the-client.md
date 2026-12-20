# J063 · Hide the Experimentation section until the client's pricing arrives

| | |
| --- | --- |
| **Date** | 2026-11-10 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J063 in `docs/WORK-JOURNAL.md` |
| **Update** | U059 (`5bb9580`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Hide the Experimentation section until the client's pricing arrives

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Experimentation section hidden (flag `adminExperimentation` unreleased) while the client's pricing is awaited. Staging only.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`. Not `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `5bb9580` 2026-11-10 code / content commit recorded in the update log (U059)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-10 — Experimentation section hidden (U059)"
- `docs/update-log/patches/U059-5bb9580.patch`
