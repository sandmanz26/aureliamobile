# J508 · The mini-backend PDF for the MVP, running cost merged in

| | |
| --- | --- |
| **Date** | 2026-12-25 |
| **Requested by** | The product owner |
| **Kind** | Docs |
| **Journal** | J508 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code) |

## Original request

Translated: "Yes, merge it with the mini backend; remember the mini backend is for the MVP. In the MVP we need to tell the business owner that this is cheaper, and highlight that the price looks higher because it is still rough, and that later, with a real backend, it should come down. Does that make sense? Please update the mini-backend PDF. Do not show the building cost, only how long building takes."

## Interpretation and assumptions

- One PDF, not two: the usage-cost pages go into the backend-options PDF.
- "Cheaper" = cheaper and faster than hiring for the MVP, said without any amount for building.
- "It should come down later": true per person, for reasons the PDF names; not true that a real backend is cheaper by itself. The PDF says both.

## What was done

**The mini-backend PDF rewritten for the MVP, with the running cost merged in and no building cost.** `docs/reports/backend-options/aurelia-backend-options.pdf` is now seven pages: the answer (2 to 3 weeks to build; 30 people for a week about €215), what it costs to run, how many people for how much, why the price per person looks high now and how it comes down (few people share the fixed part; every AI reply paid in full; a month of tools for a week), then time, risk and MVP validation. No developer rate or building cost anywhere. The separate usage-cost PDF of J507 is removed; its model stays and feeds this one. “Later” prices are estimates from listed prices, not measured, and a real backend’s own monthly costs are named as not counted.

## Files and pages

`docs/reports/backend-options/build-pdf.mjs`, `aurelia-backend-options.pdf`; `docs/reports/usage-cost/model.mjs` (the "later" estimate added; its own PDF and build script removed).

## Where to see it on staging

Not on staging: a PDF in the repository.

## Goal, baseline, done when

- **Goal:** one document the business owner can read in two minutes: time, running cost, and why the first number is not the final one.
- **Baseline:** two PDFs, one of them led by a hire-versus-build price.
- **Done when:** no building cost appears, the numbers agree with J507, and all seven pages were looked at.

## Results

30 people for a week: about €7.16 each now; about €5.10 tuned; at 300 people about €0.92; at 1,000 about €0.60.

## Verification

Rendered and read, seven pages, nothing overflows. Running-cost numbers equal J507's. The cached-read and small-model prices were read from the supplier's price list on 25 December.

## Commits

One, documents only.

## Open questions

- "Later" is an estimate; caching only pays when replies come close together and the instructions stay the same.
- A smaller model for simple replies is untested for quality.
- The workbook still holds the old sums; rebuild it if it is ever sent.

## Related documents

`docs/requests/J507-usage-cost-per-person.md`.
