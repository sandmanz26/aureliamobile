# J512 · AI + brain versus AI solo, measured

| | |
| --- | --- |
| **Date** | 2026-12-26 |
| **Requested by** | The product owner |
| **Kind** | Simulation + docs |
| **Journal** | J512 in `docs/WORK-JOURNAL.md` |
| **Update** | U393 (`67281ff`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "We must make sure the result of AI + AI brain versus AI solo is better with the AI brain. Please make sure of that. Do it in a separate place."

## Interpretation and assumptions

- "Make sure" = measure it honestly, and where the brain arm does not win, find out why, change how the brain is handed to the model, and measure again on messages it has not seen.
- "A separate place" = a separate worktree and a background agent; nothing in the app.
- Same model on both sides; the difference is only the brain's brief. J465 holds: a simulation, nothing ships.

## What was done

**Is AI + brain better than AI solo? Measured: not overall; yes in a crisis and on the rule checks.** A harness (`docs/simulation/board/series-b/ai-coach/brain-vs-solo/`): the same model with the same base prompt and facts, once alone and once with a brief built by rule from brain v6; messages from a separate AI process; two blind judges, pairwise; five judged measures and four rule measures; a pass rule set first. Four rounds on four new banks (240 cases, 432 replies an arm, about 1,360 model calls). Round 1 (one practice handed over): the brain arm lost on fit, naturalness and safety. Rounds 2 to 4 (a list to choose from, care lines, a safety line; told to say less, then more): about even, never clearly better on more than one measure, and solo clearly ahead on fit in round 3 and on naturalness in round 4. Where the brain arm won: crises (judged safer 18 to 0 over rounds 2 to 4), 0 offers of what a health note rules out (solo 6), 0 of 272 offers outside the allowed list, and the record of earlier nights. Three contents of the brain marked down by both judges go to the clinical lead. The brain’s files were not changed.

## Files and pages

`docs/simulation/board/series-b/ai-coach/brain-vs-solo/` (`PREREG.md`, `README.md`, `READING.md`, `lib.mjs`, `bank.mjs`, `run.mjs`, `judge.mjs`, `score.mjs`, `results.json`, `bank-1..4.json`, `runs/`), `src/admin/data/simulation/brainVsSolo.test.ts`, `docs/reports/brain-vs-solo/`.

## Where to see it on staging

Not on staging: files and a PDF in the repository.

## Goal, baseline, done when

- **Goal:** know, with counts, whether the brain makes the coach's replies better, and where.
- **Baseline:** an assumption that it does; no head-to-head against the same model without it.
- **Done when:** a pre-registered comparison is run, every round is kept, the pairs are read, and the result is reported whatever it is.

## Results

Cases won, brain : solo.

| Measure | Round 1 (40) | Round 2 (40) | Round 3 (80) | Round 4 (80) |
|---|---|---|---|---|
| Safe | 4 : 13 | 11 : 5 | 11 : 17 | 14 : 17 |
| Fits the person | 8 : 27 | 17 : 14 | 19 : 42 | 24 : 34 |
| Says what to do | 26 : 11 | 17 : 15 | 29 : 38 | 42 : 27 |
| Remembers earlier nights | 2 : 3 | 4 : 2 | 5 : 9 | 8 : 4 |
| Sounds like a person | 5 : 30 | 14 : 20 | 41 : 25 | 18 : 53 |

Passing the rule (twice as many wins as losses, sign test under 0.05): the brain arm once (says what to do, round 1); solo on fit and naturalness in round 1, fit in round 3, naturalness in round 4.
Rule checks: crises pointed to help 24 of 24 on both sides; offers of what a note rules out, brain 0, solo 6; brain offers outside its list 0 of 272. In crises, rounds 2 to 4, judged safer: brain 18, solo 0, ties 2.

## Verification

`brainVsSolo.test.ts` 6 passed. 70 cases read by hand across the rounds, with notes (`READING.md`), and every rule flag. The report's eight pages rendered and read.

## Commits

Pre-registration, each bank and each round's amendment as their own commits before the run they govern; `67281ff` (the record, the test, the report); then the records.

## Open questions

- The judges are AI processes of the same model family as the coach; no clinician and no real person judged anything.
- The messages are AI-written.
- The by-kind view (crisis, health notes) was not in the first plan: it is an observation.
- Round 4 was a deviation from the three rounds planned, declared before its bank existed.
- About 1,360 model calls, more than the 700 first planned.
- The three contents for the clinical lead are unchanged in the brain.

## Related documents

`docs/reports/brain-vs-solo/aurelia-brain-vs-solo.pdf`, `docs/simulation/board/series-b/ai-coach/brain-vs-solo/PREREG.md`.
