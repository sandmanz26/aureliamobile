# J525 · Features the simulations recommend, from the saved runs

| | |
| --- | --- |
| **Date** | 2026-12-29 |
| **Requested by** | The product owner |
| **Kind** | Answer (no code) |
| **Journal** | J525 in `docs/WORK-JOURNAL.md` |
| **Update** | None |

## Original request

Translated: "From the earlier simulations, which features are needed or recommended?" Then, after the first answer: "I want you to be an honest system. Where there is no data, never make it up. Check again: we have run more than ten iterations, and I once asked you to check with the user personas as head of product."

## Interpretation and assumptions

- "The simulations" are Simulation Board iterations 1st to 11th. The product audit of J494 is included because it ended in a list of what to add; it is an expert review, not a simulation, and is labelled so.
- The first answer was wrong in method: it listed the analyser's twelve detectors with their descriptions, did not run it on the runs, and left out the 9th to 11th and the audit.

## What was done

**Which features the simulations recommend, answered from the saved runs (no code).** The product owner asked which features the earlier simulations need or recommend; the first answer listed the twelve detectors of `featureNeeds.ts` with their descriptions and said nothing of iterations 9 to 11 or of the product audit (J494). The product owner (translated): “be an honest system; where there is no data, never make it up; check again, we ran more than ten iterations and I asked for a check with the user personas as head of product.” **Checked again from the files:** the feature-needs analyser was run on every saved run 1st to 8th (ten people each); the 9th, 10th and 11th reports (twenty AI-played people) and the audit’s list were read. **What the data says:** the same needs lead every run from 3rd to 8th (price chat turns 33; answer a question asked back 27–29, 7 of 10 people; see a drop in a face or word check-in 17–30, 3–4 people; offer a change when a pattern keeps showing 24–27, 2 people); “more practices where the catalogue is thin” found no evidence in any run; a way back after missed days fell from 24 to 12 after the 5th; a life event in view fell to 1 in the 6th and is back at 17 in the 7th and 8th. The 11th’s six held notes on the app and R19–R25 on the coach, and the audit’s nine additions (five must), with which of them v24 built. **Corrections said to the product owner:** the first answer’s status column was the analyser’s note and was not re-checked against v24; “tap first” is low confidence (our own persona rule); recommending it second was the lead’s opinion, not a ranking from the data. **Standing instruction recorded:** never state what was not read; say “no data” where there is none; separate what a run measured from the lead’s opinion.

## Files and pages

Read: `src/admin/data/simulation/featureNeeds.ts`, `seriesB-iteration1.json` to `seriesB-iteration8a1.json`, `docs/reports/10th/REPORT.md`, `docs/reports/11th/REPORT.md`, `docs/reviews/product-audit-2026-12/AUDIT.md`, `docs/design/v16-simulation-insights.md`, `docs/design/v24-feedback-plan.md`. Written: this file and the records.

## Where to see it on staging

Admin → Simulation Board → an iteration → Next iteration (features to build, UI to work on); `/admin/simulation/11` → Next iteration for the held notes.

## Goal, baseline, done when

- **Goal:** an answer in which every line names the run it comes from.
- **Baseline:** the first answer, unchecked.
- **Done when:** the ranking per run is computed from the saved files and the answer says what is not known.

## Results

Priority, confidence, status noted by the analyser, people with evidence, need. Simulated people only.

