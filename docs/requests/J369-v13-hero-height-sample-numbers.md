# J369 · Design v13: fixed-height Home hero, no feeling shelf, Example numbers, About as a caption

| | |
| --- | --- |
| **Date** | 2026-12-15 |
| **Requested by** | Product owner (mobile change explicitly requested; whether it came from the business owner is not recorded, so no EUGENE-CONTEXT A-row) |
| **Kind** | Code (consumer, staging only, v13 only) |
| **Journal** | J369 in `docs/WORK-JOURNAL.md` |
| **Update** | U273 (`a6c9856`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U273-a6c9856.patch` |

## Original request

1. Remove the "Start from a feeling" shelf from v13 Home / Create (the "Sleep · Let the day go", "Breathe · Three slow minutes" photo cards). Keep the feeling chips row. Remove dead code and its tests, re-check the page rhythm.
2. Fix the Home hero's height: the personal line (Identity AKP) clamped to one line with an ellipsis; the headline exactly two lines (line-clamp 2 with a reserved min-height of two line-heights) at every width; signed out and signed in, long names included. Test short and long lines at 402 and 1280.
3. "Your numbers": a realistic, deterministic sample labelled "Example" while there are no real check-ins (for example 4 of 5 pleasant, +0.5 lifting, 42 min, 6 chapters by week) with the gold glyphs; real data replaces it. Decide on the empty state for a signed-in person with zero data.
4. Progress → Overview: remove the "About this" disclosure; show the sentence as quiet caption text; keep Watch your month.

Also: Changelog previews for Home and Progress, logs, screenshots at 402×874.

## Interpretation and assumptions

- "Signed out and signed in" for a one-line personal line means the line must exist signed out too, otherwise the hero changes height at sign-in. Signed out it is the same Identity AKP line without a name ("Your evening wind-down").
- "Exactly two lines at every width": at 1280 the headline fits on one line, so a clamp alone would leave a blank second line. A line break after the cycling word makes it truly two lines everywhere, and the clamp plus `min-h-[2lh]` guard it.
- The sample is shown to everyone with zero check-ins. Home's numbers are signed-in only already, so "first visit / demo" and "signed in with zero data" are the same person here; the caption keeps the honest message that their own figures replace the example.
- The sample's minutes are varied sample chapter lengths (3 to 9 min), not the 3-then-10 rule the real rows use, so the figures match the asked-for example. The Me page has no sample of its own, so there was nothing else to match.

## What was done

- `src/v13/StartFromFeelingV13.tsx` deleted, its render and import removed from `HomePage.tsx`, its two tests removed or rewritten. The `from: 'feeling'` chat param stays: Progress still uses it.
- Hero: the personal line renders on v13 always, `h-18`, `truncate` with the full text in `title`; the headline `line-clamp-2 min-h-[2lh]` with a `<br>` after the cycling word.
- `v13SampleNumberRows()` and `v13HomeNumbers(list)` in `src/v13/homeNumbers.ts` (pure, tested); `HomeNumbersV13` shows an "Example" chip and "What this looks like after a few chapters. Yours replaces it after your first check-in."
- `CalmOverviewV13`: the About this button and its state removed; the sentence is a 12px caption under Watch your month.
- Previews recaptured: `public/versions/v13/create.webp`, `home-numbers.webp`, `progress-overview-calm.webp` (23 to 28 KB); captions in `versions.ts` and `src/admin/data/v13Brief.ts` updated.

## Files and pages touched

`src/pages/HomePage.tsx`, `src/v13/homeNumbers.ts`, `src/v13/homeNumbers.test.ts`, `src/v13/HomeNumbersV13.tsx`, `src/v13/CalmOverviewV13.tsx`, `src/v13/v13.test.tsx`, `src/v13/StartFromFeelingV13.tsx` (deleted), `src/versions/versions.ts`, `src/admin/data/v13Brief.ts`, three preview images. Pages: `/home` and `/wellness` on design v13.

## Staging location

Staging, design picker → v13, Create (`/home`) and Progress (`/wellness`, Overview). Gated by `useV13()` (`RELEASES.uiV13`). Not on production.

## Goal, baseline and "done when"

Goal: first-session clarity on Create and calm on Progress. Baseline: the hero moved when the line or headline changed length; Your numbers showed dashes to new people. Done when the hero measures the same height in every state at 402 and 1280 and a new signed-in person sees a labelled example. Met.

## Results and numbers

Measured with Playwright: personal line 18px and headline 64px at 402 and 1280, signed out, signed in (short and an 80-character line) and across all four cycling words; composer top unchanged within each state; no horizontal overflow at 402. The sample figures are illustrative, labelled Example, not measured.

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (full suite). Screenshots at 402×874: Home signed out, signed in (short and long line), Home bottom with the Example numbers, Progress Overview with the caption; Home signed in at 1280.

## Commits

`a6c9856` (the change); the logs commit follows it.

## Open questions and follow-ups

None waiting.

## Related research, reports and patches

`docs/research/v13-design-notes.md` §21, `docs/update-log/patches/U273-a6c9856.patch`, CHANGE-LOG entry of 2026-12-15 (U273, J369). Follows J368 ([J368-v13-recent-chats-journey-popups.md](J368-v13-recent-chats-journey-popups.md)).
