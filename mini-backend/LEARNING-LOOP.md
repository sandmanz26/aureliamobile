# The learning loop

Practice stats → a bandit → personalisation → prediction. Each stage switches on only when there is enough real data,
starts in shadow (computed, logged, not acting), and is activated by a person. **Safety rules are never learned.**

## 1 · Data it needs

| Fact | From | Table | Used by |
| --- | --- | --- | --- |
| Which practice a chapter used, for which need family, at which plan stage | The offer (AI tool or virtual brain) | `chapters` (`practice_id`, `plan_id` → `family`, `number`) | Stages 1–4 |
| Before and after score (0–10), format | The Play card | `checkins` (`kind` before / after) | Stages 1–3 (the reward) |
| Next-morning sleep markers → sleep score | The morning check-in | `checkins` (`kind` morning) | Secondary outcome for sleep plans |
| Seconds heard, completed | The player | `chapters.listened_sec` | Stage 3 (length), stage 4 (drop-off) |
| Time of day played, days between chapters | Timestamps | `chapters.played_at`, `local_day` | Stages 3–4 |
| Which model version ranked the offer | The ranker | `chapters.bandit_version`, `bandit_state` | A/B and attribution |
| Returned the next day, stopped for good | Activity | `chapters`, `messages` | Stage 4 |

**Excluded from learning:** check-ins with a safety flag (they go to a human, not a model), chapters offered during a
pause (there are none by construction), the one-person test's data when the pilot starts (it is a rehearsal, kept apart
by `users.cohort`).

**Reward (stage 2):** after > before = success, after < before = failure, equal = neither (kept as a tie). The same
lead-only credit the pilot plan's loop uses. Ratings can be inflated by kindness; the morning sleep score and next-day
return are watched beside it, never optimised alone.

## 2 · Stages

| Stage | What | Minimum data before it may act | Acts on | Code |
| --- | --- | --- | --- | --- |
| **1 Practice stats per need** | n, successes, failures, ties, mean change, distinct people per (family, practice) | None to compute; **10 people and 20 check-ins on a practice** before its place in a ranking is read as a direction (the pilot plan: at 20 check-ins an 80 / 20 split is found about 80 % of the time) | Nothing: reports only | `learning/stats.ts` |
| **2 Bandit: pick while learning** | Thompson sampling over the allowed list, priors from evidence grades, posteriors from stage 1 | **10 people and 100 check-ins** overall (`STAGE_GATES`) → the nightly version becomes a `candidate`; a person activates it | The **order** of the allowed list (the first item is offered) | `learning/bandit.ts`, `job.ts` |
| **3 Personal fit** | Time of day, length (3–7 minutes), practice type per person, shrunk to the population (a person's own data counts more as it grows) | **30 people with 8 or more check-ins each** | Length and time suggestions; ranking within the allowed list | Not built (design only) |
| **4 Prediction** | Drop-off risk and best reminder time; a check of the simulation's forecasts | **100 people over 4 weeks or more** (after the pilot; app-store data) | Reminder timing; a gentler plan when drop-off risk is high. Never safety decisions | Not built |

A 30-person pilot can reach stage 2 and the edge of stage 3. Stage 4 needs the app store.

## 3 · Guardrails

1. **Never learned, always applied first:** the crisis route and the safety screen; the care line; the low-mood pause;
   one chapter a day; contraindications from health notes; the claims and output rules; age 18+. They run before the
   learner and the learner cannot see or change them.
2. **The bandit only reorders the brain's allowed list** (need family, minus contraindications, at most 12). An arm not
   in the list can never be returned (`thompsonRank`, tested).
3. **Priors written down before any data:** strong 3:2, moderate 2:2, emerging 1:1 (stronger evidence leads early, the
   coach rule). Changing them is a new version, never an edit.
4. **Shadow first.** Every nightly version is computed and logged; below the stage gate it is `shadow` and the ranker
   returns the brain's own order unchanged (tested).
5. **A person activates a version** (`model_versions.activated_by`); a machine never does.
6. **Automatic stop:** if, over the last 50 bandit-ranked chapters, the mean change is lower than the control arm's by
   more than 1 point, or safety events per chapter double, the ranker returns to the brain's order and a review item
   opens. (A rule to build with the stage-2 wiring in phase 3; not in this skeleton yet.)
7. **No learning on one person.** A practice's ranking needs the distinct-people threshold; a single person's results
   drive only their own stage-3 fit.
8. **Reproducible:** the same check-ins, priors, brain version and seed give the same version and the same draws
   (`seedOf(version, family, person, day)`; tested).

## 4 · A/B and versioning

- **Versions:** `model_versions` rows are never edited. `shadow` → `candidate` → `active` → `retired` or
  `rolled_back`; one `active` per kind (unique index). `parent_id` links each version to the one it replaced, so a
  rollback is one pointer move.
- **Attribution:** every chapter records the version that ranked it (`chapters.bandit_version`).
- **A/B for a pilot of 30:** a between-person split (15 against 15) cannot detect realistic differences. Use
  **within-person randomisation**: each chapter, the lead practice is either the brain's first choice (control) or the
  bandit's (treatment), by a seeded coin per person and day, recorded in `bandit_state` and on the chapter. This is the
  randomisation the pilot plan names as the only way to a causal comparison (its decision D5).
- **Pre-registration:** the reward, the arms, the stop rule and the read-out are written in a dated file before the
  first pilot chapter, like `docs/pilot/REAL-CHECKIN-PILOT.md`; no threshold moves after data arrives.
- **Prompt versions are versions too:** `PROMPT_VERSION` is logged on every AI call; a prompt change is compared on the
  eval set before it reaches a person.

## 5 · What it is not

- Not a medical model. It ranks self-guided practices the catalogue already allows.
- Not trained on conversation text. Only structured facts (ids, scores, times).
- Not learning safety. Safety changes go through the clinical lead (SAFETY-PRIVACY.md §5).

## 6 · How real data calibrates the personas and the simulation

The simulation is internally rigorous but externally unvalidated (the AI gap audit): it compares ideas under stated
assumptions. Real data turns those assumptions into measured ranges.

| Simulation assumption | Real measurement | How it updates |
| --- | --- | --- |
| **A-resp**: each simulated person's reaction to each lead practice (person × practice spread ≈ ±0.61 mood points, sd) | The spread of person × practice mean changes in the pilot | Replace the fixed spread with the measured one and its interval; a `source` and range per assumption in `ASSUMPTIONS.json` (gap audit row 9) |
| **A-use**: check-in completion, weekly stop chance, return rates | Completion per format (face, word, number), D1 / D7 / D28 return, stop days | Refit the personas' use parameters (`natural-use/*.json` for set v2's successors, never the frozen set v1 files) |
| Timing: when people play and answer | `played_at`, check-in delays | Refit the routine and delay distributions |
| Texting style (length mix, silence, taps) | Aggregated counts only: message lengths, share of taps and silences | Check the naturalness gate's human norms (§4.8 of the skill); **never copy a real person's words into a persona bank** |
| The coach comparison (virtual brain vs AI + brain) | The pilot's arm results | The simulated ranking is checked against the real one; disagreements are reported, not tuned away |

**The test:** fit the persona assumptions on pilot weeks 1–2 and predict weeks 3–4 (gap audit row 12), with a reality
arm (shuffled or reversed responses) to show the simulation can fail. Only after it predicts better than that arm may
it be described as predicting, and then only for motivated, invited people (DECISIONS.md D10).
