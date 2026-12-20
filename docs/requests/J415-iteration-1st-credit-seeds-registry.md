# J415 · Simulation Board: lead-only AKP credit, 20 seeds, extensible iterations, "Iteration 1st", the business owner's asks audited

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner (points 1, 3, 4), relaying and auditing the business owner's asks (point 2) |
| **Kind** | Code (admin, staging) |
| **Journal** | J415 in `docs/WORK-JOURNAL.md` |
| **Update** | U309 in `docs/UPDATE-LOG.md` |

## Original request

(Product owner, paraphrased from the chat, in Indonesian.) 1. Fix the per-score (per-AKP) scoring. 2. Add what the
business owner asked in the earlier screenshots. 3. When a new iteration adds a new value, it must be possible to add it
too. 4. Rename "Iteration B" to "Iteration 1st".

Read as: (1) a chapter's ± score was split equally over every AKP in it and mixed the practice with replies, taps and
plays, so the learned picks were no better than random (30% vs 33%): credit the lead AKP only with the outcomes that
follow it, keep minus heavy / plus light, give supporting AKPs no or a small labelled share, and run many seeds
(about 20) with a median and a band, keeping the committed single-seed run reproducible; report honestly whether the
picks now beat random and whether the variant beats the control. (2) Audit the business owner's recent asks
(A145–A158 and the list below), mark each built / partly / missing, and build what is missing or partial. (3) An
iteration registry that declares its values, sections, metrics and modules; the board renders from it; older
iterations show "not measured in this iteration". (4) "Series B · Iteration 1" shown as "Iteration 1st" everywhere a
person reads it.

## Interpretation and assumptions

- **Credit (the only rule change):** the lead AKP of chapter *n* gets the mood part of its own check-in (mood change vs
  the forecast, capped ±3) and the lead of the last chapter played before *n* gets the play part of chapter *n*'s play
  moment (3 × (played − forecast)). These are the two outcomes a practice can plausibly move, and they are what the
  product owner named. Supporting AKPs (voice, music, image, tweaks, experiments tried) get `SUPPORT_SHARE` = 0.25 of
  the same points (ASSUMPTION, set before looking). Replies, taps and change-sheet moments teach only the agents. Minus
  × 2, plus × 1, 2 points = one observation, Beta(2, 2): unchanged.
- The credit reads the same two channels the assumed response moves (mood, next play). That is the product owner's
  rule, not tuning; it is stated on the board's Limits card.
