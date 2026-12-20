# J412 · Simulation Board: prediction loop and three tabs

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The business owner (relayed, approved by the product owner) and the product owner |
| **Kind** | Code (admin, staging) |
| **Journal** | J412 in `docs/WORK-JOURNAL.md` |
| **Update** | U306 in `docs/UPDATE-LOG.md` |

## Original request

(In Indonesian, paraphrased.) The business owner: log prediction vs actual for each engagement; give the AI brain an Analysis function that checks its own work and feeds the next prediction (the ladder prompt → bot → loop → graph → harness; harness later); a real-time log; and how many interactions one StateFlip takes. The product owner: under the iteration picker split the board into tabs: 1 what we learnt, what we predicted, the overall result against our metrics; 2 the simulation; 3 the data used. Easy to read, no heavy text, icons, dashboard elements, charts. Record everything in the handoff so another agent can take over.

## Interpretation and assumptions

- The prediction uses only what the brain knows (a prior and this person's own past); reality stays the persona's own traits and rolls. The loop measures and feeds no decision, so outcomes stay identical.
- Priors are round guesses set before any result and not tuned (play 75%, typed 50%, chip 70%, check-in 70%, adds a change 40%, mood +1).
- "Our metrics" = Admin → Product goals targets; which simulated number stands for each goal is our mapping.
- "Graph" = the order the coach and agents take turns in a chapter; the harness is not built.

## What was built

See U306. `src/brain/analysis.ts`, `src/admin/data/simulation/predictionLoop.ts`, `src/admin/pages/SimulationTabs.tsx`, tabs in `SimulationBoardPage.tsx` (`?tab=results|simulation|data`), READMEs, HANDOFF §4.8 "Simulation Board: full state", A145.

## Files and pages

Staging: Admin → Wellness model → Simulation Board (`/admin/simulation?tab=results`, `?tab=simulation`, `?tab=data`).

## Goal, baseline, done when

- **Goal:** the board shows what the brain predicted and how right it was, and reads in three tabs.
- **Baseline:** one long page; no predictions.
- **Done when:** predictions logged per engagement with error and metrics, loop vs static baseline, independence tested, tabs in the URL, real-time log streams, data used listed. Met.

## Results

391 predictions. With the loop Brier 0.197, 70% right, mood off by 0.74; static prior 0.201, 68%, 0.71 (the loop is worse on mood). Typed answers 52% vs 31% right. Goals vs simulated: 2 of 6 met. Interactions per StateFlip about 105–120 (Arjun, Tomás).

## Verified

Typecheck, lint, vitest (all), build, generator `--check` byte-identical; Playwright 1440×900 of each tab and the log during autoplay.

## Open questions

Whether the loop may steer decisions (a labelled variant); the goals mapping; Series B · Iteration 2 (show every new insight on a card).

## Related

`docs/HANDOFF.md` §4.8, `docs/simulation/board/README.md`, `docs/simulation/board/series-b/iteration1/README.md`, A145 in `docs/briefs/EUGENE-CONTEXT.md`.
