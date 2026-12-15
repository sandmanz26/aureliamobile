# J362 · Design v13 Home: Your numbers in white and gold

| | |
| --- | --- |
| **Date** | 2026-12-15 |
| **Requested by** | Business owner (relayed by the product owner) |
| **Kind** | Code (consumer, staging only, v13 only, signed in; mobile change explicitly requested) |
| **Journal** | J362 in `docs/WORK-JOURNAL.md` |
| **Update** | U268 (`73b048d`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U268-73b048d.patch` |

## Original request

Add the v12.4 Today "Your numbers" section (title, See all, the subline "From your own check-ins. Nothing here is a score to keep.", one grouped card of four rows with a big number, unit, period and a tiny glyph, then "Need someone now?" and "Explore other sessions") to the v13 Home (Create) for signed-in people, restyled in Aurelia's branding: light/white surfaces, the gold gradient accent, espresso text, Mulish; not the dark obsidian look. Real values with honest empty states; a negative value must not look alarming; signed-out Home and v1–v12 unchanged; no horizontal scroll at 402px.

## Interpretation and assumptions

- v13 is built on v8, whose check-in writes `aurelia.journey` (a mood from 1 to 5), not v12's before/after store. All four rows read the journey so Home and Me agree: Time for you and Chapters use `v13MonthTotals`, the helper the v13 Me cover already uses.
- How you left keeps the mood on its own scale ("4 of 5, pleasant") instead of converting it to "of 10". Change per chapter is the average mood step between the last check-ins (up to seven); a dip reads "−1 average, a softer stretch" in espresso, a rise "lifting", no change "steady".
- No example data is shown, so no "Example" label was needed; a first-time person sees dashes and zeros with "After your first chapter" and the subline "Your first check-in will show here, after your first chapter."
- Placement: the composer sits in the hero, so the section goes right after the next-chapter card (the existing signed-in content) and before the hero and composer. The next-chapter card already lists the chapters; the section shows totals, not a second list.
- "See all" goes to Progress (`/wellness`); "Need someone now?" to the existing `/help-now`; "Explore other sessions" to Discover (`/explore`). The section header has no floating control over it.

## What was done

- `src/v13/homeNumbers.ts` (rows, with `homeNumbers.test.ts`) and `src/v13/HomeNumbersV13.tsx` (lazy; one white card with hairline rows, the latest feeling tinted by the gold text gradient, gold-tint glyphs).
- `src/pages/HomePage.tsx`: renders it for `v13 && member` only.
- `src/versions/versions.ts`: a v13 "Create (signed in)" preview and changelog line; `public/versions/v13/before-home-numbers.webp` (24 KB) and `home-numbers.webp` (20 KB).

## Staging location

StagingBar → Design `v13` → sign in → Create (`/home`), below the next-chapter card.

## Goal, baseline and "done when"

- Goal: the person's own numbers on Home in Aurelia's light brand.
- Baseline: v13 signed-in Home went from the next-chapter card straight to the composer.
- Done when: the section shows real or honestly empty values at 402px with no horizontal scroll, v1–v12 and signed-out Home unchanged, checks pass.

## Verification

`tsc -b`, `oxlint --deny-warnings` and the full Vitest suite (`--maxWorkers=2`) passed. Screenshots at 402×874: before, signed in with two check-ins, and first-time empty; page width 402.

## Related

- J361 (v13 Me cover, the shared totals), J359 (Design v13), J358 (v12 explorations), A102 in `docs/briefs/EUGENE-CONTEXT.md`.
