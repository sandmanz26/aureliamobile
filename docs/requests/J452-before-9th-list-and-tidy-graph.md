# J452 · The before-9th list fixed, and the knowledge graph tidied for speed

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code (simulation library, admin board) |
| **Journal** | J452 in `docs/WORK-JOURNAL.md` |
| **Update** | U345 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "Fix the list first before running the 9th, so nothing is missed." And: "Make sure the
graph information we have is very tidy, because the goal is to speed up the simulation." The 9th is not run.

## Interpretation and assumptions

- **The list** is J446's ranked "before the 9th" list and its naturalness classes N-a to N-d. Words-only items are fixed
  now, outcome-identically, with a gate check each that fails before and passes after. Items that would move outcomes
  (the low-mood mapping, pace by routine, small pools, the fifth need) are made **ready** for the 9th as a config and a
  pre-registration draft, not run; past runs stay as they are.
- **The graph** is every structure the simulation reads: the AKP catalogue, need → StateFlip → practice → plan → stage,
  persona → need / severity / trigger / sources, plain names, coach modules → triggers. Tidy = one normalised, generated,
  checked file with a version and precomputed indexes, read without vite; the board shows its health.
- Standing rules: coach brain only, no consumer UI change; one data source; every record a file; formula manifests.

## What was done

**Part B · the knowledge graph** (first, so the ready pieces could use it)
1. `lib/world/catalogue-snapshot.mjs` writes `graph/admin-catalogue.json` from the admin's `akps()` (4,058 AKPs, 1,680
   wellness strategies), with `--check` (and `graph.test.ts`) failing on drift. `loadCatalogue()` reads it without vite.
2. `lib/world/graph.mjs` builds `graph/graph.json` (`aurelia.simulation.graph/1`): 10 node types, 11 edge types, a
   version hash, integrity (8 checks) and hot-path indexes; `loadGraph()` turns the indexes into Maps; `health.json` for
   the board. Reviewed need → practice edges in `graph/reviewed-edges.json` (with the rejected word matches).
3. The first build found three defects the scattered structures hid: an assumption node whose id was overwritten; 22 plan
   leads whose names differ in case from their catalogue keys, so the sleep stages had no lead edges; 45 of 81 plan leads
   not reachable from their need through the catalogue's word-matched StateFlip tags (low mood, stress, anxiety). The first
   two fixed in the builder; the third is answered by reviewed edges and is the 9th's `lowMoodPool`.
4. `akpGraph()` defaults to the admin catalogue (snapshot); `audit/mapping.mjs` reads the snapshot instead of starting vite
   (same output). Every formula manifest records `variables.graph` (version, catalogue hash, counts, checks,
   `usedByRun: false`). The board's Data used tab shows "Graph health · 1,902 nodes · 1,756 edges · 8/8 checks passed".
5. `lib/world/graph-bench.mjs` → `graph/bench.json`; schema documented in `docs/simulation/board/LIBRARY.md`.

**Part A · the before-9th list**
1. Words only (fixed, outcome-identical, engine re-frozen `prereg/J452-refreeze.md`): N-a the clock-or-tomorrow question
   in each need's words (`021s`, `021a`, `021m`), N-b check-in notes that answer how they feel (same index, same
   sentiment, 9 personas), N-c the habit cue after a told trip, illness or bad news "once things settle" (`036e`), N-d
   Ken's evenings (not "Sunday evenings" on a Monday) and Arjun's night without a false "again"; "a quiet place to land"
   rewritten; Sofia's abrupt "Which cue would you use?" rewritten; Lina's late-workout card in her day's terms. Gate checks
   N56–N59 added (skill §5.2). The phrasebook: 26 new lines read; 3 rewritten before accepting ("time to stop",
   "back to normal", "Heavier with the clock dragging"); the rest accepted.
2. Pace by routine and L-v1 diagnosed (below); L-v1 fixed read-side (`learner-v1.mjs` `firedOn: 'variant'`, the audit);
   pace by routine made ready as `paceDrop` or `paceWorld`.
3. Low mood: the correct mapping built in `graph/reviewed-edges.json` (14 named practices, was 1), ready as `lowMoodPool`.
4. Foggy head: `lib/world/ready/fog.mjs` (Noor: biography, voice bank, Big Five / MBTI / AI profile on J448's scales,
   sources, plan of 10 named practices, chips, coach lines) and `fog-check.mjs` (0 findings); not in any run.
5. Stages with 2 candidates: listed (13 chapters a run) with ≥ 3 proposed per stage, ready as `stagePools`.
6. J446's M8/M10 (minor): unchanged, still listed.
All ready candidates: `lib/configs/9-ready.mjs` and `prereg/J452-9th-ready-draft.md`.

