# The 9th with the app layer: pre-registration DRAFT (J457)

**DRAFT. Not final, not committed as a run's pre-registration, not run.** The product owner: the 9th is for later. This
file has no `.json` twin on purpose, so `run.mjs`'s `prereg` step refuses the config (`lib/configs/9-app-ready.mjs`)
until a final pre-registration replaces it.

## What changes (the coach only; no UI change)

J452's ready candidates (`lib/configs/9-ready.mjs` `CANDIDATES`), chosen together:

| Candidate | What | May move |
| --- | --- | --- |
| `lowMoodPool` | low mood's pool from the graph's reviewed need → practice edges (14 named practices) | mood (low-mood people), retention |
| `stagePools` | every stage offers at least three named practices | which practice leads chapters 1–2, mood under A-resp |
| `paceDrop` | pace by routine off (it never acted) | nothing |

## The app layer (measured, not changed)

The app model (`lib/app/`) on every chat seed (one app seed per chat seed: `seedOf(chatSeed, 'app')`), 10 people × 14
days, policy per person from the J448 psychology and the natural-use parameters (J456's `natural-use.json` when it has
landed; its hash goes into the app manifest). App metrics (`lib/metrics/app/`): time to first play, screens per
session, dead and rage taps, drop-off screen, feature discovery, return days, chapter reach, merged retention.
**They are diagnostic in the 9th** (reported, never part of the verdict); the verdict stays rule v3.1 under A-resp on
mood, with the exact null and confirmation on fresh seeds.

## Bridge checks (before the comparison)

1. The 8th's product with the app layer on: chat outcomes byte-identical to `build.mjs 8a1 --check` (the app layer reads
   the export, never writes it; the app run fails if the export's hash moves).
2. The merged timeline with the app layer off equals the chat thread (`src/sim/app/merged.test.ts`).
3. `map.mjs --check` passes (no UI drift since the map).

## Gates

The naturalness gate on every seed (0), the app-log gate on every seed (0; J456's checks added when they land), the
audit, the page probe, the real-app panel against the calibration targets (`docs/simulation/app-explore/CALIBRATION.md`,
draft; a miss is reported, never loosened after the fact).

## Expected timing

See `docs/reports/app-explore/app-dry/README.md` (measured on the dry run).
