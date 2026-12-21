# J457 · App layer readiness for the 9th: model runner, policies, multi-day, merged timeline, app metrics, calibration, board app ↔ chat, and a dry run

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner (for the business owner's A173) |
| **Kind** | Code |
| **Journal** | J457 in `docs/WORK-JOURNAL.md` |
| **Update** | U350 (`d0c1aff`, `72c3cbf`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "On the 9th iteration the app on the screen should not only cover the chat but
simulate the user journey in the app, right?" and then "Build readiness first." The 9th itself is for later ("nanti
saja untuk 9th").

## Interpretation and assumptions

Build READINESS items 1–6 of `docs/simulation/app-explore/READINESS.md` with the hybrid of DESIGN.md (a model for the
population, the real app for a calibration panel and the pictures), wire the board, and prove it with a dry iteration
labelled "dry run, not the 9th". Do not run the 9th. Assumed: the chat side of the dry run is the 8th's board seed
(`seriesB-iteration8a1.json`, read only), because the board can only show threads it has; the 9th will carry its own.
Standing rules kept: consumer UI unchanged (findings are held notes), past runs byte-identical, one data source,
formula manifests, deliverables in the repo, the natural-conversation skill (the app layer writes no words: typed turns
are handed to the chat thread). J456 (natural use) landed mid-task; its parameters and gate were adopted, not
reinvented.

## What was done

1. **Model runner** (`series-b/lib/app/world.mjs`, `runner.mjs`): the generated app map indexed once (screens, out-edges,
   BFS taps-to-goal), N people × D days per seed on the worker pool; deterministic (identical with 0, 1 and 4 workers).
2. **Tap policy per trait** (`lib/app/policy.mjs`): J448 Big Five + AI profile → explore, finish, fragile, social,
   accept; J456's natural-use files for reading, deciding, scroll first, back, mis-taps (small target × night ×
   one-handed), abandon per step, wait budget, notification opens, returns the same day and the routine's window. One
   addition (A-use, written in the manifest): a wrong turn on a crowded screen, (1 − readShare) × 0.15.
3. **Multi-day**: sessions per day from the chat's own days (chapter days, reminder opens, habit opens, the day after a
   referral, fading visits after a drop); day-state is the day's own (day 5 opens as day 5); a played day whose app
   session did not reach the chapter comes back later the same day.
4. **Join with the chat** (`src/sim/app/merged.ts`): one timeline per person, app first at the same minute; app off =
   the thread alone (tested). The chat export is read only (its hash is checked before and after).
5. **App metrics** (`lib/metrics/app/`, 9 modules, formulas in the app manifest): time to first play, screens per
   session, dead and rage taps, drop-off screen, feature discovery, return days, chapter reach, merged retention.
   Kept apart from `METRICS` so the 1st to 8th manifests do not move.
6. **Calibration + board replay**: `CALIBRATION.md` (draft targets), `lib/app/panel.mjs` (the model's paths in the real
   app, 3 people × 3 days); the Simulation Board with `?app=app-dry` switches its phone between the real app and the
   chat (`SimulationMergedReplay.tsx`); without `?app=` it is exactly as before; `/admin/app-exploration` kept, with a
   link. `run.mjs` gained `mapcheck` (`map.mjs --check`, a drift must show on two reads), `app` and `panel`, active only
   for configs with `app`.
7. **Dry iteration** (`configs/app-dry.mjs`) end to end through `run.mjs`; **ready 9th** (`configs/9-app-ready.mjs`:
   lowMoodPool + stagePools + paceDrop with the app layer) and its pre-registration draft
   (`prereg/drafts/J457-9th-app-draft.md`, no `.json`, so the prereg step refuses it).

## Files and pages touched

