# J358 · Design v11, v11 Dashboard scoring, and Design v12.1–12.4 app-wide luxury minimalist explorations

| | |
| --- | --- |
| **Date** | 2026-12-12 |
| **Requested by** | Product owner (working as head of product, head of design, head of creative, head of brand, and head of engineering) |
| **Kind** | Code (consumer + admin, staging only) |
| **Journal** | J358 in `docs/WORK-JOURNAL.md` |
| **Update** | U264 (`6372222`) in `docs/UPDATE-LOG.md` |

## Original request

1. Build Design v11 (`RELEASES.uiV11`, staging only) with the top UX improvements to move market validation criteria (rhythm without guilt, welcome back, reminder learning, before-to-after with explanation, Plus at value moment with 7-day trial, upgraded Plus comparison page, indirect crisis detection, help on check-in, honest offline/ready-made states).
2. Update the admin Dashboard and scoring models to compute on v11 as the current design, add v11 to simulated market validation (table, detail drawer, and PDF export), complete simulation quality and UX readiness for v11, add chapter plans for the top 3 unplanned StateFlips, and replace two mocks (monthly recap and `.ics` reminder) with real client-side behaviour.
3. Build Design v12.1–12.4 (`RELEASES.uiV12`, staging only) across every consumer screen — including pre-login Home, Sign In, Auth/Onboarding, Today, Discover, Chat, Progress, Player, Me, Library, Session Detail, Upgrade, Daily Check-in, and TabBar — in a refined, modern luxury minimalist direction with bespoke editorial photography (no people on personal surfaces) and full obsidian dark mode on nocturnal variants.
4. Commit and push to `web_app` and `admin_cms` (staging only; `web_prod` untouched).

## Interpretation and assumptions

- All consumer changes land behind staging-only release flags (`RELEASES.uiV11`, `RELEASES.uiV12`); `web_prod` and v1–v10 remain unaffected.
- v11's simulated market validation uplifts and the v11 Plus free-chapter limit (`FREE_CHAPTERS = 3`) are labelled preview assumptions, not validated business proof or finalised pricing.
- Every v12 screen is lazy-loaded so the main entry bundle stays lean; pages statically import only `useV12` and `store`.
- Strict visual logic rule (product owner, 2026-12-12): no person, face, or hand appears on a personal surface (Today, Welcome Home, Sign In, Chat, Check-in, Progress, Me, Discover, Upgrade). People appear only in named Stories.
- `12.1 Paper` and `12.3 Cover` use warm honed travertine alabaster (`#F5F1EA`); `12.2 Night` and `12.4 Constellation` use full app-wide obsidian dark (`#0B0A09`), while keeping `--color-text-inverse` white (`#fdfbf7`) so text over dark photography stays legible everywhere.

## What was done

1. **Design v11 (`src/v11/`, `RELEASES.uiV11`):**
   - Built `RhythmCardV11`, `WelcomeBackV11`, `ValueMomentV11`, `TrialTimelineV11`, `UpgradeV11`, `StateNoticeV11`, `store.ts`, `useV11.ts`, and `v11.test.ts`; widened `versions.css`; fixed the check-in sheet close-button alignment; added `screenBriefV11` indirect crisis detection (12/12 probes); turned monthly recap and learning `.ics` calendar reminders real without a backend; captured v11 previews in `public/versions/v11/`.
2. **Admin Dashboard & Scoring on v11:**
   - Moved `CURRENT_DESIGN = 11` in `buyerSim.ts` with `V11_OFFERS` and `V11_REAL = ['recap']`; updated `marketValidation.ts`, `ValidationSections.tsx`, `MarketValidationPrintPage.tsx`, `simulationQuality.ts` (`V11_SCREEN_CREDITS`), `brainReadiness.ts` (v8), `uxReadiness.ts` (scans `src/v10` + `src/v11`, measures `docs/research/v11-words-on-screen.md`), `productGoalsLive.ts`, `personaSatisfaction.ts`, `predictions.ts`, `GoalsStrip.tsx`, and `ShippedReport.tsx`.
   - Added draft chapter plans for the top 3 unplanned StateFlips (`SF-REL-01`, `SF-PHY-09`, `SF-PHY-07`) in `flipPlans.ts`, raising planned StateFlips from 4 to 7 of 125.
3. **Design v12.1–12.4 app-wide luxury minimalist explorations (`src/v12/`, `RELEASES.uiV12`):**
   - Generated and optimised 10 bespoke editorial `.webp` photographs (`src/assets/v12/`: `morning`, `afternoon`, `evening`, `night`, `sleep`, `breathe`, `calm`, `sanctuary`, `discover`, `progress`) with zero people on personal surfaces, plus `PEOPLE_COVERS` guard.
   - Built four distinct Today & Welcome Home directions (`12.1 Paper`, `12.2 Night`, `12.3 Cover`, `12.4 Constellation` with procedural golden WebGL spiral constellation in `ConstellationHero.tsx` + `public/v12/particle-hero.js`).
   - Built dedicated lazy v12 views across the consumer app: `WelcomeHomeV12` (signed-out Home with instant audio previews and composer handoff), `SignInV12`, `TodayV12`, `DiscoverV12`, `ComposerV12` (docking pill), `ChatWelcomeV12`, `CareV12` (`CareProgressV12` + unified `SoftCloseV12`), `MeCoverV12`, `LibraryV12`, `SessionDetailV12`, `UpgradeV12`, `DailyCheckInV12` (accessible `role="dialog"`), `PlayerPage` breathing aura, and frosted glass TabBar + dark/light token lock in `versions.css`.
   - Fixed `StagingBar` badge contrast, `VersionSwitcher` dark-mode `<option>` readability, `/chat` viewport height under `StagingBar`, scroll-to-top on tab changes (`useScrollTop.ts`), and a React 19 `useEffectEvent` call-during-render bug in `ChatPage.tsx`.
   - Disabled TanStack Query dev-only palm-tree button unless `VITE_QUERY_DEVTOOLS=1` (`src/main.tsx`).

