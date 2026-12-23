# J481 · Iteration pages in the dark theme

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Fix |
| **Journal** | J481 in `docs/WORK-JOURNAL.md` |
| **Update** | U369 (`c9bb517`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian, with a screenshot of the 10th on staging: "Why is it like this?"

## Interpretation and assumptions

The title and description were almost invisible. The other pages built the same way were fixed too.

## What was done

**The iteration pages 9b, 9c, 9d, 9th and 10th in the dark theme.** They used the consumer colours, which have no dark theme, so on a dark admin the title was white on white. Now they use the admin colours and font, and a test (`simulationTheme.test.ts`) refuses consumer colours in these files.

## Files and pages

`SimulationAiIteration.tsx`, `Simulation9bPage.tsx`, `Simulation9cPage.tsx`, `Simulation9dPage.tsx`,
`simulationTheme.test.ts` (new).

## Where to see it on staging

`/admin/simulation/9b`, `/9c`, `/9d`, `/9` and `/10`, on a device in dark mode.

## Goal, baseline, done when

- **Goal:** every word readable in both themes.
- **Baseline:** light only; the title was white on white in dark.
- **Done when:** text contrast is at least 4.5 to 1 in both.

## Results

Done.

## Verification

Contrast of the text visible on load, five pages, light and dark, 1440 and 375: none under 4.5 to 1; no sideways
scroll. The deployed staging site was not checked.

## Commits

`c9bb517`, and the commit that adds this file.

## Open questions

The Personas page keeps light cards on a dark background: readable, but not converted.
