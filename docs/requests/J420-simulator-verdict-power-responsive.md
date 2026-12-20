# J420 · Simulation Board: verdict at the top of Results, Results regrouped, responsive page, natural persona reply lengths, the evaluation checked for power, Iteration 4th as one iteration

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging only) |
| **Journal** | J420 in `docs/WORK-JOURNAL.md` |
| **Update** | U313 (`13ae573`) in `docs/UPDATE-LOG.md`; pre-registration `e4ed21b` |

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

- (1) Responsive applies to this admin page only (admin, so below `lg` is allowed here); the consumer mobile layout is not
  touched. Checked at 375, 768, 1024 and 1440: no horizontal page scroll, the tab row scrolls inside itself, tables and
  wide charts scroll inside their own card, the ⓘ bubble is nudged back inside the screen.
- (2)+(3) "Better or not than yesterday" = against the previous iteration, by the board's own pre-registered rule; the
  honest words are Better / Worse / Mixed / Same / Not better. Results is regrouped into five groups.
- (4) Length is simulator realism, not an outcome: text only, applied to every iteration so comparisons stay fair (the
  honest option: the archived files of 1st and 2nd change their persona text, every number in them stays byte-for-byte
  the same, checked).
- (5) "Make sure the iteration is effective" = test the verdict rule on changes whose answer is known, pre-registered
  above, then re-run.
- (6) Iteration 4th's two runs become one iteration with two attempts; the old id stays an alias.

## What was done

1. Pre-registration committed (`e4ed21b`) before anything ran.
2. **Power check** (`docs/simulation/board/series-b/power/power.mjs` → `seriesB-power.json`): engine `lab({ salt, plant })`
   (default off, every earlier file byte-identical). 400 seeds × (base, A/A null, plants 0.1 / 0.25 / 0.5), paired per
   seed (life events, hidden responses and the first chapter's mood before checked identical, 1,600 times).
3. The verdict rule as one function, `src/admin/data/simulation/verdict.ts` (`judge`, `groupMarks`, `iterationVerdict`),
   used by the board, the power check and Iteration 4th's generator.
4. **Pairing asserted in every generator** (2nd, 3rd, 4th): each seed's control and iteration start with the same life
   events and data signals per person (`assertPaired`). Double counting checked in code: merged-chapter check-ins are
   excluded from uplift, goal score and the loop (`kindOf`, `upliftOf`, every `measure`); goal score and mood uplift
   share the mood part of a check-in, so the rule's two "must be better" checks are correlated, not independent (a
   conservative choice, noted).
5. **Persona reply length**: `docs/simulation/board/series-b/iteration1/lengths.mjs` (RATE, MORE, LONG, QMORE, STORY,
   `lengthOf`, `joinLine`), wired into the shared engine with new roll keys; `reply.core` and `reply.len`. Every
   iteration regenerated; a strip-and-compare against the files before the fix showed every number identical
   (persona text only); variant files byte-identical.
6. **Iteration 4th as one iteration**: its generator runs both attempts and writes one file (`iteration.attempts`);
   `seriesB-iteration4-rerun*.json` and `iteration4/rerun/` deleted; registry has one entry; `ITERATION_ALIASES`,
   `resolveIterationId`, `NEXT_ALIAS`, `?it=` in the URL.
7. **Results regrouped** (`SimulationVerdict.tsx`: `VerdictHeader`, `ResultGroup`, `Attempts`, `Caveats`, `HowWeKnow`):
   A Verdict vs previous (+ Changes, attempts), B People's outcomes, C How the AI performed, D Cost, E Caveats; details
   behind "More detail". Loop & math → How we know this works.
8. Responsive pass (tab row, values grid, ⓘ clamp, min-w-0 on grid children, chips that wrap).
9. Tests, records, Playwright check at 375 / 768 / 1024 / 1440 across every tab and iteration.

## Files and pages touched

