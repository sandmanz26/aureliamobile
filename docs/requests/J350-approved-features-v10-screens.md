# J350 · Approved features built, part 2: design v10 consumer screens

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Product owner (the business owner approved the features, A99) |
| **Kind** | Code |
| **Journal** | J350 in `docs/WORK-JOURNAL.md` |
| **Update** | U261 (`8a5b50a`) in `docs/UPDATE-LOG.md` |

## Original request

Part 2 of 2: build the consumer screens for the seven approved features as a new design version, v10 = v9 + approved features, staging only, behind `RELEASES.uiV10`, not on production. v1–v9 unchanged; the AI brain (`src/brain`) imported lazily. Features: the first chapter in three minutes (three questions, crisis → route to care, match or clarify, honest wait, ready-made chapter after 40 s, play); safety notes on session details and "Get help now" in Me and chat; a matched StateFlip and its plan on Create and chat in plain words; the steering check-in after a session, plugged into the daily check-in with the once-a-day rule; pacing mode and one reminder (.ics); proactive chat from `recommendFromPlan`; the monthly recap driving the v8 journey story (five cards, one shareable). Optionally "Next for you". Keep v9's simplicity, record word counts, ship a "what changes" dialog with 402px previews, an admin sign-off page, the shipped status, a scorer re-run reported honestly, CLAUDE.md, every log. Mobile included, on the product owner's explicit request.

## Interpretation and assumptions

- The wait shows a render time drawn from the Fast preset's own P50/P95, since nothing is generated yet; the chapter plays a catalogue recording as a stand-in (`standInSlug`).
- The simplified player has no sheet, so the check-in brings its own portalled sheet; it asks the 0–10 item before and after and writes today's daily entry, marking the daily sheet as asked.
- Health notes (conditions) are set in Settings, never asked before chapter 1; session cautions read the session's own words with the AI-labelled rules.
- The recap uses the person's own v10 check-ins when the month has three or more; otherwise a simulated example month, labelled Example.
- "Next for you" was done (one card, Start) for signed-in Create.
- The version dialog's "before" for screens v9 never captured is a v9 capture stored as `public/versions/v10/before-*.webp`.

## What was done

`src/v10/` (store, `useV10`, FirstChapterV10, HelpRouteV10, HelpNowPageV10, FlipPlanCardV10, SafetyNotesV10, SteerCheckInV10, PacingSettingsV10, NextForYouV10, RecapStoryV10, ProgressRecapV10), all lazy from the pages; `src/brain/appHelpers.ts` (sessionCautions, exampleRecap, planOutline, planLead); v9 CSS widened to v10; version entry with seven previews and per-screen bullets; Admin → v10 before / after; `SHIPPED[].ui` and the shipped report badge; tests.

## Files and pages touched

`src/v10/*`, `src/brain/{index,appHelpers}.ts`, `src/pages/{Onboarding,Home,Chat,Player,Profile,SessionDetail,AccountSettings,Wellness}Page.tsx`, `src/components/{chat/ProactiveMessage,wellness/JourneyV8}.tsx`, `src/versions/{versions,releases}.ts`, `src/styles/versions.css`, `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/admin/pages/V10BeforeAfterPage.tsx`, `src/admin/data/{v10Features,productGoals,productGoalsLive}.ts`, `src/admin/components/ShippedReport.tsx`, `src/designsystem/catalogue.ts`, tests, `public/versions/v10/*.webp`, `CLAUDE.md`, `docs/research/v10-approved-features.md`.

## Staging location

Staging, design picker → v10. Routes: `/welcome` (after a first sign-in), `/help-now`, `/settings`, `/wellness`, `/chat`, a session's details, your own chapter's player; Admin → v10 before / after (`/admin/versions/v10`, hidden menu entry). Not on production.

## Goal, baseline and "done when"

Each feature's loop is in What's next. Done when is unchanged: activation, feels better, back after a week and the safety audit are read in the pilot or from production screens.

## Results and numbers

Words at 402px (measured): onboarding 8 → 8, wait 37 (new), route to care 50 (new), Create 1,007 → 1,053, chat 93 → 80, player 8 → 33, Settings 18 → 104, Session details 137 → 155, Progress 118 → 117, Me 23 → 19. Scores (computed): nothing moves. North Star 35 → 35, simulation quality 74 → 74, production readiness 2 → 2, verdicts unchanged; the buyer agents read production v3 (staging v5), and v10 is staging only. Bundle: main entry 383,991 → 386,614 bytes (+0.7%).

## Verification

Typecheck, lint, the full suite (`npx vitest run --maxWorkers=2`, 141 files) pass; `npm run build` passes. Driven in Chromium on a local vite (port 5691, throwaway password) at 402 and 1280: every screen above, the crisis path, the recap story and the version dialog; no horizontal scroll and no page errors; the daily sheet closed (marked asked) before shots.

## Commits

`8a5b50a` (code); the logs commit follows.

## Open questions and follow-ups

Clinical lead review of the helplines, crisis wording and contraindication rules; real generation and timing; v10 to production only on request.

## Related research, reports and patches

`docs/research/v10-approved-features.md`, `docs/research/approved-features-build.md` (part 1, J349), `docs/update-log/patches/U261-8a5b50a.patch`, CHANGE-LOG 2026-12-10 entry.