`docs/simulation/board/series-b/lib/app/` (new), `lib/metrics/app/` (new), `lib/configs/{app-dry,9-app-ready,index}.mjs`,
`run.mjs`, `audit/page-probe.mjs`, `prereg/drafts/`, `docs/simulation/app-explore/{READINESS,REPLAY,CALIBRATION}.md`,
`docs/simulation/board/LIBRARY.md`, `src/sim/app/merged.ts` (+ test, + `samples/app-dry.json`),
`src/admin/pages/SimulationMergedReplay.tsx`, `SimulationBoardPage.tsx`, `AppExplorationPage.tsx`, `appExploration.ts`,
`src/admin/data/appExplore/appLayer.test.ts`, `docs/reports/app-explore/app-dry/`, `docs/reports/app-explore/board-*.png`.
No consumer file.

## Staging location

Admin → Simulation Board, `/admin/simulation?tab=simulation&app=app-dry` (staging only, `RELEASES.simulationBoard`);
Admin → App exploration · prep has the link. Not on `web_prod`.

## Goal, baseline and "done when"

Baseline: 0 of 10 readiness items; the board shows only the chat. Done when items 1–6 are built, the dry run passes
end to end and the READINESS list is 6/10 or more. **8 of 10** (1–7 and 10; 9 partly, 8 open).

## Results and numbers

Dry run (simulated, 10 people × 14 days × 4 app seeds; mean): time to first play 1,369 min (the chat has five people
miss day 1; those who played on day 1 took 2–3 min, one 87), screens per session 4.71, dead taps 7.29 per 100, rage
taps 0.35 per person, drop-off screen `/chat` (50–70%), feature discovery 0.605, return days 0.477, chapter reach 1.00,
retention last 3 days 0.80 chat only → 0.80 merged (+0.00). Full table: `docs/reports/app-explore/app-dry/README.md`.

Timings: the app layer 0.07 s in-process (0.16 s on 4 workers); `map.mjs --check` about 7.4 min a read; the dry run's
part 2 838.5 s on 2 workers (run 117, gate 309, probe 159, panel 150, oracle 69). Estimate for the 9th: about 31 min at
10 people, about 1.6 h at 100 (2 workers; 4 workers ran out of memory on this 16 GB machine).

## Verification

`npm run check` and `npm run build`; `lib/app/run.mjs app-dry --check` identical with 0 and 4 workers; app-log gate
A1–A7 0 on every seed; J456's U1–U8: **U5 7 findings** (see open questions), the rest 0; naturalness gate on every seed
0 (`seeds.json` identical); report, audit, oracle identical; page probe 597/597 (extended: the app run's label, Maya's
sessions, no merged replay without `?app=`); replay probe all passed; panel: route agreement 1.00 (target ≥ 0.90),
taps by name 0.49 (≥ 0.80, not met), screens Δ −1.33 (±1, not met); `map.mjs --check` matched on the second read.
Screenshots at 1440 and 375, app and chat: `docs/reports/app-explore/board-{1440,375}-{app,chat}.png`.

## Commits

`d0c1aff`, `72c3cbf` (U350), the merge of J456 (`d1ef6be`), and the records commit.

## Open questions and follow-ups

- **U5 before the 9th:** short sessions of careful people have no detour in the model, so J456's U5 flags 7
  person-seeds. Model work, or a product-owner decision on how U5 treats a one-tap session; never a loosened threshold.
- **Map coverage (item 8):** the map's `/chat` Play link and Home links come from its demo state, so the panel finds
  half the taps by position; `/start`'s two questions are not edges (the model skips onboarding by Close).
- The held-notes channel is a file per run, not yet on the board (item 9).
- `map.mjs` can read a slow page before it settles (signed-out `/help-now`, `/home`); the pipeline reads twice.

## Related research, reports and patches

`docs/reports/app-explore/app-dry/README.md`, `docs/simulation/app-explore/{DESIGN,READINESS,REPLAY,CALIBRATION,NATURAL-USE}.md`,
`docs/simulation/board/LIBRARY.md` (the app layer), J449–J456, `docs/update-log/patches/U350-d0c1aff.patch`.
