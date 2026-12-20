# J443 · Simulation Board: the business owner's simulation metrics (the Cost report's four) and a real-time AI cost ticker

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | The business owner, relayed by the product owner |
| **Kind** | Code |
| **Journal** | J443 in `docs/WORK-JOURNAL.md` |
| **Update** | U337 (`d14e6d2`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner asked the lead "you know the metrics the business owner asked for our simulation?" and relayed the
business owner's WhatsApp: a screenshot of Admin → Reports → Cost, its four summary cards (cost to make one 10-minute
chapter $0.47, Estimate, last year's real bills €2.58 a session; cost to help one person sleep well $26.46 → $2.51,
Simulated, 34 → 18 chapters for the middle person, the plan's assumption 42 → 22; profit per person helped today
−$6.47, once the AI has learned $17.48, if each person helped pays $19.99, Assumption; when we start making money
Stage 2 of 3, learning stage 2 after 10,000+ sessions, Assumption), with: "Lastly a real time ticker.. of AI compute
cost increasing over Chapters. This should be enough."

## Interpretation and assumptions

Read by the lead as head of product: these are the business owner's metrics for the simulation, and "this should be
enough" means the set is complete. Every Simulation Board iteration reports, from its own run and the **same cost model
the Cost report uses** (its functions reused, nothing retyped):

1. **Cost to make one chapter**: AI cost per chapter played in the run.
2. **Cost to help one person reach their StateFlip** ("sleep well" generalised to each person's own need), per person
   who reached it, and **chapters to the StateFlip for the middle person**, beside the report's today and learned figures
   and the plan's assumption.
3. **Profit per person helped, today**, at the report's price assumption ($19.99, read from the report).
4. **When we start making money**: the report's stage rule (the first learning stage at which a person helped earns more
   than they cost) applied to the run's cost with each stage's cost discount.
5. **A real-time ticker of AI compute cost rising over chapters** on Simulation → the real-time log.

Labels as the report labels them: Estimate (chapter), Simulated (cost to help one person), Assumption (profit, when).
Cost is reported, never judged (rule v3.1). Assumptions: the run's chapters and StateFlips are its own at every stage
(only the cost discount changes); "chapters to the StateFlip" is the middle person of those who reached it in the seed
the board shows (the seed rows carry no per-person chapters); chat turns stay unpriced, so every run cost is a floor.

## What was done

- **The report's cost function, shared.** `costFunction` and `breakEvenStage` moved unchanged from
  `src/admin/data/reportSummaries.ts` into `src/admin/data/costFunction.ts` (re-exported, so the report reads it as
  before; its tiles take their badge kinds from `COST_TILE_BADGE`). No report number changed (`harmony.test.ts`,
  `reportSummaries.test.ts`, `reportMetrics.test.ts` pass).
