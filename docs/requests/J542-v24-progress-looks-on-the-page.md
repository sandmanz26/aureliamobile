# J542 · Design v24: Progress looks chosen on the page

| | |
| --- | --- |
| **Date** | 2026-12-31 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J542 in `docs/WORK-JOURNAL.md` |
| **Update** | U416 (`c011b27`) in `docs/UPDATE-LOG.md` |

## Original request

A screenshot of Progress (staging, design 24, the latest build) and, translated: "Where, why is there no change on Progress?"

## Interpretation and assumptions

- The build and the design were right; the looks were not found because they were only behind the Look button.
- Fixed by showing the choice on the page, as Discover already does.

## What was done

**Design v24: the Progress looks are chosen on Progress itself.** The product owner sent a screenshot of Progress on the right build and design and asked (translated): “where, why is there no change on Progress?” The five looks were only behind the small Look button in the top bar; the page itself opened as before, so nothing looked changed. A dashed “Review · Progress page looks” box now sits at the top of Progress with Now and the five looks (the same choice as the panel’s). The two looks that run from edge to edge now start under that box. Also on this day: the product owner asked for six new Discover variants with a free structure, Trusted Creators kept; that is being built in the background and gets its own entry.

## Files and pages

See the U416 row. Page: Progress on design 24.

## Where to see it on staging

Version 24, Progress: the dashed box under the title.

## Goal, baseline, done when

- **Goal:** the looks are found without being told where.
- **Done when:** the box is on Progress and each option changes the page.

## Results

| | Before | Now |
| --- | --- | --- |
| Where the Progress looks are chosen | the Look button in the top bar | a box on Progress, and the Look button |

## Verification

Typecheck and lint clean; 33 tests in `look.test.ts`, `v24.test.ts` and `src/v23` pass. Built app at 402 x 874 with one check-in (the state in the screenshot): the box is on Progress with six options, each sets its look, no sideways scroll; one picture looked at (Night). **Not checked:** the other five pictures (taken, not looked at); desktop; a real phone; the full test suite; CI.

## Commits

`c011b27` (code), then the records commit.

## Open questions

- Which look does the product owner choose?

## Related documents

`docs/requests/J540-v24-progress-five-looks-same-structure.md`.
