# J486 · Design v17 on Journey, Me, Welcome and Start

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J486 in `docs/WORK-JOURNAL.md` |
| **Update** | U374 (`9e19ec6`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "Yes, do the other screens too." (After J485's Tonight.)

## Interpretation and assumptions

- The screens a person meets every week first: Journey, Me, and the way in (Welcome, Start).
- The chat and the player are product UI with their own long history; they get the paper, not a new layout, in this pass.

## What was done

**Design v17 on the other screens.** Journey: one sentence, your own line, the path as five lights; tonight’s chapter and the block about other people are not there. Me: who you are, what you are working on, Get help now first, three short groups; no cover photo, counts or credit balance. One onboarding: Welcome’s “Let’s begin” goes straight to Tonight’s first question. Welcome and Start in the same warm room with light, large headings.

## Files and pages

`src/v17/JourneyV17.tsx` and `src/v17/MeV17.tsx` (new), `src/v13/ProgressV13.tsx`, `src/pages/ProfilePage.tsx`,
`src/pages/OnboardingPage.tsx`, `src/styles/motion.css`, `src/versions/versions.ts`, `docs/design/v17-ux-audit.md` (§5).

## Where to see it on staging

Design picker → v17, signed in, at phone width: Journey (`/wellness?journey=new`, `?journey=tonight`), Me, and a first
sign-in for Welcome.

## Goal, baseline, done when

- **Goal:** moving between the tabs stays in one calm room.
- **Baseline:** only Tonight had the v17 look.
- **Done when:** Journey and Me answer audit findings A2, A4, A6 and A7, and there is one onboarding (A5).

## Results

Done for the five screens named. Journey with a plan: 2 actions in view (was 5 with a second Play); Me has no counts.

## Verification

Types, lint, build and tests pass (two new tests: Journey's five lights, Me's order and what it leaves out). Driven at
402px: a first sign-in lands on Welcome, "Let's begin" opens Tonight's first question, a choice opens Start at its
second question; Journey in both states; Me. No sideways scroll. Not checked: desktop for these screens, a real phone,
the deployed staging site.

## Commits

`9e19ec6`, and the commit that adds this file.

## Open questions

- The chat and the player: restyle them, or leave product UI alone?
- The Library still shows the creator marketplace (audit A4): rebuild, or retire?
- The desktop sidebar still says Create, Discover and Progress.
