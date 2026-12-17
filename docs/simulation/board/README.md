# Simulation board (J390, J391)

Source of the private artifact "Aurelia simulation board", https://claude.ai/artifact/N74ijxRdFViTo1A7ETFPU9 (version 2, a pan/zoom canvas). Not part of the app: nothing here is built by `npm run build`, nothing lives under `src/` or `api/`.

| File | What it is |
| --- | --- |
| `sim.js` | The fast-mode simulator: seeded rules and weights, no AI playing personas. Iteration 0 and 1 playbooks, 4 StateFlips, 8 persona groups, score. Ends with a `module.exports` line. |
| `plans.json` | The four StateFlip plans taken from the AI brain (`public/proto/scenario-graph.json`). |
| `canvas.html` | The page template with two placeholders: `/*SIM*/` and `/*APP*/`. |
| `canvas-app.js` | The canvas behaviour (five frames, pan/zoom, toolbar); holds the `/*PLANS*/` placeholder. |
| `aurelia-simulation-board.html` | The built, single-file page that was published. |

## Rebuild

1. Inline `plans.json` at `/*PLANS*/` (it is in `canvas-app.js`, `const PLANS=/*PLANS*/;`).
2. Inline `sim.js` minus its `module.exports` line at `/*SIM*/` in `canvas.html`.
3. Inline the result of step 1 (`canvas-app.js`) at `/*APP*/` in `canvas.html`.
4. Publish the result as the artifact (same URL to keep the link).

## Next iteration

Change only the playbook in `sim.js` (one hypothesis per iteration); the persona panel (8 groups x 25 per StateFlip) stays fixed. Iteration 2 (proposed, not run): a lighter start for chapters 1 to 3, a shorter first chapter and a check-in at the person's own evening hour.

Every weight is an assumption: the board says "simulated, not real users", and so must anything quoted from it.
