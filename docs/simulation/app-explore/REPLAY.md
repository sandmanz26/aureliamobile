# App replay (J450 / U343; on its own page since J451 / U344)

The product owner, clarifying the business owner's ask (A173): trying the app must be **in** the simulation,
and the simulation must show **exactly the UI a person sees while exploring the app**, not only the chat.

This is preparation. **Since J451 / U344 it lives on its own staging-only admin page, `/admin/app-exploration`
("App exploration · prep", sidebar under Wellness model, next to Simulation Board, same `RELEASES.simulationBoard`
gate).** The product owner asked for it to stay off the Simulation Board until it is real: the board is back to
exactly its pre-J450 state (chat phone only, no toggle; `SimulationBoardPage.tsx` byte-identical to before J450).
The page shows the label *Preparation · dry run, not an iteration*, ⓘ links to DESIGN / READINESS / REPLAY, the
app map summary (routes, screens, elements, edges from `app-map.json`), the readiness list as a 10-item checklist
(`src/admin/pages/appExploration.ts`), and the replay, which today plays the J449 dry run (one fictional persona,
one evening, 18 taps). In the text below, "the board" means the host page.

## How it works

```
event log (click-insights schema, src/api/clicks.ts)
        |  buildSteps()            src/sim/app/replay.ts  (pure, tested)
        v
steps: open / screen / tap / wait  (+ why, from decisions[])
        |  postMessage, same origin   src/sim/app/protocol.ts
        v
/__sim/app.html  ->  src/sim/app/main.tsx: the real <App/> (design v15) in a MemoryRouter, 402 x 874
        |  ReplayDriver: navigate to the step's route, find the element by the accessible name
        |  the explorer read, draw the tap dot, click it
        v
the real screens: Create, Sign in, Onboarding, Chat, /start, Player, Progress, Me, Data sources
```

