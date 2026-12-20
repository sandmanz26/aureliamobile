# J359 · Design v13, AI Brain v9 (96%), Competitor Research PDF, unified Changelog and Report Charts

| | |
| --- | --- |
| **Date** | 2026-12-14 (requests 13–14 Dec; logged 15 Dec) |
| **Requested by** | Product owner (working as head of product, design, brand, creative, UX and engineering) |
| **Kind** | Code (consumer + admin, staging only) |
| **Journal** | J359 in `docs/WORK-JOURNAL.md` |
| **Update** | U265 (`e17da36`) in `docs/UPDATE-LOG.md` |

## Original request

Many requests over two days, pushed as one commit:

1. Build Design v13 using v8 as the base: a small personalised line on Create from Identity AKP when signed in, a "Start from a feeling" shelf, and keep Trusted Creators and live sessions on Discover.
2. Iterate v13 on Home, Discover, Library, Session Detail and Progress: feeling chips that show in a Start Session Chat bar with Cancel, no bottom navigation when signed out, a sticky top bar on scroll, calm audio on the signed-out Home with a sound control, inline audio preview and intent search on Discover, photo cards with the dark blurred overlay.
3. Progress: simpler, with four versions behind an in-page v1–v4 switcher (the top Design picker stays one `v13`); toggles for every data source with protection when one is disconnected; better graphs, a negative ("rough") case and a first-time state; an explanation of the score; a 6-week plan.
4. Raise the AI Brain / Admin score to at least 95% and update the related pages and What's next, without touching the consumer app.
5. A deep competitor research report with A4 PDF export.
6. Add the v13 summary to Admin with real screenshots, covering all work of 12–14 Dec, shorter text, every UI state as a real screen, no Summary table.
7. Put every vN before / after into one Changelog menu; rework the typography and heading hierarchy of every Report; add pie / donut, bar and grouped column charts to every Report.
8. Commit and push.

## Interpretation and assumptions

- v13 stays staging only (`RELEASES.uiV13`) and branches off v8: `isV9Branch(ui)` excludes 13 so v9–v12 rules do not apply.
- The AI Brain rise comes from design-side models only. 118 of the 125 StateFlip plans are composed by the model from AKP 3.0 picks and labelled as awaiting wellness review; production readiness reads only real things and stays 2.
- The Dashboard keeps scoring v11; v13 is not scored in this request.
- The ambient and chat audio files are placeholders (dummy tracks).

## What was done

- **Design v13 (`src/v13/`):** `identityAkp.ts`, `StartFromFeelingV13`, feeling-chip CTA and `chatParams.ts`, `SignedOutStickyBarV13`, `HomeAmbientAudioV13` / `useHomeAmbientAudio`, `DiscoverSearchBarV13`, `ProgressV13`, `PlanV13`, `WellnessGraphV13`, `StoryV13`, `DataSourcesV13`, `ManageConnectionSheet`, `sourceGuard.ts`, `progressSessions.ts`, `ChatDummyMusicStripV13`, `useV13.ts`, `v13.test.tsx`; changes in Home, Discover, Chat, Progress, Library, Session Detail pages, `AppLayout`, `TabBar`, `SessionGridCard`, `JourneyCard`, `versions.css`, `motion.css`.
- **AI Brain v9 (admin):** composed plans for every StateFlip in `flipPlans.ts`, readiness v9 in `brainReadiness.ts`, `akpDashboardValue.ts` (watchlist, AKP unit economics, identity coverage) on the Dashboard, `stateFlipDepth.ts`, updated What's next.
- **Reports:** `competitorResearch.ts` with `CompetitorResearchPage` and its print page; `ReportCharts.tsx` and `reportColors.ts` on all 9 Report pages; editorial typography in `admin.css`, `ui.tsx`, `ReportHeaderCard`, `ReportSummary`.
- **Changelog:** `ChangelogPage.tsx` at `/admin/changelog` with a v13 / v10 / v9 / v8 / v7 / v6 switcher; `V13BeforeAfterPage` and print with 30 real screenshots in `public/versions/v13/`.

## Files and pages touched

132 files; the full list is in the patch `docs/update-log/patches/U265-e17da36.patch` and in `docs/research/v13-design-notes.md`.

## Staging location

- Consumer: StagingBar Design picker → `v13`; Progress → in-page v1–v4.
- Admin: `/admin/brain-dashboard`, `/admin/whats-next`, `/admin/reports/*`, `/admin/reports/competitor-research`, `/admin/changelog`, `/admin/versions/v13`.

## Goal, baseline and "done when"

- Goal: AI Brain thinking readiness at least 95%; v13 reviewed by the product owner on mobile; every Report readable with charts.
- Baseline: thinking 70, built 53, AKP backend 95, 7 of 125 StateFlip plans.
- Done when: the scores move honestly, v13 runs without touching v1–v12, and `npm run check` passes.

## Results and numbers

- Thinking 70 → 96, built 53 → 73, AKP backend 95 → 100, StateFlip plans 7 → 125 of 125, simulation quality 79 (unchanged), production 2 (unchanged).

## Verification

- At commit (14 Dec): `npm run check` caught two missing registry entries for `/admin/reports/competitor-research` (fixed before commit); `tsc -b` and `oxlint --deny-warnings` passed. Visual checks at 402 px (consumer) and 1280×800 (admin) are described in `docs/research/v13-design-notes.md` §1–18.
- Re-run on 15 Dec (with U266 on top): `npm run check` passed, 155 test files, 1,087 tests.

## Commits

`e17da36` (the change). Its records were not in that push; they were written on 15 Dec in the Logs commit for U265 / U266.

## Open questions and follow-ups

- The 118 model-composed StateFlip plans need a wellness reviewer.
- Moving the Dashboard's `CURRENT_DESIGN` from v11 to v13 has not been asked for.
- `admin_cms` has not been fast-forwarded to this work; `web_prod` untouched.

## Related research, reports and patches

`docs/research/v13-design-notes.md`; `docs/research/admin-akp-dashboard-v9.md`; `docs/research/whats-next-2026-12.md`; `docs/update-log/patches/U265-e17da36.patch`; CHANGE-LOG entry of 2026-12-14; follows [J358](J358-design-v11-and-v12-luxury-explorations.md).
