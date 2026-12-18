# J413 · Simulation Board: scored two-way log, AI cost per chapter, metrics in the brain, the AI's own ideas

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The business owner (relayed, approved by the product owner) and the product owner |
| **Kind** | Code (admin, staging) |
| **Journal** | J413 in `docs/WORK-JOURNAL.md` |
| **Update** | U307 in `docs/UPDATE-LOG.md` |

## Original request

(In Indonesian, paraphrased.) Product owner, relaying the business owner: (1) real-time scoring of every interaction between the AI agents and the persona against the overall forecast toward the StateFlip, green + / red − with a very short why, accumulating into a running goal-score line like a wallet balance, per persona and overall; (2) the AI cost per chapter (the business owner's meaning of "AI cost"), reusing the compute-cost model; (3) the wellness and MVP metrics inside the AI brain, tidied; (4) the wellness map per session, lighting up as chapters score; (5) a 4th tab "what we expect in the next iteration" and what we plan; (6) persona communication truly real and natural, emphasised in the persona setup. Addendum A (same day): a two-way log (the AI's own actions: insight made and from what data, uplifts, coach messages per agent, each followed by the person's reaction), a score on every row ("0" grey where nothing is scored), dots on the line for AI actions linked to the log, an agent desk with each agent's running score, a headline goal-score tile. Addendum B: an "AI's own ideas" panel: the brain reads repeated red scores and gaps and proposes 1–3 improvements per persona and overall, with evidence, expected effect and a needs-human-review flag; Stage C (test one proposal per iteration vs a control) recorded as the plan. Also: the business owner's "second head" question (calibration, baselines, multi-seed variance, ablations, failure review, learning curve, cost per outcome) — the product owner said the current views are good enough for now.

## Interpretation and assumptions

- "Toward the goal vs the forecast" = the outcome of the step that moves a StateFlip (play, answer, rate, add a change; the mood change on a check-in) minus what the brain forecast for it. Weights are assumptions set before looking and not tuned.
- AI rows score 0: the reaction after an AI action carries the score; crediting the action with it would claim cause.
- Cost = the cost model's price at each chapter's own minutes (Balanced, stage 1); one build per chapter offered, one more per swap tweak; chat turns are not priced (the model has no price for them), so this is a floor.
- Wellness map: which building block each lead practice and tweak stands for is our mapping; lit = followed by a better check-in (association).
- Ideas: fixed rules and thresholds (labelled); anything touching the practice, the dose or safety needs a person; the AI proposes, never decides.
- Persona realism: an answer bank per question intent and mood, same roll values, so only wording moves.

## What was built

See U307: `src/brain/goalScore.ts`, `metrics.ts`, `ideas.ts`; `src/admin/data/simulation/sessionScore.ts` (scored moments, two-way log rows, desk totals, cost, wellness map, ideas adapter), `nextIteration.ts`; `src/admin/pages/SimulationScore.tsx`, `SimulationInfoTip.tsx`, `SimulationTabs.tsx`, `SimulationBoardPage.tsx`; generator `voices.mjs` (`INTENT_OF`, `ANSWERS`, `REALISM`) and `simulate.mjs`; brain readiness v10 (scores unchanged).

## Files and pages

Staging: Admin → Wellness model → Simulation Board: `?tab=results` (goal score and AI cost), `?tab=simulation` (two-way log, desk, goal line, cost ticker, wellness map, the AI's ideas per person), `?tab=data` (persona voice, metrics in the brain), `?tab=next` (expectations, plan, the AI's ideas overall).

## Goal, baseline, done when

- **Goal:** every moment and AI action visible with its score and cost; metrics defined once in the brain; the AI proposes its own next changes; persona replies answer what was asked.
- **Baseline:** U306: the person's moments only, ✓/✗, no score, no cost, three tabs, typed answers by mood.
- **Done when:** all of the above on the board, pure and tested, outcomes unchanged, `--check` byte-identical. Met.

## Results (Series B · Iteration 1, simulated)

Goal score all −24.53; 4 of 10 ahead of forecast (Arjun +6.17, Sofia +2.92, Tomás +0.14, Hana +0.05; Ken −11.04). AI cost $38.48 for 101 chapters built: $0.38 a chapter, $0.40 per played chapter, $19.24 per StateFlip (target $4.98, model $26.46), Maya $11.10 the most. The AI's ideas overall: mood fell after 7 check-ins (wellness reviewer), referral on small dips for 4 people (clinical lead), typed questions 13/42 answered, insights 5/44 seen. Tomás and Arjun: no idea (no repeated gap). Persona answers: 10 replies reworded to fit their question; 0 outcomes moved.

## Verified

Typecheck, lint, vitest (all), build, generator `--check` byte-identical; Playwright 1440×900 screenshots (each tab, the log during autoplay, a linked dot, the wellness map, the AI's ideas, two persona chats).

## Open questions

Whether a loop-feeds-decisions variant runs (labelled); the goal-score weights; who reviews the flagged ideas; pricing chat turns; Stage C scope (one proposal per iteration vs a control).

## Related

`docs/HANDOFF.md` §4.8, `docs/simulation/board/README.md` (persona voice, answers fit the question), A146 to A151 in `docs/briefs/EUGENE-CONTEXT.md`.
