# Iteration 4th: an adversarial review before Iteration 5th

Research only. Nothing was committed, pushed or edited in the tree. Everything here is simulated: 10 fictional personas
and seeded rolls. All numbers below come either from the committed data at `664d3b9` or from scripts I ran against the
committed engine. The scripts are in `/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/roast/`:

- `seeds.cjs`: per-seed deltas from the committed `seriesB-iteration4.json`;
- `pool.mjs`: arm exposure and weight drift over 20 seeds;
- `switch.mjs`: lead switching and referrals;
- `het.mjs`: heterogeneous planted effect, 400 seeds;
- `gold.mjs`: a learnable planted effect, 100 seeds;
- `indep.mjs`: seed independence of the PRNG.

## Summary verdict

**Iteration 4th's method is sound as bookkeeping but uninformative as an experiment.** Its question was "does a far
larger AKP pool help?". I planted a genuinely better practice in the wide pool, one that the learner had to find, and
the 20-seed design would almost never have answered "yes":

- with the practice at +0.5 response, the wide pool was called Better in **0 of 5** twenty-seed blocks;
- with the practice at +1.0, which is +1.5 mood points every time it leads, it was called Better in **2 of 5**.

So "Not better" was close to guaranteed whatever the truth. Three causes:

- **The learner is biased toward novelty.** Minus × 2 in the posterior, combined with rewards centred on an adaptive
  forecast, pushes tried arms below the untried prior.
- **The power check validated the wrong thing.** It planted a free effect on every lead, so the learner had nothing to
  learn.
- **The post-J423 "Worse" verdict comes from two guards that are the same event.** A safety referral ends the plan, so
  fewer StateFlips and more pauses count one thing twice. That event is driven by how often the lead switches, not by
  worse practices.

**For Iteration 5th: GO-WITH-FIXES, with two conditions.**

1. 5th must not be another AKP-selection change. Pool, shortlist, experiment slot, warm start: all NO-GO until pilot
   data exists.
2. The fixes in the checklist must land first. The main ones:
   - re-baseline on the new conversation engine;
   - a person-outcome primary endpoint;
   - one combined end-outcome guard with a multiplicity correction;
   - a power check with heterogeneous and learnable plants.

