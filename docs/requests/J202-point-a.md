# J202 · Point A

| | |
| --- | --- |
| **Date** | 2026-11-27 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J202 in `docs/WORK-JOURNAL.md` |
| **Update** | U140 (`cef90fc`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Point A: key terms, the sleep StateFlip, how it is calculated, cohort graph over time; then B and an admin workflow/UI/UX evaluation

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

StateFlips page (Product lab, staging only) and wiki "How Aurelia heals": key terms; the sleep StateFlip (bad 25 / good 85 from four check-in markers, X ≥45 / Y ≥65 / Z ≥85, 90 personas, DOJO links); transparent chapters-to-flip (layer speeds mood/habit/skill calibrated to the spec's 42) and chance it works (spec 54% × adherence × readiness × severity × fit); cohort view per chapter; 7 Report metrics. costModel unchanged.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `cef90fc` 2026-11-27 code / content commit recorded in the update log (U140)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-27 — StateFlips and How Aurelia heals (U140, J202)"
- `docs/update-log/patches/U140-cef90fc.patch`
