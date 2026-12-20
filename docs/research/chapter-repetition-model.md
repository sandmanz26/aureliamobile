# Chapter repetition model: the dose of practice, from training

> **Modelled on staging (A76, U252, J341, 10 Dec 2026).** The model is `src/admin/data/chapterRepetition.ts` (pure, tested in `chapterRepetition.test.ts`), shown on Admin → Chapters → Repetition (flag `RELEASES.chapterRepetition`, staging only). It is **not** the live plan: `chapters.ts` (the linear chapter time model) is unchanged, and the Coach Planner shows the repetition forecast beside its own. Sections 1–7 are the research of the first draft (J244, 4 Dec), extended; "The model" below is what was built from it.

*J244, 4 Dec 2026. The business owner: "Chapter model needs mechanics for existing training process models.. like fitness world, martial arts or sport world. The repetitions - amounts of doing something for getting effect. Pls research this into this chapter model." Brief: `docs/briefs/2026-12-04-chapter-reps-business-dimensions.md`.*

A chapter is a dose of practice. Every field that trains people already answers four questions: **how many times** to do it, **how far apart**, **when to rest**, and **how to step it up**. This page collects their answers, says what each means for listening to chapters, and ends with a recommended rule set for Aurelia (not applied yet).

Plain-English summaries; the numbers are from the sources linked. Where a source is weaker than its reputation, it says so.

## 1. Fitness: progressive overload, periodisation, deload, minimum dose

