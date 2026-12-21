# J450 · Simulation Board: the phone can show the real v15 app (Chat · App), replaying the dry run; prepared

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner, clarifying the business owner's ask (A173) |
| **Kind** | Code (admin and a staging-only frame page; no consumer UI change) |
| **Journal** | J450 in `docs/WORK-JOURNAL.md` |
| **Update** | U343 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "Trying it from the app side must be in the simulation: the simulation must show
exactly the same UI the user sees while exploring the app. Right now the screen only shows the chat."

## Interpretation and assumptions

- The board's phone must be able to show the **real** v15 screens (Create, Sign in, onboarding, chat, `/start`, the
  player, Progress, Me, Data sources) as a persona moves through them, with the taps visible and in sync with a log:
  the same UI, not a drawing.
- Preparation, as J449: no iteration changes, Chat stays the default everywhere, the App side replays the J449 dry
  run and says so ("Preparation · dry run, not an iteration").
- Standing rules: the frozen mobile layout and "iterations change the coach only": the replay drives v15, it does not
  change it. No conversation text was written (chat entries in the merged sample are references, not lines).

## What was done

- **Replay frame** `/__sim/app.html` (`src/sim/app/`): the real `<App/>` in design v15 in a MemoryRouter at
  402 × 874, its own entry (like `/__sim/chat.html`), rendered only when `RELEASES.simulationBoard` and
  `RELEASES.uiV15` are on (off on production), outside the service worker's precache. A **sandbox** installed before
  any app module runs: in-memory `localStorage` / `sessionStorage` (the viewer's real keys are never read or
  written; the replay stops if the swap fails), `/api/*` answered offline, media muted, staging bar hidden by CSS.
  `ReplayDriver` runs steps: navigate to the step's route, find the tapped element by the accessible name the
  explorer read (nearest the recorded point; falls back to the point and says so), draw a tap dot and ripple, click.
- **Pure replay** (`replay.ts`, tested): an event log in the click-insights schema → steps (open / screen / tap /
  wait), the persona's reason per tap from `decisions[]`, deterministic, a step 0.7 to 3 s at 1× (a gap of a minute
  or more is its own wait line), a view inside a route named after its link (Data sources on `/wellness`).
- **Board**: a **Chat · App** toggle above the phone (default Chat). App = the frame, Play / Pause / Step / Restart,
  speed 0.5× to 4×, the persona's clock, the screen name, and the app-event log beside the phone (screen, tap with
  why, wait), highlighted in sync and clickable. Going back reloads the frame and replays fast to the step.
- **Plug-in point** (`docs/simulation/app-explore/REPLAY.md`): how the model runner's per-persona, per-day logs
  (READINESS 1 to 4) feed the same replay, the day-state message for later days, and one merged timeline of app and
  chat entries (sorted by time, app first at the same instant, chat entries as references to the iteration's thread).
- **Sample data**: `src/sim/app/samples/dry-run.json` (the log the board plays), `docs/simulation/app-explore/replay/`
  `dry-run.steps.json` and `merged-timeline.sample.json`, written by `export.mjs` with the board's own code.

## Files and pages

`__sim/app.html`, `src/sim/app/{main.tsx, sandbox.ts, sandboxInstall.ts, ReplayDriver.tsx, replay.ts, replay.test.ts,
protocol.ts, samples/dry-run.json}`, `src/admin/pages/SimulationAppReplay.tsx`, `src/admin/pages/SimulationBoardPage.tsx`
(the toggle), `vite.config.ts` (third build input), `docs/simulation/app-explore/REPLAY.md`,
`docs/simulation/app-explore/replay/{probe.mjs, export.mjs, dry-run.steps.json, merged-timeline.sample.json}`,
`docs/reports/app-explore/replay/*.png`.

## Staging location

Admin → Wellness model → Simulation Board → Simulation tab → a persona → the toggle **Chat · App** above the phone.

## Goal / baseline / done when

- Goal: the board can show the true app UI a persona sees, in sync with the log.
- Baseline: the phone showed the chat only.
- Done when: the App side replays the dry run on the real v15 app, every screen step reaches its route, every tap is
  found by name, the viewer's storage is untouched, Chat stays the default, the consumer app is unchanged.

## Results

- Probe: 47 of 47 checks pass: Chat default; App shows the real app; 19 of 19 screen steps reach their route
  (`/home`, `/login`, `/welcome`, `/chat`, `/start`, `/play/night-rain-sleep`, `/wellness`, `/profile`); 18 of 18 taps
  found by name; jump back to an onboarding step lands on `/welcome`; no staging bar in the frame; the viewer's
  `aurelia.onboarding` still absent after the replay; toggling back shows the chat phone; 375 without horizontal scroll.
- Screenshots (`docs/reports/app-explore/replay/`): `1440-onboarding.png`, `1440-player.png`, `1440-progress.png`,
  `1440-data-sources.png`, `375-app-mode.png`; `v15-home-402-flag-absent.png` byte-identical to the same capture
  before the change.

## Verification

`npm run check`, `npm run build`, `node docs/simulation/app-explore/replay/probe.mjs <dev url> <out>`, the v15 `/home`
and `/login` at 402 captured before and after (byte-identical), `git diff` touches no consumer file.

## Commits

See U343 in `docs/UPDATE-LOG.md`.

## Open questions

- Later days need the frame's `state` message (REPLAY.md, item 3); today every replay is a first visit.
- Whether the board should switch Chat / App by itself from a merged timeline once item 4 exists (proposed in REPLAY.md).

## Related documents

`docs/simulation/app-explore/DESIGN.md`, `READINESS.md`, `REPLAY.md`; `docs/requests/J449-app-exploration-prepared.md`.
