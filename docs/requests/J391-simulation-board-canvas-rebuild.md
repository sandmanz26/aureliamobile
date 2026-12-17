# J391 · Simulation board rebuilt as a pan/zoom canvas

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J391 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner, on the first board: it was too confusing and unstructured to look at. He wanted more of a canvas the user can freely explore, and the change recorded in the handoff.

## Interpretation and assumptions

A canvas the person can pan and zoom, with one frame per question, left to right, instead of one long page. Same simulation and numbers.

## What was done

Rebuilt the board as a pan/zoom canvas (version 2, same URL https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9) with five frames: (1) Inputs, 4 StateFlips and 8 persona groups; (2) Playbook, this iteration's actions per chapter with response rates; (3) Journey, the share of personas still on the journey at each of 40 chapters across Mood ch 1 to 9, Habit ch 10 to 22 and Skill ch 23 to 40, plus a ping-pong log of one persona for chapters 1 to 3; (4) Results, a heatmap of score 0 to 10 for StateFlip x persona and the selected cell's funnel; (5) Learn and next, findings, the proposed iteration 2 and the winning UI components (one-tap check-in chips, the "Slow breathing helps you most" insight card, the next-chapter card). Toolbar: iteration 0/1, StateFlip, persona, frame buttons, Fit, + and -; drag pans, pinch or ctrl+wheel zooms. Source saved in `docs/simulation/board/` with a README (rebuild: `plans.json` at `/*PLANS*/`, `sim.js` minus its `module.exports` line at `/*SIM*/`).

Model (fast mode, seeded rules and weights, no AI playing personas; every weight is an assumption, labelled "simulated, not real users"): 4 StateFlips from the AI brain plans (`public/proto/scenario-graph.json`: sleep, stress, anxiety, low mood), each flipping at chapter 40, about 71 days; assumed difficulty sleep 1.25, low mood 1.2, anxiety 1.15, stress 1.0; 8 persona groups x 25 per StateFlip = 800 journeys per iteration (under 45 unsure about AI; under 45 busy, tech-native; 45 to 60 steady routine; 60+ gentle pace; parent with little time; shift worker; severe start, low energy; data lover with wearable on). The panel is fixed across iterations; only the action playbook changes, one hypothesis per iteration. Score = end of Mood x0.35 + halfway (chapter 16) x0.30 + StateFlip x0.35, scaled to 0 to 10.

## Files and pages touched

Docs only: `docs/simulation/board/` (sim.js, plans.json, canvas.html, canvas-app.js, the built aurelia-simulation-board.html, README.md), `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/HANDOFF-AI-2026-12-15.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. The board is a private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9; nothing reached staging or production.

## Goal, baseline and "done when"

Goal: a board the product owner and the business owner can read and wander without being lost. Baseline: version 1 of the board, one dense page (J390). Done when the five frames read left to right, the toolbar changes iteration, StateFlip and persona, and the source is in the repo. Met.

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
