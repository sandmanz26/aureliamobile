# J498 · Design v18: a chapter that ends

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J498 in `docs/WORK-JOURNAL.md` |
| **Update** | U380 (`e9cd874`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian, with a screenshot of the v18 player: "v18 keeps getting stuck here; you did not check. Please
audit again and make sure it is better than before. The journey must be really good, the UX too, and the flow must be
smooth."

## Interpretation and assumptions

- "Stuck": the chapter never ends. The cause is the content, not the button, so the chapter itself was rebuilt.
- "The journey must be really good" includes the two must-haves of the J494 audit (help first, one health question), on
  v18 only. The product owner had been asked about them and had not answered; staging and one design version is the
  smallest place to put them. Production is untouched.

## What was done

**Design v18, second audit: a chapter that ends.** On staging a v18 chapter never ended: it was a 20-second recording on a loop, known at hand-over and shipped anyway. A chapter is now a guided practice (eight, from brain v4, no breath holds) exactly as long as the minutes chosen; it starts with one tap, ends by itself, asks how they feel, counts answered or not, and can be carried on. Two hard nights get three gentle minutes. What is typed on Today, Journey, the player and the chat is read for risk first (help, no session, no chapter that day), and one health question rules practices out. The whole journey was walked in the built app over a week; fifteen findings (R15 to R29) and what is still weak are in `docs/design/v18-ux-audit.md` §9.

## Files and pages

`src/v18/`, `src/v15/` (`milestones.ts`, `useJourneyV15.ts`, `useCoachAction.ts`, `coach.ts`, `CoachCardV15.tsx`,
`MilestonePathV15.tsx`, `store.ts`), `src/audio/AudioPlayerContext.tsx`, `src/pages/ChatPage.tsx`, `OnboardingPage.tsx`,
`src/App.tsx`, `src/versions/`, `src/styles/motion.css`, `scripts/v18-safety.mjs`, `public/versions/v18/`, `CLAUDE.md`,
`docs/design/v18-ux-audit.md` §9.

## Where to see it on staging

Design picker → v18, signed in. `/home?journey=new` for the whole start; `/home?journey=tonight`, tap the light. Add
`?speed=30` to a `/play/…` address to watch a chapter end in seconds.

## Goal, baseline, done when

- **Goal:** every tap leads somewhere obvious, nothing loops, nothing traps.
- **Baseline:** a 20-second loop called 10 min; two taps to play; a crisis line answered with a session.
- **Done when:** a week of use can be walked from Welcome to Journey, and every chapter ends exactly on time.

## Results

Done. See the before → now table in the audit, §9.

## Verification

- Types, lint and build clean. Tests: `src/v18` (42, new: every practice ends on time at 3, 5, 10 and 15 minutes; health
  filters; the player ends once by itself; asleep; carry on; declined answers count; the screen equals brain v4's on its
  held-out lines, read only), and `src/v13` to `src/v17`, versions, pages, chat, components, sim, pilot, audio.
- Walked in the built app at 402px over several moved days, and at 1440px; offline; reduced motion; reload; back.
- **Not checked:** a real phone, a locked phone, sound and the read-aloud voice by ear, a screen reader, the deployed
  staging site, any clinician, teacher or user.

## Commits

`e9cd874`, and the commit that adds this file.

## Open questions

- A recorded voice for the eight practices, and a longer bed under them.
- A clinical lead's review of the net, the health question and the help list; whether production gets them.
- A place to change the health answer later.

## Related documents

`docs/design/v18-ux-audit.md`, `docs/reviews/product-audit-2026-12/AUDIT.md`, `docs/requests/J489-design-v18.md`.
