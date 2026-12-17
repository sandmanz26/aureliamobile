# The bad-state model (option B, U296, J402)

The business owner asked for bad states in the AI brain, and said sleep is
harder to flip than mental fog. Until U296 every plan was the sleep plan: 42
chapters, the flip at chapter 40, about 71 days, deloads at 7/14/21/28/35,
because `trajectory(BAD_SCORE)` was called with no speed for every StateFlip.

Code: `src/admin/data/badStates.ts` (profiles, calibration),
`src/admin/data/badStatePlan.ts` (the brain API), tests in
`src/admin/data/badStates.test.ts`. Admin view: Admin → Chapters → "Bad
states" (staging only, `RELEASES.badStates`).

## The model

1. **StateFlipProfile: difficulty and speed.** `speed` multiplies the one
   model's uplift per chapter. It is calibrated by a function
   (`calibrateSpeed`), not typed: the plan for a StateFlip aims at
   `medianChapters × (42 ÷ 34)`, sleep's plan length over sleep's cohort
   median, so sleep is the reference at speed exactly 1. Difficulty is read
   from that target: 35 chapters or more is harder, under 24 easier.
2. **BadStateProfile: severity and triggers.** Severity bands set the start
   score; triggers put one practice first in one layer and never change the
   length.
3. **The rule.** `start = band.start` (25 with no severity), `path =
   trajectory(start, { speed })`, the stage split from the existing 45 / 65
   cut-offs, a deload after every `DELOAD_AFTER` (6) build chapters. Non-sleep
   repetition plans now get the StateFlip's own `meanChance` instead of 0.5.
4. **Brain API.** `planForBadState({ flipId, severity, trigger })` in
   `src/brain` returns chapters, flip chapter, days, stage split, deloads,
   leads per layer, chance and `needsReview`.

### The default: no severity means start 25

The brief asked for moderate to be the default and for sleep's numbers to stay
42 / 40 / 71. Those two cannot both hold (sleep's moderate band starts at 40,
which gives 32 / 32 / 68). The brain keeps today's numbers when no severity is
passed: the start is `BAD_SCORE` (25), the calibration person every plan was
built for. Iteration 2 should pass `moderate` explicitly per persona.

## Before and after (start 25 unless a severity is given)

| StateFlip | Before (all) | No severity | Severe (25) | Moderate | Mild |
|---|---|---|---|---|---|
| Sleep SF-PHY-01 | 42 / 40 / 71 | 42 / 40 / 71 | 42 / 40 / 71 | 32 / 32 / 68 (start 40) | 16 / 16 / 41 (start 65) |
| Stress SF-EMO-11 | 42 / 40 / 71 | 23 / 23 / 43 | 23 / 23 / 43 | 19 / 18 / 40 (37) | 13 / 12 / 34 (55) |
| Anxiety SF-EMO-02 | 42 / 40 / 71 | 21 / 20 / 40 | 21 / 20 / 40 | 18 / 17 / 37 (37) | 12 / 11 / 33 (55) |
| Low mood SF-EMO-01 | 42 / 40 / 71 | 25 / 24 / 43 | 25 / 24 / 43 | 20 / 20 / 43 (37) | 14 / 13 / 36 (55) |
| Foggy head SF-MEN-04 (reference) | 42 / 40 / 71 | 22 / 22 / 43 | 22 / 22 / 43 | 18 / 17 / 36 (37) | 12 / 12 / 34 (55) |

Plan chapters / flip chapter on the repetition schedule / days at the
standard pace (6 days a week, 15 minutes).

| StateFlip | Speed | Difficulty | Cohort chapters p25 · median · p75 | Mean chance |
|---|---|---|---|---|
| Sleep | 1 | Harder | 20.3 · 34 · 44 | 0.488 |
| Stress | 1.778 | Easier | 13.5 · 19 · 26.5 | 0.540 |
| Anxiety | 1.923 | Easier | 12.5 · 17 · 22 | 0.539 |
| Low mood | 1.619 | Standard | 14 · 20 · 22.3 | 0.545 |
| Foggy head | 1.861 | Easier | 14 · 17.5 · 25 | 0.550 |

Sleep is slower than foggy head, as the business owner said.

## Real repo data vs assumption

**From the repo (computed from the 1,000 v4 personas):** `medianChapters`,
the p25 / p75 spread and `meanChance` per StateFlip (`flipNumbers`,
`flipChapterList`); sleep's plan length (42) and its repetition schedule;
sleep's severity cut-offs (`severityOf`: under 40 severe, 40–64 moderate,
65–84 mild).

**Assumptions (labelled `persona-cohort (assumption)` or `needsReview`):**

- that a StateFlip's plan should scale with its cohort median by sleep's ratio;
- the difficulty labels and their cut-offs (35 / 24 chapters);
- the bands outside sleep: severe 25, moderate 37, mild 55;
- every trigger and the lead it picks, sleep's included;
- the scale notes (PSS-10 for stress, GAD-7 for anxiety, PHQ-9 for low mood),
  text only, "assumption, needs clinical review".

The other ~120 StateFlips keep speed 1 (42 chapters) until signed off.

## Sleep's bands and severityOf

Sleep's bands start at the first score of each severityOf range (25 for
severe, 40, 65), so a person put in a band reads back into the same band.
That is why sleep's moderate starts at 40, not 37.

## Sign-off list (the business owner or a clinician)

1. Calibrating speed from the persona cohort median (and sleep as the reference).
2. The default when no severity is given (start 25) versus moderate.
3. Band starts outside sleep (25 / 37 / 55).
4. Triggers and their leads for sleep, stress, anxiety and low mood.
5. The scale mappings (PSS-10, GAD-7, PHQ-9).
6. Whether to calibrate the other ~120 StateFlips the same way.

## Iteration 1

`iteration1.json` is frozen and unchanged. The Simulation Board says it was
made with the previous brain model (all flips 40 chapters). The persona type
has an optional `badState` (`flipId`, `severity`, `trigger`) for iteration 2.
Iteration 2 has not been run.