- **Seeds:** a seed re-draws every roll (replies, plays, the assumed response table, Thompson draws); people, plans,
  playbook, data sources and rules stay. 20 seeds: `iter1` (committed) then `seed-02` … `seed-20`. Per seed: the run
  as committed, the null check (must be identical or the generator throws), control, variant (lead only), variant
  (equal split, U308's rule). Band = 10–90% by nearest rank; "better in k of 20" with a two-sided sign test.
- **Names:** labels only. Id `series-b-iteration-1`, folder `series-b/iteration1/` and `seriesB-iteration1*.json` stay;
  strings inside the committed JSON pass through `displayRunName` so `sim.json` stays byte-identical. The next one is
  "Iteration 2nd". Historical records (journal, update log, old request files) keep the name they were written with.
- **Pages show no file paths** (standing rule): the new admin page links to the board instead; paths live in the doc.
- Brain readiness: reviewed; v12 recorded with no score change (see Results).

## The audit: the business owner's asks (built / partly / missing → now)

| # | Ask | Before J415 | Now (U309) |
| --- | --- | --- | --- |
| A145 | Log prediction vs actual; an Analysis function that checks its own work | built (U306) | built |
| A146 / list | Real-time two-way log, ± per action in red / green | built (U307) | built |
| list | Scores the AI gets on its insights and uplifts | partly: AI rows score 0 by design, nothing shown for what followed | **built:** each AI insight / uplift row shows "then ±x" (the person's next 3 moments, once the log reaches them) and the log header averages them per kind; still 0 credit to the AI (association, not cause) |
| A147 | AI cost per chapter | built (U307) | built |
| list | Compute cost ticker over chapters | built (U307: cost on each chapter row + "AI cost so far") | built |
| A148 | Metrics inside the AI brain | built (U307) | built, and each iteration now declares which metrics it measures |
| A149 / list | Per-session wellness map composed by the log | partly: followed the log's chapter, not its rows | **built:** composed row by row: a block appears when the log reaches that chapter's play, a check-in counts when its row is shown, points only from rows shown; "composed by the log · n of N moments"; the block the log is on is ringed |
| A150 / list | AI agents closing gaps with better reasoning plans and ideas | partly: ideas with a change, no owner or plan | **built:** every idea is handed to the agent that owns the decision as a reasoning plan (now → next, watch, test, review gate), `reasoningPlan` in `src/brain/ideas.ts`, on each idea card |
| A151 | Second head: multi-seed variance, ablations | partly (multi-seed not built) | **multi-seed built (20 seeds, bands)**; ablations still not built |
| A152 / list | Weights for all AKPs and agents, minus heavy | built (U308), weak credit | **credit fixed:** lead-only |
| A153 / list | Ranks; agents choose by rank with exploration | built (U308) | built (ranking now from lead-only credit) |
| A154 / list | Causal network of AKPs | built (U308) | built |
| A155 / list | Pipelined evaluation loop | built (U308) | built (credit step added to the diagram) |
| A156 / list | Use the existing AI-brain math models | built (U308) | built (new math card 3b: credit) |
| A157 / list | Causal intelligence velocity and density | built (U308) | built |
| A158 / list | Uplift value per compute | built (U308) | built (also per seed in the bands) |
| list | Inform it about our causal AI and AKPs via admin and documentation | partly: Loop & math tab only | **built:** Admin → Wellness model → **Causal AI & AKPs** (`/admin/causal-ai`, staging: the words, the chain, the loop with lead-only credit, what we can and cannot say, live numbers, links to the board) and `docs/simulation/causal-ai-and-akps.md` |

Still open: ablations; the harness (later, A145); Stage C (one reviewed idea per iteration against a control).

## What was built

U309 (staging, admin): `learningLoop.ts` (`leadCredit`, `CreditRule`, `SUPPORT_SHARE`, `Learner(rule)`,
`learnRun(personas, rule)`); `learning.ts` (`ArmMeasures`, `SeedRow`, `quantile`, `median`, `seedBand`, `signTest`,
`paired`, `beatsRandom`; `loadVariant` moved to the registry); generator `SEED` variable, `measure`, `multiSeed`
(20 seeds, null check per seed), `variantEqual`, `credit` in `variant.json`; `SimulationSeeds.tsx` (Many seeds, Credit
rule before → after); iteration registry in `simulation.ts` (`SimTab`, `TAB_ORDER`, `MODULES`, `IterationEntry.modules
/ metrics / values / variant`, `boardTabs`, `hasModule`, `tabMeasured`, `displayRunName`), `iterationValues.ts`
(`VALUES`, `valuesOnBoard`), `SimulationRegistry.tsx` (`IterationScope`, `Mod`, `NotMeasured`, `IterationValues`,
`MetricMark`); the board's tabs and sections render through it; Results opens with the iteration values strip.
Audit gaps: `sessionMap(…, shown)` + live caption and ring; `LogRow.follow`, `FOLLOW_N`, `followSummary` + "then ±x"
and the chips; `reasoningPlan` + its row on every idea; `CausalAiPage.tsx` (`RELEASES.causalAiDoc`, route, menu) and the
doc. Rename in labels, headings, the picker, the Next-iteration plan ("Iteration 2nd"), the source-impact chip and the
menu hint. Brain readiness v12. Tests: `learning.test.ts` (lead credit, equal split reproduces U308, seeds),
`iterationRegistry.test.ts`, `sessionScore.test.ts` (map by rows, what followed), `ideas.test.ts` (reasoning plans),
`CausalAiPage.test.tsx`, `SimulationBoardPage.test.tsx` (seeds and credit, a probe iteration plugged in).

## Files and pages

Staging: Admin → Wellness model → Simulation Board (`/admin/simulation`): picker "Iteration 1st"; Results (iteration
values); Simulation (log "then ±x" and chips, wellness map composed by the log, reasoning plans); Learning (honest read
over 20 seeds, Many seeds, Credit rule before → after, variant vs control · seed iter1); Data used (metrics marked
when not measured); Loop & math (card 3b). Admin → Wellness model → Causal AI & AKPs (`/admin/causal-ai`).
Docs: `docs/simulation/board/README.md` (credit, seeds, **how to add an iteration**), `series-b/iteration1/README.md`
(the 20-seed table), `docs/simulation/causal-ai-and-akps.md`.

## Goal, baseline, done when

- **Goal:** a credit signal that is about the practice; a range instead of one number; every audited ask built or
  marked; new iterations plug in; the run named "Iteration 1st".
- **Baseline:** U308: equal split, one seed, picks 30% vs 33% random; tabs and sections hard-wired; "Series B · Iteration 1".
- **Done when:** lead-only credit with the old rule kept for comparison; 20 seeds with bands and an honest read; the
  registry drives tabs, sections, values and metrics with "not measured" for older iterations; the audit checklist in
  this file and HANDOFF; tests and `--check` green. Met.

## Results (simulated, honest, not tuned)

**Seed iter1 (committed), lead-only credit:** variant 3 / 3 / 4 (StateFlip / pause / stopped) vs control 4 / 2 / 4
(U308 equal split: 2 / 4 / 4); played 91 vs 121; goal +13.14 vs +9.13; mood uplift 48 vs 81; cost $36.95 vs $49.27;
picks best 36% vs random 32% (U308: 30% vs 33%), 95 choices, 46 explored, 69 differ from the playbook.

**20 seeds (median, 10–90% band):**

| Measure | Control | Variant · lead only | Variant · equal split | Variant vs control |
| --- | --- | --- | --- | --- |
| StateFlips | 2 (1…4) | 3 (1…5) | 2.5 (1…5) | better 8, worse 5, same 7 · p 0.58 |
| Mood uplift | 46.5 (34…71) | 65 (42…79) | 59.5 (30…80) | 15 / 4 · p 0.019 |
| Goal score | −13.2 | −10.2 | −10.6 | 14 / 6 · p 0.12 |
| AI cost | $41.61 | $43.12 | $44.44 | 9 / 11 · p 0.82 |
| Uplift per $ | 1.22 | 1.35 | 1.44 | 15 / 5 · p 0.041 |
| Picked the best AKP | – | 40% (30…50%) | 39% (28…53%) | random 32%: lead only beats random in **17 of 20** (p 0.003); equal split 14 of 20 |
| Response of picks | – | +0.05 | +0.08 | lead only vs equal split 10 / 10 · p 1 |

- **Do picks beat random now?** Yes across seeds (17 of 20), at a small margin (40% vs 32%).
- **Does the variant beat the control?** On mood uplift and uplift per $ (15 of 20 seeds), not clearly on StateFlips,
  goal score or cost. In the committed seed it does worse than the control on uplift (48 vs 81).
- **Did the credit change help?** Not clearly: against the equal split, better picks in 10 seeds and worse in 10. U308's
  single-seed "no better than random" was mostly that seed (equal split already beat random in 14 of 20).
- Everything re-finds our own planted response; nothing shows a practice helps anyone.
- **Committed run with lead-only credit:** AKPs Calmness 0.58 (n 9), Paradoxical intention for sleep 0.54 (n 9),
  Progressive Relaxation 0.53 (n 2), Slow drift motion 0.53 (n 2), Relaxation Routines 0.50 (n 6) (equal split was
  Relaxation Routines 0.74 first); agents unchanged (Front coach 0.53, AKP & Lego 0.45, State & Context 0.32, Flip
  Evaluator 0.29, Arc & Pacing 0.29). Weights move 0.019 → 0.014 per chapter (was 0.052 → 0.035), top 3 fixed from step
  100 of 101. Goal velocity −0.17, uplift 0.146 per interaction, 1.48 per $ (unchanged: they do not read the weights).
- Brain readiness v12 recorded, no score change (thinking 96, production 2, quality 79). U308 kept the learning
  judgement at 94 "until a run shows the weights find the better practice"; across seeds they now do, but only a
  response we planted, so it stays 94 until the product owner decides whether that counts.

## Verification

Typecheck, lint, `npx vitest run --maxWorkers=2` (full, after the last change: 203 files, 1,373 passed, 1 skipped), build, generator `--check`
byte-identical for `seriesB-iteration1.json` (unchanged by this update) and `seriesB-iteration1-variant.json`;
Playwright 1440×900 on a local dev server: picker and Results with the new name, Learning with the 20-seed bands, credit
before → after, the log with "then ±x" and the wellness map composed by the log, reasoning plans, the Causal AI & AKPs
page, Data used metrics. Screenshots kept outside the repo.

## Commits

`abc427b` (code, docs, data), then the records commit.

## Open questions

- Does a planted signal found across seeds count toward the learning judgement (readiness), or only real data? (product owner)
- `SUPPORT_SHARE` 0.25 and the 3-moment "what followed" window are assumptions; keep or change before the next run?
- Ablations (A151) and Stage C are still not built; the harness is later.

## Related documents

`docs/simulation/board/README.md`, `docs/simulation/board/series-b/iteration1/README.md`,
`docs/simulation/causal-ai-and-akps.md`, HANDOFF §4.8, `docs/requests/J414-simulation-learned-weights-variant.md`.
