# J406 · Simulation restart: Series B · Iteration 1 with data sources

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin Simulation Board, staging) |
| **Journal** | J406 in `docs/WORK-JOURNAL.md` |
| **Update** | U300 in `docs/UPDATE-LOG.md` |
| **Open item** | O69 (updated) |

## Original request

Restart the simulation iterations from 1, and add the data sources to the AI brain's run as the business owner asked earlier, done properly. Then: run the new iteration 1.

## Interpretation and assumptions

- The earlier iterations 1 and 2 are kept unchanged as **Series A (archived)**; the new run is **Series B · Iteration 1** and the board opens on it.
- A baseline: the business owner's original playbook (slot 1 stays typed, no chips change), the same personas, bad states, plans, engine, rules and seed. Data sources are the only new input.
- The brain's decisions (`decideFromSignals`) enter only where it says so: insight card text, dose-down minutes, reminder time (and so the reminder clash), a missing-data typed ask. Persona response rules are unchanged and weights are not tuned.
- The sources each persona has connected are our assumption, read from their written story (table in `docs/simulation/board/series-b/iteration1/README.md`). Where the request's examples disagreed with a persona's written traits, the traits won: Tomás has Apple Health (his "Apple Watch connected"), not Garmin; Lina has her Oura ring via Health Connect, synced only on day-shift weeks.
- "I feel ok" = the person's last after-chapter score was 7 or more (ours). Every signal is simulated.

## What was built

See U300 and `docs/simulation/board/series-b/iteration1/README.md`: the generator and data, the archived picker group, the Series B summary (outcomes, typed answer rate, brain decisions by type, the data-source effect against a no-data control, three findings and the next proposal), source icons in each persona header, data-driven cards in the phone, and every brain decision in Behind the scenes with its rule id and signal values.

## Result

2 reached the goal, 4 paused for safety, 4 stopped, the same with and without data sources: 0 of 10 outcomes changed. 107 brain decisions fired (insight 44, of which 5 reached a card; reminder moved 50; "I'm already ok" 9; missing-data ask 3; dose-down 1). Typed answer rate 31% (13/42). Proposed for Series B · Iteration 2: show each new insight on an insight card in the chapter it fires.

## How it was checked

Tests (`seriesB.test.ts`, `SimulationBoardPage.test.tsx`, the generator's reproduction and control checks), full vitest, typecheck, lint, build, and Playwright screenshots at 1440 and 402.

## Related

- J403 (Series A iteration 2), J405 (data sources in the AI brain).
