# J482 · Iterations 9th and 10th in the 8th's format

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J482 in `docs/WORK-JOURNAL.md` |
| **Update** | U370 (`479d032`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "Why is the format different between 8, 9 and 10? The report on the page should follow the
format of the 8th."

## Interpretation and assumptions

- Same format means the same header, tabs, section order, persona list and phone replay, not the same numbers.
- The runs measured different things, so an empty place says "not measured" instead of being filled or hidden.
- 9b, 9c and 9d are exploratory and keep their own pages.

## What was done

**The 9th and 10th pages in the 8th’s format.** Same header, Trend, six tabs, Results sections in the same order, persona list, phone replay with controls and Behind the scenes. The header, tabs, phone and controls are now shared parts (`SimulationShell.tsx`), and a test fails if the two formats drift. What these runs did not measure keeps its place and says “not measured”; days replace chapters. The 8th looks as before.

## Files and pages

`src/admin/pages/SimulationShell.tsx` and `src/admin/data/simulation/aiBoard.ts` (new), `SimulationAiIteration.tsx`,
`Simulation9Page.tsx`, `Simulation10Page.tsx`, `SimulationBoardPage.tsx`, `simulationUi.ts`, and tests.

## Where to see it on staging

`/admin/simulation/9` and `/admin/simulation/10`.

## Goal, baseline, done when

- **Goal:** a reader moves between iterations without learning a new page.
- **Baseline:** one long page of its own design.
- **Done when:** a test finds the same title, tabs and Results sections on the 8th, 9th and 10th.

## Results

Done. The verdicts list the checks written before each run: the 9th met 4 of 6, the 10th 5 of 6.

## Verification

Admin page tests, types, lint and build pass. Six tabs of the 10th opened at 1440 and 375, light and dark: no sideways
scroll, no text under 4.5 to 1. The 8th's Results tab compared with a picture from before: unchanged. The deployed
staging site was not checked.

## Commits

`479d032`, and the commit that adds this file.

## Open questions

Feature needs, chapter cost and profit are not measured for the AI coach.
