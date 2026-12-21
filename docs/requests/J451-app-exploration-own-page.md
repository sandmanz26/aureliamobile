# J451 · App exploration replay on its own page (`/admin/app-exploration`), Simulation Board back to chat only

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code (admin only; no consumer UI change) |
| **Journal** | J451 in `docs/WORK-JOURNAL.md` |
| **Update** | U344 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): the app-exploration replay is preparation; prepare it separately, on another page, not on the Simulation Board.

## Interpretation and assumptions

- Remove J450's Chat · App toggle; the board returns to exactly its pre-J450 state.
- A new staging-only admin page, same gate as the board (`RELEASES.simulationBoard`), sidebar entry next to it.
- No iteration, persona or conversation text changes.

## What was done

- `SimulationBoardPage.tsx` restored byte-identical to before J450 (`git diff` against the pre-J450 commit is empty).
- `/admin/app-exploration` ("App exploration · prep", Wellness model): the label *Preparation · dry run, not an
  iteration*, ⓘ links to DESIGN / READINESS / REPLAY, the app map summary (27 routes, 50 screens, 654 elements,
  351 edges, read from `app-map.json`), the readiness list as a 10-item checklist (0/10 done), and the replay with its
  controls and synced event log (`SimulationAppReplay.tsx`, unchanged).
- Probe moved to the new page and checks the board has no toggle; REPLAY.md, LIBRARY.md, AI-KNOWLEDGE updated.

## Files and pages

`src/admin/pages/AppExplorationPage.tsx`, `appExploration.ts`, `AppExplorationPage.test.tsx`, `src/App.tsx`,
`src/admin/AdminLayout.tsx`, `src/admin/pages/SimulationBoardPage.tsx`, `docs/simulation/app-explore/REPLAY.md`,
`docs/simulation/app-explore/replay/probe.mjs`, `docs/simulation/board/LIBRARY.md`.

## Staging location

Admin → Wellness model → App exploration · prep (`/admin/app-exploration`). Not on production.

## Goal / baseline / done when

- Goal: preparation kept apart from the board. Baseline: toggle on the board (J450). Done when: board has no toggle,
  the new page plays the replay, all checks pass.

## Results

Board identical to pre-J450; new page works at 1440 and 375 with no horizontal scroll.

## Verification

`npm run check` (236 files, 1661 tests) passed; build; probe `docs/simulation/app-explore/replay/probe.mjs`: 49 ok,
all passed (board 1440 and 375 without toggle, every replay step reaches its route, taps found by name, viewer
storage untouched). Screenshots in `docs/reports/app-explore/replay/` (`board-1440-no-toggle.png`,
`board-375-no-toggle.png`, `page-1440-top.png`, `page-375-top.png`, `375-replay.png`, the 1440 moments).

## Commits

`9bf086a` (code, U344) and the records commit.

## Open questions

Whether the replay returns to the board once a real app-exploration iteration exists: the product owner's call.

## Related documents

`docs/requests/J450-simulation-board-app-replay.md`, `docs/simulation/app-explore/REPLAY.md`, `READINESS.md`, `DESIGN.md`.
