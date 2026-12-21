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
4. Every earlier rule still holds: pre-registration committed and pushed before a run, the exact null for a power check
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
BEFORE the run, so no second words pass is needed) → **power** → **run** → **trend** → **oracle** → **report** → **gate**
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
  area → practices, layer, family); a pool of k practices for a need is a few Map gets, never a scan per chapter.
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