## Files and pages touched

- Consumer v11 & v12: `src/v11/*`, `src/v12/*`, `src/assets/v12/*.webp`, `public/v12/particle-hero.js`, `public/versions/v11/*.webp`, `public/versions/v121..v124/*.webp`, `src/versions/v12Variants.ts`, `src/versions/releases.ts`, `src/versions/versions.ts`, `src/versions/StagingBar.tsx`, `src/versions/VersionSwitcher.tsx`, `src/styles/versions.css`, `src/main.tsx`, `src/components/daily/DailyCheckInSheet.tsx`, `src/v10/*`, and consumer pages (`HomePage`, `SignInPage`, `ExplorePage`, `ChatPage`, `WellnessPage`, `ProfilePage`, `PlayerPage`, `SessionsPage`, `SessionDetailPage`, `UpgradePage`).
- Admin & models: `src/admin/data/buyerSim.ts`, `marketValidation.ts`, `marketValidationV11.test.ts`, `simulationQuality.ts`, `brainReadiness.ts`, `uxReadiness.ts`, `productGoalsLive.ts`, `personaSatisfaction.ts`, `predictions.ts`, `safetyScreen.ts`, `flipPlans.ts`, `chapters.ts`, `whatsNext.ts`, `src/brain/*`, `ValidationSections.tsx`, `MarketValidationPrintPage.tsx`, `GoalsStrip.tsx`, `ShippedReport.tsx`, `FlipPlansPanel.tsx`, and unit tests.
- Research: `docs/research/v11-words-on-screen.md`, `docs/research/v12-warmth-explorations.md`.

## Staging location

- Consumer app: StagingBar Design picker → `v11`, `v12.1` (Paper), `v12.2` (Night), `v12.3` (Cover), `v12.4` (Constellation) on staging (`RELEASES.uiV11`, `RELEASES.uiV12`). Not on production.
- Admin: `/admin/brain-dashboard` and `/admin/brain-dashboard/market-validation/print` now default to v11 with v10/v5 comparisons and note v12.1–12.4 as explorations.

## Goal, baseline and "done when"

- Goals: Simulated market validation 6/6 (`pays >= 15%`, `0 safety misses`, plus retention and benefit targets), UX readiness and accessibility (check-in dialog), and consumer luxury minimalist cohesion across all pre-login and signed-in screens.
- Baseline (J352 / v10): Simulated market validation 4/6 (pays 13.0%, 2 safety misses), North Star 61/90, simulation quality 77, planned StateFlips 4/125, UX readiness 81 (check-in sheet lacked dialog semantics).
- Done when: v11 passes 6/6 simulated market validation with Dashboard updated, v12.1–12.4 run cleanly across pre-login and signed-in flows in light and obsidian dark with zero visual regressions at 402px, and `npm run check` + `npm run build` pass. Real market validation remains untested until a closed pilot.

## Results and numbers

- Simulated on v11 (median over 20 seeds, 1,000 persona v5 agents): **6 of 6 market validation criteria pass** (very disappointed 71.6%, D7 41.4%, D30 21.5%, feels better 73.4%, pays 16.3% / 16.6% after real recap, safety misses 0/12).
- Dashboard scores on v11: North Star **68/90** (was 61), back after a week **11.3%** (was 10.4%), feels better **60.4%**, simulation quality **79** (was 77), thinking readiness **70**, production readiness **2** (unchanged), UX readiness **80/100** across 8 flows (with `role="dialog"` fixed on check-in), planned StateFlips **7 of 125** (was 4).
- v12.1–12.4 stay marked as design explorations until one direction is chosen as the next scored design.

## Verification

- `npm run typecheck` (`tsc -b`): passed (0 errors).
- `npm run lint` (`oxlint --deny-warnings`): passed (0 warnings, 0 errors across 721 files).
- `npm test` (`vitest run`): 150 test files passed (1,039 tests passed, including 18 tests in `src/v12/v12.test.ts` and `src/guides/records.test.ts`).
- `npm run build`: succeeded cleanly.
- Live 402×874 mobile browser audit verified signed-out `/home` (v12.1–v12.4), `/login` (light & dark), `/signup` (dark), StagingBar dropdown readability, signed-in `/home` (v12.1–v12.4 including luminous 12.4 Constellation), `/explore`, `/wellness`, `/profile`, `/sessions`, `/session/night-rain-sleep`, and `/chat` (56px capsule composer unclipped, zero console errors).

## Commits

`6372222` (the change); the commit that logs it follows it on `web_app` and is fast-forwarded to `admin_cms`.

## Open questions and follow-ups

- Re-capture `public/versions/v121..v124/*.webp` dialog previews to match Round 7 visuals.
- Secondary screens (`Settings`, `StoryPage`, `CoachPlannerV7`, `DataSourcesV6`, `Onboarding` fresh run) inherit v12 light/dark tokens; dedicated v12 layouts can follow once a v12 direction is chosen.
- Choose one winning v12 direction before moving `CURRENT_DESIGN` to 12.
- Production (`web_prod`) remains untouched until an explicit production release request.

## Related research, reports and patches

`docs/research/v11-words-on-screen.md`; `docs/research/v12-warmth-explorations.md`; `docs/update-log/patches/U264-6372222.patch`; CHANGE-LOG entry of 2026-12-12.
