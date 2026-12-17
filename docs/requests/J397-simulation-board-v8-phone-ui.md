# J397 · Simulation board v8: plain outcome names, a phone UI per chapter

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J397 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner: the outcome labels are unclear ("what is care route? what is dropped?"), and it would be better to see a simulated UI for each chapter.

## Interpretation and assumptions

Two fixes. The labels get plain names with a one-line definition each; the chapters stop being a text log and show what the person would see on a phone. Data unchanged.

## What was done

Version 8 of the private artifact (same URL):

- **Plain outcome names:** "Reached the goal", "Paused for safety" and "Stopped using the app" replace StateFlip, care route and dropped.
- **Explainer row of three short cards under the outcome bar:** Reached the goal = played all 40 chapters and the StateFlip happened; Paused for safety = mood kept falling, the safety rule stopped the plan and pointed them to a professional; Stopped = no chapter for 3 days in a row.
- **Tile tags:** "Felt better" and "Mood kept falling".
- **Each chapter is a numbered phone mock-up of the Aurelia chat:** header, AI bubbles, the user's replies, chips, the gold player card with a play button, a care-bordered bubble for safety, and a "Type here" field. Next to it a numbered "Behind the scenes" list, one item per phone message: agent, action and a one-line reason, with "ⓘ Details". On phones the list stacks under the phone.

## Files and pages touched

Docs only: `docs/simulation/board/v4/page.html` and `aurelia-simulation-board.html` (the built page, byte-identical to `build-page.mjs` output), `v4/README.md`, `docs/simulation/board/README.md`, `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. Private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (version 8).

## Goal, baseline and "done when"

Goal: a new reader understands the outcomes without a glossary and sees each chapter as the phone UI. Baseline: version 7 (J396), whose labels (StateFlip, care route, dropped) were not self-explanatory and whose chapters were text. Done when the plain names and one-line definitions are on the page, every chapter is a numbered phone mock-up with its behind-the-scenes list, and the data is unchanged. Met.

## Results and numbers

Unchanged from J393 (simulated).

## Verification

`npx vitest run --maxWorkers=2 src/guides` and `npm run typecheck`; `build-page.mjs` output compared byte for byte with the published page (`cmp`).

## Commits

See the commit that adds this file (docs only).

## Open questions and follow-ups

O69 unchanged. Iteration 2 remains proposed, not run.

## Related research, reports and patches

[J396](J396-simulation-board-v7-visual-first.md), [J395](J395-simulation-board-v6-persona-list.md), [J394](J394-simulation-board-v5-compact-view.md), [J393](J393-simulation-board-v4-rigorous.md); `docs/simulation/board/v4/README.md`.
