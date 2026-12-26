# J510 · Design v21: micro-interactions, and two fixes in v20

| | |
| --- | --- |
| **Date** | 2026-12-26 |
| **Requested by** | The product owner |
| **Kind** | Code + design |
| **Journal** | J510 in `docs/WORK-JOURNAL.md` |
| **Update** | U392 (`7bd2b48`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Then improve the micro-interactions and perfect the UX in v20 and 21."

## Interpretation and assumptions

- v21 did not exist. New work goes in a new version, so the micro-interaction layer is v21, built on v20; v20 stays comparable.
- "Perfect the UX in v20" = fix what was actually wrong in v20 (two things found by looking), in v20 itself.
- A movement must tell the person something. No decoration, no new sound, nothing new asked.

## What was done

**Micro-interactions and UX polish for v20 and the next version.** The request named “v20 and 21”; v21 did not exist, so the new layer is design v21 (staging), built on v20, and two real defects were fixed in v20 itself. v21: a chosen answer settles with a tick and the others step back; the right-now sheet slides up with a handle and closes on Escape; the three minutes have a breathing light in a ring (still for people with a breathing or panic note); the week on Journey is seven days; an answered card folds away; the landed tab lifts once. v20 and v21: the reminder question sits under the ask field, and the after screen has a soft edge where it scrolls. Nothing moves under reduce-motion. v19 unchanged (only the commit id in the staging bar differs).

## Files and pages

`src/v21/`, `src/v20/CareV20.tsx`, `src/v18/TodayV18.tsx`, version plumbing. Report: `docs/design/v21-micro-interactions.md`.

## Where to see it on staging

Design picker → v21 → sign in → `/start`, play a chapter (`?speed=30`), choose a word; Today → Something for right now; Journey → This week.

## Goal, baseline, done when

- **Goal:** every tap is answered, and nothing moves without a reason.
- **Baseline (v20):** seven weak points, listed in the report (R1 to R7).
- **Done when:** each has a change, the rules are tested, and the running app was looked at on a phone size and two desktop sizes.

## Results

Seven micro-interactions (M1 to M7) in v21; two fixes (F1, F2) in v20 and v21.

## Verification

`src/v21` 5 tests; 191 related tests; types, lint, build. Built app at 402 × 874 with motion on, v20 beside v21, no sideways scroll; 1440 and 1024 for Today and Journey. v19 against the build before, phone and desktop, five screens each: only the commit id differs.

## Commits

`7bd2b48` (code), then the records.

## Open questions

- No real person has used v21.
- The sheet cannot be dragged down with a finger.
- Chromium only, no real Safari.

## Related documents

`docs/design/v21-micro-interactions.md`, `docs/design/v20-research-and-roast.md`.
