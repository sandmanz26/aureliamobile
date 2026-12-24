# J484 · Design v17: a UX audit, then a free redesign

| | |
| --- | --- |
| **Date** | 2026-12-24 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J484 in `docs/WORK-JOURNAL.md` |
| **Update** | U372 (`5da06cb`) in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "And a v17 that is truly free, but still thinking as head of product, head of design, senior
UX designer and head of brand, starting with a UX audit." (Part 2 of the request in J483.)

## Interpretation and assumptions

- Audit first, written down with counts from the running app; then design from its findings.
- "Free" means free of v16's layout, not of the brand, the safety rules or the plan's logic.
- A first cut that can be judged on a phone today, not every screen at once.

## What was done

**Design v17: a UX audit, then a free redesign (first cut).** The audit of v16 at 402px (twelve findings, measured: `docs/design/v17-ux-audit.md`) found that the home does not answer “what do I do tonight?” (18 actions and 116 words in view), the plan lives in two tabs, and Discover shows another product. v17: the home is **Tonight** (one sentence, one action in thumb reach, an ask field; before a plan, the first question), three tabs (Tonight, Journey, Me), the library one link away, no floating ask. Tonight with a plan: 18 → 5 actions, 116 → 54 words, 8 → 4 type sizes. Staging only (`RELEASES.uiV17`). An expert review, no real users.

## Files and pages

`docs/design/v17-ux-audit.md` (new), `src/v17/` (new), `HomePage.tsx`, `TabBar.tsx`, `AppLayout.tsx`, `WellnessPage.tsx`,
`inherits.ts`, `versions.ts`, `releases.ts`, `versions.css`, `motion.css`, six pictures in `public/versions/v17/`.

## Where to see it on staging

The Design picker → v17, signed in, at phone width: `/home?journey=new`, `/home?journey=tonight`, `/home?journey=missed`.

## Goal, baseline, done when

- **Goal:** a home that answers "what do I do tonight?" with one action.
- **Baseline:** v16's Create with a plan: 18 actions, 116 words and 8 type sizes on the first screen.
- **Done when:** one primary action on the first screen, and the counts are lower.

## Results

Tonight with a plan: 5 actions, 54 words, 4 type sizes in the page (the tab label is a fifth). Before a plan: 7 actions,
38 words.

## Verification

Types, lint and the consumer tests pass (six new). Built and driven at 402px and 1440px: both states of Tonight, the
three tabs, a typed ask arriving in the chat. Not checked: the deployed staging site and any real person.

## Commits

`5da06cb`, and the commit that adds this file.

## Open questions

- Should the library stay one link away, or come back as a tab?
- The middle of Tonight is empty on a tall phone: leave it quiet, or use it?
- The next screens for v17: one onboarding, Me, Journey, the desktop sidebar.
