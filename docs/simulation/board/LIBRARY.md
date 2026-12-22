# The simulation library (J444)

The product owner (20 Dec 2026, translated): *"Improve the data structure so the next iterations are faster. I imagine
this as a library: when the business owner asks for something, we just add it to the library."*

An iteration of the Simulation Board is now a **config**, not a hand-written generator. Everything an iteration is made of
lives in five registries under [`series-b/lib/`](series-b/lib/); one command runs the whole chain
([`series-b/run.mjs`](series-b/run.mjs)); one export ([`seriesB-report.json`](../../../src/admin/data/simulation/seriesB-report.json))
is what the board's Coverage, Why and Headroom, the progress summary and the PDF report read.

## Standing rules (the product owner, 20 Dec 2026)

1. **Iterations change only the coach's brain**: what it asks, which practice it picks, when it messages, how it answers,
   what it remembers, using the elements already on screen. **No new features and no UI changes in the consumer app**
   (design-taste risk). An idea that needs UI goes to "Held as notes".
2. **Dashboard and Simulation Board metrics stay separate** (not aligned, by decision).
3. **One data source, no bias**: the board, the progress summary and the PDF read the same export; no number is computed
   twice in two places (`library.test.ts` rebuilds the export from the run files and checks every number the PDF prints).
4. **No backend yet, so every generated record is a file in the repo** (the product owner, 21 Dec 2026, J447): runs,
   reports, manifests, audits and the key screenshots are committed, never left only in a scratchpad. The pipeline's
   `manifest` step writes `series-b/manifests/<key>.json`; its `shots` step writes
   `docs/reports/simulation-iterations/shots/` (webp when ImageMagick is there).
5. Every earlier rule still holds: pre-registration committed and pushed before a run, the exact null for a power check
   (`D-null-exact`), confirmation on fresh seeds, the naturalness gate on every seed, the phrasebook, A-resp primary
   from the 8th with our rules as the null check (O84).

## What is in each registry

| Registry | Folder | One module = | Today |
| --- | --- | --- | --- |
| **world** | `lib/world/` | who the run is about and the reality they live in | personas, needs, data sources, life events (A-life), how people answer (A-voice), our rules (`asIs`), A-resp, A-card, A-pace, A-day, A-cohort; the indexed **AKP graph** (`akp-graph.mjs`) and **people as records** (`people.mjs`) |
| **coach** | `lib/coach/` | one coach-brain behaviour, switchable, with `fired(ps)` (how often it acted) | data signals, change sheet, natural turns, insight card, insight once, Insight agent, check-in formats, reply variety, learner L-v1, catalogue pool, learner L-v2, way back, pace by routine, one chapter a day, a told event in view, learner L-v3, population prior, referral bridge (18) |
| **metrics** | `lib/metrics/` | a measure and where a run carries it | mood per person, retention, end outcome, stopped, StateFlips, safety pauses (rate and count), the business owner's four cost metrics and the cost ticker |
| **rules** | `lib/rules/` | a verdict rule or test | v2, v3, v3.1, the exact null, sign tests with Holm, confirmation on fresh seeds |
| **reports** | `lib/reports/` | what is written after a run | verdict, trend, summary, owner metrics, **Coverage**, **Why**, **Headroom**, the PDF |

Every module exports `{ id, title, since, request?, aRow? }` plus what its kind needs; `lib/registry.mjs` refuses a module
without a one-line title, a `since`, or a malformed journal id / A-row. A coach module also says how a config switches it
(`coachKind`: `mode`, `hook`, `learner`, `prior`, `cands`, or `engine` for what is built into the frozen engine).

