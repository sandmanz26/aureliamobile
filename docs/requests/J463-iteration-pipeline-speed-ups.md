# J463 · Iteration pipeline speed-ups: map-check skip, step cache and run logs, parallel checks, memory, drafted records, highlights

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Code (simulation pipeline; no consumer UI change, no result change) |
| **Journal** | J463 in `docs/WORK-JOURNAL.md` |
| **Update** | U356 (`285aac4`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U356-285aac4.patch` | Numbered J463 / U356: J462 / U355 were taken on origin by the persona directory work.

## Original request

The product owner asked how long each iteration takes and how to make it faster, then approved these options
(translated): (1) skip the app-map check when the UI has not changed; (2) keep results that did not change, and save
them in a log or file so the next run is easier to read; (3) and (4) run independent checks in parallel and lower memory
so four workers fit; (6) generate the records and reports automatically; (7) reading highlights. Not approved yet:
running the confirmation seeds in the background while reading (not built). "Seed" was asked about and explained.

## Interpretation and assumptions

- "None may change any result": every check step still compares byte for byte; a cached step is reused only when every
  file it can read is byte for byte the same; the proof re-runs app-dry and the 8th cold, warm and forced.
- "UI unchanged" = the import closure of the consumer entry (not the admin screens, not the wiki) plus the map generator.
- The reading minimums in both skills (30 chat turns, 10 app sessions) are mandatory and unchanged; highlights only
  order the reading.
- Records are drafted, never invented: numbers only from files, judgement fields `TODO(…)`.

## What was done

1. `lib/uihash.mjs`: the consumer UI hash (471 files), stored beside the map in `app-explore/app-map.uihash.json` by
   `map.mjs` (write) and by a matching `map.mjs --check`. `mapcheck` skips while it is current; `--mapcheck` forces it.
2. `lib/cache.mjs`: the content-addressed step cache (`series-b/cache/index.json` in git, `cache/blobs/` git-ignored)
   and a run log per run (`series-b/runlogs/<run>-<timestamp>.{json,md}`); `--no-cache` forces a re-run.
3. `run.mjs`: oracle → report → (audit, probe → shots) and gate as their own processes at the same time; the panel waits
   for the gate (timing-sensitive real-browser replay). `--serial` keeps the old order.
4. Memory: `lib/gc.mjs` (a collection after the engine loads and when a worker's heap passes 600 MB), the gate streams
   results in seed order and drops each iteration's people, the app layer parses the chat export once;
   `autoWorkers()` picks the number of workers from free memory.
5. `lib/records.mjs`: drafts every record (J/U rows, request file, INDEX, WORK-JOURNAL, UPDATE-LOG, CHANGE-LOG, HANDOFF
   §17 and "State as of", AI-KNOWLEDGE, summary, export note, the PDF, the pre-registration draft from the config diff).
6. `lib/highlights.mjs`: chat turns and app sessions ranked by risk, the cohort gate rates; both skills say it orders the
   reading and never lowers the minimum (`pipelineSpeed.test.ts` checks).

## Files and pages touched

`docs/simulation/board/series-b/run.mjs`; `series-b/lib/{cache,uihash,gc,highlights,records,parallel,gate,worker}.mjs`;
`series-b/lib/app/run.mjs`; `docs/simulation/app-explore/map.mjs` and `app-map.uihash.json`; `series-b/cache/index.json`;
`series-b/runlogs/`; `.gitignore`; `.claude/skills/natural-conversation/SKILL.md` §6 and `natural-app-use/SKILL.md` §7
(a highlights paragraph each, changelog lines); `src/admin/data/simulation/pipelineSpeed.test.ts`;
`docs/simulation/board/LIBRARY.md` (new section). No page and no consumer UI changed.

## Staging location

None on screen: a pipeline change. `web_app` and `admin_cms`; not `web_prod`.

## Goal, baseline and "done when"

Goal: faster iterations with the same results. Baseline: the old pipeline, measured here. Done when the three modes give
identical outputs, the gates are at 0 except U5's known 3, `npm run typecheck`, lint, tests and the build pass.

## Results and numbers

Measured, 4 cores and 16 GB; before = the old `run.mjs` on 2 workers, after = workers picked (4). Seconds.

| | Before | After, cold | After, warm | After, forced |
| --- | --- | --- | --- | --- |
| app-dry, part 1 + part 2 wall | 732 + 704 = 1,436 | 893 + 690 = 1,583 (another session's tests shared the machine) | 0.2 + 0.9 | 746 + 469 = 1,215 |
| app-dry mapcheck | 609 | 607 (forced) | 0.1 (skipped, UI hash unchanged) | 614 (forced) |
| app-dry part 2 (oracle … panel) | 704 serial | 690 | 0.9 | 469 parallel |
| the 8th (`8a1 --check`) wall | 1,204 | 1,026 | 1.8 | 975 |
| peak memory (process tree) | 3,481 / 4,468 MB (app-dry), 4,382 MB (8th) | 6,524 / 6,448, 7,958 MB | 22 / 227, 222 MB | 4,886 / 6,703, 7,924 MB |

Per step (forced app-dry, quiet machine): words 52.9, run 78.6, oracle 48, report 5.8, gate 264.6, audit 27.3, probe
151.2, shots 8.5, panel 200.8 (before: 39.9, 67.8, 38.1, 3.4, 289.2, 26.1, 131.4, 0 flaked, 209). The 8th: words 155.8
(193.9), power 206.3 (257.4), run 133.6 (140.8), oracle 333.9 (202.1; it now runs beside the gate on half the workers),
gate 328 (247.6), probe 127 (136.2). The gain on a cold run is the overlap (part 2: 704 → 469 s); on a typical next
iteration with the UI unchanged the ten-minute map check is skipped; on a re-run with nothing changed everything is
reused (seconds). More workers do not help small steps on 4 cores (8 seeds: run 68 s on 2 workers, 79–80 s on 4).

Memory: the gate alone on 4 workers 5,579 → 4,178 MB, `seeds.json` identical. A worker holds about 700 MB once the engine
has loaded (450 MB garbage from the vite server) and grows to about 730 MB over 60 seeds before V8 collects. The parallel
phase peaks at 6.4–8.0 GB on 16 GB (gate on 4 workers, oracle on 2, a browser).

Identical in all three modes: `seriesB-power8a1.json`, `seriesB-iteration8a1.json`, manifest `8a1` (and all nine
manifests), oracle, `seriesB-report.json`, `audit/seeds.json` (nine runs, 0 findings), the audit (279/279), the page probe
(597/597), app-dry's run, events, metrics, manifest, gate and held notes. Gates: A1–A7 0; U1–U20 0 except **U5 3**
(Arjun, Sofia, Tomás; waits on the product owner, not changed). The 1st to 7th: `build.mjs <key> --check` identical.
The panel moved, as it did before this change: its real-browser replay read 1.0 (committed), 0.935 on the old pipeline's
run here, 0.894 when it ran beside the gate (why it now waits for the gate) and 1.000 on the forced run; its
screenshots differ every run (restored to the committed ones).

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`; `pipelineSpeed.test.ts` (streamed
results equal collected ones on 0, 1 and 3 workers; keys move with inputs; key exclusions; the UI hash's scope; the
reading minimums). Run logs: `docs/simulation/board/series-b/runlogs/app-dry-*` and `8a1-*`.

## Commits

`285aac4` (the change), then the records commit.

## Open questions and follow-ups

- U5 still waits on the product owner's decision (unchanged).
- Running confirmation seeds in the background while reading: not approved, not built.
- The panel's agreement varies with machine load; a fixed-pace replay would make it repeatable (a separate decision).
- The oracle starts its workers once per run (nine times); a persistent pool would cut about a minute on the 8th.

## Related documents

`docs/simulation/board/LIBRARY.md` ("Speed-ups … (J463)"), `docs/reports/app-explore/app-dry/README.md`,
`docs/requests/J461-natural-app-use-behaviour.md`.
