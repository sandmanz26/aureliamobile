# J387 · v14: the whole journey as an interactive prototype on a scenario graph

| | |
| --- | --- |
| **Date** | 2026-12-16 |
| **Requested by** | The business owner (via the product owner) |
| **Kind** | Code |
| **Journal** | J387 in `docs/WORK-JOURNAL.md` |
| **Update** | U290 (`3d5af63`) in `docs/UPDATE-LOG.md` |

## Original request

The business owner: users stop after the first chapter; the AI chat is not proactive; nothing drives the user from chapter 1 to the StateFlip ("how the planes land"). With no backend, the product owner asked for v14 to become an interactive, realistic-feeling prototype of the whole journey, driven by a predefined scenario graph with set outcomes and choice pop-ups, clearly labelled as a prototype; plus an admin Journey graph (the product sitemap and conversion pathway) and a trace log of user action ↔ app/AI action.

## Interpretation and assumptions

- One graph is the source of truth for the app, the admin page and a JSON export for the simulation and the backend team.
- Chapter counts and timing come from the AI brain (repetition schedule, plan length, steer, pacing, safety route); the moments, words, choices and their weights are ours.
- The prototype uses the real v14 screens and only adds a tag, pop-ups, a coach card, a chat opener, milestone moments and a log. v1–v13 unchanged. The product owner explicitly asked for this mobile change.

## What was done

1. `src/v14/proto/scenarioGraph.ts`: 49 moments in nine stages, 107 choices, 6 drop-offs, 6 milestones, 4 routers; per StateFlip facts from the brain (sleep, stress, anxiety, low mood: StateFlip at chapter 40 within the plan's 40–42, about 71 days).
2. `engine.ts`: pure state machine (choices, routes, steer on each check-in, streak tolerance, time skips, jump to chapter, rough-week and safety scenarios, seeded walks, conversion pathway, log text).
3. The prototype: `ProtoMountV14` (above the routes), `ProtoRunnerV14` (lazy: tag, intro, choice sheet, notification banner, milestone moments, controls, journey log), `ProtoEntryV14` (Try the journey chip; coach card on Create and Progress; a line on Me), `ProtoChatOpenerV14` (Aurelia first, quick replies), `protoStore.ts` (light snapshot), `protoHome.ts` (Progress reads it).
4. Admin → Overview → Journey graph (`RELEASES.journeyGraph`): diagram, drawer per moment, sample paths, conversion pathway, plan facts, list by stage.
5. `public/proto/scenario-graph.json` via `npm run build:proto-graph`; four v14 Changelog previews.

## Files and pages touched

`src/v14/proto/*`, `src/admin/pages/JourneyGraphPage.tsx`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/pages/HomePage.tsx`, `ProfilePage.tsx`, `ChatPage.tsx`, `src/v13/ProgressV13.tsx`, `src/versions/releases.ts`, `versions.ts`, `scripts/proto/export-scenario-graph.mjs`, `package.json`, `public/proto/scenario-graph.json`, `public/versions/v14/journey-*.webp`. Routes: `/home`, `/me` entry, `/admin/journey-graph`.

## Staging location

Staging, Design picker → v14 → "Try the journey" on Create or Me. Admin → Overview → Journey graph. Not on production.

## Goal, baseline and "done when"

Goal: D7 and the StateFlip rate (`d7`, `stateflip` in `productGoals.ts`). Baseline: no path from chapter 1 onward existed on screen. Done when the business owner can walk from a first open to the StateFlip in minutes and the graph is the input for the Simulation Alpha MVP (A128). Next iteration: persona v5 weights in the simulation artifact.

## Results and numbers

Conversion pathway, sleep, 1,000 seeded walks, our weights (simulated): 77.5% say how they feel, 61% hear chapter 1, 52.5% chapter 2, 36.7% chapter 7, 19.2% halfway, 3.8% StateFlip, 2.4% kept four weeks.

## Verification

Typecheck, lint, the full suite (176 files) and the build pass. Driven at 402×874: intro, coach card, chat opener, chapter-1 pop-up, first calm night, time skip, StateFlip moment and Progress, rough week, safety route, journey log; admin Journey graph at 1280 and 402 (no horizontal page scroll).

## Commits

`3d5af63` (the change, with `ceea8e9` and merge `be6faa7`), and the logging commit.

## Open questions and follow-ups

The simulation artifact should traverse this graph with persona v5 behaviour (the Simulation Alpha, A114; this is its groundwork, A128). Weights and words to review with the product owner.

## Related research, reports and patches

`docs/research/v14-prototype-scenario-graph.md`, `docs/update-log/patches/U290-3d5af63.patch`, CHANGE-LOG 2026-12-16 entry.