- **`src/admin/data/simulation/ownerMetrics.ts`** (new): `reportCost()` (the four tiles' figures from the report's own
  functions), `ownerBlock(run)` (the four over the run's seeds in the verdict's reality, the arm before, and the paired
  tallies: seeds lower / higher, median), `bridge(arm)` (the reconciliation), `costTicker(d, p)` (cumulative AI cost by
  chapter for one person and for all ten, StateFlips so far, the chapter's own cost).
- **Results → "The business owner's metrics"** (right after the verdict, every Series B iteration): four tiles with the
  report's badges, each with "vs <iteration before>: before → now · lower in x, higher in y of n seeds", the report's
  figures under a rule line, ⓘ for how each is computed; a three-bar "Why $X here and $26.46 in the Cost report"; the
  run's cost-over-chapters line with "Watch it tick".
- **The ticker** (Simulation → real-time log): the old "AI cost so far" box (U307, A147) is now the business owner's
  ticker, not a second one: all ten people's AI cost to the chapter the log is on, counting up as it plays, the person's
  own total, "+$ this chapter", cost per StateFlip so far, and a line chart (all ten in the gold gradient, the person in
  ink) drawn on fixed axes so it rises. The log gained previous / next chapter buttons (stepping pauses autoplay).
- **Progress summary → "The business owner's metrics"**: one row per iteration (1st … newest, attempts included) with
  cost / chapter, cost / StateFlip, chapters to it and profit per person helped, a tiny bar per step for its paired
  median change (J433: never a line through levels), the Cost report as the last row, and one sentence built from the
  rows with `cites`. Data: the trend snapshot's new `owner` block (`trend.ts` `trendStep`), so a new iteration appears
  when its run is added to the trend.
- **Future iterations get it for free**: everything is computed from the run file; `page-probe.mjs` checks every
  registered iteration's four, the ticker after stepping and the summary rows; `audit.mjs` gained "8 Business owner"
  (the report's tiles, and each run's four and ticker recomputed independently).
- The header's iteration picker no longer widens the page at 375px (`min-w-0`, full width below `sm`).

## Files and pages touched

`src/admin/data/costFunction.ts` (new), `src/admin/data/reportSummaries.ts`, `src/admin/data/simulation/ownerMetrics.ts`
(new) and `ownerMetrics.test.ts` (new), `progressSummary.ts`, `trend.ts`, `seriesB-trend.json`, `validity.ts`,
`src/admin/pages/SimulationOwnerMetrics.tsx` (new), `SimulationBoardPage.tsx` (+ test), `SimulationTabs.tsx`,
`SimulationScore.tsx`, `SimulationSummary.tsx`, `docs/simulation/board/series-b/audit/{audit.mjs,audit.json,page-probe.mjs}`,
`docs/simulation/board/README.md`. Pages: `/admin/simulation?tab=results`, `?tab=simulation`, `?summary=1`.

## Staging location

Admin → Wellness model → Simulation Board (staging, `web_app` and `admin_cms`). Not on production.

## Goal, baseline and "done when"

Goal: the business owner can read his four cost metrics and watch AI cost rise for every iteration, without a second
cost model. Done when every iteration 1st to newest shows them from its own run, the Progress summary lists them, the
numbers are tested against the raw runs and the report, and the page probe passes.

## Results and numbers

All simulated (ten made-up people), cost an estimate from the Cost report's supplier prices; chat not priced.

| Iteration | vs | Seeds | Cost / chapter | Cost / StateFlip (at the report's 10-min price) | Chapters to it, middle person (reached, seed shown) | Profit / person helped | When we make money | Cost / StateFlip, seeds lower / higher |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1st | baseline (2nd's control) | 20 | $0.38 | $12.67 ($15.85) | 17 (2) | $7.32 | Stage 1 of 3 | – |
| 2nd | 1st | 20 | $0.38 | $12.67 ($15.85) | 17 (2) | $7.32 | Stage 1 of 3 | 0 / 0 (identical) |
| 3rd | 2nd | 20 | $0.36 | $11.55 ($14.92) | 17 (2) | $8.44 | Stage 1 of 3 | 15 / 4 |
| 4th | 3rd | 20, A-resp | $0.36 | $12.06 ($15.81) | 20 (3) | $7.93 | Stage 1 of 3 | 7 / 11 |
| 5th | 3rd | 20 | $0.37 | $11.97 ($15.15) | 17 (2) | $8.02 | Stage 1 of 3 | 7 / 13 |
| 6th | 5th | 20 | $0.37 | $12.25 ($15.74) | 17 (2) | $7.74 | Stage 1 of 3 | 18 / 2 |
| 5th·2 | 3rd | 20 | $0.37 | $10.49 ($13.44) | 18 (3) | $9.50 | Stage 1 of 3 | 12 / 8 |
| 7th, attempt 1 | 5th·2 | 100, A-resp | $0.37 | $11.20 ($14.24) | 22 (4) | $8.79 | Stage 1 of 3 | 41 / 56 |
| 8th, attempt 1 | 7th | 30, A-resp | $0.37 | $11.04 ($14.01) | 19 (6) | $8.95 | Stage 1 of 3 | 19 / 11 |
| Cost report | – | – | $0.47 (10 min) | $26.46 → $2.51 learned (plan $4.98) | 34 → 18 (plan 42 → 22) | −$6.47 (learned $17.48) | Stage 2 of 3 | – |

The ticker on the seed shown (7th and 8th): all ten reach $48.82 over 27 chapters with 3 StateFlips; stepping the log
from chapter 5 to 12 moves it $13.77 → $32.66.

**Reconciliation (why about $11 here and $26.46 in the report).** Both are cost per chapter × chapters played ÷ people
helped; neither prices a chat turn; both count everyone who started, stopped or not. Two things differ: (1) the chapter:
the run's are 3 to 8 minutes, about $0.37 each; the report prices a 10-minute chapter at $0.47 (8th: $11.04 → $14.01
when every chapter played is priced at 10 minutes); (2) chapters played per person helped: about 30 in the run (the
ten reach their StateFlip at chapters 16 to 24, 4 of 10 a seed), 56.3 in the report (its sleep group plays 27.5
chapters on average and 48.8% reach good sleep, from a worse start) ($14.01 → $26.46). The report's "34 chapters for
the middle person" is a median shown beside it, not what it prices. The Cost report's numbers are unchanged; the board
shows both, with the three-bar bridge and its ⓘ.

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run` (new `ownerMetrics.test.ts`: the report's four tiles, every
iteration's four recomputed by hand from the raw runs, the trend snapshot, the summary rows and the sentence's cited
numbers, the bridge, the ticker; board page test: the four tiles and badges, the ticker stepping), `npm run build`,
`audit.mjs --check` (272 of 272), `page-probe.mjs` (see the update log). Screenshots at 1440 and 375 (Results, the
ticker at two moments, the Progress summary block); no horizontal page scroll at 375.

## Commits

`d14e6d2` (the change), and the records commit after it.

## Open questions and follow-ups

- Chapters to the StateFlip is read on the seed shown; per-seed person chapters would need the generator to record them
  (a regeneration, left for a later iteration).
- Pricing a chat turn (the top feature need since the 4th) would raise every run cost; until then each is a floor.

## Related research, reports and patches

`docs/update-log/patches/U337-d14e6d2.patch`, CHANGE-LOG entry of 2026-12-20 (U337), A172 in
`docs/briefs/EUGENE-CONTEXT.md`, `docs/requests/J442-iterations-1-to-8-against-the-metrics.md`; earlier: A147 (U307,
J413: cost per chapter and the first ticker).
