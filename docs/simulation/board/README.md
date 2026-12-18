# Simulation board (J390, J391, J392, J393, J394, J395, J396, J397)

**Restarted 18 Dec 2026 (J406, U300): the current run is Series B · Iteration 1, in [`series-b/iteration1/`](series-b/iteration1/README.md)** (baseline, data sources as the new input). Everything below, iteration 1 (`v4/`) and iteration 2 (`iteration2/`), is **Series A (archived)**: kept unchanged and still reachable on `/admin/simulation` under "Archived · Series A".

**Version 4 (current, J393) is in [`v4/`](v4/README.md).** Versions 3 (the 10 hand-written persona chats below) and 2 (the canvas) are superseded and kept for the record.

Source of the private artifact "Aurelia simulation board", https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (version 8 since J397, built from `v4/`; version 4 from J393; version 3 from J392, superseded: a readable page of 10 annotated persona chats; the pan/zoom canvas is version 2, superseded). Not part of the app: nothing here is built by `npm run build`, nothing lives under `src/` or `api/`.

| File | What it is |
| --- | --- |
| `personas.js` | Version 3 (superseded by v4) data: 10 simulated personas, each with profile, outcome and a chat chapter by chapter (message, UI element, agent, approach, inner thought). |
| `chats.html` | Version 3 page template with one `/*DATA*/` placeholder. |
| `sim.js` | The fast-mode simulator: seeded rules and weights, no AI playing personas. Iteration 0 and 1 playbooks, 4 StateFlips, 8 persona groups, score. Ends with a `module.exports` line. |
| `plans.json` | The four StateFlip plans taken from the AI brain (`public/proto/scenario-graph.json`). |
| `canvas.html` | The page template with two placeholders: `/*SIM*/` and `/*APP*/`. |
| `canvas-app.js` | The canvas behaviour (five frames, pan/zoom, toolbar); holds the `/*PLANS*/` placeholder. |
| `aurelia-simulation-board.html` | The built, single-file page that was published. |

## Rebuild version 3 (superseded)

1. Inline `personas.js` at `/*DATA*/` in `chats.html`.
2. Publish the result as the artifact, same URL.

## Rebuild version 2 (canvas, superseded)

1. Inline `plans.json` at `/*PLANS*/` (it is in `canvas-app.js`, `const PLANS=/*PLANS*/;`).
2. Inline `sim.js` minus its `module.exports` line at `/*SIM*/` in `canvas.html`.
3. Inline the result of step 1 (`canvas-app.js`) at `/*APP*/` in `canvas.html`.
4. Publish the result as the artifact (same URL to keep the link).

## Next iteration

Iteration 2 (proposed, not run): timing and reminders follow what the person said (bedtime, shifts, kids) and missed nights never ask to catch up; re-run the same 10 personas. For the version 2 canvas: Change only the playbook in `sim.js` (one hypothesis per iteration); the persona panel (8 groups x 25 per StateFlip) stays fixed. Iteration 2 (proposed, not run): a lighter start for chapters 1 to 3, a shorter first chapter and a check-in at the person's own evening hour.

Every weight is an assumption: the board says "simulated, not real users", and so must anything quoted from it.
- **Series B · Iteration 1 (J406, U300):** `series-b/iteration1/`: the restart. Baseline with the original playbook, data sources per persona and the brain's `decideFromSignals` every chapter, and a no-data control. See its README.
- **Iteration 2 (J403, U297), Series A (archived):** `iteration2/`: bad state per persona, plans from `planForBadState`, slot-1 chips with say more, and a control run. See its README.
