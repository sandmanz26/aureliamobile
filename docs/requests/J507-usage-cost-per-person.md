# J507 · What it costs to run, by person and by budget

| | |
| --- | --- |
| **Date** | 2026-12-25 |
| **Requested by** | The product owner |
| **Kind** | Docs |
| **Journal** | J507 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code) |

## Original request

Translated: "In the backend options we must count the actual rate: what one person using Aurelia costs, or how many people a budget covers, or the other way round, about how much for 30 people. Leave the development cost out, do not count it; just say the time is about 2 to 3 weeks."

## Interpretation and assumptions

- A new short report beside the backend-options one, which stays as it was.
- Same prices and assumptions as that report (one chapter and 10 AI replies a person a day, shared recordings for four plans, one month of each tool).
- A month is 30 days.

## What was done

**What the mini backend costs to run, by person and by budget; development left out.** A three-page PDF (`docs/reports/usage-cost/`): fixed about €164 for a week (voice, pictures and music made once, hosting, our testing), then about €1.70 a person a week for the AI coach; 30 people for a week about €215, for a month about €503; tables by people and by budget; what moves the number. Same prices and assumptions as the backend-options report (20 people for a week gives the same €198). Building is named as about 2 to 3 weeks and not costed.

## Files and pages

`docs/reports/usage-cost/model.mjs`, `build-pdf.mjs`, `aurelia-usage-cost.pdf`.

## Where to see it on staging

Not on staging: a PDF in the repository.

## Goal, baseline, done when

- **Goal:** answer "what does one person cost", "what does 30 cost" and "how many for this budget" on one page each.
- **Baseline:** one total for 20 people for a week.
- **Done when:** the numbers agree with the earlier report at 20 people and every page was looked at.

## Results

30 people: about €215 a week (€7.16 each), about €503 a month (€16.77 each). Each extra person: about €1.70 a week. €300 covers about 80 people for a week; €500 about 29 for a month.

## Verification

20 people for a week gives €197.66 in both models. The three pages were rendered and read; nothing overflows.

## Commits

One, documents only.

## Open questions

- Nothing is built or billed: these are estimates from listed prices.
- 10 replies a day is our assumption; the simulation showed about 3.
- The music licence is still unchecked.

## Related documents

`docs/reports/backend-options/`.
