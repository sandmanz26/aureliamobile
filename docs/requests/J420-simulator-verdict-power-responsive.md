# J420 · Simulation Board: verdict at the top of Results, Results regrouped, responsive page, natural persona reply lengths, the evaluation checked for power, Iteration 4th as one iteration

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging only) |
| **Journal** | J420 in `docs/WORK-JOURNAL.md` |
| **Update** | U313 in `docs/UPDATE-LOG.md` (filled in when committed) |

## Original request

Seven asks, translated from Indonesian:

1. Make the simulator page responsive.
2. The Results tab is unclear: what is in it is not obvious; show straight away whether this iteration is better or not
   than the previous one.
3. Group the Results tab again; it is too confusing.
4. Persona replies in the simulator are always short; that is not natural.
5. Evaluate again; make sure each iteration is actually effective at telling us the result.
6. Iteration 4th should be one iteration, not two.
7. When finished, check everything again.

## Pre-registration (written and committed before any run of the evaluation check or any re-run)

Written on 18 Dec 2026 before the power check below was run and before Iteration 2nd, 3rd or 4th were re-run. Nothing
in this section is changed after a result is seen; anything decided later is written in "Results" and says so.

**The rule under test (the board's "improved" rule, from Iteration 4th's `IMPROVEMENT_4`, unchanged):** paired by seed,
new − previous, in the iteration's default reality: (1) goal score better in more seeds than worse, median Δ > 0,
two-sided sign test p < 0.1; (2) mood uplift the same; (3) StateFlips median Δ ≥ 0; (4) safety pauses median Δ ≤ 0.
All four = improved.

**One correction decided before running (measurement, not tuning):** from Iteration 3rd the check-in can be a face or a
word, which the brain records as a band, so "mood uplift" as recorded changes its unit when the product changes the
check-in. Check (2) therefore reads **felt uplift** (what the person felt) where a run has it, and recorded uplift
otherwise (Iterations 1st and 2nd ask the number every time, where the two are the same).

**Planted changes (the known answer):** base = Iteration 3rd's product and reality with the lead AKP chosen by the
learning loop under A-resp (Iteration 4th's control arm). Variant arms differ in one thing only:

- **Null (A/A):** the same arm with an independent stream of Thompson draws (`salt`): same product, same reality,
  different luck. The rule must not call it improved.
- **Planted positive, three sizes:** every lead AKP the variant plays responds `+r` better than in the control
  (A-resp units: `+1.5 × r` to the chapter's mood lift and `+0.08 × r` to the next play chance), r = 0.1 (small),
  **0.25 (the target: about the gap between the best of the plan's own leads and an average one, 0.29 in U308)**,
  0.5 (large). The rule should call it improved.

**Seeds:** 400 seeds (`power-001` … `power-400`), each arm paired with the control on the same seed (same rolls, life
events and hidden responses; only the arm differs). Detection rate at N seeds = share of 2,000 resamples of N seeds
(with replacement, fixed PRNG) for which the rule says improved; also, for N = 20, the 20 disjoint blocks of 20 seeds.

**Adoption criterion:** the smallest N of 20, 50, 100 for which the target planted effect (r = 0.25) is detected in at
least 80% of resamples **and** the null is called improved in at most 10%. If none qualifies, 100 seeds are tried at
200, and the board says plainly what is and is not detectable.

**Validity of each check:** a check that cannot see the large planted effect (r = 0.5) in at least 50% of resamples at
100 seeds does not measure improvement; it is then moved from "must be better" to a guard ("not worse": median Δ ≥ 0).
This is decided on planted data only, never on an iteration's own comparison.

**Then, and only then:** Iteration 2nd vs 1st, 3rd vs 2nd and 4th vs 3rd are re-run with the adopted N under the
corrected method, and their verdicts are reported as they come out, including if they change or get worse.

## Interpretation and assumptions

Filled in after the work.

## What was done

Filled in after the work.

## Files and pages touched

Filled in after the work.

## Staging location

Filled in after the work.

## Goal, baseline and "done when"

Filled in after the work.

## Results and numbers

Filled in after the work.

## Verification

Filled in after the work.

## Commits

Filled in after the work.

## Open questions

Filled in after the work.

## Related

J419 (Iteration 4th and its rerun), J418 (Iteration 3rd), J416 (Iteration 2nd), J415 (20 seeds), J411 (persona voice).