```
== seriesB-iteration1.json people 10
33	high	missing	10p	Price chat turns in the cost model
28	medium	partial	7p	Answer a question the person asks back
24	medium	partial	4p	A different way back after missed days
20	medium	exists	10p	Test the stress and energy rules on someone
16	low	partial	8p	Tap to answer first, typing optional
12	medium	partial	2p	Referral that weighs the size of a dip
6	medium	partial	3p	Use the signals people already connect
checked-none: See a drop in a face or word check-in; Keep a known life event in view for its whole span; Notice a hard time nobody told us about; Offer a change when the same pattern keeps showing; More practices where the catalogue is thin
== seriesB-iteration2.json people 10
33	high	missing	10p	Price chat turns in the cost model
28	medium	partial	7p	Answer a question the person asks back
24	medium	partial	4p	A different way back after missed days
20	medium	exists	10p	Test the stress and energy rules on someone
16	low	partial	8p	Tap to answer first, typing optional
12	medium	partial	2p	Referral that weighs the size of a dip
6	medium	partial	3p	Use the signals people already connect
checked-none: See a drop in a face or word check-in; Keep a known life event in view for its whole span; Notice a hard time nobody told us about; Offer a change when the same pattern keeps showing; More practices where the catalogue is thin
== seriesB-iteration3.json people 10
33	high	missing	10p	Price chat turns in the cost model
30	high	partial	3p	See a drop in a face or word check-in
28	medium	partial	7p	Answer a question the person asks back
24	medium	partial	4p	A different way back after missed days
20	medium	partial	5p	Keep a known life event in view for its whole span
20	medium	exists	10p	Test the stress and energy rules on someone
16	low	partial	8p	Tap to answer first, typing optional
12	medium	partial	2p	Referral that weighs the size of a dip
8	medium	missing	2p	Notice a hard time nobody told us about
8	medium	partial	2p	Offer a change when the same pattern keeps showing
6	medium	partial	3p	Use the signals people already connect
checked-none: More practices where the catalogue is thin
== seriesB-iteration4.json people 10
33	high	missing	10p	Price chat turns in the cost model
27	high	partial	3p	See a drop in a face or word check-in
27	medium	partial	7p	Answer a question the person asks back
24	medium	partial	2p	Offer a change when the same pattern keeps showing
20	medium	exists	10p	Test the stress and energy rules on someone
17	medium	partial	4p	A different way back after missed days
15	low	partial	8p	Tap to answer first, typing optional
14	medium	partial	5p	Keep a known life event in view for its whole span
9	medium	missing	2p	Notice a hard time nobody told us about
6	medium	partial	3p	Use the signals people already connect
1	medium	partial	2p	Referral that weighs the size of a dip
checked-none: More practices where the catalogue is thin
== seriesB-iteration5.json people 10
33	high	missing	10p	Price chat turns in the cost model
29	medium	partial	7p	Answer a question the person asks back
26	medium	partial	2p	Offer a change when the same pattern keeps showing
20	high	partial	4p	See a drop in a face or word check-in
20	medium	exists	10p	Test the stress and energy rules on someone
18	medium	partial	5p	Keep a known life event in view for its whole span
16	low	partial	8p	Tap to answer first, typing optional
15	medium	partial	3p	A different way back after missed days
10	medium	missing	3p	Notice a hard time nobody told us about
6	medium	partial	3p	Use the signals people already connect
4	medium	partial	2p	Referral that weighs the size of a dip
checked-none: More practices where the catalogue is thin
== seriesB-iteration5b.json people 10
33	high	missing	10p	Price chat turns in the cost model
28	medium	partial	7p	Answer a question the person asks back
27	medium	partial	2p	Offer a change when the same pattern keeps showing
20	medium	exists	10p	Test the stress and energy rules on someone
17	high	partial	4p	See a drop in a face or word check-in
15	low	partial	8p	Tap to answer first, typing optional
14	medium	partial	5p	Keep a known life event in view for its whole span
13	medium	missing	3p	Notice a hard time nobody told us about
11	medium	partial	3p	A different way back after missed days
6	medium	partial	3p	Use the signals people already connect
3	medium	partial	2p	Referral that weighs the size of a dip
checked-none: More practices where the catalogue is thin
== seriesB-iteration6.json people 10
33	high	missing	10p	Price chat turns in the cost model
27	medium	partial	7p	Answer a question the person asks back
26	medium	partial	2p	Offer a change when the same pattern keeps showing
25	high	partial	4p	See a drop in a face or word check-in
20	medium	exists	10p	Test the stress and energy rules on someone
16	medium	partial	3p	A different way back after missed days
15	low	partial	8p	Tap to answer first, typing optional
12	medium	missing	3p	Notice a hard time nobody told us about
6	medium	partial	3p	Use the signals people already connect
2	medium	partial	2p	Referral that weighs the size of a dip
1	low	partial	0p	Keep a known life event in view for its whole span
checked-none: More practices where the catalogue is thin
== seriesB-iteration7a1.json people 10
33	high	missing	10p	Price chat turns in the cost model
28	high	partial	4p	See a drop in a face or word check-in
28	medium	partial	7p	Answer a question the person asks back
25	medium	partial	2p	Offer a change when the same pattern keeps showing
20	medium	exists	10p	Test the stress and energy rules on someone
17	medium	partial	5p	Keep a known life event in view for its whole span
15	low	partial	8p	Tap to answer first, typing optional
13	medium	partial	3p	A different way back after missed days
11	medium	missing	3p	Notice a hard time nobody told us about
6	medium	partial	3p	Use the signals people already connect
2	medium	partial	2p	Referral that weighs the size of a dip
checked-none: More practices where the catalogue is thin
== seriesB-iteration8a1.json people 10
33	high	missing	10p	Price chat turns in the cost model
28	medium	partial	7p	Answer a question the person asks back
27	high	partial	4p	See a drop in a face or word check-in
24	medium	partial	2p	Offer a change when the same pattern keeps showing
20	medium	exists	10p	Test the stress and energy rules on someone
17	medium	partial	5p	Keep a known life event in view for its whole span
16	low	partial	8p	Tap to answer first, typing optional
12	medium	partial	3p	A different way back after missed days
11	medium	missing	3p	Notice a hard time nobody told us about
6	medium	partial	3p	Use the signals people already connect
1	medium	partial	2p	Referral that weighs the size of a dip
checked-none: More practices where the catalogue is thin
```

## Verification

The analyser was run once through Vitest on the saved files (a temporary test, removed afterwards; nothing in `src/` changed). The reports were read in the repository. **Not checked:** the analyser's status notes against design v24; the 9th to 11th through the analyser (their data has another shape, so it cannot read them); any real person.

## Commits

The commit that adds this file.

## Open questions

- Whether the next design version takes the needs the runs rank highest that are not built.
- The safety needs wait for the clinical lead (O79, O88).

## Related documents

`docs/requests/J421-simulator-feature-needs.md`, `J428-simulator-next-iteration-features-and-ui.md`, `J492-iteration-11th.md`, `J494-product-audit.md`, `docs/design/v24-feedback-plan.md`.
