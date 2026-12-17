# J390 · First simulation iteration in an artifact

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J390 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner asked to run a first iteration of the simulation (Simulation Alpha, O69) in an artifact and wanted to see the result first.

## Interpretation and assumptions

Run it in fast mode in an AI environment, as decided in J389, not in the front end: seeded rules and weights over a fixed persona panel, one change to the action playbook per iteration, reported with UI components.

## What was done

Built the simulator (`docs/simulation/board/sim.js`) on the AI brain plans (`plans.json`) and published a first board as the private artifact "Aurelia simulation board", https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9. It compared iteration 0 and iteration 1. Model (fast mode, seeded rules and weights, no AI playing personas; every weight is an assumption, labelled "simulated, not real users"): 4 StateFlips from the AI brain plans (`public/proto/scenario-graph.json`: sleep, stress, anxiety, low mood), each flipping at chapter 40, about 71 days; assumed difficulty sleep 1.25, low mood 1.2, anxiety 1.15, stress 1.0; 8 persona groups x 25 per StateFlip = 800 journeys per iteration (under 45 unsure about AI; under 45 busy, tech-native; 45 to 60 steady routine; 60+ gentle pace; parent with little time; shift worker; severe start, low energy; data lover with wearable on). The panel is fixed across iterations; only the action playbook changes, one hypothesis per iteration. Score = end of Mood x0.35 + halfway (chapter 16) x0.30 + StateFlip x0.35, scaled to 0 to 10.

## Files and pages touched

Docs only: `docs/simulation/board/` (sim.js, plans.json, canvas.html, canvas-app.js, the built aurelia-simulation-board.html, README.md), `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/HANDOFF-AI-2026-12-15.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. The board is a private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9; nothing reached staging or production.

## Goal, baseline and "done when"

Goal: see the first iteration of the persona simulation and what it changes. Baseline: O69 was a plan only (J386, J389); no simulation had run. Done when an artifact shows iteration 0 against iteration 1 with the model and its assumptions stated. Met; the layout was then judged too confusing (J391).

## Results and numbers

| | Iteration 0 | Iteration 1 |
| --- | --- | --- |
| Average score | 4.4 | 7.5 |
| Reach chapter 9 | 49% | 70% |
| Reach chapter 16 | 33% | 57% |
| StateFlip | 14% | 35% |

Iteration 0 is the baseline, the business owner's pattern: 3 chat questions before each chapter, plus a typed "how did it feel?" and a nudge after it (the typed answer was given 38% of the time). Iteration 1 is "ask less, show more": a one-tap check-in before each chapter, then an insight card and a nudge after it. 31 of 32 StateFlip x persona cells improved; stress x 60+ did not. Under 45 unsure x sleep went from 1.8 to 7.4. The lowest cells are still shift workers and severe starts, who drop in chapters 1 to 3. Proposed iteration 2 (not run): a lighter start for chapters 1 to 3, a shorter first chapter and a check-in at the person's own evening hour.

All figures are simulated with our own assumed weights; they are not evidence from people.

## Verification

Records tests (`src/guides`) and `npm run typecheck`. The artifact was looked at in a browser by the person who built it; no app screen changed.

## Commits

See the commit that adds this file (docs only).

## Open questions and follow-ups

O69 (Simulation Alpha) updated: iteration 1 exists, the next step is iteration 2.

## Related research, reports and patches

[J389](J389-business-owner-chat-agent-team-plane-simulation.md), [J387](J387-v14-journey-prototype-scenario-graph.md), [J386](J386-business-owner-brief-coach-loop-universal-chat.md); `docs/simulation/board/README.md`.
