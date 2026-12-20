# J444 · The simulation library: an iteration is a config, one command runs it, Coverage, Why and Headroom

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | The product owner (the lead relayed the scope and its additions) |
| **Kind** | Code (admin, staging) and docs |
| **Journal** | J444 in `docs/WORK-JOURNAL.md` |
| **Update** | U338 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "I want you to improve the current data structure so that the process is faster for the
next iterations. I imagine this as a library: when the business owner asks for something, we just add it to the
library. Right?" Earlier the same day the lead had measured: the 7th's full run takes about 6 minutes and the gate about
1, but an iteration took about 4 to 4.5 hours end to end, spent hand-assembling the same steps (generator, board, trend
and summary snapshots, owner metrics, audit, page probe, screenshots, records), a second words pass when new lines failed
the gate after the run, power checks and merges. Approved in the same conversation: a **Coverage** panel and a **Why**
diagnosis per iteration. Added while the work ran: Coverage as percentages the business owner can read per iteration
(AKP coverage, persona coverage, …) and a one-line "what is different from the one before"; a **Headroom to the
ceiling** reading per metric; **one data source** for the board, the summary and the PDF ("so there is no bias"); and,
for the future ("more personas, more AKPs, more natural, still computable and fast"), data structures for scale,
benchmarks, rigor that scales and invariants as tests.

Standing rules given with it (recorded in AI-KNOWLEDGE and HANDOFF): iterations change **only the coach's brain** (what it
asks, which practice it picks, when it messages, how it answers, what it remembers), using elements already on screen;
**no new features and no UI changes** in the consumer app (design-taste risk); any idea that needs UI goes to "Held as
notes". **Dashboard and Simulation Board metrics stay separate** (not aligned, by decision).

## Interpretation and assumptions

- A **library** = five registries (world, coach, metrics, rules, reports), each entry one small module with an id, a
  one-line title, where it came from (iteration, journal id, A-row), and tests. An **iteration = a config** (baseline,
  product as a list of coach modules, world and reality, seeds, rule, attempt), not a new generator.
- **Proof first**: every existing run must come out byte-identical through the library; a changed outcome is never
  accepted. The 7th and 8th share one shape and are now made by one config-driven template; the 1st to 6th and 5th·2
  keep their own generators (`template: 'legacy'`), run through the library by `build.mjs <key> --check`. Rewriting
  those seven generators into the template was not needed for any future iteration and would risk the frozen outcomes.
- **Engine frozen**: nothing in `prereg/ENGINE.json` changed (hash check passes). Speed came from running seeds on worker
  threads, from the gate's slowest line, and from removing hand steps.
- **One data source**: `seriesB-report.json` is the only file the new panels, the summary's coverage line and the PDF
  read; the trend's numbers are copied into it verbatim (tested equal), not recomputed.
- **Headroom** ceilings are the simulation's own (an oracle coach under A-resp, a cost floor), labelled "not the
  product's real limit"; oracle arms never enter a verdict. Retention has no ceiling yet (the engine does not record why a
  day was missed).
- "Persona coverage": the ten board personas against the 1,000-person library (persona sets v4/v5). "Needs": the MVP's
  four StateFlip goal areas (sleep, stress, anxiety, low mood; `FLIP_KEYS`) and the 125 StateFlips; the lead's "five
  MVP needs" could not be found in the code, so four is stated as the denominator. Data sources: of the five the
  simulator can produce readings for.

## What was done

1. **The library** (`docs/simulation/board/series-b/lib/`): `registry.mjs` (checks every entry), `world/` (personas,
   needs, data sources, life events, real answers, our rules, A-resp, A-card, A-pace, A-day, A-cohort, plus the indexed
   AKP graph and people as records), `coach/` (18 behaviours, each with `coachKind` and `fired(ps)`), `metrics/` (11),
   `rules/` (6), `reports/` (8), `configs/` (1st … 8th, 5th·2, a dry run; named products), `products.mjs` (a list of coach
   ids → engine mode, hooks, learner, prior), `arms.mjs` (the 7th's and 8th's arms, generalised; the oracle learner),
   `templates/attempt-vs-best.mjs` and `templates/power-attempt.mjs`, `parallel.mjs` + `worker.mjs` (seeds on worker
   threads, results in item order), `build.mjs`, `gate.mjs` (the gate on every seed on workers), `words.mjs` (the
   phrasebook pre-check), `oracle.mjs`, `snapshot.mjs` (the one export), `bench.mjs`, `shots.mjs`, `records.mjs`.