## Files and pages touched

`docs/simulation/board/series-b/`: `graph/` (new: admin-catalogue, reviewed-edges, graph, health, bench), `lib/world/`
(`catalogue-snapshot.mjs`, `graph.mjs`, `graph-bench.mjs`, `ready/fog.mjs`, `ready/fog-check.mjs` new; `akp-graph.mjs`),
`lib/configs/9-ready.mjs` (new), `lib/configs/index.mjs`, `lib/coach/learner-v1.mjs`, `lib/manifest.mjs`, `lib/tasks/bench.mjs`,
`manifests/*.json`, `audit/mapping.mjs`, `audit/naturalness.mjs`, `audit/phrasebook*`, `audit/seeds.json`,
`iteration1/{coach,compose,natural,simulate,voices}.mjs`, `prereg/{engine.mjs,ENGINE.json,J452-refreeze.md,J452-9th-ready-draft.md}`;
`src/admin/data/simulation/seriesB-iteration*.json` (words only), `graph.test.ts` (new), `library.test.ts`;
`src/admin/pages/SimulationTabs.tsx` (Data used: Graph health line); `.claude/skills/natural-conversation/SKILL.md`;
`docs/simulation/board/LIBRARY.md`. Admin page: `/admin/simulation` → Data used.

## Staging location

Admin only, staging (`web_app`, `admin_cms`): Simulation Board → Data used → under "The run at a glance". Not on production.

## Goal, baseline and "done when"

Done when every item of the list is fixed (words), ready (config + draft) or listed as remaining; runs 1st–8th proven
outcome-identical; gate 0 on every seed; one graph file with integrity checks and a before/after benchmark.

## Results and numbers

All simulated.
- **Graph:** before, five structures in five places (the 3,106 export graph, the admin list through vite, plans in each
  run file, PLAIN_NAME, the registries); after, one file: 1,902 nodes, 1,756 edges, 8/8 checks; 45 of 81 plan leads reach
  their need only through a reviewed edge. Build: admin through vite 2,458 ms → snapshot 6 ms + graph 2.4 ms; a choice's
  named pool 3.5 µs → 0.3 µs (100,000 lookups, 4 cores); `mapping.mjs` no longer starts vite.
- **Low mood:** named practices serving it 1 → 14. **Fog:** 10 named (7 existing plain names, 3 new ones to enter
  through the phrasebook).
- **Pace by routine:** 6 reminders moved a run, 0 retry days lifted: Siti's clash term never fires because the
  data-signals brain already moves her reminder to 21:45. **L-v1:** 72 and 92 choices in the 1st and 3rd variant arms
  (read 0 on the shown arm); 2nd: listed, no variant ran.
- **Small pools:** 13 chapters a run (from the 5th) chose between two.
- **Naturalness:** N56–N59 fail on the files before (N56: Grace ch 5, Hana ch 2; N57: yes/no notes on every file; N58:
  Maya, Lina ch 3; N59: Ken ch 4) and are 0 after on 1st–8th and every seed.

## Verification

`strip-compare.mjs` against the files before: 23 of 23 identical on every run, variant, power, learner, trend and summary file; the export `seriesB-report.json`, rewritten by `snapshot.mjs`, differs only in its provenance (each run's engine hash and run-file sha-256, as a words re-freeze must). Every run regenerated (`lib/build.mjs` 1 … 8a1; the 7th
and 8th still good on discovery and confirmation). `naturalness.mjs --check` 0; `lib/gate.mjs --write` 0 on every seed;
phrasebook 0 unreviewed; `engine.mjs --check`; `mapping.mjs --check`; `graph.mjs --check` 8/8; `catalogue-snapshot.mjs
--check`; `fog-check.mjs` 0; `manifest.mjs --check`; `npm run check` (237 files, 1,665 tests); `npm run build`; `audit.mjs` 279 of 279; page probe 594 of 594 page numbers match; the Graph health line read in a browser at 1440 and 375 (no horizontal scroll).

## Commits

`f706863` (the change), a merge of `origin/web_app`, and the records commit; see `docs/UPDATE-LOG.md` U345.

## Open questions and follow-ups

The 9th's pre-registration picks from `9-ready.mjs` (recommended: `lowMoodPool` with `stagePools`, and `paceDrop`); the
low-mood edges to confirm with the catalogue owner (the admin catalogue's word-matched tags are unchanged); the three fog
plain names through the phrasebook when Noor joins a run; M8/M10 still minor and open.

## Related research, reports and patches

`docs/simulation/board/LIBRARY.md` (the knowledge graph), `series-b/prereg/J452-refreeze.md`,
`series-b/prereg/J452-9th-ready-draft.md`, J446, J448, `docs/update-log/patches/U345-*.patch`.
