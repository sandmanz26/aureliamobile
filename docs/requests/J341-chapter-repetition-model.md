# J341 · Chapter repetition model (A76)

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Business owner's ask, relayed by the product owner |
| **Kind** | Code |
| **Journal** | J341 in `docs/WORK-JOURNAL.md` |
| **Update** | U252 (`1b0c692`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: borrow training's repetition mechanics (dose, frequency, overload, spacing, deload, skill stages, minimum dose, plateau, streak tolerance) into the chapter model; apply to sleep and as the default for other StateFlips; compare with the linear model; UI on /admin/chapters; Wellness simulator markers; Coach Planner forecast; goals in productGoals.

## Interpretation and assumptions

a second scheduler over the same one-model uplift (`upliftAt`) and the StateFlip's own chance, not a second model; linear = today's chapter time model run through the same scheduler, so the comparison is like for like (same minutes a day, practice days a week). Chance differs only by a labelled retention assumption (deloads 8%, tolerance 7% of would-be drop-outs). Other StateFlips use practice slots per stage (no per-chapter AKP plan). Consumer screens unchanged (forecast is data on `PlanView`).

## What was done

Chapter repetition model (J341, A76), staging only (`RELEASES.chapterRepetition`).

Journal record:

Business owner ask A76 (relayed by the product owner): apply chapter repetition mechanics from fitness, martial arts and sport to the chapter model, the dose of practice for an effect. Done as U252 (staging, `RELEASES.chapterRepetition`): a pure tested model `src/admin/data/chapterRepetition.ts` (dose in minutes and reps, practice days a week, progressive overload, spaced revisits at 1/3/7/14/30 days with gaps that never shrink, a deload after 6 build chapters, belts learn → practise → automate with time in grade, minimum effective dose, plateau detection, streak tolerance without reset), compared like for like with the linear chapter time model on the same scheduler: sleep at 15 min × 6 days 71 days vs 75, chance 56% vs 54%; Admin → Chapters → Repetition (practices × chapters heatmap, stage ladder, training calendar, sliders, comparison table, goals, mechanics with research / assumption labels); repeat markers in the Wellness simulator's chapter plan; the Coach Planner's `PlanView.repetition` forecast and a line in the admin game plan simulator; `CHAPTER_REPETITION_GOAL` (StateFlip reached, D30) in productGoals.ts; research doc renamed to `docs/research/chapter-repetition-model.md` and rewritten; EUGENE-CONTEXT A76 and OPEN-QUESTIONS CH-2 updated. Not the live plan until asked.

## Files and pages touched

`src/admin/data/chapterRepetition.ts`, `chapterRepetition.test.ts`, `productGoals.ts`, `wellnessSim.ts`, `src/admin/pages/lab/ChapterRepetition.tsx`, `ChaptersPage.tsx`, `src/admin/pages/WellnessSimPage.tsx`, `src/lib/coachPlanner.ts`, `src/versions/releases.ts`, `src/admin/next/chapters/chapterModel.ts` (doc path), `docs/research/chapter-repetition-model.md` (was chapter-repetitions.md), `docs/OPEN-QUESTIONS.md`, `docs/briefs/EUGENE-CONTEXT.md`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.chapterRepetition`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** research draft, not applied → modelled on staging: sleep 75 → 71 days and 54% → 56% at 15 min × 6 days (10 min: 93 → 85; 3 days a week: 150 → 134; 20 min and up: equal).

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `1b0c692` 2026-12-10 code / content commit recorded in the update log (U252)
- `b236b9f` 2026-12-10 Logs U252 / J341: chapter repetition model (A76)

Revert: `git revert --no-commit 1b0c692` then `git checkout HEAD -- docs/`.

## Open questions and follow-ups

- Business owner's asks referenced: A76 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-10 — Chapter repetition model (U252, J341)"
- `docs/research/chapter-repetition-model.md`
- `docs/briefs/EUGENE-CONTEXT.md`
- `docs/update-log/patches/U252-1b0c692.patch`
