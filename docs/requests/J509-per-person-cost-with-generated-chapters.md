# J509 · The price per person, with chapters generated for each person

| | |
| --- | --- |
| **Date** | 2026-12-26 |
| **Requested by** | The product owner |
| **Kind** | Docs |
| **Journal** | J509 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code) |

## Original request

Translated: "Each person should be more, because there can be many chapters and many generated ones."

## Interpretation and assumptions

- The earlier number assumed recordings made once and shared by everyone. In the product a chapter is made for the person, so that is counted now.
- Base case: one new chapter a person a day, own voice recording and picture, music from shared tracks, one in three results thrown away. Chapters a day is an input; two and three a day are shown.
- The words of a chapter: about 1,500 tokens written by the AI (ours, not measured).

## What was done

**The price per person recounted with chapters generated for each person.** The product owner pointed out that a person’s cost must be higher: chapters are generated and there can be many. The model (`docs/reports/usage-cost/model.mjs`) now counts a new voice recording, picture and written words for each chapter of each person (about €1.50 a chapter with shared music, about €6.76 with new music), rounds Higgsfield credits up to whole months, and takes chapters a day as an input. The mini-backend PDF pages 1 to 4 were rebuilt: 30 people for a week about €464 (€15.45 each), each extra person about €12.19 a week, a month about €1,742; page 4 shows the range from €7.16 (all shared) to €51.64 (new music each time) and what should bring it down. The earlier €215 assumed recordings shared by everyone and is now one row of that table.

## Files and pages

`docs/reports/usage-cost/model.mjs`, `docs/reports/backend-options/build-pdf.mjs`, `aurelia-backend-options.pdf`.

## Where to see it on staging

Not on staging: a PDF in the repository.

## Goal, baseline, done when

- **Goal:** a price per person that matches what the product does.
- **Baseline:** €1.70 a person a week, all recordings shared.
- **Done when:** the per-person number includes generation, the all-shared case still gives the old €215, and the pages were looked at.

## Results

30 people, one week: €464 (€15.45 each). Each extra person: €12.19 a week. One month: €1,742. Two new chapters a day: €833; three: €1,082; new music each time: €1,549.

## Verification

The all-shared case reproduces J507's numbers exactly. Seven pages rendered and read; nothing overflows.

## Commits

One, documents only.

## Open questions

- How many new chapters a person really makes a day is unknown until people use it; a daily limit is suggested for the MVP.
- Voice bought by use from a supplier directly may be cheaper than monthly credits; not priced.

## Related documents

`docs/requests/J507-usage-cost-per-person.md`, `docs/requests/J508-mini-backend-pdf-for-the-mvp.md`.
