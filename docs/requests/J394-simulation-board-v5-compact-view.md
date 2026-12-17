# J394 · Simulation board v5: details behind ⓘ toggles

| | |
| --- | --- |
| **Date** | 2026-12-17 |
| **Requested by** | The product owner |
| **Kind** | Research (simulation, artifact) |
| **Journal** | J394 in `docs/WORK-JOURNAL.md` |
| **Update** | none (no app code changed) |

## Original request

The product owner, on version 4 (J393): too much information shown at once; the full annotation grid next to every message is confusing. Keep it as it was, but put the details behind a button or icon.

## Interpretation and assumptions

Only the presentation changes. The data (sim.json, personas, seeds, brain extract) is untouched, so every number and finding of J393 stands. Nothing is removed, only collapsed.

## What was done

Version 5 of the private artifact (same URL). Each Aurelia message's annotation shows the agent, the business-owner action id, a "uses N AKPs" hint and the one-line rationale. An "ⓘ Details" toggle reveals action text, UI, AKPs, swaps, system line, rule and roll. The chapter header is one line (lead, minutes, kind, day, layer, business-owner chapter). The AKP strip is collapsed behind "ⓘ AKPs in this chapter · Script n · Voice n · Music n · Image n". Reminder, play and steer rows use the same compact pattern.

## Files and pages touched

Docs only: `docs/simulation/board/v4/page.html` (compact rendering, so the generator reproduces version 5), `aurelia-simulation-board.html` (the built page, identical to `build-page.mjs` output), `v4/README.md`, `docs/simulation/board/README.md`, `docs/WORK-JOURNAL.md`, `docs/requests/`, `docs/HANDOFF.md`, `docs/AI-KNOWLEDGE.md`. Nothing under `src/` or `api/`.

## Staging location

None. Private artifact, https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (version 5).

## Goal, baseline and "done when"

Goal: the first view reads as chat plus one line of why; detail is one tap away. Baseline: version 4 (J393), accurate but too dense. Done when the default view shows chat plus the one-line why, every earlier detail is reachable behind a toggle, and the data is unchanged. Met.

## Results and numbers

Unchanged from J393 (simulated).

## Verification

`npx vitest run --maxWorkers=2 src/guides` and `npm run typecheck`; `build-page.mjs` output compared byte for byte with the published page.

## Commits

See the commit that adds this file (docs only).

## Open questions and follow-ups

O69 unchanged. Iteration 2 remains proposed, not run.

## Related research, reports and patches

[J393](J393-simulation-board-v4-rigorous.md), [J392](J392-simulation-board-ten-persona-chats.md); `docs/simulation/board/v4/README.md`.
