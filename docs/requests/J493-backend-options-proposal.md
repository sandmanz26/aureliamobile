# J493 · Proposal: hire a backend developer or use the mini backend

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Proposal |
| **Journal** | J493 in `docs/WORK-JOURNAL.md` |
| **Update** | None (no app code) |

## Original request

Translated from Indonesian: "Let's make a simple proposal. It compares hiring a backend developer with 200 working
hours + API costs, with us: mini backend + AI Higgsfield + Claude + Vercel. We calculate several metrics, one metric per
page, and you explain them: 1 price, 2 time, 3 risk, 4 MVP validation. The price must be calculated from variable data,
because there will be a retreat with about 20 people for one week, so we must try to calculate that. In the background."

## Interpretation and assumptions

- No hourly rate was given: three cases ($15, $35, $68) and the break-even rate are shown.
- Costs both options need (AI, voice, hosting, clinical, legal, security test) are on both sides.
- Option B is not free: agent subscription, the product owner's hours, extra for surprises and a hired reviewer count.
- One chapter a day at the retreat, because the coach's rule today is one a day.
- The proposal says it was written by the agent that would do option B.

## What was done

**A simple proposal: hire a backend developer (200 hours) or our mini backend.** An eight-page PDF for the business owner (answer, price, time, risk, MVP validation, the retreat of 20 people for one week, go / no-go and fallback, the numbers) and a workbook with live formulas (low / middle / high), both from one variable file and checked against each other. Middle case: building costs $9,000 (hire at $35 an hour) or $2,688 (mini backend, AI agent and 24 hours of a hired reviewer); time 11 or 7 weeks; the retreat itself $171 text only, $302 shared recordings, $1,212 all new per person; hiring is cheaper below about $5 an hour. Advice: the mini backend plus the reviewer. Clinical, legal and security prices, and the hourly rate, are not quotes.

## Files and pages

`docs/reports/backend-options/`: `variables.json` (the one source), `model.mjs`, `build-pdf.mjs`, `build-xlsx.py`,
`check.mjs`, `aurelia-backend-options.pdf` (8 pages), `aurelia-backend-options.xlsx` (Read me, Results, Inputs,
Calculation).

## Where to see it on staging

Not on staging: documents only.

## Goal, baseline, done when

- **Goal:** the business owner can choose, and see which numbers drive the choice.
- **Baseline:** no comparison existed; `mini-backend/COSTS.md` had the per-chapter costs only.
- **Done when:** one page per metric, the retreat is priced from variables, and the workbook and the PDF agree.

## Results

| | Low | Middle | High |
| --- | ---: | ---: | ---: |
| A · Hire, building it | $3,465 | $9,000 | $19,240 |
| B · Mini backend + reviewer, building it | $704 | $2,688 | $7,436 |
| Both · clinical, legal, security | $1,120 | $3,780 | $11,000 |
| Retreat, shared recordings | $181 | $302 | $570 |
| A · weeks | 8 | 11 | 19 |
| B · weeks | 4 | 7 | 12 |

## Verification

- The workbook was recalculated: 174 formulas, no errors; `check.mjs` compares 96 numbers with the PDF's model: equal.
- All eight pages and the workbook's sheets were rendered and looked at; no page overflows.
- Prices read on 24 December 2026: Claude, Higgsfield (page and price quotes, no credits spent), Vercel, Supabase,
  developer rates, exchange rate.
- **Not confirmed:** clinical, legal and security prices (guesses), the price of extra Higgsfield credits, the music
  licence, hiring time, the real effort of the agent's build.

## Commits

The commit that adds this file.

## Open questions

- The retreat date, and whether the agreed targets on the MVP page are right.
- A real hourly rate, and quotes for the clinical, legal and security reviews.
- A real AI on staging reopens J465 (no live AI model, no backend).

## Related documents

`mini-backend/COSTS.md`, `mini-backend/ROLLOUT.md`, `docs/pilot/REAL-CHECKIN-PILOT.md`, `docs/reports/10th/REPORT.md`.
