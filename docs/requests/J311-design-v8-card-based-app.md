# J311 · Design v8: a card-based, simpler consumer app

| | |
| --- | --- |
| **Date** | 2026-12-08 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J311 in `docs/WORK-JOURNAL.md` |
| **Update** | U222 (`bf05361`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: update the UI to what the business owner wants (v7 “very overwhelming on copy side”, “too complicated”, “feels like admin”; Spotify Wrapped story cards) and play with the card concept; wire every feature to metric targets.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Design **v8** = v7 + a card-based, simple consumer experience (J311; A93, A95), staging only (`RELEASES.uiV8`, not in `PRODUCTION_VERSIONS`). Progress opens on **Journey**: a cover that opens **“Your journey”** (`JourneyStoryV8`, a portal over the staging bar): six full-screen Wrapped-style cards in the brand palette with grain — 3 chapters in · sleep score 25 → 32 with a five-face line · 11% of the way · what helped most (flip card: Respiratory Awareness, 11 min, 3 chapters, 3 days, ~35% of the gain from `ROLE_SHARE`) · Next up Chapter 4 · 4 min with a big Play · Share (Web Share, else copy) — progress bar, tap/swipe/arrow keys, swipe down or X to close, auto-advance 6.5 s that pauses on hold and is off under reduced motion; an “Example” chip before the first check-in. **For you** (`RecommendDeckV8`): swipe cards with Unsplash covers — Chapter 4, Breathing Techniques, Mental stillness, Calm; right plays (chat) or adds the StateFlip to the Coach Planner, left skips. Figures from new pure `src/lib/journeyStory.ts` (progressModel + sleepChapterPlan + akpInsights, whole numbers, shares to 5%). v6 detail and “In your words” behind **More**. Plan (`CoachPlannerV7 simple`): “Your plan”, one card per plan with chapters to go and ~weeks big, one Start button, paragraph/chart/re-plan rule behind More; calendar under the plans. Data sources (`DataSourcesV6 simple`): “Your apps” + one sentence. Metric wiring: `src/versions/v8Features.ts` (feature → Product metric → assumed uplift → brain target; dialog lines), `src/admin/data/v8Metrics.ts` (v7 = `brainMetrics()` current → v8 = + assumed uplift), Admin → **v8 before / after** at `/admin/versions/v8` with shots in `public/admin/versions/v8/`. CSS under `:root[data-ui-version='8']` only (+ the tab-bar rule widened to 8), reduced-motion block; tests `src/versions/v8.test.ts`, `src/lib/journeyStory.test.ts`; catalogue entries. v1–v7 unchanged.

Journal record:

Built design v8 on staging (U222): the “Your journey” story, the For you swipe deck, simpler Plan and Data sources, and Admin → v8 before / after with feature → assumed uplift → MVP metric. Interpretation: the uplifts are assumptions in percentage points; check-in rate is read against “Back after a week” and share rate has no target yet (shown as a proposal). Deferred: the lead’s Figma design patterns for the swipe cards (remind the product owner).

## Files and pages touched

`src/lib/journeyStory.ts`, `src/components/wellness/{JourneyV8,JourneyStoryV8,RecommendDeckV8,CoachPlannerV7,DataSourcesV6}.tsx`, `src/pages/WellnessPage.tsx`, `src/versions/{versions,releases,v8Features}.ts`, `src/styles/versions.css`, `src/admin/data/v8Metrics.ts`, `src/admin/pages/V8BeforeAfterPage.tsx`, `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/designsystem/catalogue.ts`, tests, `public/admin/versions/v8/`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.uiV8`.
- Route(s): `/admin/versions/v8`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** v7 Progress: dense copy, opens on the planner → v8: story, swipe deck, short copy, features wired to MVP targets

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `bf05361` 2026-12-08 code / content commit recorded in the update log (U222)
- `013e697` 2026-12-08 Logs U222/J311: design v8 on staging

Revert: `git revert --no-commit bf05361 && git checkout HEAD -- docs/` (or set `RELEASES.uiV8` false)

## Open questions and follow-ups

- Business owner's asks referenced: A93, A95 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-08 — Design v8: the app as cards, simple copy, wired to MVP targets (U222, J311)"
- `docs/update-log/patches/U222-bf05361.patch`
