# J506 · Design v20: care between chapters, after research and a roast

| | |
| --- | --- |
| **Date** | 2026-12-25 |
| **Requested by** | The product owner |
| **Kind** | Code + design + research |
| **Journal** | J506 in `docs/WORK-JOURNAL.md` |
| **Update** | U391 (`bf37005`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "Continue with v21, then fix the UX that is there, improve the experience, and consider competitor research and how we can serve an app for wellness. Think deeper, roast, then update."

## Interpretation and assumptions

- v20 did not exist, so the next version is v20; the product owner was told.
- "Competitor research" = what the leading sleep and calm apps do and what the evidence says keeps people practising, with sources.
- "Roast, then update" = name what is weak in v19 first, then change only what a finding supports.
- J465 holds: rules and the brain's file in the browser, no AI, no backend.

## What was done

**The next design version, after competitor research and a roast of v19.** Design v20 (staging), built on v19: a reminder as a calendar file, asked once after the first chapter and changeable in Me; “Something for right now” on Today (three minutes, by rule, not counted as a chapter); a word for the feeling after a chapter; “How was the night?” the next morning; milestones by nights in a week, not in a row; This week on Journey; “practice, not treatment” on the plan; the chat names tonight’s real practice. Desktop rules for the new parts. Rules only, no AI, no backend. The request said “v21”; v20 did not exist, so this is v20. v18 and v19: 0 pixels changed.

## Files and pages

`src/v20/`, the v18 screens, `src/styles/desktop.css`, `src/versions/`. Report: `docs/design/v20-research-and-roast.md`.

## Where to see it on staging

Design picker → v20 → sign in → `/start` (the plan), play a chapter (`?speed=30`), then Today, Journey and Me → Reminder.

## Goal, baseline, done when

- **Goal:** the app is useful in the hours between chapters, and progress does not punish a missed night.
- **Baseline (v19):** no reminder on this line; nothing for a hard moment short of a chapter; milestones by nights in a row; the night itself never asked about.
- **Done when:** each part has a test, and the running app was looked at on three phone sizes and two desktop sizes.

## Results

All eight changes (C1 to C8 in the report) are in v20.

## Verification

`src/v20` 9 tests; 187 related tests; types, lint, build. Built app at 320 × 568, 375 × 667, 393 × 852 (phone user agent, touch), 1440 and 1024: no sideways scroll, every button in reach. v18 and v19 against the build before, phone and desktop, five screens each: 0 pixels.

## Commits

`bf37005` (code), then the records.

## Open questions

- No real person has used v20; the milestone sizes and the word list are ours.
- The reminder is a calendar file; the app cannot know whether it was added.
- Chromium only, no real Safari.

## Related documents

`docs/design/v20-research-and-roast.md`, `docs/design/v19-ux-audit.md`, `docs/requests/J505-tab-bar-on-a-real-phone.md`.
