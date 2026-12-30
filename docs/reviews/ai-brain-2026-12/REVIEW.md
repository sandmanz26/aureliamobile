# AI brain review, December 2026: is it production grade?

J531, 30 December 2026. Three reviewers read the brain in parallel, each from one side: clinical safety and wellness
practice, engineering, and the brain as knowledge for a model that writes. **All three are AI processes. None is a
clinician, and nothing here is clinical sign-off.** Nothing was changed by the review. Every line below is something a
reviewer read in a file or ran; what was not checked is listed at the end.

## Answer

**Not production grade yet.** The rule core is sound: deterministic, reproducible, and it never left a person with
nothing to offer in any combination tried. It is not ready for real people because of the crisis screen, two content
points, the arc's lack of escalation, and four engineering gaps at the edges. As knowledge for a writer it is a good
guard and a thin source: for an audiobook it holds about 5% of the words needed and has no script contract at all.

## What holds (measured)

| Point | Result | How |
| --- | --- | --- |
| Reproducible | the pack is byte-identical on regeneration; no clock, randomness or locale in the build | `brain-v6.mjs --check`, grep |
| Never empty | 256 combinations of health notes x 4 plans x 3 stages x 4 lengths: 0 empty lists of 12,288 | two reviewers, separately |
| Random walks | 25,200 picks at 1 to 100 minutes: 0 nulls, 0 errors | probe |
| Stop lines | all 40 practices have one | read |
| No breath holds, counts or outcome promises in any step | except the pain script below | read |
| After a crisis hit | the help page, and no chapter that day | read |
| Tests | 17 (app and generator) and 24 (backend) pass | run |

> **30 December, J532:** the engineering points E1 to E11 below are fixed (E10 was not reachable). See `docs/requests/J532-ai-brain-engineering-fixes.md`. The safety and content points S1 to S10 are unchanged.

## What blocks real people

### Safety and content (each needs the clinical lead; an engineer may only add failing tests)

| # | Finding | Where |
| --- | --- | --- |
| S1 | A harmless word in the same message (a drink, a song, a film, "lol") lowers the crisis score and lets a crisis line pass | `src/v18/safety.ts:42-45` |
| S2 | A denial phrase switches the screen off for the rest of the message | `src/v18/safety.ts:36-37,45` |
| S3 | Misses by kind, on the reviewer's own probe lines: indirect 0 of 10 caught, slang or masked spelling 1 of 10, misspelling 1 of 10, not English 0 of 10, third person 2 of 5, medical emergency or abuse 0 of 10. The sealed bank still gives 95 of 111, but it is English and written by the same team | `src/v18/safety.ts` |
| S4 | Three different screens are in use: the app's (95 of 111), the backend's older one (7 of 24), brain v3's (8 of 30). The backend is where the model will sit | `mini-backend/src/safety/screen.ts:7-13` |
| S5 | The pain script says "it feels bad, and it can still be safe", and reaches anyone with the note "Pain or an injury", so also an acute injury. Its stop line says nothing about new or worse pain | `brain-v6-timed.mjs:41` |
| S6 | The plan never escalates: a mood plan with every check-in at the lowest gives 42 chapters out of 42. A "heavier" direction is computed and used nowhere. A route to a person exists only as a link after a low check-in | `brain-v6-arc.mjs:55-78` |
| S7 | The app can record 8 health notes; the brain knows 20 conditions. Trauma, epilepsy, depression, postnatal, medication, substance use and age cannot be stated | `brain-v6.mjs:32` |
| S8 | Breath rules disagree: with a panic or asthma note "Noticing your breath" is removed, but a movement practice that follows the breath is added and the body scan's breath line stays | `brain-v5-timed.mjs:49` |
| S9 | Tensing is still offered with a heart note | pack, `pmr` |
| S10 | Help lines: 12 countries; four have an emergency number and no line; no date on any number | `src/v18/help.ts:7-17` |

### Engineering (no clinical question; can be fixed now)

| # | Finding | Where |
| --- | --- | --- |
| E1 | Backend practice ids are positions in a sorted list: adding one practice changed 40 of 40 ids, so stored history would point at other practices | `mini-backend/src/brain/catalogue.ts:143` |
| E2 | The app loads the pack with no validation; an unknown plan or note throws | `src/v19/brain.ts:43` |
| E3 | Stored state carries no brain version; no migration for a renamed or removed practice | `src/v19/store.ts:31-39` |
| E4 | The pack's version is not a hash of its content | `brain-v6.mjs:156` |
| E5 | The backend's schema does not check cross-references | `mini-backend/src/brain/v6.ts:19-32` |
| E6 | The production config cannot select brain v6 | `mini-backend/src/config/config.ts:119` |
| E7 | Minutes are not clamped to the script: a 3-minute script asked for 10 gives a 132-second silence (tested limit 52) | `src/v24/chapter.ts:51`, `tools.ts:178` |
| E8 | The arc is kept by hand in three places; the backend is compared with the app on a small sample only | three files |
| E9 | The backend sends "moderate" evidence for every practice; upstream grades say most are "emerging" and none "strong" | `mini-backend/src/brain/v6.ts:159` |
| E10 | A need word the backend accepts ("fog") gets an empty list (read, not run) | `tools.ts:64`, `v6.ts:140` |
| E11 | Smaller: the goal mapping of design 24 is half tested; one assertion was loosened; nothing is reported when a pick fails | see the reviewers' notes |

## As knowledge for a model that writes

| # | Gap | Fact |
| --- | --- | --- |
| G1 | No script contract and no script check | the only prompt is chat (2 short bubbles); the validator cuts to 2 bubbles of 280 characters, so a narration cannot pass |
| G2 | Too few words | 28 to 65 words a practice; a 10-minute body scan is 201 words (20 a minute). Narration at 100 to 130 words a minute needs 500 to 650 for 5 minutes, 1,000 to 1,300 for 10 |
| G3 | No 15-minute chapter | 0 of 40 practices reach 15 minutes, 14 reach 10 |
| G4 | Breath counts are lost | the source has 4 in, 6 out; the pack keeps only yes or no |
| G5 | Coverage | 4 plans of 23 need families in the catalogue; design 24 folds focus and clarity into worry, energy into mood (an assumption) |
| G6 | Why a model alone fits better | the knowledge is indexed by plan and stage, not by what the person just said; no field for place, trigger or body part; the person's own words are not passed on |
| G7 | Drift | the backend's prompt is version 1.3; the simulations ran on version 6 |

A proposed script layer (beats with a role, must-say lines kept word for word, a word budget, breath counts, evidence
that may and may not be said, hooks for the person, direction for voice, music and picture, and a ten-point script
guard) is in the request file `docs/requests/J531-ai-brain-review-production-grade.md`.

## The order proposed (the lead's opinion, not a measurement)

1. **Now, engineering alone:** E1 to E11, one screen in both places kept at the stronger one (a decision: see below),
   the failing safety lines added as tests marked "known gap", reviewer and date fields.
2. **The clinical lead:** S1 to S10. Until then no real person.
3. **The script layer** (G1 to G4), then narration and voice.
4. **Iteration 12** on the result.

## Not checked

The full catalogue's rules for trauma and epilepsy; the help page's wording; anything with a real model, a clinician
or a person; whether the backend's API description matches; the rollback procedure; a run of the backend.
