# J480 · Iterations 9th and 10th in the list

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J480 in `docs/WORK-JOURNAL.md` |
| **Update** | U368 (`c4c2a47`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "Put iterations 9 and 10 into our list." Then: "Do not say frontend but backend in your
report" (about the J479 malware report).

## Interpretation and assumptions

- "Our list" is the iteration dropdown on the Simulation Board; the Progress summary lists iterations too, so both changed.
- The two are not given a trend step or a rule verdict: an AI judge scored them, so the numbers are on another scale.

## What was done

**Iterations 9th and 10th in the list.** They were only buttons in the Simulation Board header; now they lead the iteration dropdown (choosing one opens its page, and the same dropdown is on both pages) and end the Progress summary list, where Next reads 11th, not planned. The two header buttons are gone; 9b, 9c and 9d keep theirs. Not in the trend: an AI judge scored them, not paired seeds. The report was reworded and sent again; the file path stays exact so the team can find the file.

## Files and pages

`src/admin/data/simulation/pageIterations.ts`, `src/admin/pages/SimulationIterationSelect.tsx`,
`SimulationBoardPage.tsx`, `SimulationAiIteration.tsx`, `SimulationSummary.tsx`.

## Where to see it on staging

`/admin/simulation` (dropdown and Progress summary), `/admin/simulation/9`, `/admin/simulation/10`.

## Goal, baseline, done when

- **Goal:** the 9th and 10th are found where every other iteration is.
- **Baseline:** the list ended at the 8th.
- **Done when:** both can be picked in the list, and the list leads back to the board.

## Results

Done. The board still opens on the 8th, the newest with a full board run.

## Verification

Types, lint, build and the 67 admin page tests pass; driven in a browser at 1440 and 375, no sideways scroll. The
deployed staging site was not checked.

## Commits

`c4c2a47`, and the commit that adds this file.

## Open questions

None.
