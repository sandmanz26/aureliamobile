# J500 · Backend proposal, simple and in euro

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Documentation |
| **Journal** | J500 in `docs/WORK-JOURNAL.md` |
| **Update** | None (no app code) |

## Original request

Translated: "Both are far too high. Hire: 10 euro an hour, 200 hours, plus a buffer for errors and adjustments. Our side: only API costs and Higgsfield. We want a simple comparison. Accounts and legal are not needed, we only do user testing. Euro only. Fix the doc."

## Interpretation and assumptions

A buffer of 25% (a variable). Use costs appear on both sides.

## What was done

**Backend proposal redone as a simple euro comparison.** Hire 200 h at €10 + 25% buffer + use = €2,698, about 6 weeks; mini backend = use only, €198, about 2.5 weeks (an estimate; it is not built). Legal, account and other shared costs removed, because this is a user test. Replaces the J493 files in place.

## Files and pages

`docs/reports/backend-options/` (PDF, XLSX, their one source file and builders).

## Where to see it on staging

Not on staging.

## Goal, baseline, done when

- **Goal:** a comparison the business owner reads in a minute.
- **Baseline:** eight pages, dollars, three scenarios.
- **Done when:** two totals in euro, one metric per page.

## Results

€2,698 against €198.

## Verification

PDF and workbook agree on 21 numbers; every page looked at. Our build time is an estimate.

## Commits

`f04a681`

## Open questions

The retreat date; whether one month of Higgsfield Ultra is needed.

## Related documents

`docs/requests/J493-backend-options-proposal.md`
