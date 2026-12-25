# J504 · Brain v6, the backend, design v19, its desktop, an update document

| | |
| --- | --- |
| **Date** | 2026-12-25 |
| **Requested by** | The product owner |
| **Kind** | Code + design + docs |
| **Journal** | J504 in `docs/WORK-JOURNAL.md` |
| **Update** | U386 (`729c2cf`), U387 (`925ca9f`), U388 (`6f27771`), U389 (`369ecb0`) in `docs/UPDATE-LOG.md` |

## Original request

Translated: "1. Perfect the AKP, the naturalness, the StateFlip. 2. Perfect the backend. 3. Iterate the UI again for the next version: fix it, improve its UX. 4. And update the desktop version. 5. Make the update document."

## Interpretation and assumptions

- "AKP" = a new brain overlay (v6) on v5; "naturalness" = the natural-conversation checklist for the words an app shows; "StateFlip" = how a plan chooses each night and knows it has changed.
- "The backend" = the mini backend. J465 (no live AI, no backend in the product) still holds, so it is made to run on a developer's machine, not deployed.
- "The next version" = design v19, built on v18. "Desktop" = v19 at 1024px and wider.
- The work was done in this session, not by background agents: the request did not ask for them.

## What was done

**Five asks in one: the AKP, naturalness and StateFlip; the backend; the next design version; its desktop; an update document.** Brain v6 (overlay on v5): a health reader scored once on a bank it never saw (92 of 100, brain v5 78), 29 more timed scripts (58 of 74 kinds), the StateFlip arc (repeat three, rest what hurt, keep what helped, short after two heavy answers, “changed” from the person’s own answers; 5,460 test chapters, 0 unsafe), a copy check from the natural-conversation checklist. The mini backend runs locally (`npm run mb:dev`, `mb:smoke`): all 25 routes, contract test and drills; in memory, mock AI, not deployed. Design v19 = v18 + the brain’s plan each night (40 practices), eight health notes that can be changed in Me, “where it stands” on Journey, “not for me”; desktop rules of its own. PDF: `docs/reports/update-2026-12-25/`. Staging only; J465 holds.

## Files and pages

Named per update in `docs/UPDATE-LOG.md`. Reports: `docs/design/v19-ux-audit.md`, `docs/reports/update-2026-12-25/aurelia-update-2026-12-25.pdf`.

## Where to see it on staging

Design picker → v19 → sign in → `/home?journey=tonight` (Today), `/wellness?journey=easier` (Journey, where it stands), Me → Health notes, `/start` (the health question). The backend: `npm run mb:dev`, then `npm run mb:smoke -- CODE`.

## Goal, baseline, done when

- **Goal:** the plan a person gets each night comes from the brain and listens to their answers; the backend can be started; the newest design works on a phone and a computer.
- **Baseline:** 29 timed scripts; health answers 78 of 100; 8 practices in the app in a fixed rotation; a backend that could not be started.
- **Done when:** each has a test that fails without it, and the running app was looked at.

## Results

Timed scripts 29 → 58 of 74. First suggestion that can be done from the screen 81% → 95%. Health answers 78 → 92 of 100 (bank 5, scored once; bank 4: 73 → 79 of 99 on its first reading). Arc: 130 plans, 5,460 chapters, 0 with a clash, 26 of 26 short after two heavy answers. Backend: 25 routes, 254 tests. v19: 40 practices, 8 notes, 33,600 picks equal to the brain's.

## Verification

Brain: `brainV6.test.ts` (10). Backend: 254 tests, `mb:security` 15 of 15, a real run of `mb:dev` and `mb:smoke`. v19: `src/v19` (15 tests), 169 related tests, types, lint, build; the whole journey driven in the built app at 402px (Start → plan → a chapter to its end → check-in → not for me → Today the next day → Journey → Me → Library) and at 1440 and 1024px; v18 and v17 at 402px compared with the build before: no difference except an 8px dot. Not checked: a real phone, a real person, sound by ear, a clinician.

## Commits

`729c2cf`, `925ca9f`, `6f27771`, `369ecb0`, and the records commit.

## Open questions

- The clinical lead: the arc's sizes, the 29 new scripts, movement first in a sleep plan with a pain note.
- The chat on v19 still names v18's eight practices.
- Iteration 12 (brain v6 with persona set v3) has not been run.

## Related documents

`docs/reports/akp-persona-v3/REPORT.md`, `docs/design/v18-ux-audit.md`, `mini-backend/README.md`.
