# J395 · Simulation board v6: compact persona list

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J395 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner: the "Results per persona" table is over the top and text-heavy; simplify it.

## Interpretation and assumptions

Only the presentation of that one section changes; the data is untouched.

## What was done

Version 6 of the private artifact (same URL). The 8-column table is a compact list with one row per persona: name and goal; a bar of chapters reached out of 40, coloured by outcome; "Ch n/40"; the outcome; a one-line plain reason ("Safety rule: mood fell 3 check-ins in a row", "Missed 3 days: reminders came at kids' bedtime", "Skipped the first question, then missed 3 days", "Finished the plan"); and an "ⓘ Details" toggle holding the full rule, answered/asked and AKPs received. On phones the bar and reason wrap under the name.

## Files and pages touched

Docs only: `docs/simulation/board/v4/page.html` (so the generator reproduces version 6), `aurelia-simulation-board.html` (the built page, identical to `build-page.mjs` output), `v4/README.md`, `docs/simulation/board/README.md`, `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. Private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (version 6).

## Goal, baseline and "done when"

Goal: the summary reads at a glance. Baseline: version 5 (J394), eight columns of text. Done when each persona is one row with bar plus one-line reason, the rest is behind a toggle, and the data is unchanged. Met.

## Results and numbers

Unchanged from J393 (simulated).

## Verification

`npx vitest run --maxWorkers=2 src/guides` and `npm run typecheck`; `build-page.mjs` output compared byte for byte with the published page.

## Commits

See the commit that adds this file (docs only).

## Open questions and follow-ups

O69 unchanged. Iteration 2 remains proposed, not run.

## Related research, reports and patches

[J394](J394-simulation-board-v5-compact-view.md), [J393](J393-simulation-board-v4-rigorous.md), [J392](J392-simulation-board-ten-persona-chats.md); `docs/simulation/board/v4/README.md`.