- **The board owns the clock** (`SimulationAppReplay.tsx`): Play / Pause / Step / Restart, speed 0.5x to 4x, and
  the log beside the phone (screen, tap with the persona's reason, wait), highlighted in sync. A step waits the
  persona's real gap, bounded to 0.7 to 3 s at 1x (`MIN_STEP_MS`, `MAX_STEP_MS`); a gap of a minute or more is a
  **wait** line of its own (the dry run's ten minutes in the player).
- **Deterministic**: the same log always gives the same steps. Going back reloads the frame and replays fast up to
  the step, so a step is always reached from the same clean start.
- **Taps are found by name, not by pixel**: the element with the same accessible name the explorer read
  (`browser.mjs` readScreen), nearest the recorded point. If the name is gone (a UI change since the log), it
  falls back to the point and the log line says *Tap found by position, not name*, or *missed*. That makes the
  replay a check of the log against today's app too.
- **Sandbox**: before any app module runs, the frame swaps `localStorage` and `sessionStorage` for in-memory
  stores (the board shares the origin, so the replay must never touch the viewer's `aurelia.*` keys), answers
  every `/api/*` call "offline" (no flags, clicks, annotations or config leave the frame), and plays media muted.
  If the storage cannot be swapped the replay does not start. The staging bar is hidden by the page's own CSS.
- **Not on production**: the page renders only when `RELEASES.simulationBoard` and `RELEASES.uiV15` are on (both off
  on production), it is outside the service worker's precache (`__sim/**`), and the board itself is staging-only.
- **The consumer app is untouched**: no file under `src/pages`, `src/components`, `src/v10`, `src/v13` to
  `src/v15`, `src/main.tsx` or `src/App.tsx` changed. The replay uses its own entry, the way `/__sim/chat.html`
  does. No guarded hook in a v15 component was needed.
- **Chat inside the app**: when the replay reaches `/chat`, the phone shows the app's real chat screen as the app
  renders it. The scripted chat thread of an iteration stays on the Simulation Board; merging the two is
  the plug-in point below.

## Files

| File | What |
| --- | --- |
| `__sim/app.html`, `src/sim/app/main.tsx` | the frame page (third build input in `vite.config.ts`) |
| `src/sim/app/sandbox.ts`, `sandboxInstall.ts` | in-memory storage, offline `/api`, muted media |
| `src/sim/app/ReplayDriver.tsx` | runs steps in the real app, draws the tap |
| `src/sim/app/replay.ts` (+ test) | log to steps, timing, names |
| `src/sim/app/protocol.ts` | board and frame messages |
| `src/sim/app/samples/dry-run.json` | the J449 dry run's log, as the board plays it |
| `src/admin/pages/SimulationAppReplay.tsx` | the App phone, controls and log (lazy chunk) |
| `src/admin/pages/AppExplorationPage.tsx`, `appExploration.ts` | the host page `/admin/app-exploration` (U344): label, doc links, map summary, readiness checklist |
| `docs/simulation/app-explore/replay/dry-run.steps.json` | sample replay data: the steps the phone plays |
| `docs/simulation/app-explore/replay/merged-timeline.sample.json` | sample of the hybrid timeline (below) |
| `docs/simulation/app-explore/replay/export.mjs` | writes both samples with the board's own code |
| `docs/simulation/app-explore/replay/probe.mjs` | the page probe and screenshots |

## Plug-in point: an app-exploration iteration (READINESS items 1 to 4)

1. **Model runner (item 1)** writes, per persona and per day, the same click-insights events the dry run writes
   (`view`, `click` with `label`, `x`, `y`, `fx`, `to`), plus `decisions[]` with the reason. One file per persona:
   `docs/simulation/app-explore/<run>/<persona>.events.json`, events tagged with `day` and, while in the player or
   a check-in, `ch`. That is all `buildSteps()` needs; the board picks the file by the persona and the day.
2. **Persona policies (item 2)** change which taps are chosen, not the format: the `why` field carries the policy's
   reason (trait, need, trust), and the board shows it under the tap.
3. **Multi-day (item 3)**: the app's own state carries across days (journey, check-ins, milestones). Each day's
   log starts with a `state` object, the sandbox's storage at the start of that day (the model runner keeps it).
   The frame will take it with one more message (`load` with `state`), written into the in-memory storage before
   the app mounts, so day 5 opens as day 5 and not as a first visit. The reload-and-replay for a step back stays
   within one day.
4. **Join with the chat (item 4)**: one timeline per persona, ordered by time, each entry tagged with its
   `surface`:

   ```json
   { "at": "2026-12-21T20:31:46Z", "persona": "p-07", "day": 1, "ch": 1, "surface": "app",  "kind": "tap", "page": "/welcome", "label": "Build my first session", "why": "goal" }
   { "at": "2026-12-21T20:31:47Z", "persona": "p-07", "day": 1, "ch": 1, "surface": "chat", "kind": "thread", "ref": { "iteration": "…", "persona": "…", "ch": 1, "from": 0, "to": 4 } }
   ```

   Rules: entries sort by `at`, and at the same instant the app entry comes first (the tap that opens the chat
   precedes the coach's line). An app entry on `/chat`, a check-in sheet, a coach moment or the ask dock hands the
   turn to the chat simulation; the chat entries are **references** to the iteration's existing thread (iteration,
   persona, chapter, message range), never new text, so every word still comes from the voice banks through the
   words step and the naturalness gate (the natural-conversation standard). The board then shows the chat phone
   for those entries and the App phone for the rest, on one clock and one log. `merged-timeline.sample.json` is
   the dry run in this shape, with placeholder references, because the dry run has no chat model.

## What remains before a real app-exploration iteration

- READINESS items 1 to 4 (the model runner, persona policies, multi-day state, the join with the chat) and 5 to 10.
- The frame's `state` message for day 2 onwards (item 3 above); today every replay is a first visit.
- The host page picking a log per persona and day (today one sample); and showing the merged timeline (chat entries
  and app entries). Whether it returns to the Simulation Board is the product owner's call once a real iteration exists.
- A UI change since a log is recorded shows up as taps found by position or missed; the run pipeline should stop on
  any (READINESS item 10).

## J457 / U350: app-exploration runs on the Simulation Board

The product owner asked that the 9th simulate the whole journey in the app, not only the chat. For an
**app-exploration run** the board's phone now switches by itself between the real app and the chat: open
`/admin/simulation?tab=simulation&app=app-dry` (the link is on `/admin/app-exploration`). This reverses J451 **only for
app-exploration runs**: without `?app=` the board is exactly as before (chat phone only; checked by the panel and the
page probe), and `/admin/app-exploration` stays.

- One timeline per person: `src/sim/app/merged.ts` merges the run's app events (`src/sim/app/samples/app-dry.json`,
  written by `series-b/lib/app/run.mjs`) with the iteration's own chat thread (stamped by `timeline.ts`), app first at
  the same minute. With the app layer off it is the thread alone (`merged.test.ts`).
- The phone: `SimulationMergedReplay.tsx`. App entries drive `/__sim/app.html` (each day starts with the replay's own
  sign-in, labelled, because the app keeps no session); chat entries show the board's chat phone at that step.
- Screenshots: `docs/reports/app-explore/board-{1440,375}-{app,chat}.png`.
