# J430 pre-registration: Iteration 4th perfected before 5th and 6th

**Written 19 Dec 2026, committed alone, before any run of the rule, the learner or the seeds below.** The machine-readable
copy is `J430.json` beside this file; the code's constants must equal it (the audit checks). Nothing here is changed
after a result is seen. A later change is a dated amendment at the end, with its reason.

The product owner asked: "iterasi 4 sempurnakan" (perfect Iteration 4th) before running 5th and 6th. An adversarial
review of Iteration 4th gave GO-WITH-FIXES with nine required fixes. This file fixes the rule, the power check, the
learner and the re-run before any of them runs.

## 1 · The engine is frozen

Every compared iteration runs on the engine of commit **37ddcf2** (J429's natural conversation, Phase A + B).
`engine.mjs` hashes its 27 files into `ENGINE.json`; the audit fails if one changes. Iterations 1st to 4th were all
regenerated on it in J429 and every generator's `--check` was byte-identical at 37ddcf2 before this file was written.
Assumptions are in their own earlier commit (`../assumptions/ASSUMPTIONS.json`, ee3146c).

## 2 · The verdict rule, version 2

Paired by seed, new − previous, one reality, two-sided exact sign test, α = 0.05.

- **Primary (a person outcome):** mood per person. For each person, the mean felt change per counted check-in of a
  played chapter (after − before, what the person felt); then the mean over people, each person once. It is not a sum,
  so playing more chapters does not raise it by itself.
- **Secondaries (guards), Holm across the two at α:**
  - **End outcome** on one ordinal scale per person: StateFlip 2, stopped 1, safety pause 0, summed over the 10 people.
    It replaces the two old guards (StateFlips and safety pauses), which counted one event twice.
  - **Chapters played.**
- **Better:** primary better in more seeds than worse, median Δ > 0, p < 0.05, and no secondary worse.
- **A secondary is worse:** worse in more seeds than better and Holm-adjusted p < 0.05.
- **Worse:** primary worse (the mirror of better), or a secondary worse, unless the primary is better (then **Mixed**).
- **Same:** every seed's Δ is 0 on the primary and both secondaries. **Not better:** anything else.
- **Diagnostics, never judged:** goal score (demoted: it is surprise against the brain's own adaptive forecast), felt and
  recorded uplift sums, StateFlips, pauses and stops one by one, Brier, picks, cost. Chips carry no multiplicity
  control; about one chip in 20 can move by luck.
- Cost everywhere reads **"chapter builds only (chat not priced)"**.

## 3 · The power check, extended

400 fresh seeds (`pw2-001 … pw2-400`), 2,000 resamples at 20, 30, 40, 50, 60, 80, 100 and 200 seeds.
Base: Iteration 3rd's product and reality under A-resp, the lead chosen by learner L-v2 among the plan's own leads.

| Arm | What is planted |
| --- | --- |
| null | A/A: the same arm, an independent stream of Thompson draws (fresh null) |
| plant 0.1 / 0.25 / 0.5 | every lead played responds +r better (as J420) |
| het 0.25 | +0.25 for 3 of 10 people only (maya, tomas, siti: the first three of the list) |
| het 0.833 | the same 3 people, +0.833 (the same total as +0.25 for everyone) |
| gold 0.5 / gold 1 | Iteration 4th's own mechanism: one gold AKP per plan and stage responds +g for everyone; the arm chooses from the wide pool and can reach it, the base cannot |

The gold AKP of a pool is the first AKP, in attempt 2's evidence-prior order, that is not any plan's own lead.

**Adoption:** the smallest N of 20, 30, 40, 50, 60, 80, 100 with het 0.25 found ≥ 80%, plant 0.25 found ≥ 80%, the
null called better ≤ 5% and flagged worse (worse or mixed) ≤ 10%; else 200 if it qualifies; else 200, labelled
underpowered. Gold detection is reported at the adopted N and in disjoint 20-seed blocks, with no bar.

## 4 · The learner, version 2 (L-v2)

The review found the learner biased toward untried AKPs (74–82% of learnt weights below the 0.5 prior), one learner
shared by 10 people while half of A-resp is personal, and no cost to switching. L-v2, used in both arms of every new run:

- **Reward, brain-visible only:** the recorded change of a played chapter's check-in (a face or word as its band's
  reading) minus the person's own mean of earlier recorded changes (every practice; before the first, the brain's
  prior of 1). No next-play credit.
- **Model:** residual = shared AKP effect + the person's own effect + noise, normal priors (σ = 1, τ shared = 0.5,
  τ person = 0.5 mood points). The shared part is estimated from the other people only. Plus and minus count the same
  in the estimate.
- **Choice:** Thompson sampling, posterior mean + sd × z, with roll keys `ts2<salt>|person|chapter|akp|1/2`, the same
  in both arms.
- **Stay rule (switching cost; the business owner's minus-heavy at the decision):** the lead of the person's previous
  played chapter of the same stage is kept until it has led 2 such chapters in a row, unless its last residual was a
  clear drop (≤ −2).
- L-v1 stays exactly as it was for every file that already used it (Iterations 1st–3rd, the Learning tab variants,
  4th's attempts 1 and 2).

**Proof test** (`../power/learner.mjs`, fresh seeds `lrn-001 … lrn-100`, gold 0 / 0.5 / 1, shortlist of 7 and wide
pool, L-v1 against L-v2). L-v2 passes when:

- (a) on the null it shows no novelty bias: the share of tried AKPs whose final estimate is below the prior is between
  40% and 60%, and its first-try share of choices is lower than L-v1's;
- (b) it finds a planted better practice: with gold +1.0 in the shortlist its share of second-half choices on gold is at
  least twice chance and above L-v1's; with gold +0.5, above L-v1's;
- (c) reported, no bar: the rule's detection of gold +0.5 in the wide pool (from the power check). The review's bar for
  any future selection experiment (found in ≥ 80% of blocks at +0.5) stands; if it is not met, AKP-selection iterations
  stay NO-GO until pilot data exists.

If L-v2 fails (a) or (b), that is reported and the re-run still uses it (it is the specified learner), labelled.

## 5 · The re-run of Iteration 4th

- **One attempt, one hypothesis:** does a far larger AKP pool help? The change is attempt 1's wide pool (every Wellness
  practice serving the StateFlip area and the stage: 5 to 71 per stage, 152 distinct). Attempt 2's shortlist tested "a
  slightly larger pool" and is history.
- **Control:** Iteration 3rd's product and reality with L-v2 choosing among the plan's own leads.
- **Identical lead selection:** the same learner, priors, Thompson keys, stay rule, people order and seeds in both arms;
  only the candidate list differs (asserted in the generator).
- **Seeds:** `it4r-001 … it4r-N`, N = the power check's adopted count, never run before.
- **Verdict:** rule version 2 under A-resp; as our rules are reported with its null check (no rule reads the lead, so
  every play and end must equal Iteration 3rd's).
- **Expected, written now:** Not better. Mood per person about the same (a cold start in pools of 5 to 71 with about four
  chapters a stage per person); end outcome and chapters played about the same.
- **No fix-and-rerun** after this one. Attempts 1 and 2 stay as history and are re-judged by rule version 2 for a
  before → after line.
- **Feature needs** are computed for every seed of the change arm as our rules are and aggregated (seen in k of N
  seeds, mean reach, mean priority).

## 6 · What it cannot show

Everything is simulated: 10 fictional people re-rolled per seed, so a verdict generalises to these personas under these
assumptions, never to people. Which practice helps whom needs real check-ins (the pilot).

## Amendments

None.
