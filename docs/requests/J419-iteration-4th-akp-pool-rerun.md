# J419 · Simulation Board: Iteration 4th (a far larger AKP pool), not improved; one fix and Iteration 4th (rerun)

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner (A164, the business owner's ask for many more AKPs) |
| **Kind** | Code (admin, staging) + simulation runs |
| **Journal** | J419 in `docs/WORK-JOURNAL.md` |
| **Update** | U312 in `docs/UPDATE-LOG.md` |

## Original request

(Product owner, in Indonesian.) "Continue Iteration 4th with more AKPs. If the result does not improve after Iteration
4th, a fix must be made, and repeat Iteration 4th." Iteration 4th has one change: a far larger AKP pool, chosen from the
4,058-AKP catalogue (filtered to those serving the persona's StateFlip and chapter role, with media and evidence data),
ranked by the learning loop (Thompson sampling, lead-only credit, minus-heavy). Hidden responsiveness defined before
looking, by the same rule. Define "improved" before running; if not improved, diagnose, make one principled fix, rerun
as "Iteration 4th (rerun)", keep both; if still not improved, stop and report.

## Interpretation and assumptions

- **Control:** Iteration 3rd's choosing arm (Thompson sampling over the plan's own leads for the stage), same reality
  (Iteration 3rd's), same learner, credit, seeds. The pool is the one change.
- **Pool rule** (fixed before any result; `--pools`): Wellness practices (script) not dormant (AKP 3.0), not unfit,
  serving the StateFlip area (SF-PHY or SF-EMO prefix: exact StateFlip tags are too sparse to choose from) and the
  stage's practice layers, plus the plan's own leads: 5 to 71 per stage, 152 distinct.
- **Reality:** as our rules are, no rule reads the lead AKP (null check, 20 seeds). The comparison is under **A-resp**,
  the hidden response from the same seeded rule as since U308, defined for any AKP id before the pool existed.
- **Improvement test:** `IMPROVEMENT_4`, committed in `6dda468` (Iteration 3rd's records) before Iteration 4th existed;
  applied unchanged.
- **The fix**, chosen after the diagnosis: a shortlist before the bandit (plan's own leads first, then evidence, tier,
  planned chapters, specialism), its size 7 from the exploration budget computed from the plans (3 people sharing the
  smallest area × 7.7 chapters a stage ÷ 3 tries each). Not tuned to any result.

## What was built

U312: engine `lab({ pool })`, `buildVariant(ref, { pool, extra })`, `planC` (a chosen lead from outside the plan);
`series-b/iteration4/simulate.mjs` (`--pools`, `--fix`, `--check`; null check per seed, 20 seeds × 2 realities ×
2 arms, the improvement test, the diagnosis, the variant file); data `seriesB-iteration4{,-rerun}{,-variant}.json`.
Board: registry entries "Iteration 4th (rerun)" (default) and "Iteration 4th", both with Changes; modules `improvement`
(`ImprovementVerdict`) and `poolDiagnosis` (`PoolDiagnosis`); compare rows Distinct AKPs led, Picks: hidden response,
Picked the best; reality opens on A-resp (`defaultReality`); expected vs actual for 3rd's expectations (`expected4`);
Next tabs (`NEXT_PLAN_5`: stop looping; real check-ins; an experiment slot). `learning.ts pickStats` reads the whole pool
(`ChoiceRecord.pool`). Brain readiness v15, no score change. Tests: `iteration4.test.ts`; registry and page tests.

## Files and pages

`/admin/simulation` (staging): picker "Iteration 4th (rerun) · 18 Dec 2026 · 20 seeds · with the fix" (default) and
"Iteration 4th · 18 Dec 2026 · 20 seeds". Results → Changes, Improved? (written before the run), Iteration 4th vs 3rd
(A-resp first), AKP pool and diagnosis, expected vs actual; Learning → the wide-pool variant; Next → what we propose.

## Goal, baseline, done when

- **Goal:** the agents use far more of the catalogue and the result improves, by a test written before the run.
- **Baseline:** Iteration 3rd's choosing arm (22 distinct leads under A-resp, goal +1.71, uplift 73 at seed iter1).
- **Done when:** run, tested against the pre-written test, fixed and rerun once if not improved, reported either way.

## Results (simulated, honest, not tuned)

**Iteration 4th** (A-resp, seed iter1): 4/2/4 → 3/2/5, played 103 → 92, goal +1.71 → −7.98, uplift 73 → 57, felt
70 → 58, cost $40.67 → $36.16, distinct leads 22 → 43, picks 0.08 vs 0.04 random (0.13 vs 0.02 before), picked the best
13% (51%). 20 seeds: goal better 6 / worse 14 (p 0.115), uplift 6 / 14, StateFlips more 4 / fewer 10, safety median 0.
**Not improved.** Diagnosis: 72% explored (31%), 46% first tries (22%), 115 of 170 weights from one update or none.

**Iteration 4th (rerun)** with the shortlist of 7: goal +1.71 → +1.27, uplift 73 → 64, played 103 → 95, distinct 22 → 30
(38 in the pools); 20 seeds goal 10 / 10 (p 1), uplift 8 / 11 (p 0.65), StateFlips more 4 / fewer 11, safety median 0;
explored 56%. **Still not improved: stopped, as agreed.**

**Honest read:** more choice did not help, and a shortlist only brought it back to about even. Under A-resp every AKP's
response is random, so nothing in the catalogue says who responds to what; the plan's own leads win by being learnt
faster. A wider pool needs information the learner can use (real check-ins). Our assumption's world, not a finding.

Expected vs actual (3rd's tab): distinct "many more" as expected; picks "near random" as expected; goal and uplift "not
better" as expected; cost "≈ same" partly.

## Verification

After the last change: typecheck and lint clean; full vitest (`--maxWorkers=2`) 206 files, 1,413 passed, 1 skipped;
build ok; every generator's `--check` identical (1st and 2nd byte-identical and unchanged; 3rd, 4th and 4th rerun
reproducible); Playwright 1440×900 screenshots of Changes (3rd, 4th, rerun), Results 3rd vs 2nd, 4th vs 3rd, the rerun's
improvement verdict, the pool and diagnosis, and the phone (weekly card, ranking bars, Apply card, an unprompted message),
in the session scratchpad (never committed).

## Commits

`379e68b` (code), then the records commit.

## Open questions

- An experiment slot (plan's leads + one wide-pool candidate per stage) as a labelled variant against 3rd? (product owner)
- What would count as a prior for response (real check-ins from a pilot)?
- Still open from 3rd: coarser check-ins and the referral rule (clinical lead).

## Related documents

`docs/simulation/board/series-b/iteration4/README.md`, `docs/requests/J418-iteration-3rd-five-changes.md`,
`docs/simulation/board/README.md`, HANDOFF §4.8, `docs/briefs/EUGENE-CONTEXT.md` (A164).
