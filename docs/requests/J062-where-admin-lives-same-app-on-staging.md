# J062 · Where admin lives (same app on staging and production); Experimentation section for the 30

| | |
| --- | --- |
| **Date** | 2026-11-10 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Question + Code + Report |
| **Journal** | J062 in `docs/WORK-JOURNAL.md` |
| **Update** | U058 (`57e192d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Where admin lives (same app on staging and production); Experimentation section for the 30-person feedback-group study; protocol PDF

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin Experimentation section: the feedback-group study (30 people, 8 weeks, six cohorts): criteria, participants, measures, data quality and safety, per-participant page. Sample data. Staging only.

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

- `57e192d` 2026-11-10 code / content commit recorded in the update log (U058)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-10 — Admin Experimentation: feedback-group study (U058)"
- `docs/update-log/patches/U058-57e192d.patch`