**Configs** (`lib/configs/`): one per run, oldest first: `1st`, `2nd`, `3rd`, `4th`, `5th`, `6th`, `5b`, `7a1`, `8a1`, plus
`dry-run`. A config names its `template`, `baseline` (another config's key), `product` (coach module ids), `world`, rule,
pre-registration, power file and the modules it `changed`. Named products (`configs/products.mjs`): `ENGINE_ON`, `SECOND`,
`THIRD`, `FIFTH_2`, `SEVENTH_1`, `EIGHTH_1` (the current best product).

**Templates** (`lib/templates/`): `attempt-vs-best` (an attempt against the current best product on fresh discovery and
confirmation seeds, the 7th's and 8th's shape) and `power-attempt` (its power check). The 1st to 6th and 5th·2 keep
their own generators (`template: 'legacy'`), run byte for byte by `lib/build.mjs <key> --check`.

## Byte-identical proof

| Run | Through | `--check` | Before | After |
| --- | --- | --- | --- | --- |
| 7th, attempt 1 (200 seeds) | config `7a1` → `attempt-vs-best` | identical | 224 s | 113 s (4 workers) |
| 8th, attempt 1 (60 seeds) | config `8a1` → `attempt-vs-best` | identical | 201 s | 115 s (4), 130 s (2), 220 s (1) |
| 1st to 6th, 5th·2 | config → own generator | identical | 19–110 s each | unchanged |
| the gate on every seed (406 seeds) | `lib/gate.mjs` on workers | `seeds.json` identical except the gate hash (simulation.ts and naturalness.mjs changed) | 441 s | 202 s |

The 8th was also run with 1, 2 and 4 workers: the same bytes every time (determinism across cores). The power template
regenerates `seriesB-power8a1.json` (145 s, 4 workers) and `seriesB-power7a1.json` (93 s) byte for byte
(`lib/build.mjs <key> --power --check`). Learner and A/A files are untouched.

## How to run an iteration

```bash
node docs/simulation/board/series-b/run.mjs <key>                  # every step, in order
node docs/simulation/board/series-b/run.mjs <key> --only gate,report
node docs/simulation/board/series-b/run.mjs <key> --check          # regenerate and compare, write nothing
node docs/simulation/board/series-b/run.mjs --dry-run --url http://localhost:5173
node docs/simulation/board/series-b/lib/build.mjs 8a1 --check --workers 4   # one run, byte for byte
```

Steps: **prereg** (refuses a config whose pre-registration is not committed and on `origin/web_app`) → **words**
(phrasebook PRE-check: every line the attempt's phone would show on its planned seeds must already be reviewed in
`phrasebook.json`; new lines are written to `lib/drafts/<key>/words-to-review.json` for the natural-conversation read
BEFORE the run, so no second words pass is needed) → **power** → **run** → **manifest** (the run's formula manifest, J447) → **trend** → **oracle** → **report** → **gate**
(every seed, workers) → **audit** → **probe** → **shots** (1440 and 375) → **records** (draft registry entry, J and U rows
and request-file skeleton in `lib/drafts/<key>/`, git-ignored, for the agent to finish). Seeds run on worker threads
(`SIM_WORKERS` or `--workers`; the output is the same for any count).

## How to add a business-owner request (one paragraph)

Decide which registry the ask belongs to: a new reading or person-side fact is **world**, a new coach behaviour is
**coach**, a new number to watch is **metrics**. Add one module file there (id, one-line title, `since`, the journal id and
the A-row), list it in that folder's `index.mjs`, and, if it models an effect on people, register its assumption in
`assumptions/ASSUMPTIONS.json` in its own commit. Then write a config that takes the current best product (`EIGHTH_1`)
plus the new module id, `baseline: '8a1'`, `changed: [<id>]`; pre-register it (`prereg/J###-….{md,json}`), push, and run
`run.mjs <key>`. Coverage shows the new module ✓ (acted) or ✗ (on, never acted); Why says whether it fired and where its
effect went; the PDF and the board pick it up from the export.

## Worked example: a hardware data source (hypothetical)

The business owner asks, at the 10th, that a hardware data source (say a sleep sensor) take part. Nothing is redone from
the 1st:

1. **world** `lib/world/hardware.mjs`: `{ id: 'hardware', title: 'A sleep sensor: example readings', since: '10th', request: 'J5xx', aRow: 'A2xx', worldKind: 'people' }`
   plus its example readings (a seeded series, labelled "Example readings · simulated", like `personaSignals.ts`), and
   its assumption (who owns one) as `A-hardware` in `ASSUMPTIONS.json`, committed alone.
2. **coach** `lib/coach/hardware-signals.mjs`: what the brain does with the readings (an insight, a shorter chapter, a
   reminder time), `coachKind: 'hook'`, with `fired(ps)` counting the decisions it made. Its words go through the
   phrasebook pre-check.
3. **Bridge check before the comparison**: the current best product *without* the new module must be outcome-identical on
   the new engine (`run.mjs <key> --check` on the `8a1` config, or `build.mjs 8a1 --check`): adding a world module must
   not move anything it does not touch. Only then the config `10a1` = `EIGHTH_1 + 'hardware-signals'`, world
   `[...WORLD_3, 'A-cohort', 'hardware']`, `baseline: '8a1'`, pre-registered, power-checked and run.

Coverage then shows "Data sources 5/6" with the sensor, Why says how often its decisions fired and whether they could move
mood under A-resp, and Headroom shows how far the run is from the oracle ceiling.

## Coverage, Why, Headroom

- **Coverage** (`reports/coverage.mjs`): personas (of the board's 10 and of the 1,000-person library), needs (goal areas of
  4, StateFlips of 125), practices offered and leading (of the 943 wellness strategies and the 3,106 catalogue AKPs), coach
  behaviours on (of the registry) with how often each acted, data sources used (of the 5 the simulator can produce),
  life events / missed days / night-shift chapters and % of person-weeks with an event, seeds and world. Not tested = grey.
- **Why** (`reports/why.mjs`): (a) did the change act (board seed, per person, per seed), (b) can it move mood in the
  verdict's reality (the null check), (c) power (seeds used vs adopted, underpowered), (d) where the effect went (the
  clearest paired move that is not mood) and the learner's information (check-ins per practice per person), plus the
  registered sensitivity reading; one plain sentence built from those numbers (tested: every number in it is a reading).
- **Headroom** (`reports/headroom.mjs`, `lib/oracle.mjs`): mood and practice fit against an **oracle arm** (the coach
  always leads with each person's truly best practice under A-resp; the verdict's own seeds), cost per StateFlip against
  a floor (cost per chapter × the fewest chapters to a StateFlip), retention *not measurable yet* (the engine does not
  record whether a missed day came from the product or from life). Under our rules the mood ceiling is where the run is
  (checked by running the oracle there). **The simulation's ceiling, set by its own assumptions; not the product's real
  limit. When headroom is near 0, the next lesson needs the real pilot.** Oracle arms never change a verdict.

## Scale (more personas, more practices, more natural)

- **AKP graph** (`world/akp-graph.mjs`): the catalogue loaded once into Maps and adjacency lists (StateFlip → practices,
  area → practices, layer, family); a pool of k practices for a need is a few Map gets, never a scan per chapter. Since
  J452 its default is the **admin catalogue** (4,058 / 1,680 / 125) read from `graph/admin-catalogue.json`, no vite;
  `akpGraph(EXPORT)` still builds the old 3,106 export for the J444 benchmark. The normalised graph is below.
- **People as records** (`world/people.mjs`): N = 10, 100, 1,000 is a parameter (cohorts of the ten profiles, each under
  its own seed and learner ids, as the 8th's earlier cohorts). New *profiles* need their own reviewed voice banks first.
- **Hot path profiled**: the gate's slowest line was `lintNatural`'s N21 nearest-centroid check, O(messages × people ×
  vocabulary); each other person's centroid is now built once (the same floats), and the catalogue-name search is indexed
  by first word and memoised. Pooled lint at 210 people: 8.6 s → 2.8 s; the full gate 441 s → 202 s, record identical.
  The engine's own hot path (`naturalize`, `wN`) is frozen by hash and was not touched.
- **Benchmarks** (`lib/bench.mjs`, `lib/bench.json`, 4 cores): one arm of 10 / 100 / 1,000 people in 0.3 / 6.2 / 49 s of
  CPU (wall 20 / 36 / 47 s on 4 workers, ~20 s of it worker start-up); worker heap 350–450 MB, the process 3.5 GB with four
  engines loaded. Practices: 64 and 152 named practices end to end (0.9 and 0.5 s an arm); the choice step alone at 943
  practices 0.83 ms a choice (64: 0.08). An iteration of the 8th's shape (60 seeds, 14 arm runs a seed) extrapolates to
  about 2 min at 10 people, 17 min at 100 and 2.9 h at 1,000 on 4 cores (43 min on 16). The gate at 100 people: 3.2 s of
  lint plus 1.2 s for the pooled rate checks. **943 practices cannot run end to end yet**: the engine refuses a practice
  without a reviewed plain name (152 exist; the phone never shows a catalogue name), so 791 names must go through the
  phrasebook first.
- **Rigor that scales**: the power check runs at the run's own scale (people, practices) and adopts N from the measured
  effect, so more people or practices cannot silently under-power a verdict; the exact null and confirmation on fresh
  seeds stay mandatory; the learner's information (check-ins per practice per person) is in every Why.
- **Invariants as tests**: determinism across core counts (`library.test.ts` and the 1/2/4-worker run), the same lives
  across arms (`assertPaired` in every template), the null check per config, the export rebuilt from the run files,
  every PDF number in the export.

Still to do (listed in J444): per-need and per-segment results with stated multiplicity control; distinct new profiles
from the persona library (needs reviewed voice banks); the 791 plain names for the full catalogue; a cause tag on missed
days so retention gets a ceiling.

## The mapping audit (J446)

`node docs/simulation/board/series-b/audit/mapping.mjs [--check]` checks every link a run walks against the admin catalogue
(need → StateFlip → lead, kit and candidate pool → chapter; plain names; slot modality; duplicates; small pools; coach
modules that never act) and tags each missed day by cause (`life` when the day's life events pushed the roll over, else
`product`). Read-only; writes `audit/mapping.json`. `akpGraph(file, { admin })` builds the graph on the admin catalogue
(4,058 / 1,680 / 125) for a run that picks from it. The ranked defects before the 9th are in
`docs/requests/J446-mapping-and-naturalness-recap.md`.

## The knowledge graph (J452)

The product owner (21 Dec 2026, translated): *"Make sure the graph information we have is very tidy, because the goal is
to speed up the simulation."* Every structure a run reads is now one generated, checked file.

| File | Written by | What |
| --- | --- | --- |
| `series-b/graph/admin-catalogue.json` | `lib/world/catalogue-snapshot.mjs --write` | the admin catalogue (`src/admin/data/akps.ts akps()`: 4,058 AKPs, 1,680 wellness strategies), only the fields the simulation reads; `--check` reloads the admin through vite and fails on drift (also `graph.test.ts`) |
| `series-b/graph/reviewed-edges.json` | by hand, reviewed | need → practice edges the catalogue's word-matched StateFlip tags miss (the plans' own leads, plus the 9th's low-mood and fog candidates, `ready: true`), and rejected word matches ("Low-key lighting" for low mood) |
| `series-b/graph/graph.json` | `lib/world/graph.mjs --write` | the normalised graph: typed nodes, typed edges, version, integrity, hot-path indexes |
| `series-b/graph/health.json` | the same | the few numbers the board's Data used tab shows ("Graph health") |
| `series-b/graph/bench.json` | `lib/world/graph-bench.mjs --write` | build time and per-choice lookup, before → after |

**Schema** (`aurelia.simulation.graph/1`). `nodes`: `{ id, type, …props }`, sorted by type then id. Types: `need`
(`need:sleep` …), `stateflip` (`SF-…`), `practice` (`WS-…`, with `plain` when it has a reviewed plain name), `plan`
(`plan:<need>|<severity>|<trigger>`), `stage` (`plan:…#mood|habit|skill`), `persona` (`persona:maya`), `source`
(`source:todoist`), `coach` (`coach:<module id>`), `trigger` (what a module fires on), `assumption` (`assumption:A-pace`).
`edges`: `[from, type, to, props?]`, sorted. Types: `aims-for` (need → StateFlip), `served-by` (StateFlip → practice,
the catalogue's tags), `reviewed-practice` (need → practice), `for-need` (plan → need), `has-stage`, `leads-with`
(stage → practice), `has-need` (persona → need, with severity and trigger), `follows` (persona → plan), `connects`
(persona → source), `fires-on` (coach → trigger), `assumes` (coach → assumption). `version` = sha-256 (16 hex) of nodes
and edges; `catalogue` = the snapshot's own hash and counts. Every formula manifest records it (`variables.graph`,
`usedByRun: false` for 1st to 8th, which read their own generators; a run built on the graph says true).

**Integrity** (all must pass; `graph.mjs --check` and `graph.test.ts` fail otherwise): no duplicate node, no duplicate
edge, no dangling edge, no orphan (a practice the catalogue tags with no StateFlip is a catalogue row, counted as
`untaggedPractices`, not an orphan), typed only, every plan lead has a plain name, every plan lead name resolves to a
practice, every plan practice reachable from its need (need → StateFlip → practice, or a reviewed edge; the count through
reviewed edges only is printed, it is the mapping defect the 9th's `lowMoodPool` fixes).

**Indexes** (precomputed in the file, Maps after one parse in `loadGraph()`): `practicesByFlip`, `practicesByNeed`
(catalogue, catalogue named, reviewed, reviewed named), `stageLeads`, `planOfPersona`, `plain`. `poolForNeed(need, k)` is
the hot path: reviewed named first, then catalogue named.

**Numbers** (J452): 1,902 nodes, 1,756 edges, 8 of 8 checks. The first build found three defects the old scattered
structures hid: an assumption node whose id was overwritten by its props; 22 plan leads whose names differ in case from
their catalogue keys ("Respiratory awareness" / "Respiratory Awareness"), so the sleep stages had no lead edges; and 45 of
81 plan leads unreachable from their need through the catalogue (low mood, stress, anxiety: the catalogue's word-matched
tags). Speed (4 cores): the admin catalogue through vite 2,458 ms → the snapshot 6 ms, the graph 2.4 ms; a choice's named
pool 3.5 µs → 0.3 µs; `audit/mapping.mjs` no longer starts vite (about 3 s → 0.3 s, same output).

```bash
node docs/simulation/board/series-b/lib/world/catalogue-snapshot.mjs --check   # admin catalogue unchanged?
node docs/simulation/board/series-b/lib/world/graph.mjs --check                # graph current and 8/8?
node docs/simulation/board/series-b/lib/world/graph-bench.mjs                  # before → after timings
node docs/simulation/board/series-b/lib/world/ready/fog-check.mjs              # the fifth need's ready pieces
```

## Graph quality and scale (J454)

The product owner (21 Dec 2026, translated): *"Cross-check what else we can improve in the graph data so it is better;
our data is in the thousands and there is a lot of it."* `lib/world/graph-quality.mjs --write | --check` audits the
**whole** admin catalogue (all 4,058 rows, every field, through vite) against `graph.json`, ten linear-time checks
(duplicates, casing, missing fields, enums, ids, links / cycles, orphans, StateFlip coverage and modality balance, tags by
words vs meaning, provenance), and writes `graph/quality.json` (counts, trend against the previous audited version, last
12 kept; the board's "Graph quality" line), `graph/review-queue.json` + `.csv` (every item needing a human decision,
ranked by impact on the simulation, `decision: null`), `graph/curation.json` (the overlay: safe, reversible cleanups on
the graph layer only, rules D1 alias exact duplicate, R1 whitespace rename, T1 drop a tag rejected in
`reviewed-edges.json`; applied in memory by `curatedView()`, never written over `graph.json` or the admin) and
`graph/QUALITY.md` (the report). No run reads any of them; `graph.json` and its version are unchanged. `graph.test.ts`
fails when the files are stale. Scale: `lib/world/graph-scale.mjs --write` → `graph/scale-bench.json`, a synthetic
1,902 / 10,087 / 50,000 / 120,000-node benchmark of today's layout against the proposed sharded, columnar v2 with a
provenance table (`graph/SCALE.md`: ids, versioning, provenance and review per node and edge, when to move).

**Before the 9th (J452)**: `lib/configs/9-ready.mjs` (`CANDIDATES`: `lowMoodPool`, `stagePools`, `paceDrop` or
`paceWorld`, `fogPerson`) and `prereg/J452-9th-ready-draft.md`; not run, each may move outcomes.

## Formula manifests (J447)

The product owner (21 Dec 2026, translated): *"Make sure everything uses a formula: each iteration has a formula and the
variables it carries; those must be stored in JSON so we can see them quickly at any time."*

Every run has **`series-b/manifests/<key>.json`** (`1`, `2`, `3`, `4`, `5`, `5b`, `6`, `7a1`, `8a1`), written by
`node docs/simulation/board/series-b/lib/manifest.mjs [key …] --write | --check` and by the pipeline's `manifest` step.
It is built from the config, the committed run file, the registries, `assumptions/ASSUMPTIONS.json`, `prereg/ENGINE.json`,
`verdict.ts`'s rule constants and the cost model (`src/admin/data/simulation/manifestTs.ts`); nothing is retyped and no run
changes. Schema `aurelia.simulation.manifest/1`:

| Field | What it holds |
| --- | --- |
| `key`, `id`, `short`, `label`, `n`, `attempt`, `request`, `change`, `changed` | which run, and what it changed |
| `baseline` | the run it is compared with (`key`, `id`, `short`), `null` for the 1st |
| `formula.step`, `formula.verdict` | Δ(metric, seed) = new − previous on the same seed and reality; the verdict it got |
| `rule` | `id` (v2, v3.1, none), the rule as a formula, every threshold (`p`, co-primaries, guards, `moodMargin`, `careGuard`, how Holm is applied, what "clearly better", "held" and "guard worse" mean), the judge and the pre-registration |
| `tests` | the statistical tests used (sign test with Holm, the exact null, confirmation on fresh seeds) |
| `metrics[]` | each metric's plain-words `formula` and its `expr` (from the metrics registry), role, which way is better, and this run's before → after where the trend carries it |
| `variables.seeds` | discovery and confirmation seed ids (all of them), people, pairing |
| `variables.reality` | the judged reality and its other reading, with the assumption's numeric values (A-resp, A-card) |
| `variables.world[]` | every world module, with its registered assumption's `values` (A-life, A-voice, A-pace, A-day, A-cohort) |
| `variables.coach[]` | every coach module on, its kind, whether this run changed it, and its parameters (hook options, learner, prior cohorts, learner values) |
| `variables.learner`, `power`, `sensitivity` | the learner record, the power check (seeds, resamples, adopted N, bars, null) and the sensitivity arm |
| `variables.cost` | the cost model's prices: a chapter at 3, 4, 6 and 8 minutes, the report's price per person helped, stage cost factors; chat not priced |
| `variables.engine` | the frozen engine (`37ddcf2`), its refreezes, and the hash of its files (the same hash the gate records) |
| `provenance` | config file, template, generator, the run's `generated` line, pre-registration, run file and its sha256 |

The one export carries a summary per run (`runs[].manifest`: file, rule, p, seeds, reality, module counts, engine hash,
run sha256). The board shows the full file in **Formula & variables** (the header trend's Formula button, for the selected
iteration; `src/admin/pages/SimulationFormula.tsx`, loaded lazily). Tests: `src/admin/data/simulation/manifest.test.ts`
(every run has a manifest, it is exactly what the library builds, its seeds, baseline, rule, reality, learner, verdict
and run hash are the run's own; the export's summaries) and two `audit.mjs` checks in group 9.

## The header trend for any number of steps (J447)

The product owner: "when there are e.g. 20 iterations it will be very confusing." The header now shows (1) the **kept
product path** (`trend.ts keptPath`: back from the latest Better step along each baseline, Same steps folded in; today
1st → 3rd → 5th·2 → 7th → 8th) with the running sum of the kept steps' paired changes for mood and retention, and (2) a
compact **iterations × measures grid** that scrolls inside its own box and opens on the latest steps, one verdict glyph per
column, dropped steps faded or hidden. Review it at any N with `?trend=fixture30` (or `fixture50`; never on production).

## Persona psychology (J448, A-psych)

`lib/world/persona-psychology.{json,mjs}`: each of the ten carries an MBTI type (a label for readers), Big Five scores
0–100 (the operative variables) and an AI-interaction profile (trust, disclosure, writes first, long-text limit,
repetition sensitivity, drop-off triggers). The formula maps traits to `talk`, `tap` and `maxMin` (applied to the engine
personas for an arm, restored after) and derives reply length, latency, disclosure and `opensChapter` (the future "the
person asks first" moment; not read by the engine yet). **OFF in 1st to 8th** (no run lists it). A config turns it on by
listing `'persona-psychology'` in its `world`; `psych: { beta: 'zero' }` keeps it on at zero:
`node lib/build.mjs psych-bridge --check` regenerates the 8th byte for byte. `configs/9-psych.mjs` is ready, not run.
After editing a trait or coefficient: `node lib/world/persona-psychology-params.mjs` and `assumptions/registry.mjs`.
Research and evidence strength: `docs/simulation/research/persona-psychology.md`.


## App exploration is not on the board (J451 / U344)

The real-app replay (J450) moved to its own staging-only page, `/admin/app-exploration`; the board shows only the chat phone, as before J450. Iterations here are unchanged. See `docs/simulation/app-explore/REPLAY.md`.

## The app layer (J457)

The product owner: the 9th simulates the full user journey in the app, not only the chat ("build readiness first").
A config with an `app` block (`configs/app-dry.mjs`) runs the app model beside the chat simulation:

| Piece | File | What |
| --- | --- | --- |
| world | `lib/app/world.mjs` | the generated app map indexed once (screens, out-edges, BFS taps-to-goal) |
| policy | `lib/app/policy.mjs` | per person from the J448 psychology: explore, finish, fragile, social, accept; patience, mis-taps, reminder opens, habit opens, typing first (formulas in `FORMULAS`); J456's natural-use parameters override field by field when `app-explore/natural-use.json` exists |
| runner | `lib/app/runner.mjs` | N people × D days per seed on the worker pool; the chat's days, reminders and ends are read, never changed |
| gate | `lib/app/gate.mjs` | the app-log gate A1–A7 on every seed (0) plus J456's U1–U8 (`use-gate.mjs`) |
| metrics | `lib/metrics/app/` | `APP_METRICS` (9), apart from `METRICS` so the 1st–8th manifests do not move |
| run | `lib/app/run.mjs` | writes `docs/reports/app-explore/<key>/` (run, events, metrics, manifest, gate, held notes) and the board's sample |
| panel | `lib/app/panel.mjs` | the real-app calibration panel and the board's app ↔ chat screenshots |

`run.mjs` gained three steps, active only for a config with `app`: `mapcheck` (stops on UI drift, read twice),
`app` and `panel`. Every other config runs exactly as before.

**J458 (READINESS items 8 and 9, U5):** the map has a real-state pass (`map.mjs` pass 2b: a fresh sign-in, Home before a
plan as `/home#new`, /start's two questions as `/start#time` and `/start#plan`, Begin, then the next evening's Home and
chat, every tap from that one restored state), so the model reaches the chapter by the coach card ("Play tonight") or
the plan's "Begin chapter #" and goes through onboarding. The runner answers /start from the person's own need (the
chat's flip) and length (maxMin), rolls J456's per-screen back rate on every screen (a look back, or on the first screen
a look at one thing and back), and only counts a tap as `tried` when it did not navigate. The panel replays a person's
days on one page with the page clock on each day, and counts view steps only. Held notes are in the board's sample
(`heldNotes`) and shown on the board under the run's label (`SimulationHeldNotes.tsx`).

## Speed-ups: map-check skip, step cache, run logs, parallel checks, memory, drafted records, highlights (J463)

The product owner approved six speed-ups for the iteration pipeline (running the confirmation seeds in the background
while reading is **not** approved and not built). None changes a result: every check step still compares byte for byte,
and the proof below ran app-dry and the 8th cold, warm and forced.

**New flags on `run.mjs`:**

| Flag | What it does |
| --- | --- |
| *(none)* | `mapcheck` runs only when the consumer UI hash changed; a step whose inputs are unchanged is reused; oracle, report, gate, audit, probe, shots and panel run as their own processes; workers picked from free memory |
| `--mapcheck` | force the ten-minute app-map check even when the UI hash is unchanged |
| `--no-mapcheck` | skip it on request (said in the run log), as before |
| `--no-cache` | run every step; results are still recorded in the cache and the run log (a forced re-run) |
| `--serial` | the old order in one process (no child processes) |
| `--workers N` | as before; without it `autoWorkers()` (`lib/parallel.mjs`) picks the number from free memory |

**1 · The map-check skip** (`lib/uihash.mjs`). `app-map.json` is read from the consumer app, so it can only drift when
the consumer UI or the map generator changes. The UI hash covers the import closure of `src/main.tsx`, `index.html` and
`src/index.css` (relative imports, CSS `@import`, lazy `import()`), stopping at the admin screens (`src/admin/` outside
`src/admin/data/`), the wiki (`src/guides/`, `src/designsystem/`), tests and anything outside `src/`; plus `map.mjs`,
`browser.mjs`, `graph.mjs`, `index.html`, `vite.config.ts` and `package-lock.json` (471 files today). It is stored with the
map in `app-explore/app-map.uihash.json` when `map.mjs` writes the map or `map.mjs --check` matches. `node lib/uihash.mjs
[--files]` prints the current and stored hash. The run log says why the check ran or was skipped.

**2 · The step cache and the run log** (`lib/cache.mjs`). A step's key is the sha-256 of the step, the run's key and mode
(check, dry), the config, the frozen engine's hash, the Node version and the content of every file it can read: the
simulation code and data (`docs/simulation/**`, `src/admin/data/**`, `src/brain/**`, `src/v14/proto/**`, `src/sim/**`, the
app-explore JSON, `package-lock.json`, `vite.config.ts`), and for the browser steps (probe, shots, panel) all of `src/**`,
`index.html` and `public/**` too. Committed files a step compares with are inputs; Markdown is left out for the non-browser
steps (no step's code reads a `.md`); the parallel steps' outputs a step does not read are left out (`concurrentOutputs`
in `run.mjs`, tested). Broad on purpose: a reuse is only claimed on inputs that are byte for byte the same. A reused
step's outputs are checked on disk (restored from `cache/blobs/` when they differ), its printed lines are printed again
and its pass or fail stands. `prereg` (reads git) and `mapcheck` (reads the live app) are never cached; a step that did
not really run (no dev server) is never stored.

- `series-b/cache/index.json` (in git): key → step, run, mode, result, seconds, input hash, outputs and their hashes,
  printed lines, the run log it came from. `series-b/cache/blobs/` (git-ignored) holds output contents for restoring.
- `series-b/runlogs/<run>-<timestamp>.json` and `.md` (in git), one per run: the command, commit, workers and why, cache
  on/off, each step ran / reused / skipped and why, input hash, seconds, gate result, output files, wall time and the
  peak memory of the process tree. **Read the `.md` first next time.**

**3 · Independent checks in parallel.** After `trend`, `oracle → report → (audit, probe → shots)` and `gate` run as
their own processes at the same time; a step waits only for the steps it reads (`DEPS` in `run.mjs`). The **panel**
waits for the gate: its real-browser agreement depends on timing (run beside the gate it read 0.894 once; on a quiet
machine 1.000, the committed value), so it keeps a quiet machine as in the serial order. The gate gets every worker, the
oracle half. Output is printed per step in pipeline order.

**4 · Memory.** Measured: a gate worker holds about 700 MB when the engine has loaded, 450 MB of it garbage from the vite
server, and its heap then grows to about 730 MB over 60 seeds before V8 collects. `lib/gc.mjs` collects once after the
load and whenever a worker's heap passes 600 MB (`GC_ABOVE_MB`, adaptive); the gate's main process streams results in
seed order (`mapSeeds({ onResult })`) and drops each iteration's people after its cohort lint; the app layer parses the
chat export once for every seed's gate. The gate alone on 4 workers: **5,579 → 4,178 MB** peak, `seeds.json` identical.
`autoWorkers()` = every core when `concurrent × (1,500 + workers × 800 MB) + 2,500 MB` fits in `MemAvailable`, fewer
otherwise; on this 16 GB, 4-core machine it picks 4 (14.3 GB free). The whole parallel phase (gate on 4 workers, oracle on
2, a browser) peaked at 6.4–8.0 GB, about half the machine.

**6 · Records drafted** (`lib/records.mjs`, the `records` step, or `node lib/records.mjs <key> [--runlog …] [--pdf]`):
into `lib/drafts/<key>/` (git-ignored) the registry entry, the WORK-JOURNAL row (next free J), the UPDATE-LOG row (next
free U) with its patch link, the INDEX row, the CHANGE-LOG entry, HANDOFF §17.1 / §17.2 rows, the "State as of" and
"Numbering as of" lines and a §4 paragraph, the AI-KNOWLEDGE "Covers up to" line, the request file from the template,
`summary.md` (the run log's steps and gates), `export.md` (the export and manifest the run reads, with hashes),
`report.html` (`--pdf`: `report.pdf`) from the same builder as the committed PDF, and `prereg-draft.{md,json}` from the
config's diff against its baseline config. Numbers come only from files; everything that needs judgement is `TODO(…)`.

**7 · Reading highlights** (`lib/highlights.mjs`, written by the `records` step to `lib/drafts/<key>/highlights.md`):
chat turns ranked by safety or referral spot (+5), a phrasebook line new since the baseline ran (+4), a reply time
outside the run's 5th–95th percentile or an instant typed reply (+2), a life event, a missed or a first chapter (+1);
app sessions by a frustrated, abandoned or given-up exit (+4), rage taps (+3 each), a confused tap (+2), unmet
expectations, interruptions, an unusual length, a person near U5's 0.80; and the cohort gate rates against their
thresholds. **It sets the order of the reading, never its size**: both skills still require at least 30 chat turns
(natural-conversation §6) and 10 app sessions, one per persona (natural-app-use §7); `pipelineSpeed.test.ts` fails if
either minimum disappears.

### Proof and timings (J463, 4 cores, 16 GB)

Before = the old `run.mjs` on 2 workers (the README's setting), serial. After = the new one, workers picked (4).
app-dry stops at `app` on U5's 3 known findings, as it must, so each mode is two parts (part 2 with
`--skip prereg,mapcheck,words,power,run,app`). Another session's test run shared the machine during the cold app-dry
run, so its seconds are high; the forced run was on a quiet machine.

| app-dry, seconds | Before | After, cold (`--mapcheck`) | After, warm | After, forced (`--no-cache --mapcheck`) |
| --- | --- | --- | --- | --- |
| mapcheck | 609 | 607 | 0.1 (skipped: UI hash unchanged) | 614 |
| words · run · app | 39.9 · 67.8 · 0.2 | 104.7 · 180 · 0.6 | reused | 52.9 · 78.6 · 0.3 |
| manifest · trend | 0 · 7 | 0.1 · 5 | reused | 0.1 · 2.7 |
| oracle · report | 38.1 · 3.4 | 100.3 · 9.1 | reused | 48 · 5.8 |
| gate | 289.2 | 475.3 | reused | 264.6 |
| audit · probe · shots | 26.1 · 131.4 · 0 (no server, flaked) | 45.4 · 197.5 · 17 | reused | 27.3 · 151.2 · 8.5 |
| panel | 209 | 209.2 | reused | 200.8 |
| **wall, part 1 + part 2** | **732 + 704 = 1,436** | 893 + 690 = 1,583 | **0.2 + 0.9** | **746 + 469 = 1,215** |
| peak memory, part 1 · part 2 | 3,481 · 4,468 MB | 6,524 · 6,448 MB | 22 · 227 MB | 4,886 · 6,703 MB |

| The 8th (`8a1 --check`), seconds | Before | After, cold | After, warm | After, forced (`--no-cache`) |
| --- | --- | --- | --- | --- |
| words · power · run | 193.9 · 257.4 · 140.8 | 150.1 · 203.9 · 148 | reused | 155.8 · 206.3 · 133.6 |
| oracle · gate (in parallel after) | 202.1 · 247.6 | 366.3 · 358.3 | reused | 333.9 · 328 |
| report · audit · probe · shots | 3.3 · 13.5 · 136.2 · 0 (flaked) | 3.4 · 14.9 · 136.8 · 9.3 | reused | 3.4 · 14.9 · 127 · 8.1 |
| **wall** | **1,204** (sum of steps) | **1,026** | **1.8** | **975** |
| peak memory | 4,382 MB | 7,958 MB | 222 MB | 7,924 MB |

Identical in every mode: `seriesB-power8a1.json`, `seriesB-iteration8a1.json`, manifest `8a1`, the oracle, the report
(`seriesB-report.json`), `audit/seeds.json` (all nine runs, 0 findings), the audit (279/279), the page probe (597/597),
and app-dry's run, events, metrics, manifest, gate (A1–A7 0, U1–U20 0 except **U5 3**, not decided) and held notes.
The panel is the one output that moves, and it moved before too: its real-browser replay read 1.0 (committed), 0.935 on
the old pipeline's run here, 0.894 beside the gate and 1.000 on a quiet machine; its screenshots differ every run. The
1st to 8th are untouched (no engine, generator, config or run file changed; `manifest.mjs --check` identical for all).
Run logs: `series-b/runlogs/app-dry-*` and `8a1-*`.
