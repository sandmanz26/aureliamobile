# J361 · Design v13 Me: the v12 cover layout in white and gold

| | |
| --- | --- |
| **Date** | 2026-12-15 |
| **Requested by** | Business owner (relayed by the product owner) |
| **Kind** | Code (consumer, staging only, v13 only; mobile change explicitly requested) |
| **Journal** | J361 in `docs/WORK-JOURNAL.md` |
| **Update** | U267 (`2392e0b`) in `docs/UPDATE-LOG.md`, patch `docs/update-log/patches/U267-2392e0b.patch` |

## Original request

Use the v12 Night "Me" cover layout (large rounded cover photo, avatar overlapping its foot with name and city, "This month" and "Working on" cards, a grouped list with icons and chevrons, an edit pencil top right, the bottom tabs) for the profile in design v13, but in Aurelia's tone: light, white / warm off-white surfaces, the gold/yellow brand gradient for the avatar ring, the stat figure, a wash at the foot of the cover, the "Working on" accent and the edit button; Mulish type styles; no horizontal scroll at 402px.

## Interpretation and assumptions

- Only your own Me on v13 (`useV13()` and the v4 Me); someone else's profile and v1–v12 are unchanged.
- The gradient is the existing v8 CTA gradient (`#FFE682 → #F2B705 → #FF881B`); the stat figure uses the deeper `#D69E02 → #FF881B` so it stays legible on white. No new colour tokens.
- Data: v13 is built on v8, so the counts come from the journey (`aurelia.journey` check-ins this month; 3 min for the first chapter, 10 after, the same rule as v12). "Working on" is the chosen StateFlip, defaulting to Good sleep, as in v12.
- Photo: the v12 sanctuary colonnade (`src/assets/v12/sanctuary.webp`, no person). The edit button opens Settings (there is no profile editor). The v8 Share button and coin pill give way to it on this screen; the coin balance stays in the list.

## What was done

- `src/v13/MeCoverV13.tsx` (lazy) and `src/v13/meCover.ts` (gradients, month totals, with `meCover.test.ts`).
- `src/pages/ProfilePage.tsx`: renders the cover and the gold edit button on v13 Me.
- `src/versions/versions.ts`: a v13 "Me" preview and changelog group; `public/versions/v13/before-me.webp`, `me.webp`.

## Staging location

StagingBar → Design `v13` → sign in → Me tab (`/profile`).

## Goal, baseline and "done when"

- Goal: the business owner's v12 Me composition in Aurelia's own light brand.
- Baseline: v13 Me was v8's avatar + figures row.
- Done when: the v13 Me matches the brief at 402px with no horizontal scroll, v1–v12 unchanged, checks pass.

## Verification

`tsc -b`, `oxlint --deny-warnings` and the full Vitest suite (`--maxWorkers=2`) passed. Screenshots at 402×874, signed in, top and bottom; page width 402 (no horizontal scroll).

## Related

- J359 (Design v13), J358 (v12 explorations), A101 in `docs/briefs/EUGENE-CONTEXT.md`.