`src/admin/data/simulation/verdict.ts`, `power.ts`, `seriesB-power.json` (new); `simulation.ts`, `iterationCompare.ts`,
`nextIteration.ts`, `seriesB-iteration{1,2,3,4}.json` (+ variant files where they changed: none did);
`src/admin/pages/SimulationVerdict.tsx` (new), `SimulationBoardPage.tsx`, `SimulationRegistry.tsx`, `SimulationScore.tsx`,
`SimulationLearning.tsx`, `SimulationInfoTip.tsx`; tests `personaVoice`, `iteration3`, `iteration4`,
`iterationRegistry`, `SimulationBoardPage`; generators `series-b/iteration1/{simulate,lengths}.mjs`, `iteration2/`,
`iteration3/`, `iteration4/simulate.mjs`, `power/power.mjs`; READMEs. Page: Admin → Wellness model → Simulation Board
(`/admin/simulation`, `?it=` and `?tab=`).

## Staging location

`/admin/simulation` on staging (`RELEASES.simulationBoard`, staging only). Not on production.

## Goal, baseline and "done when"

Done when: the top of Results answers better / not better at once; Results is grouped; the page has no horizontal
scroll at 375–1440; replies vary in length within the voice rule; the verdict rule is shown to detect a planted
improvement at the adopted seed count without flagging a null; Iteration 4th is one entry. All met.

## Results and numbers

All simulated. **Power check (pre-registered, 400 paired seeds, 2,000 resamples):**

| Planted change | 20 seeds | 50 | 100 | median Δ felt uplift |
| --- | --- | --- | --- | --- |
| A/A null: called better | 0% | 0.1% | 0.1% | −1 |
| A/A null: called worse (after the fix below) | 13% | 19% | 22% | |
| +0.1 (small) | 83% | 99.9% | 100% | +12 |
| **+0.25 (target)** | **98%** (19 of 20 disjoint blocks) | 100% | 100% | +32 |
| +0.5 (large) | 98% | 100% | 100% | +67 |

**Adopted seed count: 20** (the smallest that passed; the seed count is unchanged). No check was blind to the large
plant, so no guard was added. Found by the check and fixed before any re-run: the guards (StateFlips, safety pauses) by
median alone called a no-change run "worse" 29% of the time at 20 seeds; the header now calls "worse" only with a sign
test (the improved rule itself is unchanged). The "worse" rate rising with more seeds is an artefact of resampling a
finite 400-seed set (its tiny chance differences look real at 100); read 20 seeds' 13% as the false "worse" rate.

**Re-runs under the corrected method (felt uplift; 20 seeds):** Iteration 2nd vs 1st: Same as our rules are, Not better
under A-card. Iteration 3rd vs 2nd: Not better (goal 8 / 12, felt uplift 10 / 10; StateFlips more in 12 of 20 and safety
pauses fewer in 13, which the rule does not count as better). Iteration 4th vs 3rd under A-resp: Not better (attempt 2:
goal 10 / 10, felt uplift 9 / 11; attempt 1 also Not better). **No verdict changed.**

**Reply length (seed iter1):** messages of two sentences or more 33% (1st, 2nd) and 35% (3rd, 4th); 40 words or more:
3 and 5 messages; still mostly short.

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (full suite), `npm run build`, every generator's
`--check` (1st, 2nd, 3rd, 4th, power) byte-identical; Playwright on the dev server at 375 / 768 / 1024 / 1440 across all
six tabs and all four iterations with every disclosure open: no horizontal page scroll; wide tables and the causal
network scroll inside their own card. Screenshots kept in the session's scratchpad (not committed).

## Commits

`e4ed21b` (pre-registration, before any run), `13ae573` (U313, code and data; patch `docs/update-log/patches/U313-13ae573.patch`), then the records commit.

## Open questions

- Whether fewer safety pauses should count as "better" in the People chip (it does today, as a measure; the clinical
  lead's call, open since Iteration 3rd).
- The power check plants an effect on every person; a change that helps only a few people is smaller and may need more
  seeds. A per-person planted effect is a possible next check.

## Related

J419 (Iteration 4th and its rerun), J418 (Iteration 3rd), J416 (Iteration 2nd), J415 (20 seeds), J411 (persona voice).
