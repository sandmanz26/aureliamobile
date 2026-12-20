# J181 · Review whether the reports are understandable even to a layperson, and fix them

| | |
| --- | --- |
| **Date** | 2026-11-25 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Review + code |
| **Journal** | J181 in `docs/WORK-JOURNAL.md` |
| **Update** | U128 (`02af7e6`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Review whether the reports are understandable even to a layperson, and fix them

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Reports in plain language. Each report says what it is; headlines give bases and units ("16 of 36 simulated people…"); a 15-term glossary appears as tooltips; ids are removed from the summaries; charts carry takeaway titles; badges read Simulated, Estimate, Assumption or Measured. Tests keep jargon out of the summaries.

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

- `02af7e6` 2026-11-25 code / content commit recorded in the update log (U128)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-25 — Lighter funnel; reports in plain language (U127, U128, J180, J181)"
- `docs/update-log/patches/U128-02af7e6.patch`
