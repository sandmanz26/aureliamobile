# J523 · Design v24

| | |
| --- | --- |
| **Date** | 2026-12-29 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J523 in `docs/WORK-JOURNAL.md` |
| **Update** | U400 (`ffa4134`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "And use a double agent to work on v24. v24 is the same as v23, only we improve it with the feedback we received during evaluation, but without changing the style. For v23 and v24 you need to record that the UI style and the design system stick to v8."

## Interpretation and assumptions

Questions asked before building, and the product owner's answers (29 Dec):

| Question | Answer |
| --- | --- |
| Which feedback goes into v24? | All the feedback from the simulations; the UI to design 8's standard |
| A real chapter (ends on time, the practice chosen by the brain for the health notes)? | In, as logic under design 8's screens; the goal is the one from Welcome |
| Care between chapters came from competitor research and the product audit, not a simulation. Still in? | In, with its origin recorded |
| Invented counts and claims on screen? | Removed in v24 only |
| Design 8's own text is 52% on the type scale. Leave it and hold only new parts to the scale? | Yes |

Decided by the lead: keep the floating ask; clinical items stay out until the clinical lead has seen them; the help page uses wording already in the app; no cue tones (the standing rule keeps design 8's means).

Assumption to check with the clinical lead: design 8 has six goals and the brain four plans (sleep → sleep; calm → less stress; regulate, clarity and focus → worry less; energy → lift a low mood).

## What was done

**Design v24 on staging: v23 plus what the simulations and evaluations found, drawn in design 8’s style.** The product owner (translated): “use a double agent to work on v24: the same as v23, only improved with the feedback we received during evaluation, without changing the style”; asked which feedback: “all the feedback you got during the simulations, and make sure the UI follows the standard that is in v8”. A second agent first wrote the inventory (87 rows from 143 findings: 60 in, 5 in part, 21 out, 1 already true; `docs/design/v24-feedback-plan.md`), then four questions were put to the product owner (a real chapter: in; care between chapters: in, with its origin recorded; invented counts and claims: removed in v24 only; design 8’s own text sizes: left, only new parts held to the scale), then it built v24 on v23 (`RELEASES.uiV24`, `src/v24/`, `LINE` base 23). **Built:** help first (every field that takes text is read for risk before anything answers, signed out too; `HelpV24`; no chapter that day), help in reach on Create, Progress and Me, health notes by tapping (after chapter 1 and in Me), the person’s own chapter as a real practice (the brain’s pick for goal and health notes with one line of why, one tap plays, it ends on time, Shorter, Carry on, then design 8’s check-in), a word for the feeling, the night question and this week, 44px targets on Create and in the chat composer, and no invented play counts or live sessions on v24. **Left out whole, said in the plan’s section 6:** the Play dock and Create’s order, plain-words copy, one onboarding; **in part:** care (no “something for right now”), help in reach (not in the chat’s menu), nothing invented (claims inside design 8’s check-in text and sample rows stay). Logic is imported from designs 16 to 20; nothing of their look, no cue tones (a chapter’s sound is the session’s recording, started by the tap). **Measured** (five screens, same script): colours from the system 96%, 97%, 99%, text on the type scale 52%, 64%, 70%, spacing 96%, 97%, 97%, small tap targets 18 of 54, 15 of 57, 0 of 65 (design 8, v23, v24). **Frozen layouts** at 402px against the build of v23: designs 8, 15, 21 and 23 on five screens, 0 pixels differ on 17 of 20; Me in 8 and 23 differ only in the build badge’s commit id; design 21's Home differs by 60 pixels in one small spot on two runs, the same spot the v23 work recorded before v24 existed (a moving dot of that screen, not a file v24 changed). **Walked** in the built app at 402, 375 and 1440: a first evening from a stored journey (one tap plays, the practice's lines, it ends at 5 minutes by its own clock, the check-in, a word, the health card, Done, Progress shows chapter 2) and the next morning (the night question, “The same as last time”, Shorter gives 3 minutes, stopped half-way it says Carry on); a risk sentence typed on Create (signed in and signed out), in the chat and in the floating ask each opened the help page, with no chapter offered on Progress that day; no sideways scroll on any of 13 screens at each width; at 375 × 667 the floating ask sits over the right end of the Play button. **Weak points:** the walk starts from a stored journey, not from Welcome and the first build in the chat; design 8’s six goals are read as the brain’s four plans by an assumed table; with no network for the recording a chapter does not start; nothing clinical was reviewed; no blind vote on v24; Chromium only. Tests 2,301 passed (the whole suite), typecheck and lint clean..

## The findings, in numbers

87 rows from 143 findings (twelve sources: the app-exploration run and its held notes, Iterations 9th to 11th, the board's feature needs, the audits of designs 17 to 21, the product audit, the UI comparison). Verdicts in the plan: 60 in, 5 in part, 21 out, 1 already true. Out, by reason: coach behaviour with no AI coach in the app, only a new look or sound or motion could meet it, not the consumer interface. Of the 13 packages the "in" rows were ordered into: 6 built whole (W0, W1, W3, W4, W12, and W5 but for onboarding's Skip), 3 in part (W2, W8, W10), 3 left out whole (W6, W7, W9), 1 checked only (W11). The rows behind W6, W7 and W9, the chat's help row, "something for right now" and the claims in design 8's own texts are the "in" rows that did not make it.

## Files and pages

`src/v24/`, `src/v18/useHelpFirst.ts`, `src/v15/AskFabV15.tsx`, `src/v23/ProgressHomeV23.tsx`, `src/pages/{HomePage,PlayerPage,ProfilePage,ExplorePage,SessionDetailPage}.tsx`, `src/components/chat/ChatComposer.tsx`, `src/components/ui/SessionGridCard.tsx`, `src/App.tsx`, `src/versions/`, `src/styles/{versions,motion}.css`, `public/versions/v24/`, `docs/design/v24-feedback-plan.md`, `CLAUDE.md`. Pages: `/home`, `/wellness`, `/profile`, `/play/<own chapter>`, `/help-now`, `/chat`, `/explore`.

## Where to see it on staging

The version picker → Version 24. A chapter needs a journey: make a first session in the chat, then Progress or Create shows "Play chapter 1". `?speed=30` on the chapter's address runs it faster.

## Goal, baseline, done when

- **Goal:** v23, safer and more useful, in the same look.
- **Baseline:** v23: typed words are not read for risk, a chapter is a 20-second recording, 26% of things to tap are under 44px.
- **Done when:** help comes first in every field, a chapter ends on time and is picked around the health notes, the style measurement is not below v23, and designs 1 to 23 look the same.

## Results

| | Design 8 | v23 | v24 |
| --- | --- | --- | --- |
| Colours from the system | 96% | 97% | 99% |
| Text on the type scale | 52% | 64% | 70% |
| Spacing on the scale | 96% | 97% | 97% |
| Radius on the scale | 100% | 100% | 100% |
| Tap targets under 44px | 18 of 54 (33%) | 15 of 57 (26%) | 0 of 65 |

## Verification

`npx vitest run --maxWorkers=2`: 302 files, 2,301 passed. `npm run typecheck`, `npm run lint` clean. The built app at 402 × 874, 375 × 667 and 1440 × 900, signed in, from a stored journey with a real catalogue session: the walk above, read from the page by script; pictures looked at: Create, Progress (new, after chapter 1, the next morning), the chapter (402 and 1440), the check-in with the word and the health card, Me, the help page, Progress at 375. Not looked at one by one: the other 375 and 1440 pictures, Discover, the risk day on Progress. The measurement: `docs/reports/ui-battle/capture.mjs` on 8, 23 and 24. Frozen layouts: 8, 15, 21, 23 × Home, Discover, Progress, Me, Chat at 402px against the build of v23's code (not a fresh build of the merged head).

## Commits

`ffa4134` (code), then the records commit. The plan: `444c12e`.

## Open questions

- W6, W7, W9 and "something for right now": build them, or leave v24 as it is?
- The goal-to-plan table and every health and help wording: the clinical lead.
- A blind comparison of design 8, v23 and v24.

## Related documents

`docs/design/v24-feedback-plan.md`, `docs/requests/J522-design-v23.md`, `docs/reports/ui-battle/`, HANDOFF §2 rule 20.