2. **One command**: `docs/simulation/board/series-b/run.mjs <key>` with steps prereg → words → power → run → trend →
   oracle → report → gate → audit → probe → shots → records, `--only`, `--skip`, `--check`, `--dry-run`, `--workers`.
   It refuses a config whose pre-registration is not committed and on `origin/web_app`. The words step runs BEFORE any
   verdict run: every line on the board's seed must already be reviewed, and no rewritten or deleted line may be said on
   any planned seed.
3. **Coverage, Why, Headroom** on Results (new group "Why, coverage and headroom", modules `why`, `coverage`,
   `headroom`, every iteration) and a coverage line plus the Why sentence on each Progress summary row; all from
   `seriesB-report.json`. Lucide icons, ⓘ for detail, small bars in the gold token, 1440 and 375 checked.
4. **Speed of the gate**: `naturalness.mjs` N21 (nearest-centroid attribution) built every other person's centroid once
   per message (O(messages × people × vocabulary)); now once per person, the same floats; the catalogue-name search is
   indexed by first word and memoised. The gate's record is identical except its hash.
5. **Tests and checks**: `src/admin/data/simulation/library.test.ts` (registries, configs, the library's statistics
   equal the board's, the export rebuilt from the run files, Why's numbers all readings, headroom against the oracle file,
   the PDF HTML and every number in it, the AKP graph, people as records, the runner's order with 0, 1 and 3 workers, the
   gate's restated rules equal `seeds.mjs`'s); `audit.mjs` group "9 Library" (5 checks); `page-probe.mjs` checks the
   Why sentence, the coverage tiles and coach chips and the headroom rows of every run, and the summary rows.
6. **Docs**: `docs/simulation/board/LIBRARY.md` (registries, how to add a module, how to run, the worked example of a
   hardware data source, Coverage / Why / Headroom, scale and benchmarks); the board README points to it; the
   natural-conversation skill's per-iteration process now starts with the phrasebook pre-check.

## Files and pages touched

New: `docs/simulation/board/series-b/lib/**`, `docs/simulation/board/series-b/run.mjs`, `docs/simulation/board/LIBRARY.md`,
`src/admin/data/simulation/{libraryReport.ts,library.test.ts,seriesB-report.json}`, `src/admin/pages/SimulationLibrary.tsx`,
`docs/reports/simulation-iterations/**` (J445). Changed: `src/admin/data/simulation/simulation.ts` (three modules),
`src/admin/pages/SimulationBoardPage.tsx`, `SimulationSummary.tsx`, `docs/simulation/board/series-b/audit/{naturalness.mjs,
seeds.json,audit.mjs,audit.json,page-probe.mjs}`, `src/admin/data/simulation/validity.ts`, `.gitignore` (`lib/drafts/`),
`docs/simulation/board/README.md`, `.claude/skills/natural-conversation/checklist.md`. Pages: `/admin/simulation?tab=results`,
`?summary=1`.

## Staging location

Admin → Simulation Board → Results → "Why, coverage and headroom", and the Progress summary (staging, `web_app` and
`admin_cms`). No consumer page changed.

## Goal, baseline and done when

Goal: the next iteration is a config plus one command, minutes of machine time instead of hours of hand assembly.
Baseline: about 4 to 4.5 hours an iteration (the lead's measure), each step hand-run. Done when: every run regenerates
byte-identical through the library, the pipeline runs end to end on a dry-run config, Coverage, Why and Headroom are on
the board for 1st to 8th, and the timings are recorded.

## Results

**Byte-identical**: the 7th's attempt 1 (200 seeds) and the 8th's attempt 1 (60 seeds) regenerate byte for byte from
their configs through `attempt-vs-best`; the 8th the same with 1, 2 and 4 workers. The 1st to 6th and 5th·2 regenerate
byte for byte through `build.mjs <key> --check` (their own generators). The gate's record (`seeds.json`, 406 seeds, 0
findings) is identical except its gate hash. Power, learner and A/A files unchanged.

**Timings** (4 cores):

| Step | Before | After |
| --- | --- | --- |
| A full 8th-sized run (60 seeds) | 201 s | 115 s (4 workers) |
| The 7th's run (200 seeds) | 224 s | 113 s |
| The gate on every seed (406 seeds) | 441 s | 202 s (166 s in the dry run) |
| Pooled rate checks, 210 people | 8.6 s | 2.8 s |
| Audit | 5.6 s | 5.6 s |
| The power check (200 seeds) | not measured before (serial) | 8th 145 s, 7th 93 s, byte-identical |
| The page probe | about 20 min (30 s per absent marker) | 103 s (558 / 558) |
| The whole pipeline, dry-run config | about 4 to 4.5 h an iteration, hand-assembled | about 7.5 min of machine time |

