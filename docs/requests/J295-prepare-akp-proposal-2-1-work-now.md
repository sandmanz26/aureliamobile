# J295 · Prepare AKP proposal 2.1 work now so it can be switched on when the business owner says ye

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code (prepared, not live) |
| **Journal** | J295 in `docs/WORK-JOURNAL.md` |
| **Update** | U211 (`cc8b3e8`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: prepare AKP proposal 2.1 work now so it can be switched on when the business owner says yes; hidden behind a new URL, no menu, never mixing with live data.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Prepared for approval (J295): hidden hub `/admin/next` (`RELEASES.nextPrep`, on both sites, URL only: no NAV2/menu entry, no /__demo module), registry `src/admin/next/registry.ts` for other agents to add packages, every package page carries a "Prepared · not live" chip. Package 1, `/admin/next/naming`: universal naming v2, a shadow of the live catalogue under proposal 2.1 (`src/admin/next/naming/`): v2 ids FUNCTION-LAYER-<added level>-NNN (Business: one of the 18 dimensions, e.g. BZ-TEC-ACQ-001; Wellness: the sub-branch, e.g. WL-MET-PME-001; Product/Brand/Analysis unchanged) → 2,642 of 4,058 ids change (Wellness 2,338 + Business 304); fixed names for every name breaking his rules (over 4 words 1,022, symbols 628, Title Case 1,644, abbreviations 47, duplicates in a dimension 23) → 2,601 names fixed, old kept as legacyName; deterministic shortener (head phrase before the first preposition, stop-words dropped, structural rules for StateFlips/steps/check-in markers/channel plays/product screens/objections, collisions take a word from the bracket or layer). Tests: live baseAkps() byte-identical before/after, every AKP mapped once, 4,058 = live, Business 304, no v2 id collision, every fixed name passes nameOk and every rule, unique per dimension. Page: summary by function and dimension, rules, id format, searchable before → after with 402px cards, CSV export (no xlsx writer in the repo). Package 2, `/admin/next/chapters`: one chapter anatomised (sleep chapter 7: length, five AKP slots, Phase, check-in), Mood → Habit → Skill as "Phase" (proposed word, VOC-1), today vs the repetitions proposal like for like (same 42 chapters, 591 listening min; days 65 → 79), a week-by-week sleep timeline for both, and a per-StateFlip table (34 → 58/71, 20 → 42/55, 14 → 34/43); the proposal (R1–R6) is computed in `src/admin/next/chapters/chapterModel.ts` only, not applied live. Live pages untouched except three routes in App.tsx. Revert: `git revert --no-commit cc8b3e8 && git checkout HEAD -- docs/`.

Journal record:

Built /admin/next (hub + registry), universal naming v2 (2,642 ids change, 2,601 names fixed) and the chapter model explainer with the repetitions proposal side by side. Waiting on: the business owner's yes to 2.1, the word "Phase" (VOC-1) and the repetitions rules (A76). | [U211](UPDATE-LOG.md)

## Files and pages touched

`src/admin/next/registry.ts`, `src/admin/next/naming/`, `src/admin/next/chapters/chapterModel.ts`

## Staging location

- Both sites (staging and production), as the log states.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.nextPrep`.
- Route(s): `/admin/next`, `/admin/next/naming`, `/admin/next/chapters`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `cc8b3e8` 2026-12-05 code / content commit recorded in the update log (U211)
- `ef53406` 2026-12-05 Merge hidden /admin/next: naming v2 and chapter explainer (U211/J295)
- `09a21b4` 2026-12-05 Logs U211/J295

## Open questions and follow-ups

- Business owner's asks referenced: A76 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — Prepared for approval: naming v2 and the chapter model (U211, J295)"
- `docs/update-log/patches/U211-cc8b3e8.patch`