**Recommended single change for 5th: the referral rule weighs the size of a dip.** When a face or word falls, the app
asks for a number once before it pauses the plan (J421 needs #2 and #7). This choice has four advantages:

- It is product logic (`checkInSteer`), not an assumed human response.
- It can be judged against the simulator's ground truth (felt mood), which the app never sees.
- It does not depend on A-resp.
- It targets the mechanism that actually drove both 3rd's and 4th's verdicts.

It needs the clinical lead's definition of a "sustained decline" before the run.

---

## Findings ranked by severity

### Critical

**C1. The design could not detect what it was asking about: the result was determined by construction.**

- **Why A-resp guarantees it.** A-resp draws every person × AKP response at random: half shared by the AKP, half the
  person's own (`learningLoop.ts` lines 143–154). Nothing in the catalogue (evidence, tier, layer, StateFlip tag)
  predicts it. A wider pool can then only pay through a higher maximum, and the learner must find that maximum by
  trial. With one shared learner, about **122 choices per seed** (measured; the brief's "~105 chapters" undercounts)
  spread over **27 person × stage pools** of 5 to 71 candidates (Maya's mood pool: 71), there is no budget to find it.
- **Exposure (attempt 1, the wide pool, 20 seeds, A-resp):**
  - Of the 152 AKPs in the personas' pools, **21 were never tried in any of the 20 seeds** and 34 were tried only once
    or twice in total.
  - About 58 distinct leads were picked per seed.
  - Under the shortlist (attempt 2), **114 of 152 were never tried**, so attempt 2 is not "far more AKPs" (see M4).
- **A learnable planted test, run by me** (`gold.mjs`, 100 fresh seeds, the engine's own arms, the replica control
  checked equal to `lab()`):
  - One "gold" AKP per stage pool, outside every plan's leads, responds +g for everyone.
  - The control can never play it; the wide pool and the shortlist can.
  - Results:

    | Gold effect | Arm | 20-seed blocks called Better | All 100 seeds | Share of choices on gold |
    | --- | --- | --- | --- | --- |
    | +0.5 (+0.75 mood a chapter) | Wide pool (attempt 1) | **0 of 5** | Better (goal 64/36, felt 59/39) | 10% |
    | +0.5 | Shortlist (attempt 2) | **2 of 5** | Better | 17% |
    | +1.0 (+1.5 mood a chapter) | Wide pool | **2 of 5** | Better | 13.5% |
    | +1.0 | Shortlist | **3 of 5** (1 Mixed) | Better | 23.5% |

  - A real, large and learnable benefit was missed by the 20-seed rule 60–100% of the time.
  - At 10 seeds of gold +1.0, gold chapters gave a felt lift of **2.22** against **0.74** for other chapters, three
    times as much. Yet the gold weights ended at a mean of **0.514**, barely above the 0.5 prior.

  The learner cannot hear a threefold effect.
- **Required fix:** before any future selection experiment, its power check must plant a *learnable* effect (an arm
  the learner has to find), not a main effect. Do not run selection experiments under A-resp at all until the pilot
  gives a prior.

**C2. The learner's credit and likelihood make it seek novelty, and the "72% explored" diagnosis is a property of the
learner, not of the pool.**

- **The reward drifts below the prior.**
  - The reward is the mood residual against the brain's own running forecast. `analysis.ts` lines 59–66: the person's
    mean of past deltas, with prior 1 at weight 2.
  - Residuals are therefore close to zero-mean by construction.
  - `akpWeights.ts` then adds negative evidence at ×2 (`NEG_WEIGHT 2`, lines 31–35), so a zero-mean reward stream
    drives a weight toward about 1/3.
- **Measured over 20 seeds:**
  - **74%** (attempt 1) and **82%** (attempt 2) of all updated AKP weights sit below 0.5.
  - The mean weight by update count is 0.45 / 0.42 / 0.43 / 0.41 for n = 1–4 (attempt 1).
  - Untried arms sit at the 0.5 prior with sd 0.22.
  - So Thompson sampling systematically prefers arms it has never tried. In a pool of 71 that is permanent exploration.
- **Other problems:**
  - "Minus-heavy" is a utility preference, but it was put in the likelihood, where it biases every estimate.
  - One `Learner` is shared by 10 people (`simulate.mjs` line 1138), while half of A-resp is person-specific. The pooled
    learner can at best learn the shared half. The person half shows up as noise and as an order effect: people later
    in the fixed list order inherit what earlier ones taught it.
  - There is no cost to switching. The bandit changes the lead in **62%** of consecutive played chapters in the
    control and **78%** with the shortlist. That is product-implausible for practices that work through repetition.
- **Required fix** (for any future selection work, not needed for a 5th that leaves selection untouched):
  - a symmetric likelihood, with minus-heavy applied at decision time if wanted;
  - a reward on a raw outcome, with a fixed per-person baseline rather than an adaptive forecast;
  - hierarchical weights (shared + per person);
  - a minimum number of repeats, or a switching cost;
  - re-run the gold test until it detects +0.5 in at least 80% of blocks.

**C3. The headline "Worse" (after J423) rests on one event counted twice, caused by switching volatility, and is
fragile.**

- **The two guards are one event.**
  - Each person ends in exactly one of flip, care or drop, so Δflip + Δcare + Δdrop = 0 in **every one of the 20 seeds**.
  - corr(Δflip, Δcare) = **−0.75**.
  - "StateFlips fewer in 11 (p 0.022)" and "pauses more in 12 (p 0.035)" are largely one effect counted twice.
- **The mechanism is volatility, not worse practices.**
  - The mean hidden response of played leads is the same: control **0.081**, attempt 2 **0.083**.
  - The share of very poor leads (r < −0.4) is the same: 13.7% against 13.6%.
  - What changed is volatility:
    - the lead switches in 62% → **78%** of consecutive chapters;
    - the mean chapter-to-chapter change in hidden response goes 0.28 → **0.36**;
    - safety referrals per seed go 3.2 → **4.0**.
  - The falling-mood referral reads that swing as decline.
- **Felt uplift is the same per check-in.** Per check-in: better in 11 seeds, worse in 9. The sum reads 8 / 11 only
  because fewer chapters were played (see M2).
- **The verdict does not survive correction or noise.**
  - With Holm across the four checks, care (p 0.035 > 0.1/3) no longer counts.
  - The rule's own A/A false-"worse" rate is **13%** at 20 seeds (power.json).
- **It flipped once already.** J423 changed only how coach turns are composed, applied identically to both arms, and
  4th went from Not better to Worse.
- **It is being quoted as a finding.** `docs/pilot/REAL-CHECKIN-PILOT.md` line 10 says "guessing more AKPs without real
  data makes the result worse". That overclaims.
- **Required fix:**
  - Report 4th as "no detectable difference; more referrals from switching, a model artefact pending the clinical
    lead". Correct the pilot doc's sentence.
  - In the rule, replace the two guards with one end-outcome guard (an ordinal flip > drop > care comparison per seed,
    or "people who ended in care"), and apply Holm.

### Major

**M1. Goal score is not an outcome. It is surprise against the brain's own adaptive forecast, and it is the rule's
primary check.**

- `goalScore.ts`: points = w × (outcome − forecast) + mood gap, capped at ±3.
- **It moves with the number of moments, not with outcomes.** J423's composer asked fewer questions and moved seed
  iter1's goal score from **−24.53 to −2.06** while outcomes stayed 2 / 4 / 4.
- **A persistent improvement is absorbed into the forecast.** The mood forecast has weight 2, so the improvement scores
  only in each person's first few chapters.
- The weights (play 3, reply 1, change 0.5, mood cap 3) are round guesses.
- **Required fix:** demote goal score to a diagnostic. The primary endpoint should be a person outcome, such as mean
  felt change per check-in, or a per-person end outcome, with a pre-registered minimum effect.

**M2. Felt uplift is a sum, so engagement confounds it. It is also unobservable in reality.**

- Felt uplift sums (after − before) over played chapters, and `P.lift` is a constant per person, so the sum is mostly
  lift × chapters played.
- corr(felt sum, played) = **0.54** across control seeds.
- For 4th, the per-check-in mean is 11 better / 9 worse, while the sum is 8 / 11.
- Felt is the simulator's hidden truth, which is right for judging the simulator. But the pilot cannot measure the same
  quantity, so "the pilot will confirm the simulator" has no common metric.
- **Required fix:** report the per-check-in mean as the mood check, keep played as its own measure, and define which
  recorded-scale metric links to the pilot.

**M3. The power check proves less than the board says.**

- **Its plants are free.** Plants add +r to every lead an arm plays (`power.mjs` lines 7–9, `lab` plant). That is a
  uniform main effect the learner does not have to find.
- **Its target size is not a realistic selection effect.** The target +0.25 ("best plan lead vs an average one") is the
  ceiling a perfect chooser could reach from chapter 1 for everyone. It is not the size of any realistic selection
  change.
- **A heterogeneous plant falls short** (`het.mjs`, 400 fresh seeds):

  | Plant | Detected at 20 seeds | Disjoint blocks of 20 |
  | --- | --- | --- |
  | +0.25 on 3 of 10 people | **65%** (below the 80% bar) | 13 of 20 |
  | the same total effect on 3 people (+0.83) | 94% | 20 of 20 |
  | +0.25 uniform (replicating J420) | 98% | 20 of 20 |
  | A/A null, called improved | 0.3% | n/a |
  | A/A null, called worse | 7% | n/a |

- **The rising false-"worse" rate was explained away.** It grows 13% → 22% → 31% with N, and the 400-seed A/A median Δ
  goal is −0.755. J420 attributes this to resampling a finite set. That may be right, but it was never tested on fresh
  seeds. On my 400 fresh seeds the A/A median Δ goal was +0.47, which suggests chance rather than a built-in asymmetry.
  Record it as checked.
- **Required fix:**
  - Add heterogeneous and learnable plants, plus a plant on 5th's own mechanism.
  - Adopt the seed count from the heterogeneous plant. On these numbers, about 40–50 seeds, not 20.

**M4. Forking paths, and attempt 2 tests a different change.**

- **Mitigations already in place:** the fix candidates were named before the run (`NEXT_PLAN_4` "fix"), the stopping
  rule was set before the run, and both attempts are kept. So the garden is bounded at two paths, and since the null is
  almost never called "improved" (0–0.3%), alpha inflation is negligible.
- **The real problem is construct drift.**
  - The shortlist is the plan's own leads plus 3 to 5 others, ranked by evidence or tier. A-resp makes that ranking
    uninformative.
  - So attempt 2 is "the control plus a few random arms". 114 of 152 AKPs were never tried in 20 seeds.
  - The board's default view is attempt 2, which answers a different question from the one asked.
- **The size 7 is arithmetic, not justification.**
  - 3 tries per arm: mood noise per observation is about 0.9–1.0 points, the best-vs-average gap is 0.29 × 1.5 ≈ 0.44
    mood points, and telling them apart at 90% power needs about 90 tries per arm.
- **Required fix:** state on the board that attempt 2 tests "a slightly larger pool". From now on, one attempt per
  iteration unless a second is pre-registered with its own hypothesis.

**M5. The 20 seeds are re-rolls of one population, not replicates of people.**

- **The PRNG streams are independent** (`indep.mjs`):
  - generic rolls across the 190 seed pairs: median correlation 0.001, maximum |r| 0.048;
  - the shared AKP response part: 3 of 190 pairs beyond 3σ, about chance.
- **No leakage between seeds:** `lab()` makes a fresh `Learner` per arm (line 1138).
- **Common random numbers by design.** Thompson keys are `ts|person|chapter|id`, so arms that share an AKP use the same
  draws.
- **But every seed has the same 10 personas, plans, rules and list order.** The sign test generalises to "these 10
  personas under these assumptions", never to people.
- **Required fix:** say so on the verdict ⓘ. For 5th, use a fresh seed list that was not used during 4th's
  development, or report both lists.

**M6. The engine is being replaced, so 4th's numbers are not comparable with 5th's.**

- J423 has already shown that a text- and turn-level engine change, applied to both arms, moves outcomes and flips
  verdicts: the play rule reads unanswered questions, and goal score reads the number of moments.
- Phase A promises byte-identical numbers, but **Phase B moves numbers by design.**
- **Rule (required):**
  - Freeze the engine commit (Phase A and B merged).
  - Regenerate 3rd and 4th on it and publish 4th vs 3rd before → after.
  - Only then run 5th, against **Iteration 3rd's product re-baselined on the same commit**. 4th was not adopted, so it
    is not the control.
  - Never compare 5th's numbers with 4th's archived ones.

**M7. Feature needs: ranked from one seed, with people double-counted and severity compressed.**

- **One seed, one reality.** The analysis reads seed iter1 only, and the committed file is "our rules" (D1), not A-resp.
  Nobody has checked that the ranking is stable across seeds.
- **People counted twice.** `priority = 100 × reach × severity/3 × confidence` (`featureNeeds.ts` lines 20–21 and 108),
  and both reach and confidence rise with the number of people.
- **Severity squeezed into 1 to 3.** "Price chat turns" (severity 1, reach 1.0, high) scores **33** and outranks "people
  who stop after missed days" (severity 3, reach 0.4, medium) at **24**. A bookkeeping gap outranks people leaving.
- **Circular evidence.** The stops after missed days come from our own play rule. The simulator has no mechanism by
  which "a different way back" could work unless we add one, and then its effect is whatever we assume.
- **Required fix:**
  - compute needs over all 20 seeds and show their stability;
  - use reach or confidence, not both;
  - keep cost and bookkeeping gaps in a separate list from people needs;
  - tag each need "testable in the simulator without a new assumption: yes or no".

### Minor

- **"Picks above random" is not comparable across pool sizes.** The random top share is 0.32, 0.15 or 0.09 depending on
  the pool, so the ceiling (1 − 1/k) moves with it. Use normalised regret instead: chosen r against the pool's best r.
- **The chips are judged without multiplicity control.** About 10 chip metrics at p < 0.1 means roughly one spurious
  mark is expected per comparison. Say so, or apply Holm per group.
- **The generator stores two "improvement" results.** `IMPROVEMENT_4` uses recorded uplift (`iteration4/simulate.mjs`
  lines 222–229); the board's `judge()` uses felt. They are consistent, but the board should show only the corrected
  one.
- **The cost model is a floor.** Chat turns are not priced (feature need #1), so a change that adds or removes chat will
  show a wrong cost move. Label cost "chapter builds only" until it is priced.
- **O1 is still open.** A-card and A-life cannot be proven to predate their first results. Both arms share them, so this
  does not bias 4th's internal comparison, but it weakens every absolute claim. Adopt the standing rule: an assumption
  goes in its own commit before any run.
- **The Thompson draws are coarse.** It uses a normal approximation with rolls rounded to 0.001, so z is truncated at
  about ±3.7. This is negligible.
- **The values and the verdict read different realities.** The Results values read seed iter1 under our rules, while
  the verdict reads A-resp (D1, now labelled). That still invites misreading.

---

## What Iteration 4th got right

- **The test was written down before the run.** The improvement test was committed before 4th existed (`52c3bf0`), the
  stopping rule was set in advance, and both attempts are kept and shown.
- **The null check was enforced in code.** As our rules are, choosing a lead cannot move a play or an end, and this was
  checked under all 20 seeds.
- **Pairing is asserted** per seed (`assertPaired`), and the control was verified to equal Iteration 3rd on every seed
  (audit).
- **Everything is reproducible and audited.** `--check` is byte-identical, the 109-check audit passes, and the page
  probe matches the data. My replica of the control matched `lab()` exactly.
- **The honest reading was right in spirit.** "Our assumption's world, not a finding" and "a wider pool needs
  information the learner can use (real check-ins)" are correct. The board then let "Worse" outrank that reading.
- **The diagnosis was written down** (72% explored, 115 of 170 weights from one update or none). It pointed at exactly
  the learner problem described in C2, even though the fix went to pool size.

---

## Is a 5th simulated iteration worth running?

**Partly.** The simulator can no longer teach anything about *which practice helps whom*: that needs real check-ins,
and the pilot is the right priority. It can still teach:

1. how product logic behaves against a known ground truth (safety rules, check-in formats, pacing);
2. whether the new conversation engine changes the baseline (the re-baseline itself).

It is cheap (about 1 second per seed for five arms), so it can run while the pilot waits for its go-live decisions,
**as long as it tests a product rule and not an assumed human response**.

### Candidates, ranked

**1 (recommended). The referral weighs the size of a dip.**

- **The change:** when a face or word check-in falls a band, the app asks for a number once before the falling-mood
  referral can pause the plan, and the referral fires only on a confirmed fall. Thresholds come from the clinical lead.
- **Why first:**
  - It changes product code (`checkInSteer`).
  - It can be scored against hidden felt mood, which the simulator has and the app does not, so it teaches the rule's
    error rates and not our assumption.
  - It needs no A-resp: it runs under our rules + A-life.
  - It targets the mechanism behind 3rd's and 4th's guard movements.

**2. A different way back after missed days, restricted to structure.**

- **The change:** after two or more missed days, the next offer is the shortest version of the chapter, with no question
  before it.
- **Why second:** the effect flows only through rules that are already committed: the play rule's −0.10 per unanswered
  question, and −0.12 when the chapter is longer than the person's limit. No new "win-back wording" assumption is
  needed. The direction is largely set by those rules, though; what it can teach is the size of the effect and its side
  effects (referrals, cost).
- **Caveat:** do not add an assumption about message wording. That would determine the result.

**3. Keep a known life event in view.**

- **The change:** on later days of a known event, the chapter is shorter and the reminder moves.
- **Why third:** it is the same shape as candidate 2, and it flows through A-life and the minutes rule. A-life's ordering
  is unproven (O1), so it ranks below candidate 2.

**Not recommended for 5th:**

- **Any AKP-selection change** (pool, shortlist, experiment slot, warm start). C1 and C2 show the design cannot see it.
- **"Natural conversation" as the change.** It is the engine; it gets a re-baseline, not a verdict.
- **Tap-first answers.** Their effect is fully set by A-voice's committed chip-versus-typed answer rates, so the
  simulator would only read back its own numbers.

### Pre-registration draft (candidate 1): commit this alone, before any run

- **Change (one):** the falling-mood referral uses a confirmed dip. When a face or word check-in is lower than the last
  one by at least one band, the next check-in asks for a number, once. The referral fires on [clinical lead: e.g. a
  fall of at least X points over the last three check-ins on the number scale, or a number at or below Y]. Everything
  else is identical, lead selection included: the plan's own leads, the same learner and the same Thompson keys.
- **Control:** Iteration 3rd's product, re-baselined on the frozen engine commit [sha].
- **Reality:** our rules + A-life (3rd's), with no A-resp; A-resp is reported as a sensitivity check only.
- **Ground truth, defined before the run:** a person has a sustained decline when [clinical lead: felt "before" mood
  falls at least 2 points across 3 consecutive check-ins, or reaches 3 or below]. The definition is computed on hidden
  felt mood in both arms.
- **Primary metrics (per seed, paired):**
  - (a) false referrals: referrals of people with no sustained decline in the 3 chapters before. Hypothesis: **lower**.
  - (b) sensitivity: share of sustained-decline episodes followed by a referral within 2 chapters. Hypothesis:
    **not lower by more than 5 points** (a non-inferiority margin, set by the clinical lead).
- **Secondary metrics:**
  - end outcome as one ordinal guard (flip > drop > care). Expected: up or the same;
  - felt change per check-in. Expected: the same;
  - chapters played. Expected: up slightly;
  - cost, as a floor. Expected: about the same.
- **Decision rule:**
  - Better = (a) lower by a sign test, p < 0.05 one-sided, **and** (b) within the margin **and** the end-outcome guard is
    not worse.
  - Worse = (b) outside the margin.
  - Holm across the secondaries.
  - Goal score is reported but not judged.
- **Seeds:** the count adopted from the extended power check (a heterogeneous plant plus a planted referral rule with
  known error rates). Expected to be 40–50. Use a fresh seed list (`iter5-001…`), not the 20 used in 4th.
- **One attempt.** No fix-and-rerun unless a second hypothesis is pre-registered in its own commit.
- **The expected direction is written now:** (a) down, (b) about the same, end outcome slightly better, mood the same. If
  (b) falls outside the margin, it is reported as Worse and not tuned.
- **What it cannot show:** whether real people with falling faces or words are in decline. It shows the rule's operating
  characteristics under our mood model. Confirm with pilot check-ins (the format-by-format data from J424).

---

## Checklist: all must be true before Iteration 5th runs

1. [ ] **Engine frozen.** Phase A and B (natural conversation) are merged. The naturalness gate passes. Phase A's
   strip-and-compare is byte-identical. The engine commit is named in the pre-registration.
2. [ ] **Re-baseline published.** Iterations 3rd and 4th are regenerated on that commit, and 4th vs 3rd is reported
   before → after on the board and in HANDOFF §4.8.
3. [ ] **4th re-labelled.** It reads "no detectable difference; more referrals from switching (model artefact)", not a
   finding that more AKPs make things worse. The sentence in `docs/pilot/REAL-CHECKIN-PILOT.md` §0 is corrected.
4. [ ] **Rule revised and pre-registered before any run:**
   - a person-outcome primary endpoint;
   - goal score demoted to a diagnostic;
   - mood as the mean per check-in, not a sum;
   - flip, care and drop as one ordinal guard;
   - Holm across checks;
   - "worse" needs the same evidence as "better".
5. [ ] **Power check extended:**
   - a heterogeneous plant (3 of 10 people);
   - a plant on 5th's own mechanism (a referral rule with known error rates);
   - the A/A false-"worse" rate measured on fresh seeds;
   - the seed count adopted from these (probably 40–50).
6. [ ] **Fresh seed list** for 5th, committed in the pre-registration.
7. [ ] **Assumptions in their own commit.** Every assumption 5th relies on is committed alone, before any run (O1
   standing rule). Ground-truth definitions too.
8. [ ] **Clinical lead sign-off** on the decline definition, the referral thresholds and the non-inferiority margin
   (candidate 1). Without it, run candidate 2 instead, with its own pre-registration.
9. [ ] **Lead selection identical in both arms.** Same learner and same Thompson keys, so the only difference is the
   change.
10. [ ] **Feature needs** computed over all seeds, with a stability column, reach and confidence not double-counted, and
    cost needs listed apart.
11. [ ] **Cost labelled** "chapter builds only (chat not priced)" on every cost chip.
12. [ ] **No AKP-selection iteration** until pilot data meets its thresholds (§6 of the pilot plan). The learner fixes
    in C2 come first, and must pass a gold-plant power check (Better in at least 80% of blocks at +0.5).
