# Iteration 4th: a far larger AKP pool, two attempts (J419, U312; one iteration since U313)

Simulated, not real users. Every number below is in `sim.json` (copied to `src/admin/data/simulation/seriesB-iteration4.json`);
none is typed in. **Since U313 (J420) this is one iteration with two attempts**: one run of `simulate.mjs` does attempt 1
(the wide pool) and attempt 2 (the fix) and writes one file; attempt 2 is the run on the board, attempt 1's test,
diagnosis, pool and headline numbers are in `iteration.attempts`. Until U313 the second attempt was a separate entry,
"Iteration 4th (rerun)", with its own files under `rerun/` (deleted; its id resolves to this iteration).

## J430: perfected before 5th and 6th (the board shows the re-run)

The product owner asked "iterasi 4 sempurnakan". An adversarial review of this iteration (GO-WITH-FIXES, nine fixes)
was applied in four commits, in this order: the assumption registry alone (`../assumptions/`), then the
pre-registration alone (`../prereg/J430-iteration4-rerun.md` and `J430.json`: the frozen engine, verdict rule
version 2, the extended power check, learner L-v2 and its test, this re-run), then the code and the data.

- **Engine frozen at 37ddcf2** (J429's natural layer); `../prereg/engine.mjs --check` hashes its 27 files. Iterations
  1st to 4th were regenerated on it; every generator's `--check` was byte-identical there, and 2nd and 3rd were
  regenerated in J430 only to add two fields (strip-compare: every earlier number unchanged).
- **Rule version 2** (`verdict.ts`): mood per person decides (p < 0.05); end outcome (StateFlip 2, stopped 1, pause 0)
  and chapters played guard under Holm; goal score is a diagnostic.
- **Power check, extended** (`../power/power.mjs`, 400 fresh seeds `pw2-…`): a plant for 3 of 10 people found 99.7% at
  20 seeds, +0.25 for everyone 100%, the A/A null called better 1.2% and flagged worse 5.2%: **20 seeds kept** by the
  pre-registered rule. This iteration's own mechanism, a better practice in the wide pool that the learner has to find,
  is found 4% of the time at +0.5 with 20 seeds (10% even at 200) and 50% at +1.0 (84% at 50 seeds).
- **Learner L-v2** (`src/admin/data/simulation/personLearner.ts`), the same in both arms: recorded mood change against
  the person's own average, plus and minus counted the same, a shared and a per-person effect, a lead kept for two
  chapters of a stage unless a clear drop. Learner test (`../power/learner.mjs`, 100 fresh seeds): (a) passed, no pull
  toward untried practices (56% of tried practices below the prior, was 74%; first tries 34%, was 50%; lead changed in
  48% of chapters, was 90%); (b) **failed**, a planted better practice (+1, shortlist of 7) took 25.7% of later choices
  against 25.6% for L-v1 (chance 12.9%). Exploratory: its own estimate ranks the planted practice higher than L-v1's
  did (19% of tried practices above it, was 25%).
- **The re-run** (attempt 3, final, one hypothesis): the wide pool against the plan's own leads, L-v2 in both arms
  (only the candidates differ, asserted), 20 fresh seeds `it4r-001 … 020`. **Under A-resp: Not better** (mood per
  person better in 7 seeds, worse in 13, median −0.05, p 0.26; end outcome 4 / 11, Holm p 0.24; chapters played
  9 / 11). As our rules are: Same (null check under every seed). As expected in the pre-registration.
- **Attempts 1 and 2 re-judged by rule version 2** on their own 20 seeds: attempt 1 Worse → Not better; attempt 2
  Worse → Worse (end outcome 3 / 14, Holm p 0.026: more safety referrals when the lead switches often, a model
  artefact pending the clinical lead). Attempt 2 tested a slightly larger pool, not far more AKPs.
- **Feature needs over every seed**: the generator runs `featureNeeds` and `uiNeeds` on all 20 seeds and stores the
  spread (`iteration.needsAcross`); the board ranks by the mean priority and says in how many seeds each was seen.
- **Cost** reads "chapter builds only (chat not priced)" wherever it appears.

Run: `node docs/simulation/board/series-b/power/power.mjs` first (the re-run reads its adopted seed count), then this
generator. Everything below is the history of attempts 1 and 2 as written at the time.

## The one change

The lead practice of each chapter is chosen by the learning loop (Thompson sampling, lead-only credit, minus × 2,
plus × 1) from **every Wellness practice of the catalogue that serves the person's StateFlip area and the chapter's
stage**, instead of from the plan's own two to four leads for that stage (Iteration 3rd's choosing arm, the control).

**Pool rule (fixed before any 4th result was looked at; `--pools` prints it):** family script, function Wellness, not
dormant in AKP 3.0, not unfit for the StateFlip (`flipPlans.ts UNFIT`), any StateFlip with the same prefix (SF-PHY for
sleep, SF-EMO for stress, anxiety and low mood: the catalogue tags too few AKPs with the exact StateFlip), and a layer
that fits the stage (mood: Concepts, Techniques, Moods, Elements; habit: Methods (habits), Frameworks, PathAtlas methods;
skill: Skills, States, PathAtlas frameworks), plus the plan's own leads. 5 to 71 candidates per stage, **152 distinct**
(of 1,147 Wellness practices, 4,058 AKPs).

