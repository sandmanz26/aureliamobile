# J333 · Design v9: the app made simple (A93)

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Business owner's request A93, relayed by the product owner |
| **Kind** | Code |
| **Journal** | J333 in `docs/WORK-JOURNAL.md` |
| **Update** | U244 (`3e07025`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: the v7/v8 copy is overwhelming, "too complicated"; reach Apple / Insight Timer / ChatGPT Health simplicity as a new version v9 = v8 + simplicity, with the Feature review's simplify items.

## Interpretation and assumptions

one headline, one short line, one primary action per screen; onboarding = goal, feeling, wearable (style step dropped, defaults kept); `CoinPill` renders nothing in v9; Progress is one view (no tab row; Plan and Data sources behind More; the deck moves off Progress); share only from the journey story (Player and Me share buttons hidden); Create = headline + field + feelings + Recent (community shelf to Discover); Discover = hero, Stories, For you. Removals use `[data-v9-hide]` (CSS, v9 only) or `!v9` in code.

## What was done

Design v9: the app made simple (J333; A93, business owner, product owner asked, mobile included), staging only: `RELEASES.uiV9`, `useUiVersion() >= 9`; v1–v8 unchanged.

Journal record:

Business owner request A93 (product owner asked, mobile included): the v7/v8 app copy is overwhelming and "too complicated"; reach Apple / Insight Timer / ChatGPT Health simplicity in UI and copy size. Built as design v9 = v8 + simplicity, staging only (`RELEASES.uiV9`): onboarding in three questions, no coins, one Progress view, fewer share buttons, about two thirds fewer words on the main screens (678 → 224 at 402px), before/after at Admin → v9 before / after, copy log in `docs/research/v9-simplicity.md`. Done as U244. → U244.

## Files and pages touched

`src/versions/{versions,releases}.ts`, `src/versions/v9.test.ts` (new), `src/versions/v8.test.ts` (widened selector), `src/styles/versions.css` (v8 rules and the tab-bar selector widened to `:is('8','9')`; v9 block), `src/pages/{HomePage,ExplorePage,WellnessPage,ProfilePage,PlayerPage,ChatPage,OnboardingPage}.tsx`, `src/components/{ui/CoinPill,wellness/JourneyV8,chat/EmptyThread}.tsx`, `src/admin/pages/V9BeforeAfterPage.tsx` + `src/admin/data/v9Simplicity.ts` + route + hidden menu entry, `public/admin/versions/v9/*.webp`, `docs/research/v9-simplicity.md`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.uiV9`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** visible words at 402px, v8 → v9: onboarding 63 → 9, Create 140 → 26, Discover 344 → 130, Progress 63 → 13, Me 33 → 17, chat 27 → 21, player 8 → 8; all 678 → 224 (−67%). No horizontal scroll at 402. Patch: [U244-3e07025](update-log/patches/U244-3e07025.patch). Revert: `git revert --no-commit 3e07025` then `git checkout HEAD -- docs/`.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `3e07025` 2026-12-09 code / content commit recorded in the update log (U244)
- `c80be13` 2026-12-09 Logs U244 / J333: design v9, simplicity (A93)

## Open questions and follow-ups

- Business owner's asks referenced: A93 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Design v9: simplicity (U244, J333; A93)"
- `docs/research/v9-simplicity.md`
- `docs/update-log/patches/U244-3e07025.patch`
