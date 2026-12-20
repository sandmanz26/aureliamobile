# J434 · Verdict rule version 3: judge on mood and retention from Iteration 7th

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner |
| **Kind** | Code (decision, pre-registration, rule, power check, board) |
| **Journal** | J434 in `docs/WORK-JOURNAL.md` |
| **Update** | U327 in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U327-a9ae6ac.patch` |

## Original request

Asked "Perubahan retensi seperti 5th dinilai dari apa mulai iterasi berikutnya?" (from the next iteration on, what is a
retention change like 5th judged on?), the product owner answered: **"Mood dan retensi"** (mood and retention).

## Interpretation and assumptions

- A **decision**, not a re-judgement: from Iteration 7th a change is judged on mood **and** retention. Iterations 1st
  to 6th keep the verdict of their own pre-registration (rule v2); nothing committed moves.
- **Two co-primaries** with family-wise error control (Holm), so adding retention does not double the chance of a false
  "Better".
- **Retention = chapters played per person** (one measure, chosen before any use). Rejected: "still active at the end"
  (a safety pause would count as retained, so more referrals would look like better retention; 0/1 per person) and
  "playing at day 14" (does not fit chapter-day journeys).
- **"Not worse"** is stricter than the claim: a gain on one co-primary must not be bought with the other. Mood carries a
  pre-specified non-inferiority margin (median change not below −0.05). Guards: end outcome, and safety pauses must not
  rise. Cost shown, not judged; goal score stays a diagnostic.
- A post-hoc line for 5th and 6th is shown **only** labelled "post hoc, for information, not the verdict".

## What was done

1. **Pre-registration, committed alone before any use** (`62faefb`):
   `docs/simulation/board/series-b/prereg/J434-rule-v3.{md,json}`: the decision, the measure and why, rule v3 exactly,
   applies from 7th, 5th and 6th not re-judged, the power-check design and its adoption rule, the seed floor.
2. **Rule v3** in `src/admin/data/simulation/verdict.ts`: `RULE3`, `judge3`, `ruleVersionFor`, `judgeFor`, `ruleOf`,
   `VERDICT_SUB3`, `POST_HOC_V3`; `iterationVerdict` judges each iteration by its own rule (1st to 6th: v2, unchanged)
   and adds `postHocV3` for 5th and 6th only. `RULE` and `judge` (v2) are untouched, so every generator is byte-identical.
3. **Power check** `docs/simulation/board/series-b/power/power3.mjs` → `power3.json`, `src/.../seriesB-power3.json`
   (400 fresh seeds `pwv3-001 … pwv3-400`, 2,000 resamples, hooks inert on every seed, every arm paired).
4. **Audit**: `audit.mjs` re-implements rule v3 from the pre-registration (`myJudge3`) and checks constants, that 1st
   to 6th stay on v2, the post-hoc lines, six hand-made cases, the power adoption, arms and seeds, and the
   pre-registration order: 231 of 231 (was 218). `page-probe.mjs` checks the post-hoc line and the v3 power table.
5. **Board**: verdict ⓘ names its rule version, says the rule changes from 7th and (5th, 6th) gives the post-hoc v3
   checks; a visible "Post hoc · for information, not the verdict" line under 5th's and 6th's verdict; Loop & math →
   "From Iteration 7th: mood and retention (rule v3)" with the rule and its power table; Next tab (after 6th) "How we'll
   know" reads rule v3 and its seed floor, plan items "Decided: … rule v3" and "Decide: safety pauses as a count or a
   rate"; trend card ⓘ and its chapters-played tip say the rule changes from 7th (pills for 2nd to 6th unchanged).
6. **Registry**: `assumptions/registry.mjs` → `ASSUMPTIONS.json` gains a `decisions` list with `D-rule-v3` (the product
   owner's decision, values read from the code; the audit fails on drift).
7. **Pilot**: `docs/pilot/REAL-CHECKIN-PILOT.md` §5 notes retention as a co-primary, what the pilot already counts and
   what it cannot (window, why a journey ended, no comparison arm): decision D6, not built; a dated amendment, no
   threshold changed.
8. Tests: `verdict.test.ts` (8 new for rule v3), `trend.test.ts` (typing), `validity.ts` (231, page 256).

## Files and pages touched

- New: `docs/simulation/board/series-b/prereg/J434-rule-v3.md`, `J434-rule-v3.json`; `power/power3.mjs`,
  `power/power3.json`; `src/admin/data/simulation/seriesB-power3.json`.
- Changed: `src/admin/data/simulation/verdict.ts`, `verdict.test.ts`, `power.ts`, `trend.ts`, `trend.test.ts`,
  `nextIteration.ts`, `validity.ts`; `src/admin/pages/SimulationVerdict.tsx`, `SimulationLearning.tsx`,
  `SimulationScore.tsx`, `SimulationTrend.tsx`; `docs/simulation/board/series-b/audit/audit.mjs`, `audit.json`,
  `page-probe.mjs`, `VALIDITY-AUDIT.md`; `assumptions/registry.mjs`, `ASSUMPTIONS.json`; `docs/pilot/REAL-CHECKIN-PILOT.md`.
- Pages: Admin → Simulation Board (`/admin/simulation`): Results (verdict), Next iteration, Loop & math, the header trend.

## Staging location

`/admin/simulation` on staging (`web_app` = `admin_cms`). Admin only; not on `web_prod`, `mobile_app` or `storybook`.

## Goal, baseline and "done when"

- **Goal:** from 7th, a change like 5th's is judged on mood and retention, written down before it is used, without
  touching any earlier verdict.
- **Baseline:** rule v2: mood per person decides, chapters played only guards (5th: more played, Not better).
- **Done when:** rule v3 is pre-registered alone, implemented, independently re-implemented in the audit, power-checked
  on fresh seeds with its seed count chosen by the pre-stated rule, and explained on the board with every committed
  verdict for 1st to 6th unchanged. Met; the power check labels the rule underpowered (below).

## Rule v3, exactly

Paired by seed, new − previous, one reality, two-sided exact sign test (ties dropped), α = 0.05.

- **Co-primaries** (Holm across the two): mood per person (as v2); retention = chapters played per person.
- **Clearly better**: more seeds better, median Δ > 0, Holm-adjusted p < 0.05. **Clearly worse**: the mirror.
- **Held (not worse)**: mood unless worse in more seeds with an *unadjusted* p < 0.05, or its median Δ < −0.05;
  retention unless worse in more seeds with an unadjusted p < 0.05.
- **Guards** (Holm across the two): end outcome (StateFlip 2, stopped 1, pause 0); safety pauses must not rise.
- **Better**: a co-primary clearly better, the other held, no guard worse. **Mixed**: a co-primary clearly better but
  the other not held or a guard worse. **Worse**: neither clearly better, and one clearly worse or a guard worse.
  **Same**: every seed's Δ is 0 on all four. **Not better**: anything else.
- Diagnostics, never judged: goal score, uplift sums, StateFlips and stops one by one, Brier, picks, cost.

## Results and numbers

**Power check** (A-resp, J430's base; better rate over 2,000 resamples of 400 fresh seeds):

| Arm (bar) | 20 | 30 | 40 | 50 | 60 | 80 | 100 | 200 | Median effect (mood · played) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| null, A/A (≤ 5%, flagged ≤ 10%) | 1.2% (2.2%) | 1.7% (3.7%) | 1.0% (5.1%) | 1.3% (3.9%) | 1.3% (3.7%) | 1.7% (4.5%) | 1.6% (5.9%) | 1.9% (7.9%) | −0.013 · 0 |
| ret0.1, like 5th (≥ 80%) | **73%** | 50% | 28% | 15% | 8% | 1% | <1% | 0% | 0 · +2 |
| ret0.2 (reported) | 34% | 11% | 2% | 1% | 0% | 0% | 0% | 0% | 0 · +11 |
| mood0.1 (reported) | >99% | 100% | >99% | 100% | >99% | >99% | >99% | 100% | +0.162 · +1 |
| mood0.25 (≥ 80%) | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 100% | +0.394 · +8 |
| ret0.2 + mood −0.1 (≤ 5%) | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | −0.152 · +8 |
| ret0.3 + mood −0.25 (≤ 5%) | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | −0.39 · +7 |

(The exact effects and every rate per check are in `power3.json`.)

- **Adopted: 200 seeds, labelled underpowered**, as the pre-registered rule says when no count up to 100 (or 200)
  qualifies. The one bar missed is ret0.1 ≥ 80%: retention itself is seen (clearly better in 85% at 20 seeds, 93% at 60),
  but **the safety-pause guard counts pauses, and pauses rise when more people keep playing** (people who stay meet the
  referral rule more often), so the guard holds back 12% of the 5th-like gains at 20 seeds, 67% at 40 and 99% at 80.
  With more seeds the rule calls such a gain Mixed. The no-change null stays at 1–2% better, mood gains are found, and a
  retention gain bought with worse mood is never called better (mood not held in 100%).
- **Exploratory, not pre-registered** (same 400 seeds, my own re-implementation): if the guard read pauses as a rate per
  chapter played, the 5th-like gain would be called better in about 84% at 20 seeds and 92% at 60, with the null and
  both harm arms unchanged. Recorded as an open decision (O81); nothing amended.

**Post hoc, for information, not the verdict** (rule v3 as pre-registered, the committed seed rows, no tuning; rule v3
was designed after these results were seen):

| Iteration | Official verdict (rule v2) | Rule v3 would say | Mood b/w | Retention b/w | End b/w | More pauses b/w |
| --- | --- | --- | --- | --- | --- | --- |
| 5th vs 3rd, our rules | Not better | **Better** | 7 / 6 (p 1) | 13 / 0 (Holm p < 0.001) | 7 / 2 | 0 / 3 (p 0.25) |
| 5th, + A-resp | Not better | Better | 5 / 9 | 14 / 0 | 5 / 3 | 1 / 4 |
| 6th vs 5th, our rules | Not better | Not better | 1 / 2 | 2 / 1 | 1 / 0 | 1 / 0 |
| 6th, + A-resp | Same | Same | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 221 files, 1,559 passed, 1 skipped before the records (the three records tests pass once the records land; new: 8 rule v3 tests in `verdict.test.ts`). `npm run build`: pass.
- Every generator `--check` byte-identical: engine, registry, Iterations 1st to 6th, power, learner, the 5th and 6th
  mechanism power checks, rule v3's power check, the naturalness gate, the old board's Iteration 2; `audit.mjs --check`
  231 of 231, identical to `audit.json`.
- Page probe against the dev server: 256 of 256 page numbers match the data (was 200; the post-hoc line on every
  iteration and rule v3's power table added).
- Browser: 1440 and 375, scroll width equals the viewport on Loop & math, 5th's Results and 6th's Next tab. Screenshots
  of the rule explanation kept outside the repository.

## Commits

- `62faefb` the pre-registration, alone, before any use.
- `a9ae6ac` rule v3, power check, audit, board, registry, pilot note.
- The records commit that follows (this file, journal, update log, change log, HANDOFF, AI-KNOWLEDGE, patch).

## Open questions

- **O81 · Safety pauses as a count or a rate** (product owner + clinical lead): keep the count (a retention change that
  brings more pauses is Mixed) or amend to a rate per chapter played, with a fresh power check, pre-registered before
  7th. Until decided, rule v3 stands as pre-registered and is labelled underpowered (seed floor 200).
- **O82 · Pilot retention (D6)**: the window (for example chapters played in the first 21 days after consent) and
  whether to log a chapter offered and missed and a plan paused for safety. Not built.
- Iteration 7th was not run.

## Related

- `docs/simulation/board/series-b/prereg/J434-rule-v3.md`; `J430-iteration4-rerun.md` (rule v2);
  `docs/requests/J431-iteration5-way-back.md`, `J432-iteration6-life-event-in-view.md`, `J433-simulator-header-trend.md`;
  `docs/pilot/REAL-CHECKIN-PILOT.md`.
