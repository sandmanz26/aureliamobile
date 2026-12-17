# J396 · Simulation board v7: compact persona list

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J396 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner: the board is still the same, too heavy on text; think and work as a product designer.

## Interpretation and assumptions

The fix is structural, not another trim: the top of the page becomes visual first and the method moves behind a fold. Data unchanged.

## What was done

Version 7 of the private artifact (same URL), top to bottom: header "Iteration 1" with one subtitle line and a "Simulated" tag; an outcome bar of 10 segments, one per person coloured by outcome, with a key (2 reached StateFlip, 4 care route, 4 dropped); 10 persona tiles in a 5x2 grid (2 columns on phones), each with an initial avatar, name and goal, a mini progress bar and "Ch n . short tag" (Finished, Safety rule, Reminder clash, No reply to Q1, Missed 3 days), a tap opening that person's chat; "What we learnt", 3 cards, each a big number, a one-line headline and one sentence with persona/chapter cites (36% of typed questions answered; 4 of 10 sent to care by the safety rule; 31 chapters rescued by a reminder, counted as played chapters needing more than one attempt); a Next card ("Iteration 2, one change..."); "Read their chats" (compact chat view, unchanged); and a collapsed "How this was built" fold holding the real/simulated/assumption box, what was tested, the mapping, coverage and alignment.

## Files and pages touched

Docs only: `docs/simulation/board/v4/page.html` (so the generator reproduces version 6), `aurelia-simulation-board.html` (the built page, identical to `build-page.mjs` output), `v4/README.md`, `docs/simulation/board/README.md`, `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. Private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (version 6).

## Goal, baseline and "done when"

Goal: the page reads visually first, like a product, not a report. Baseline: version 6 (J395), still long text above the chats. Done when the top shows outcome bar, persona tiles, three stat cards and a next step, method and data sit behind a fold, and the data is unchanged. Met.

## Results and numbers

Unchanged from J393 (simulated).

## Verification

`npx vitest run --maxWorkers=2 src/guides` and `npm run typecheck`; `build-page.mjs` output compared byte for byte with the published page.

## Commits

See the commit that adds this file (docs only).

## Open questions and follow-ups

O69 unchanged. Iteration 2 remains proposed, not run.

## Related research, reports and patches

[J395](J395-simulation-board-v6-persona-list.md), [J394](J394-simulation-board-v5-compact-view.md), [J393](J393-simulation-board-v4-rigorous.md), [J392](J392-simulation-board-ten-persona-chats.md); `docs/simulation/board/v4/README.md`.
