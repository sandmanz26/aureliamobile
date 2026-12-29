# J522 · Design v23

| | |
| --- | --- |
| **Date** | 2026-12-29 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J522 in `docs/WORK-JOURNAL.md` |
| **Update** | U399 (`8ac35d5`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Talking about the main app. OK, now we will recreate from v8 and add all of that; do it in v23. And use a double agent to work on v24: v24 is the same as v23, only we improve it with the feedback we received during evaluation, but without changing the style. So for v23 and v24 you need to record that the UI style and design system stick to v8." ("All of that" = the list, given just before, of the main-app changes that were asked for with a screenshot.)

## Interpretation and assumptions

Two things were unclear, so two questions were asked before building:

| Question | Answer |
| --- | --- |
| Design 15 already holds most of those requests, but also the guided start, milestones and coach moments, which were not asked for by screenshot. Bring them into v23? | Only what was asked for |
| Which feedback goes into v24? | "All the feedback you got during the simulations, and make sure the UI follows the standard in v8" |

- v23 is built on design 8 itself, not on design 15 with a new coat: design 8's screens stay as they are, and each request is added to them.
- "Stick to v8" is recorded as a standing rule and held by a test.
- v24 is a separate request, built next on this branch by a second agent.

## What was done

**Design v23 on staging: design 8 again, in its own style and design system, plus what was asked for by screenshot.** The product owner (translated): “Talking about the main app: now we recreate from v8 and add all of that; do it in v23. And use a double agent for v24: the same as v23, only improved with the feedback we received during evaluation, without changing the style. For v23 and v24, record that the UI style and design system stick to v8.” **Standing rule recorded (HANDOFF §2 rule 20, CLAUDE.md, tested): the UI style and the design system of v23 and v24 stay with design 8.** Two questions were asked first (J520’s instruction). Answers: v23 = **only what was asked by screenshot** (no guided start, milestones or coach moments); v24 = **all the feedback from the simulations, with the UI to design 8’s standard** (built next, by a second agent, on this branch). Built on 8, not on 9 to 22 (`LINE` base 8; `useV9()` to `useV22()` false; every CSS list that names version 8 also names 23). **The seven items:** (1) the For-you deck as a stack: already in design 8, kept; (2) the film in Discover’s hero with both eyes in view (J364, J374); (3) Progress as one calm page (J381, J441, J370, J379, J380): a sentence over the person’s own check-ins, the next chapter on a dark card, Your journey and Data sources as rows with the plan one tap inside the journey, “Sessions” for “Library”, the six-petal thinking mark; (4) the player from the business owner’s markup with the production seek bar (J401, J441); Finish on your own chapter opens design 8’s check-in, so the line on Progress has something to draw; (5) the floating ask button on Create, Discover, Progress and Me (J426); (6) Others under You in Progress, and “plan” where it said StateFlip (J426); (7) Data sources right under Sessions in Me (J441). **In place of the guided journey** (v15’s versions read it): the person’s own journey and check-ins (`lib/journey.ts`) and the model’s next chapter (`lib/journeyStory.ts`); no review sample, so with no check-in the line is empty and says so. **Measured** (`docs/reports/ui-battle/capture.mjs`, five screens, the same stored journey): colours from the system 96% in design 8 → 97% in v23; text on the type scale 52% → 64%; spacing 96% → 97%; radius 100% → 100%; small tap targets 18 of 54 → 15 of 57. **Frozen layouts:** designs 8, 15 and 21 on Home, Discover, Progress, Me and Chat at 402px against a build of the previous head: 0 pixels differ on 14 of 15 screens; design 8’s Me differs in the build badge’s commit id only (647 px in one 120 × 18 box). **Seen** in the built app at 402, 375 and 1440: every item, no sideways scroll, no page error. Tests 2,286 passed; typecheck and lint clean. **Weak points:** Home and Chat are design 8’s own and still carry its off-scale text (28% and 43% on the type scale); the player’s panel takes its colour from the cover, which is not a token; Others shows the catalogue’s example figures; the film and the floating ask reuse v13’s and v15’s parts unchanged; Chromium only, no real phone; no blind vote on v23; a person who has not started a journey sees an empty line.

## Files and pages

`src/v23/`, `src/pages/WellnessPage.tsx`, `PlayerPage.tsx`, `ExplorePage.tsx`, `ProfilePage.tsx`, `SessionsPage.tsx`, `ChatPage.tsx`, `HomePage.tsx`, `src/layouts/AppLayout.tsx`, `src/components/wellness/ProgressAnalyticsV6.tsx`, `src/versions/`, `src/styles/versions.css`, `src/styles/motion.css`, `public/versions/v23/`, `docs/reports/ui-battle/capture.mjs`, `CLAUDE.md`, `docs/HANDOFF.md` §2. Pages: `/explore`, `/wellness`, `/play/:slug`, `/profile`, `/sessions`, `/chat`, `/home`.

## Where to see it on staging

The version picker in the staging bar → Version 23. Progress draws its line after two check-ins: play your own chapter, press Finish, and answer "How do you feel now?".

## Goal, baseline, done when

- **Goal:** one design that is design 8 to the eye and holds every change that was asked for with a screenshot.
- **Baseline:** those changes lived in designs 13 to 15, which follow the design system less (68% of colours in design 15 against 96% in design 8).
- **Done when:** all seven items are on screen in the built app, v23 is not below design 8 on colours, type and spacing, and designs 1 to 22 look the same as before.

## Results

| The same five screens | Design 8 | Version 23 |
| --- | --- | --- |
| Colours from the system | 96% | 97% |
| Text on the type scale | 52% | 64% |
| Spacing on the scale | 96% | 97% |
| Corners on the radius scale | 100% | 100% |
| Tap targets under 44px | 18 of 54 | 15 of 57 |

| Frozen layouts at 402px | Result |
| --- | --- |
| Designs 8, 15, 21 × Home, Discover, Progress, Me, Chat | 0 pixels differ on 14 of 15 |
| Design 8, Me | 647 pixels, all in the build badge's commit id |

## Verification

`npx vitest run` (2,286 passed), `npm run typecheck`, `npm run lint`. The built app at 402 × 874, 375 × 667 and 1440 × 900, signed in, with four stored check-ins: each item read from the page by a script and every picture looked at (Progress, Others, Your journey, Data sources, Discover, the ask field open, Me, Sessions, the player, the player paused, the check-in after Finish, Chat); no sideways scroll, no page error.

## Commits

`8ac35d5` (code), then the records commit.

## Open questions

- v24: built next.
- Home and Chat in design 8 hold most of the off-scale text sizes. Bringing them to the type scale would change design 8's look a little; not done without being asked.
- A blind vote of v23 against design 8 and design 21, and a real phone.

## Related documents

`docs/reports/ui-battle/`, `docs/requests/J519-ui-battle-design-8-against-15-18-21.md`, `docs/requests/J521-design-v22.md`, the request files of J364, J374, J370, J379, J380, J381, J401, J426, J441.
