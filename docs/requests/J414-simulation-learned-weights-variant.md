# J414 · Simulation Board: learned weights (minus heavy, plus light), ranked AKP choice as a variant, causal network, velocity and density

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The business owner (relayed, approved by the product owner) |
| **Kind** | Code (admin, staging) |
| **Journal** | J414 in `docs/WORK-JOURNAL.md` |
| **Update** | U308 in `docs/UPDATE-LOG.md` |

## Original request

(Relayed by the product owner, approved to build now; paraphrased.) The business owner (relayed, approved by the product owner, build now): (1) a weight for every AKP and every agent, learned from the ± goal score of the moments it took part in, with asymmetric scoring "minus heavy, plus light"; (2) agents choose AKPs by rank with a little exploration, one pipelined evaluation loop through the Analysis function (predict → act → score → update → choose), run as a separate labelled variant of Series B · Iteration 1 against the existing run as control, reported honestly; (3) a causal network of AKPs / building blocks → states, edge strength from the learned weights; (4) velocity and density ("causal intelligence": how fast goal score, accuracy and weights converge; uplift per interaction and per $ of AI compute, "each compute must make uplift toward the goal"); (5) an "Evaluation loop & math" section in admin explaining the pipeline, which existing AI-brain math models are used and why, the scoring asymmetry, the weight update, the bandit choice, the formulas, assumptions and limits. Owner style: icons, big numbers, few words, ⓘ for details, charts; desktop admin only. Honesty: in simulation the persona's response to an AKP comes from our own assumptions, so learned weights partly re-learn them; say so; if persona reality does not depend on AKP identity at all, say so and either add a clearly labelled assumed per-persona responsiveness hidden from the brain or report that the variant cannot differ.

## Interpretation and assumptions

- "Weight learned from the ± goal scores of the moments it took part in" = a Beta posterior per AKP and per agent fed by the goal-score points (U307) of those moments; minus counts 2×, plus 1×, 2 points = one observation, prior Beta(2, 2). Set before looking, not tuned.
- An AKP "takes part" in every moment of a chapter whose build contains it (lead, voice, music, image, tweaks, experiments tried); it is updated once per chapter with the chapter's total. An agent is updated once per moment it asked for.
- "Agents choose by rank with a little exploration" = Thompson sampling among the plan's lead AKPs for the chapter's layer (voice, music and image stay the plan's; steer()'s swap is replaced, its dose-down and safety referral stay).
- "Separate variant vs the existing run as control": the committed run's reality never reads which AKP leads a chapter, so the variant cannot differ there (null check, 10 of 10 identical). Control and variant therefore share an assumed response per person × AKP, hidden from the brain; the committed run is shown beside them for reference.
- People queue in list order and the weights carry over between them (in real use they overlap).
- Uplift for density = mood points gained on answered check-ins; the dollar is the cost model's price per build.
- Brain readiness: reviewed; no score moves (see Results).

## What was built

U308: `src/brain/akpWeights.ts` (+ test), `src/brain/metrics.ts` (Causal intelligence group, `slope`, `density`, `settledAt`, `settling`; + tests), `src/admin/data/simulation/learningLoop.ts` (the loop, shared by the generator and the board, the assumed response), `learning.ts` (+ test: run stats, picks graded, ranking rows, causal network), generator `simulate.mjs` (variant, control and null check → `variant.json` and its src copy, `--check` covers both), `src/admin/pages/SimulationLearning.tsx` (Velocity & density, Learning tab, Loop & math tab), `SimulationBoardPage.tsx` (two tabs), `SimulationScore.tsx` (`Big` exported, five metric groups), brain readiness v11 (no score change), board and iteration READMEs.

## Files and pages

Staging: Admin → Wellness model → Simulation Board: `?tab=results` (Velocity & density), `?tab=learning` (variant vs control, ranking, weight paths, causal network), `?tab=math` (Evaluation loop & math).

## Goal, baseline, done when

- **Goal:** every AKP and agent weighted by its ± moments (minus heavy), a ranked choice with exploration in one loop, a causal network from the weights, velocity and density measured, the whole loop explained in plain words.
- **Baseline:** U307: moments scored, nothing learns from the score, nothing chooses from it.
- **Done when:** pure tested modules; a separate labelled variant against a control under the same reality, the difference reported honestly; screens on the board; `--check` byte-identical. Met.

## Results (Series B · Iteration 1, simulated)

| | As run | Control (assumed response) | Variant (learned choice) |
| --- | --- | --- | --- |
| StateFlip / safety pause / stopped | 2 / 4 / 4 | 4 / 2 / 4 | 2 / 4 / 4 |
| Chapters played | 97 | 121 | 87 |
| Goal score | −24.53 | +9.13 | −8.67 |
| Mood uplift (pts) | 57 | 81 | 49 |
| AI cost (estimate) | $38.48 | $49.27 | $35.58 |
| Uplift per interaction / per $ | 0.146 / 1.48 | 0.171 / 1.64 | 0.139 / 1.38 |
| Goal velocity (pts per chapter) | −0.17 | +0.22 | +0.02 |
| Weight move per chapter, first → last third | 0.052 → 0.035 | 0.054 → 0.034 | 0.066 → 0.037 |

- Null check: 10 of 10 identical under the committed reality (71 chapters led by another AKP).
- Picks: the best candidate 30% of the time vs 33% for random (91 choices, 54 explored, 62 differ from the playbook); mean assumed response of picks 0.00 vs best 0.29 and random 0.00.
- Honest read: the learning machine runs (weights move, ranks change, movement falls about a third, velocity and density are measurable), but with about 90 choices over 10 people and a chapter score that mixes the practice with every reply and play, it did not find the better practice and the variant did worse than the playbook under the same assumption. Not tuned.
- Ranking over the committed run: AKPs led by Relaxation Routines 0.74 (n 3), Calmness 0.67 (n 5), Pink noise 0.62 (n 13); agents Front coach 0.53 (n 2), AKP & Lego 0.45 (n 30), State & Context 0.32 (n 160), Flip Evaluator 0.29 (n 98), Arc & Pacing 0.29 (n 101). With minus heavier, a weight under 0.5 can mean balanced, not harmful: read the rank.
- Brain readiness v11: thinking 96, production 2, quality 79 (unchanged); the learning judgement stays 94 until a run shows the weights find the better practice.

## Verified

Typecheck, lint, vitest (201 files, 1,360 tests passed, 1 skipped, before the records), build, generator `--check` byte-identical (main and variant); Playwright 1440×900 screenshots: Results velocity & density, Learning variant vs control, ranking table, weight paths, causal network, Loop & math (two views); no page errors.

## Open questions

Whether a later iteration credits the lead AKP only with the moments it can affect (the check-in after it, the next play), runs the 1,000 personas and several seeds; whether the asymmetry (2×) and the observation size stay; who reviews any practice the weights rank high or low (wellness reviewer); whether a real pilot logs these weights.

## Related

`docs/HANDOFF.md` §4.8, `docs/simulation/board/README.md` (learned weights rules), `docs/simulation/board/series-b/iteration1/README.md`, A152 to A158 in `docs/briefs/EUGENE-CONTEXT.md`.