- **Progressive overload.** Load rises step by step from what the body can do now. You do not start a beginner at the target.
- **Periodisation.** Training is planned in nested blocks: a *macrocycle* (months to a year), *mesocycles* (blocks of a few weeks) and *microcycles* (usually a week). A common block is three harder weeks then one easier week.
- **Deload.** A planned lighter period (less volume, intensity or frequency) at the end of a block, to limit fatigue. Evans (2019) describes deload weeks at the end of each mesocycle and argues long loading without variation leads to fatigue and stagnation ([Frontiers in Physiology](https://www.frontiersin.org/articles/10.3389/fphys.2019.00013/full)). A 2025 practical review defines the deload the same way ([Strength & Conditioning Journal / NSCA](https://www.nsca.com/globalassets/certification/rscc/2026-renewal/scj--practical-guide-to-deloading.pdf)). The one trial of a full week off (Coleman et al. 2024) found no loss in muscle size and a small loss in lower-body strength ([PeerJ](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10809978/)): a lighter week is safe, a full stop is not free. **No trial tests 3:1 against other ratios**; 3:1 is convention.
- **Minimum effective dose.** Strength can be *kept* for up to 32 weeks with one session a week if intensity stays up (Spiering et al. 2021, [J Strength Cond Res](https://pubmed.ncbi.nlm.nih.gov/33629972)). Keeping needs far less than building.

**For chapters:** ramp in during week 1; build for three weeks, then an easier week; once good is reached, a small maintenance dose keeps it (a later product question, not in this model).

## 2. Martial arts: kata repetition, grading intervals

- **Kata.** Karate organisations put a number on it: about 1,000 correct repetitions to master a kata ([NKKF](https://www.nkkf.org/blogs/49-top-secrets-to-practice-great-karate-kata)); "500 is a start, 5,000 to begin to understand" ([Shotokan Karate of America](https://kc.ska.org/members/technique/kata)). These are tradition, not measurement.
- **Grading intervals.** British Judo allows one kyu grade a month at the bottom and one every three months from 4th kyu up ([Kyu syllabus, Jan 2025](https://britishjudo.org.uk/wp-content/uploads/2025/02/Kyu-Syllabus-January-2025.pdf)), and notes someone training four times a week may progress quicker than once a week.

**For chapters:** a skill is heard more than once, and a step (X, Y, Z) is a grading that takes weeks, not days. Thousands of repetitions are for mastery of a physical form; a chapter is a guided practice, so the useful lesson is *time in grade*, not the count.

## 3. Sport and motor learning: deliberate practice, blocked vs varied, 10,000 hours

- **Deliberate practice** (Ericsson, Krampe & Tesch-Römer 1993, [Psychological Review](https://doi.org/10.1037/0033-295X.100.3.363)): effortful practice aimed at a specific weakness, with feedback, at the edge of current ability, limited to about an hour at a time by fatigue. For chapters: each chapter aims at one practice (its lead AKP), the check-in is the feedback, and the difficulty steps up as the score rises.

- **The 10,000-hour rule is a myth as a rule.** In a meta-analysis deliberate practice explained 18% of the difference in sport performance and 1% among elite athletes (Macnamara et al. 2014, [Psychological Science](https://www.psychologicalscience.org/journals/psychological-science/0956797614535810/); 2016 sports follow-up, [Purdue PDF](https://hhs.purdue.edu/skill-learning-and-performance-lab/wp-content/uploads/sites/43/2024/08/macnamara-et-al-2016-the-relationship-between-deliberate-practice-and-performance-in-sports-a-meta-analysis.pdf)). Practice matters; a fixed number of hours does not.
- **Blocked vs varied practice (contextual interference).** Practising tasks mixed together feels worse during practice but is remembered and transferred better than one task in a block (Shea & Morgan 1979, [PDF](https://www.gwern.net/doc/psychology/spaced-repetition/1979-shea.pdf)). Replicated often, not always.

**For chapters:** a re-listen should come *between other chapters*, not straight after itself; and no fixed number of hours should be promised.

## 4. Spacing: spaced repetition

- Spread-out practice beats massed practice for keeping what was learnt; a review of 400+ papers (Cepeda et al. 2006, [Psychological Bulletin](https://pubmed.ncbi.nlm.nih.gov/16719566/)). Longer gaps help longer retention (Cepeda et al. 2008, "temporal ridgeline"). A 2025 classroom meta-analysis: d = 0.54.

**For chapters:** the second listen of a skill the next day, the third a few days later (expanding gaps).

## 5. Habit formation

- Lally et al. 2010 ([European Journal of Social Psychology, doi 10.1002/ejsp.674](https://doi.org/10.1002/ejsp.674); [UCL summary](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)): one daily behaviour, same context, 82 people. Time to reach most automaticity: **66 days on average, from 18 to 254** (the top is extrapolated). **Missing one day did not matter**; being very inconsistent did. Often quoted as a median; the paper's summaries call it an average.

**For chapters:** a habit chapter is heard again the next day in the same slot; a rest day a week does not undo a habit; a full StateFlip of about 9–11 weeks fits the habit evidence, a 21-day or 10-day plan does not.

## 6. Meditation: MBSR dose

- MBSR asks for **45 minutes a day of formal practice, 6 days a week, for 8 weeks**. People actually do about 64% of it, about 30 minutes a day, 6 days a week; more home practice goes with slightly better outcomes, r ≈ .26 (Parsons et al. 2017, [meta-analysis, 43 studies](https://pmc.ncbi.nlm.nih.gov/articles/PMC5501725)). A larger review found no robust dose-response for distress (Strohmaier 2020, 203 RCTs, cited in [a 2022 Mindfulness paper](https://link.springer.com/article/10.1007/s12671-022-01977-6)).

**For chapters:** 6 practice days a week, 1 rest; the default 15 minutes a day is about half of what MBSR participants really do, a fair start for an app; more minutes do not buy proportionally more effect.

## 7. Sleep: CBT-I session counts

- CBT-I is usually 4–8 sessions over 4–8 weeks ([Cleveland Clinic](https://my.clevelandclinic.org/health/treatments/cognitive-behavioral-therapy-insomnia)). In a dose trial (1, 2, 4 or 8 sessions over 8 weeks) **4 sessions two weeks apart** gave the most clinically significant improvement (58% vs 44% for 1, 22% for 2, 35% for 8); 1 session did about as well as 4 on sleep diaries (Edinger et al. 2007, Sleep; [Duke record](https://scholars.duke.edu/publication/703428)).

**For chapters:** more is not always better; spaced sessions over about 8 weeks is the clinical shape of a sleep change. A single well-aimed dose already moves mood (mood chapters: 1 listen).

## What each model implies, side by side

| Model | Repeats | Spacing | Rest | Step-up | For a chapter |
| --- | --- | --- | --- | --- | --- |
| Fitness (periodisation) | sets × sessions | 48 h between hard sessions | rest days; deload every 4th week | progressive overload | ramp-in week, 3:1 build/deload |
| Martial arts | 100s–1,000s per form | weekly classes | — | grading every 1–3 months | steps X, Y, Z take weeks |
| Motor learning | varied, not blocked | mixed with other tasks | — | — | re-listen between other chapters |
| Spacing research | 2–3 reviews | expanding gaps | — | — | +1 day, then +3 days |
| Habit (Lally) | daily | same cue, daily | a missed day is fine | — | habit chapter again next day; ~66 days |
| MBSR | 6×/week | daily | 1 day/week | — | 6 practice days, 1 rest |
| CBT-I | 4 sessions | every 2 weeks | — | — | ~8 weeks for sleep; 1 dose already helps |

## The first draft rule set (R1–R6, 4 Dec, superseded by the model below)

| Rule | What | Source |
| --- | --- | --- |
| R1 | Mood chapters: 1 listen | minimum effective dose; Edinger 2007 |
| R2 | Habit chapters: 2 listens, the second the next day | Lally 2010 |
| R3 | Skill chapters: 2 listens, 3 from a score of 75; re-listens +1 day then +3 days, with other chapters between | Cepeda 2006; Shea & Morgan 1979 |
| R4 | One rest day a week (day 7, 14 …) | MBSR 6 days/week; Lally 2010 |
| R5 | Week 1 at two thirds of the minutes a day | progressive overload |
| R6 | Every 4th week at half the minutes a day | periodisation / deload (Evans 2019) |

The number of chapters still comes from the one model (`trajectory`); these rules only shape listens and days. Listens per chapter would not change (they already match the evidence); spacing, rest and deload would.

### Example numbers (15 min a day)

| StateFlip | Chapters | Listening min | Days today (U182) | Days if applied |
| --- | --- | --- | --- | --- |
| Sleep in full, from 25 | 42 | 591 | 65 | **79** (11.3 weeks) |
| Sleep, middle person | 34 | 519 | 58 | **71** |
| Anxiety waves → calm | 20 | 362 | 42 | **55** |
| Feeling stuck → adaptability | 14 | 278 | 34 | **43** |

Against the business owner's mock-up "28 chapters · 150 min · 10 days": no training model above supports a change of state in 10 days; 8–11 weeks is where MBSR, CBT-I and habit formation all land.

### Limits

All rules are assumptions until Aurelia has real listening and check-in data; the deload ratio and the +3-day gap are conventions with thin direct evidence; listening to a guided chapter is not the same as lifting or a kata. The live plan re-plans from check-ins, which is how these numbers will be corrected.

## The model (A76, 10 Dec 2026)

One forward simulation, day by day: on each practice day, re-listens that are due go first, then new chapters while they fit the day's minutes (at most 3 sittings). A new chapter's dose is set by the score it starts from, so score and schedule move together. The uplift per chapter is still the one model's (`upliftAt`, the curve `trajectory` walks); the chance it works is still the StateFlip's own (flipModel, flipNumbers). Every constant is labelled **R** (a direct reading of a cited source) or **A** (our assumption).

| Mechanic | Rule | Label | Basis |
| --- | --- | --- | --- |
| Dose: reps | Learn (mood) 1 listen; practise (habit) 2; automate (skill) 2, 3 from 75 | A | Kept from the chapter time model; Lally 2010, Cepeda 2006 |
| Dose: minutes | Linear minutes (3 / 4 / 6 / 8) + overload; capped at the day's minutes | A | Progressive overload |
| Frequency | 1–7 practice days a week, spread across the week; default 6 | R | MBSR 6 days a week (Parsons 2017) |
| Frequency → chance | chance × (days ÷ 3)^0.4 ÷ 1, at most 1.1 (costModel's adherence factor); both models | A | Reused unchanged |
| Progressive overload | +1 min and +1 difficulty per third of a stage, up to 2 steps; difficulty 1–9 | A | Overload; deliberate practice at the edge of ability |
| Dose-response | uplift × (minutes ÷ linear minutes)^0.3 | A | r ≈ .26 for home practice (Parsons 2017); no robust dose-response (Strohmaier 2020) |
| Spaced repetition | each practice revisited at 1, 3, 7, 14, 30 days; every gap ≥ the one before; ≤ 2 per chapter; +10% uplift for a chapter that revisits | A | Cepeda 2006 and 2008; gain a fifth of d ≈ 0.5 |
| Interleaving | a practice is never revisited inside a chapter it leads | R | Shea & Morgan 1979 |
| Re-listen gaps | listen 2 the next day, listen 3 three days later | A | Cepeda; draft R3 |
| Deload | after 6 build chapters, one chapter at 60% minutes, 1 rep, 60% uplift, up to 3 revisits | A | Evans 2019; NSCA 2025; no trial of one ratio vs another |
| Ramp-in | week 1 at two thirds of the minutes a day | A | Progressive overload |
| Skill stages (belts) | White (start) → Yellow (learn, step X) → Green (practise, Y) → Blue (automate, Z = the flip) → Black (kept 4 weeks); minimum days in grade 3 / 10 / 18, held at the top of a stage with a consolidation re-listen until met | A | British Judo grading intervals; Lally 2010's 18-day floor |
| Minimum effective dose | the fewest minutes a week that still flip within 112 days | A | Spiering 2021; CBT-I and MBSR near 8 weeks, doubled |
| Plateau | under 2 points over 4 chapters → change the practice in the live plan | A | Evans 2019 (stagnation without variation) |
| Streak tolerance | 2 missed practice days in a row cost nothing (the plan moves a day); then −0.5 a day, never below the stage earned; no reset | R / A | Lally 2010 (one missed day did not matter); the decay is ours |
| Retention | deloads keep 8%, tolerance 7% of would-be drop-outs, who then flip at the same rate | A | The one model: 60% of failures are drop-outs |

### Sleep, as scheduled (15 min a day, 6 days a week)

40 chapters (the linear model makes 42): 5 deloads (chapters 7, 14, 21, 28, 35), 32 spaced revisits over 9 practices, each practice's gaps growing (for example Respiratory Awareness: 1, 3, 7, 14, 33 days). Belts: Yellow on day 5 (chapter 9), Green on day 22 (chapter 22, 17 days in grade), Blue on day 66 (chapter 40, 44 days in grade). No plateau in the planned path. The full chapters × practices calendar is on the page.

### Linear vs repetition, like for like

Both at the same minutes a day and practice days a week, on the same scheduler and the same score model; linear is today's chapter time model (its minutes, listens and next-day re-listens). Simulated, not measured.

| Sleep, dose | Days, linear | Days, repetition | Chance, linear | Chance, repetition |
| --- | --- | --- | --- | --- |
| 10 min × 6 days | 93 | 85 | 54% | 56% |
| **15 min × 6 days (default)** | **75** | **71** | **54%** | **56%** |
| 20 min × 6 days | 44 | 44 | 54% | 56% |
| 30 min × 6 days | 33 | 33 | 54% | 56% |
| 15 min × 3 days | 150 | 134 | 49% | 51% |

Default for the StateFlips without a chapter plan (practice slots per stage, from their chapters to flip, 15 min × 6 days): racing thoughts → stillness 48 → 50 days, anxiety waves → calm 48 → 50, overwhelm → stability 44 → 43, feeling stuck → adaptability 39 → 36; chance +2 points each. Repetition helps most when time is short (fewer minutes or fewer days), where linear's re-listens crowd the days; with 20 minutes or more both are bound by the number of chapters. It costs about the same AI-made minutes (279 vs 273) and slightly fewer listening minutes (576 vs 591).

Minimum effective dose for sleep: 30 minutes a week (5 min × 6 days) flips in 103 days, inside the 112-day limit.

### The goals it moves

`CHAPTER_REPETITION_GOAL` in `src/admin/data/productGoals.ts`: **Reaches their StateFlip** (primary) and **Still using after a month**. Baseline = the linear model at the same dose; expected = the repetition model (`repetitionGoalNumbers`): StateFlip 54% → 56%; still practising on day 30 (a model proxy, of those who start) 89% → 90%. Done when: in the pilot the repetition arm reaches the StateFlip at least 2 points more often than the linear arm and at least 54% (stage 1), and still using after a month is at least 5% and not below the linear arm.

### Limits

- Every effect size above is labelled; most are assumptions. The +2 points of chance come only from the retention assumption; the day savings from the schedule and the small dose and spacing gains.
- Listening to a guided chapter is not lifting or a kata; the transfer of the training literature is by analogy.
- The chance model does not depend on calendar days, so a longer plan is not penalised for longer exposure (the same in both models).
- Only sleep has its own practices; the others use practice slots until they get a chapter plan.
- The live plan re-plans from check-ins; real check-ins will correct every constant here.