**Coverage and Why per iteration** (from `seriesB-report.json`):

| Step | Practices offered / led (of 943) | Coach on (of 18) | Why |
| --- | --- | --- | --- |
| 1st | 24 / 24 | 5 | Baseline. |
| 2nd | 24 / 24 | 6 | Same: under our rules a coach change cannot move mood (identical on 20 of 20 seeds); the effect went to insight cards seen. |
| 3rd | 24 / 24 | 10 | Not better: under our rules mood moves only with what is played; mood 5 better / 12 worse of 20. |
| 4th | 152 / 34 | 11 | Not better: mood 7 / 13; the effect went to how many practices led; about 1.7 check-ins per practice per person to learn from. |
| 5th | 25 / 22 | 11 | Not better: mood 7 / 6; the effect went to check-ins (up in 13 of 20). |
| 5th·2 | 25 / 22 | 13 | Better: retention up in 14 of 20 (median +7.5 chapters); the pace rule lifted no retry day on any seed (0 on Siti). |
| 6th | 25 / 22 | 12 | Not better: mood 1 / 2; its power check was underpowered. |
| 7th | 25 / 25 | 13 | Better: mood up in 76 of 100 (+0.089), confirmed on 100 fresh seeds. |
| 8th | 25 / 20 | 14 | Better: mood up in 27 of 30 (+0.133), confirmed on 30; at A-cohort zero Not better. |

**Headroom** (the simulation's own ceiling): mood is 0% from it in 2nd, 3rd, 5th, 5th·2 and 6th (under our rules no
coach choice can move mood); 4th 58% left (0.71 of 1.70), 7th 34% (0.76 of 1.14), 8th 25% (0.84 of 1.12). Practice fit:
4th 90% left, 7th 67%, 8th 47%. Cost per StateFlip against a floor of cost per chapter × the shortest plan: 58% to 64%
left in every run. Retention: not measurable yet.

**Scale benchmarks** (`lib/bench.json`): one arm of 10 / 100 / 1,000 people: 0.3 / 6.2 / 49 s of CPU; an 8th-shaped
iteration extrapolates to about 2 min, 17 min and 2.9 h on 4 cores (43 min on 16). Practices: 64 and 152 named
practices end to end; the choice step at 943 practices 0.83 ms a choice; 943 cannot run end to end until 791 more plain
names are reviewed. The gate at 100 people: 3.2 s of lint, 1.2 s pooled.

## Verification

`node docs/simulation/board/series-b/lib/build.mjs 7a1 --check` and `8a1 --check` (identical, 4 workers; 8a1 also with 1
and 2), `build.mjs <1…6, 5b> --check`, `lib/gate.mjs` (406 seeds, 0 findings), `prereg/engine.mjs --check`,
`audit.mjs --check`, `page-probe.mjs` against a dev server, `npm run check`, `npm run build`. The power template
regenerates `seriesB-power8a1.json` (145 s) and `seriesB-power7a1.json` (93 s) byte for byte (`build.mjs <key> --power
--check`). Not re-run: `power/learner.mjs` and `power/aa-null.mjs` (their files are untouched). The whole pipeline on the
dry-run config, step by step: words 45 s, run (8 seeds) 56 s, trend 20 s, oracle 40 s, report 2 s, gate 166 s, audit 6 s,
probe 103 s, shots 7 s: about 7.5 minutes of machine time end to end (was about 4 to 4.5 hours of hand assembly).
Screenshots of Why, Coverage and Headroom at 1440 and 375 for the 2nd, 4th, 5th·2 and 8th.

## Commits

See the J444 journal row and the U338 update-log row.

## Open questions

Still to do for scale (not built in this pass): results per need and per persona segment with stated multiplicity
control; distinct new persona profiles (each needs reviewed voice banks); plain names for the remaining 791 practices; a
cause tag on missed days so retention gets a ceiling. The lead's "five MVP needs" was not found in the code (four goal
areas are used).

## Related documents

`docs/simulation/board/LIBRARY.md`, `docs/requests/J445-pdf-report-iterations-1-to-8.md`,
`docs/requests/J440-iteration8.md`, `docs/simulation/board/README.md`.
