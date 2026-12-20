# J430 · Simulator: Iteration 4th perfected before 5th and 6th (the adversarial review's nine fixes)

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J430 in `docs/WORK-JOURNAL.md` |
| **Update** | U323 in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U323-3a68407.patch` (code only, data JSON left out) |

## Original request

The product owner (Indonesian): "iterasi 4 sempurnakan" ("perfect Iteration 4th"), before running 5th and 6th. An
adversarial review of Iteration 4th had given GO-WITH-FIXES with nine required fixes: freeze the engine and confirm
3rd and 4th run on it; re-label 4th honestly and fix the pilot document's overclaim; revise and pre-register the verdict
rule (a person outcome as primary, mood per check-in, one combined end-outcome check, Holm across secondaries); extend
the power check (heterogeneous effect, mechanism effect, fresh null) and pick a seed count from it on fresh seeds;
commit assumptions apart from engine changes; identical lead selection in both arms; feature needs over all seeds;
cost labelled "chapter builds only"; fix the AKP learner (no bias toward untried AKPs, per person) and prove it with a
planted-better-practice test. Then re-run 4th (and the 3rd baseline it compares with) and report the verdict honestly.
5th and 6th are not run.

## Interpretation and assumptions

- **Order is the point.** Four commits: the assumption registry alone (`ee3146c`), the pre-registration alone
  (`8bb0f7f`), the code and data (`3a68407`), the records. Nothing of the new rule, learner, power check or re-run ran
  before `8bb0f7f`; development used a single `dev-smoke` seed to check the code ran, and its outcome was not read.
- **The re-run answers the original question** (does a far larger pool help?): attempt 1's wide pool, not attempt 2's
  shortlist (which the review showed tests "a slightly larger pool"). One attempt; no fix-and-rerun after it.
- **Primary endpoint:** "mood per person" = each person's mean felt change per counted check-in of a played chapter,
  averaged over people (each person once). It is a person outcome and not a sum, so it does not rise with chapters
  played.
- **End outcome:** one ordinal scale, StateFlip 2 > stopped 1 > safety pause 0 (the review's ordering), summed over the
  10 people. It replaces the two old guards (StateFlips, safety pauses), which counted one event twice.
- **α = 0.05**, two-sided sign test; Holm across the two guards (end outcome, chapters played). "Worse" needs the same
  evidence as "better". Goal score is a diagnostic.
- **The pilot keeps p < 0.1.** Its plan was registered borrowing the board's old `RULE.p`; a pre-registered pilot
  threshold must not move with the board, so `pilotPlan.ts` now holds 0.1 itself.
- **Seed count:** the pre-registered adoption rule (smallest N with the heterogeneous plant and +0.25 found ≥ 80%, the
  null called better ≤ 5% and flagged worse ≤ 10%) picked **20**, not the review's guess of 40–50: the new primary sees a
  3-of-10 effect far better than goal score did. The rule was applied as written.
- **Learner L-v2 is a simulator learner**, not the product's `akpWeights.ts` (whose minus-heavy display the business
  owner asked for stays). Its minus-heavy moved from the estimate to the decision (a clear drop ends the stay early).

## What was done

1. **Engine frozen (fix 1).** Every generator's `--check` was byte-identical at 37ddcf2 before anything changed
   (1st 15 s, 2nd 23 s, 3rd 32 s, 4th 38 s, power 149 s). `prereg/engine.mjs` hashes the engine's 27 files into
   `ENGINE.json`; the audit fails if one changes. Iterations 2nd and 3rd were regenerated only to add `moodPerPerson`
   and `endScore` to each measure (a strip-compare of every old key: 0 differences); 4th was regenerated with the re-run.
2. **4th re-labelled (fix 2).** Registry: "One change: far more AKPs to choose from. Re-run with a fixed learner and
   rule v2: Not better, no detectable difference." Changes: attempts 1 and 2 with rule v1 → v2 verdicts, attempt 2 named
   "a slightly larger pool", the old "Worse" explained as more safety referrals when the lead switched often (a model
   artefact pending the clinical lead). `docs/pilot/REAL-CHECKIN-PILOT.md`: the "makes the result worse" sentence
   corrected, with a dated amendment (wording only, no threshold moved).
3. **Rule version 2, pre-registered (fix 3).** `prereg/J430.json` and `J430-iteration4-rerun.md`, committed alone
   before any run; `verdict.ts` (`judge`, `holm`, `RULE`, `COST_SCOPE`), the verdict ⓘ and chips' copy, and an audit that
   re-implements the rule from the pre-registration. Applied to every iteration.
4. **Power check extended (fix 4).** `power/power.mjs`: 400 fresh seeds `pw2-…`, eight arms (null, three uniform plants,
   two heterogeneous plants for 3 of 10 people, Iteration 4th's own mechanism at +0.5 and +1.0: a gold practice in the
   wide pool the learner has to find), 2,000 resamples at 20–200 seeds, base and arms on L-v2. **20 seeds adopted.**
5. **Assumptions in their own commit (fix 5).** `assumptions/ASSUMPTIONS.json` (A-resp, A-card, A-life, A-voice and the
   old learner L-v1), values read from the code by `registry.mjs`; the audit fails if the code drifts from it.
6. **Identical lead selection (fix 6).** Both arms are one `lab2` arm (`iteration4/arms.mjs`): one learner class, the
   same priors, `ts2|…` Thompson keys and stay rule; the generator asserts the two option sets differ only in `cands`.
7. **Feature needs over all seeds (fix 7).** The generator runs `featureNeeds` and `uiNeeds` on every re-run seed and
   stores the spread (`iteration.needsAcross`: seen in k of 20, mean reach, mean priority, rank range); the board ranks
   by the mean and each card says "seen in k of 20 seeds"; evidence and quotes stay seed iter1's.
8. **Cost labelled (fix 8).** "chapter builds only (chat not priced)" on the Cost chips, the comparison tiles, the
   seed strip, the Learning table, the values row and the Cost section.
9. **Learner fixed and tested (fix 9).** `src/admin/data/simulation/personLearner.ts` (L-v2): brain-visible recorded
   change against the person's own average, symmetric, shared + per-person normal model, Thompson draws, a lead kept for
   two chapters of a stage unless a clear drop. `power/learner.mjs`: L-v1 vs L-v2 on 100 fresh seeds `lrn-…` with a
   planted gold practice (0, +0.5, +1) in the shortlist and in the wide pool.
10. **The re-run** (attempt 3, final) on 20 fresh seeds `it4r-001 … 020`, both arms L-v2, judged by rule v2.

## Files and pages touched

- New: `docs/simulation/board/series-b/assumptions/` (`registry.mjs`, `ASSUMPTIONS.json`), `prereg/` (`engine.mjs`,
  `ENGINE.json`, `J430.json`, `J430-iteration4-rerun.md`), `measures.mjs`, `iteration4/arms.mjs`, `power/learner.mjs`
  (+ `learner.json`), `src/admin/data/simulation/personLearner.ts`, `seriesB-learner.json`, `verdict.test.ts`,
  `personLearner.test.ts`.
- Changed: `iteration2/simulate.mjs`, `iteration3/simulate.mjs` (two fields), `iteration4/simulate.mjs` (re-run,
  attempts kept), `iteration4/README.md`, `power/power.mjs`, `audit/audit.mjs` (+ `audit.json`), `VALIDITY-AUDIT.md`;
  `verdict.ts`, `power.ts`, `iterationCompare.ts`, `featureNeeds.ts`, `uiNeeds.ts`, `nextIteration.ts`,
  `simulation.ts`, `iterationValues.ts`, `validity.ts`, `pilot/pilotPlan.ts`, `pilot/pilot.ts`;
  `SimulationVerdict.tsx`, `SimulationThird.tsx`, `SimulationNeeds.tsx`, `SimulationCompare.tsx`, `SimulationScore.tsx`,
  `SimulationSeeds.tsx`, `SimulationLearning.tsx`, `SimulationBoardPage.tsx`; tests and two snapshots;
  `docs/pilot/REAL-CHECKIN-PILOT.md`; all four iterations' data, the power file.
- Pages: Admin → Simulation Board (`/admin/simulation`), Results, Next iteration and Loop & math of Iteration 4th; the
  verdict of 2nd and 3rd.

## Staging location

`/admin/simulation?it=series-b-iteration-4` on staging (`web_app` = `admin_cms`). Admin only; not on `web_prod`,
`mobile_app` or `storybook`.

## Goal, baseline and "done when"

- **Goal:** Iteration 4th is a fair, honest test before 5th: one frozen engine, a rule that reads a person outcome, a
  power check that covers what the iteration asks, a learner without a built-in bias, and a verdict reported as it lands.
- **Baseline:** 37ddcf2 (J429): rule v1, 4th "Worse" under A-resp, power J420, learner L-v1.
- **Done when:** the nine fixes are in, the pre-registration precedes every run, the re-run is reported whatever it
  says, every generator `--check` passes, the audit and the naturalness gate pass, the page probe matches, a 30-turn
  read is written, and the board shows it at 1440 and 375. Met, with the learner test's (b) failed and reported.

## Results and numbers

**Power check (rule v2, 400 fresh seeds, at 20 seeds):** +0.25 for 3 of 10 people found 99.7% (20 of 20 blocks of 20);
+0.25 for everyone 100%; +0.1 for everyone 99.8%; A/A null called better 1.2%, flagged worse 5.2% (fresh null; it rises
with N, 10.8% at 100 and 17.2% at 200, because 400 finite seeds are resampled: the null's own median mood Δ is −0.008).
Adopted **20** (qualified at 20–80, not at 100 or 200, both on the null's flagged-worse rate). Iteration 4th's mechanism:
a +0.5 gold practice in the wide pool found 4.1% at 20, 10.4% even at 200 (0 of 20 blocks); +1.0 found 49.5% at 20,
83.6% at 50, 92.9% at 100 (8 of 20 blocks). Median mood-per-person effect of gold +0.5: +0.01 (+1.0: +0.11).

**Learner test (100 fresh seeds):**

| | L-v1 | L-v2 |
| --- | --- | --- |
| Tried practices estimated below the prior (null, wide pool) | 73.5% | 55.7% |
| First tries, share of choices (null, wide) | 50.4% | 34.2% |
| Lead changed between played chapters (null, wide) | 90.2% | 47.7% |
| Gold +1, shortlist: share of second-half choices on gold (chance 12.9%) | 25.6% | 25.7% |
| Gold +0.5, shortlist (chance 12.8%) | 18.7% | 19.3% |
| Gold +1, wide pool (chance 10.1%) | 18.8% | 21.2% |
| Exploratory, gold's rank in the learner's own estimate (share of tried practices above it; +1, shortlist / wide) | 24.8% / 24.7% | 18.9% / 15.9% |

Pre-registered pass: **(a) passed** (no novelty bias: 55.7% within 40–60%, first tries lower). **(b) failed**: with
gold +1 in the shortlist L-v2 picked it in 25.7% of later choices against 2 × 12.9% = 25.8% and L-v1's 25.6%. Plainly:
the fixed learner no longer pulls toward untried practices and switches half as often, and its own estimate ranks a
planted better practice higher, but it does not choose it more often. With about four chapters a stage per person and
check-ins read as faces and words, information, not the learner's bias, is what limits it. AKP-selection iterations stay
NO-GO until pilot data exists.

**The re-run (20 fresh seeds, A-resp, rule v2): Not better.** Mood per person better in 7 seeds, worse in 13, median
−0.05, p 0.263; end outcome better in 4, worse in 11, median −1, p 0.118, Holm 0.236; chapters played 9 / 11, p 0.824.
As our rules are: Same (null check under every seed). As pre-registered ("Not better"). Seed iter1 under A-resp,
control → 4th: 4/2/4 → 3/3/4, played 108 → 97, mood per person 0.72 → 0.82, end outcome 12 → 10; picks 0.13 vs 0.05 random → 0.15 vs
0.04; lead changed 40% → 46%.

**Verdicts, rule v1 → v2** (same seed rows; only the rule changed, except 4th's re-run):

| Comparison | Before (J429) | After (J430) |
| --- | --- | --- |
| 2nd vs 1st, as our rules are | Same | Same |
| 2nd vs 1st, A-card | Worse (goal score) | Not better (mood 1 / 2, end 0 / 3, played 0 / 4) |
| 3rd vs 2nd, our rules + life events | Not better | Not better (mood 5 / 12, p 0.14; end 13 / 4; played 13 / 5) |
| 3rd vs 2nd, A-card | Not better | Not better (mood 8 / 10; end 14 / 4) |
| 4th attempt 1 (20 seeds, L-v1), A-resp | Worse | Not better (mood 11 / 9; end 4 / 10, p 0.18) |
| 4th attempt 2 (shortlist), A-resp | Worse | Worse (end 3 / 14, Holm p 0.026) |
| 4th re-run (shown), A-resp | (new) | **Not better** |

**Results tab, before → after:** verdict "Worse than Iteration 3rd" → "Not better than Iteration 3rd"; the improvement
card has three checks (mood per person, end outcome, played) instead of four; the pool card reads 152 practices (5–71 a
stage) instead of the shortlist's 38, with two new rows (lead changed 40% → 46%; tried and estimated below average 52%
/ 52%); Changes lists three attempts with rule v1 → v2; Cost reads "chapter builds only". **Feature needs** over 20
seeds (was seed iter1 only): chat-cost 33 (20 / 20), band-hides-drop 30 → 27, answer-back 28 → 27, pattern-persists
8 → 24, untested-rules 20, win-back 24 → 17, tap-first 16 → 15, event-span 20 → 14, untold-event 8 → 9 (19 / 20),
unread-signals 6, referral-size 12 → 1 (seen in 4 of 20 seeds), thin-catalogue gone (the re-run has no shortlist). UI
needs: typed-first 18 → 15 (20 / 20), plus checkin-format 2 (18 / 20) and reminder-same 1 (10 / 20).

**Next tab:** "After Iteration 4th" now says stop changing which practices the AI chooses from (three runs, none
better; the mechanism is invisible at +0.5), collect real check-ins first, Iteration 5th = ask for a number before a
safety pause (a product rule judged against what people felt; needs the clinical lead; fallback: a different way back
after missed days), judge 5th with rule v2 on 20 fresh seeds, and the open face-and-word referral question.

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 218 files, 1,518 passed, 1 skipped.
  `npm run build`: passes.
- Every generator `--check` byte-identical: iterations 1st–4th (+ variants), `power.mjs`, `learner.mjs`;
  `prereg/engine.mjs --check` (27 files unchanged since 37ddcf2); `assumptions/registry.mjs --check`.
- `audit/audit.mjs --check`: 131 of 131 (was 109). `audit/naturalness.mjs --check`: exit 0; J423's 15 checks 0 / 0 / 0
  / 0 findings; N1–N28 unchanged (N20, N21, N25 not met, as before). Page probe: 105 of 105.
- All 100 business-owner actions planned in every file; no skipped chapters; one check-in per chapter (audit).
- Playwright at 1440 and 375 (Results of 4th, Next, Loop & math): no page overflow at 375 (the iteration picker's
  longer label overflowed once and was shortened).

**30-turn read (Iteration 4th re-run, seed iter1, 34 turns by the skill's recipe: every persona early and late, hard
days, long messages, every referral, Lina and Tomás, questions back, silence, seeded fill).** Persona lines read as the
person (Maya's lowercase run-ons, Tomás's clipped "Jaw, as always.", Ken's full sentences, Budi's "chaos lol"), English
only. Every referral (Maya ch 27, Siti ch 6, Sofia ch 11) is byte-identical and alone; Ken ch 17 has one bridge line
from his own words ("The house going quiet after six.") and nothing else. Questions back (Tomás "Does it work with
headphones?", Ken "Is it alright to do it twice in a day?") are answered in the next turn (gate 0). No rule broken. Two
style notes for the next engine freeze (not fixed: the engine is frozen): Ken ch 13 has a long second bubble after a
choice question, and his "Yes, I have a moment." answers the consent rather than the choice; Lina ch 9 repeats "One
rough one. One rough night …".

## Open questions

- The clinical lead: the sustained-decline definition, referral thresholds and non-inferiority margin for Iteration
  5th (candidate: ask for a number before a safety pause).
- Whether the product owner wants 5th at 20 seeds (the adopted count) or more to also see mechanisms like 4th's at +1.0
  (about 50 seeds).
- A learner that finds a planted practice reliably needs information (real check-ins, or more chapters per person),
  not a different prior.

## Related

- `docs/simulation/board/series-b/prereg/J430-iteration4-rerun.md`, `J430.json`, `ENGINE.json`
- `docs/simulation/board/series-b/assumptions/ASSUMPTIONS.json`
- `docs/simulation/board/series-b/iteration4/README.md` (J430 section)
- `docs/simulation/board/series-b/VALIDITY-AUDIT.md` (J430 addendum)
- `docs/pilot/REAL-CHECKIN-PILOT.md` (amendment of 19 Dec 2026)
- J429 (the engine frozen here), J420 (rule v1 and the first power check), J419 (Iteration 4th)
