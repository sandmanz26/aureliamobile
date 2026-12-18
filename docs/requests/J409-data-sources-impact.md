# J409 · Data sources · impact page

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging) |
| **Journal** | J409 in `docs/WORK-JOURNAL.md` |
| **Update** | U303 in `docs/UPDATE-LOG.md` |

## Original request

(In Indonesian, paraphrased.) I need an admin page about the data sources that I can show the business owner: what each data source can do, and its impact on the AKPs and on the personas' wellness.

## Interpretation and assumptions

- A new page next to Data sources, not an extension of it, so the full model page stays for detail.
- "Impact on AKPs" = the chapter action each brain decision changes (insight card, shorter chapter, reminder moved, missing-data ask, "I'm ok" check). "Impact on wellness" = Series B · Iteration 1 against its control (same run without data sources). Simulated, labelled "Simulated · not real users".

## What was built

See U303. `/admin/source-impact`: a five-step flow, the run totals (10 personas, 107 decisions, 30 reached the person, 0 of 10 outcomes changed), and one card per source (approved / waiting for the business owner's decision) with big numbers and details behind ⓘ.

## Verified

Typecheck, lint, vitest, build; Playwright at 1440×900.
