# J447 · Simulation Board: a header trend that stays readable at 20 to 50 steps, a formula manifest per run, files not scratchpad

| | |
| --- | --- |
| **Date** | 2026-12-21 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging) and docs |
| **Journal** | J447 in `docs/WORK-JOURNAL.md` |
| **Update** | U340 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated), with a screenshot of the Simulation Board header trend:

1. "Screenshot 1, please fix it or give something better: when there are, say, 20 iterations it will be very confusing."
2. "Make sure everything uses a formula. I can't quite describe it, but I imagine each iteration has a formula and the
   variables it carries; those must be stored in JSON too, so at any time we can see them quickly."
3. "Every chapter always opens with the AI greeting; there should be moments where the user asks first. Keep that for
   later, no need to do it now."
4. "We have no backend yet, so all data must be saved locally first, JSON or whatever, because the data will keep being
   processed."

## Interpretation and assumptions

- **Trend.** Lead with the product's kept path, not every attempt; give the full step-by-step reading as a compact grid that
  scrolls inside its own box; one verdict glyph per column instead of a pill; few words, icons, the detail behind ⓘ and
  hover; any N from the one export; the header must not grow (measured: 183 px at 1440, 234 px at 375 before).
- **Kept path** = from the latest step judged Better, back along each step's baseline (what the next step was built on).
  A step whose verdict is Same (nothing moved: the 2nd) is folded into the one before, so the path reads
  1st → 3rd → 5th·2 → 7th → 8th, as the lead described it. Its line is the **running sum of the kept steps' paired
  changes** since the 1st, never levels (each run has its own seeds; J433's reason still holds).
- **Formula manifest** = one JSON per run in the repo, built from what the run already is (config, run file, registries,
  assumptions, engine, rule constants, cost model). No run is regenerated or changed (outcome-identical by construction:
  the manifest reads, never writes, a run).
- **Request 3** is recorded only: a 9th plan item on the board, Open item O85, HANDOFF and AI-KNOWLEDGE.
- **Request 4** is a standing rule: AI-KNOWLEDGE, LIBRARY.md and HANDOFF; the pipeline's `shots` step now writes into the
  repo; the key screenshots of 5th·2, 7th and 8th and of this work are copied there.

## What was done

1. **Header trend, second design** (`src/admin/pages/SimulationTrend.tsx`):
   - Left (lg): **Kept path** chart, two small lines (mood, retention) of the running sum since the 1st, one point per kept
     step, at most six names under the axis. Below lg it is one line: "Kept 1st → 3rd → 5th·2 → 7th → 8th" (with "…"
     past six).
   - Right: **grid**, iterations × six measures, 26 px columns, 13 px cells: green ▲ better for the measure, red ▼ worse
     (the chip's mark: more seeds, sign test p < 0.05), grey no clear change, outlined nothing moved; hover gives
     before → after, the change and the seed counts. A sticky first column names each measure with the selected step's
     change (`data-sim-trend-delta`). One verdict glyph per column (✓ Better, ✕ Worse, – Mixed, grey Not better, outlined
     Same). Dropped steps are faded; **Hide N dropped** removes them. The box scrolls horizontally and opens on the latest
     steps, keeping the selected column in view.
   - **Formula** button: opens Formula & variables for the selected iteration.
   - The 5th's "more played … mood decides → Not better" line stays, from `sm` up.
   - `trend.ts`: `keptPath`, `keptSums`. `trendFixture.ts`: a deterministic N-step fixture; the board shows it with
     `?trend=fixture30` (or any N) on staging and local only.
2. **Formula manifests** (`docs/simulation/board/series-b/lib/manifest.mjs` → `series-b/manifests/<key>.json` for 1st to
   8th, 5th·2, 7th and 8th attempts): schema `aurelia.simulation.manifest/1` (LIBRARY.md has the field table). Every metric
   module now carries `formula` (plain words) and `expr`. The one export carries each run's summary (`runs[].manifest`).
   Pipeline step `manifest` after `run`.
3. **Formula & variables drawer** (`src/admin/pages/SimulationFormula.tsx`, `src/admin/data/simulation/manifests.ts`):
   verdict (Δ definition, rule formula, every threshold, tests), metrics (formula ⓘ, expression, before → after), seeds,
   world and assumptions with values, coach modules (the changed ones in gold, parameters on hover), learner, cost model,
   engine hash, generator, file and run sha. Lazy: a manifest is fetched only when the drawer opens.
4. **Held for the next iteration**: plan item `person-first` ("Some days the person writes first") on the 9th's list;
   Open item O85.
5. **Files, not scratchpad**: `lib/shots.mjs` converts to webp and the pipeline writes to
   `docs/reports/simulation-iterations/shots/`; 18 key screenshots of 5th·2, 7th and 8th (verdict, summary rows, trend,
   two chats each) and 10 of this work copied there (1.5 MB in all).

## Example manifest (8th, attempt 1, abridged)

```json
{
 "schema": "aurelia.simulation.manifest/1", "key": "8a1", "short": "8th", "baseline": { "key": "7a1", "short": "7th" },
 "formula": { "step": "Δ(metric, seed) = metric(new arm, seed) − metric(previous arm, seed) …", "verdict": "better" },
 "rule": { "id": "v3.1", "formula": "Better ⇔ (mood clearly better ∧ retention held) ∨ (retention clearly better ∧ mood held), and no guard worse. …",
   "thresholds": { "p": 0.05, "coPrimaries": ["mood", "played"], "guards": ["end", "care"], "moodMargin": 0.05, "careGuard": "rate" } },
 "metrics": [{ "id": "mood", "expr": "mood = mean_p( mean_c( felt_after(c) − felt_before(c) ) )", "value": { "prev": 0.6898, "now": 0.8417 } }, "…"],
 "variables": {
   "seeds": { "discovery": { "count": 30, "first": "it8a1d-001", "last": "it8a1d-030" }, "confirmation": { "count": 30 }, "people": 10 },
   "reality": { "judged": { "id": "A-resp", "values": { "RESP_MOOD": 1.5, "RESP_PLAY": 0.08, "RESP_SHARED": 0.5 } }, "null": { "id": "asIs" } },
   "world": ["personas", "needs", "data-sources", "life-events (A-life values)", "real-answers (A-voice values)", "A-cohort (COHORTS 3, 30 earlier people)"],
   "coach": ["…14 modules…", { "id": "population-prior", "changed": true, "params": { "options": { "cohorts": 3 } } }],
   "learner": { "id": "L-v3", "optimism": 0.25 },
   "power": { "seedsTotal": 200, "resamples": 2000, "adopted": 30, "null": "exact" },
   "cost": { "perChapterByMinutes": { "3": 0.1606, "4": 0.2277, "6": 0.2817, "8": 0.3758 }, "reportPrice": 19.99, "chatPriced": false },
   "engine": { "frozen": "37ddcf2", "hash": "8b59a9bfc5ef0b93", "files": 27 } },
 "provenance": { "generator": "docs/simulation/board/series-b/lib/templates/attempt-vs-best.mjs", "runSha256": "86b27377…" }
}
```

## Files and pages touched

- `src/admin/pages/SimulationTrend.tsx` (rewritten), `src/admin/pages/SimulationFormula.tsx` (new),
  `src/admin/pages/SimulationBoardPage.tsx` (fixture param), `src/admin/pages/SimulationBoardPage.test.tsx`
- `src/admin/data/simulation/trend.ts` (`keptPath`, `keptSums`), `trendFixture.ts`, `trendKept.test.ts`, `manifests.ts`,
  `manifestTs.ts`, `manifest.test.ts`, `libraryReport.ts`, `seriesB-report.json` (manifest summaries), `nextIteration.ts`
- `docs/simulation/board/series-b/lib/manifest.mjs` (new), `manifests/*.json` (9, new), `lib/metrics/*.mjs` (formula and
  expr), `lib/snapshot.mjs`, `lib/shots.mjs`, `run.mjs`, `audit/audit.mjs` (+2 checks), `audit/audit.json`,
  `audit/page-probe.mjs` (kept path, the drawer per run; the summary sheet waits for close instead of 200 ms)
- `docs/simulation/board/LIBRARY.md`, `docs/reports/simulation-iterations/shots/` (28 webp)

## Staging location

Admin → Wellness model → Simulation Board (`/admin/simulation`), the header trend; Formula opens the drawer.
`/admin/simulation?trend=fixture30` shows the 30-step fixture (staging and local only).

## Goal, baseline and "done when"

- Goal: readable at 20 to 50 steps; every run's formula and variables in JSON in the repo; nothing only in scratchpad.
- Baseline: lollipop columns with a pill per step; header 183 px (1440) and 234 px (375); no manifests.
- Done when: the trend reads the export for any N, header height not above the baseline, manifests for every run tested
  against the runs, the drawer on the board, records and screenshots in the repo.

## Results and numbers

- Header height: **174 px at 1440** (was 183) and **196 px at 375** (was 234), the same for the real 9 columns and the 30-
  and 50-step fixtures; no horizontal page overflow at either width.
- Manifests: 9 files, 7.9 to 23.9 KB each (176 KB in all); the export grows by the nine summaries.
- No run changed: run files untouched (their sha256 is in each manifest and tested).

## Verification

- `npm run check` (typecheck, lint, every test) and `npm run build`.
- `node docs/simulation/board/series-b/lib/manifest.mjs --check`: all nine identical.
- `audit/audit.mjs --check`: 279 of 279 (two new manifest checks).
- Page probe: 594 of 594 page numbers match the data (adds the kept path and the drawer's rule, metric count and coach
  modules per run).
- Naturalness gate: unchanged (no words, engine or run touched; `seeds.json` not regenerated).
- Screenshots at 1440 and 375, real data and the 30- and 50-step fixtures, and the drawer:
  `docs/reports/simulation-iterations/shots/j447-trend-*.webp`.

## Commits

See `docs/UPDATE-LOG.md` U340.

## Open questions and follow-ups

- O85: the person writes first in some chapters (held for the next iteration, words and turn order only).
- The kept path folds Same steps; if a later step is Same but adopted on purpose, it is still folded (by design; the grid
  shows it).

## Related research, reports and patches

- `docs/requests/J433-simulator-header-trend.md` (the first trend), `J444-simulation-library.md`, `J446-…`.
- `docs/update-log/patches/U340-<commit>.patch`.