**Reality:** Iteration 3rd's (life events, how people answer, its five changes). As our rules are, no rule reads which
AKP leads a chapter, so nothing can move (null check: every play and end equals Iteration 3rd's, under all 20 seeds).
The comparison that matters is under **A-resp**: each person's hidden response to each AKP, from the same seeded rule as
since U308 (`learningLoop.ts responsiveness`), defined for every AKP id before this pool existed. The board opens on it.

## The improvement test (written before the run)

On Iteration 3rd's Next tab (`IMPROVEMENT_4`, committed in `6dda468` before 4th existed): under A-resp, paired by seed
over 20 seeds, 4th − 3rd: (1) goal score better in more seeds, median > 0, sign test p < 0.1; (2) mood uplift the same;
(3) StateFlips median Δ ≥ 0; (4) safety pauses median Δ ≤ 0. All four, or not improved.

## Attempt 1: not improved

| Under A-resp (seed iter1) | 3rd (control) | 4th, attempt 1 |
| --- | --- | --- |
| Goal / safety / stopped | 4/2/4 | 3/2/5 |
| Chapters played | 103 | 92 |
| Goal score | +1.71 | −7.98 |
| Mood uplift · felt | 73 · 70 | 57 · 58 |
| AI cost | $40.67 | $36.16 |
| Distinct AKPs led | 22 | 43 |
| Pick vs random (hidden response) | 0.13 vs 0.02 | 0.08 vs 0.04 |
| Picked the best | 51% (random 31%) | 13% (random 9%) |

20 seeds: goal score better in 6, worse in 14 (p 0.115); mood uplift better in 6, worse in 14 (p 0.115); StateFlips
more in 4, fewer in 10; safety pauses median 0; chapters played fewer in 14 (p 0.031). Test: goal ✗, uplift ✗,
StateFlips ✗, safety ✓ → **not improved**.

**Diagnosis:** the learner spent the run exploring: 72% of choices explored (31% with the plan's leads), 46% were an
AKP's first try (22%), and 115 of 170 AKP weights were learnt from one update or none. Each person has about 8
chapters a stage and three or seven people share an area, so a pool of 20 to 70 cannot be learnt before the run ends:
it is a cold start in a big pool, not a weak credit rule (the same credit works with the small pool).

## The fix and attempt 2 (final): still not improved

**One fix, justified by the diagnosis:** shortlist before the bandit. The plan's own leads first, then the rest by AKP 3.0
evidence (evidence-backed, practice-based, draft), tier (core, extended), planned chapters (more first) and specialism
(fewer StateFlips first); cut to **7** per stage = the exploration budget: 3 people sharing the smallest area × 7.7
chapters a stage ÷ 3 tries each, computed from the plans, not from any result. `--fix`; 38 distinct AKPs.

| Under A-resp (seed iter1) | 3rd (control) | 4th, attempt 2 |
| --- | --- | --- |
| Goal / safety / stopped | 4/2/4 | 3/2/5 |
| Chapters played | 103 | 95 |
| Goal score | +1.71 | +1.27 |
| Mood uplift · felt | 73 · 70 | 64 · 66 |
| Distinct AKPs led | 22 | 30 |
| Picked the best | 51% (random 31%) | 25% (random 15%) |

20 seeds: goal better in 10, worse in 10 (p 1); mood uplift better in 8, worse in 11 (p 0.65); StateFlips more in 4,
fewer in 11; safety pauses median 0. Explored 56%, first tries 31%. **Not improved: we stopped here, as agreed.**

**Honest read.** More AKPs did not help, and a shortlist only brought it back to about even. Under A-resp every AKP's
response is drawn at random, so nothing in the catalogue (evidence, tier, champions) says who responds to what; the
plan's own two to four leads win because they are tried often enough to be learnt. A wider pool will pay off only with
information the learner can use: real check-ins, or a prior that predicts response. That is our assumption's world, not a
finding about people or practices.

## Expected (written on Iteration 3rd's Next tab) vs actual

Distinct AKPs "many more": 22 → 43 (rerun 30), as expected. Picks "near random": 0.08 vs 0.04 random (0.13 vs 0.02 with
the plan's leads), as expected. Goal score and uplift "not better": as expected (the test agrees). Cost "≈ same":
$40.67 → $36.16, partly (fewer chapters played).

## Files and rebuild

```bash
node docs/simulation/board/series-b/iteration4/simulate.mjs --pools [--fix]  # the pool rule's sizes (or the shortlist), no run
node docs/simulation/board/series-b/iteration4/simulate.mjs                  # both attempts → sim.json, variant.json, src copies
node docs/simulation/board/series-b/iteration4/simulate.mjs --check          # reruns both and compares byte for byte
```

**Re-checked under the corrected verdict rule (U313, felt uplift, `verdict.ts`):** attempt 1 and attempt 2 both "Not
better" (no change of verdict). Persona reply text varies in length since U313 (text only; every number unchanged).
