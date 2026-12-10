# J336 · Version dialog before / after previews

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J336 in `docs/WORK-JOURNAL.md` |
| **Update** | U247 (`054f549`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: screenshots in the "What changes in Version N" dialog so people switching design versions see what changes.

## Interpretation and assumptions

an optional `previews` list per version (`key`, screen, before, after, caption) in `src/versions/versions.ts`; `resolvePreviews` swaps in the screen of the version you switch from when it was captured (`CAPTURED`: v7, v8, v9 at 402px), otherwise the previous version. New `src/versions/VersionPreviews.tsx`: a swipeable scroll-snap carousel with a Before / After toggle (side by side from `lg:`), arrows, Left/Right keys, dots, carousel/slide roles, lazy images (only the slide in view and its neighbours). With previews the dialog is a column whose middle scrolls and whose Cancel / Switch footer stays in view (checked at 402 and 1280); without previews it is unchanged. Previews: v9 (Onboarding, Create, Progress, Me new; Discover, Chat reused from `public/admin/versions/v9/`), v8 (Progress new; Your journey, Plan reused). 12 new WebP shots in `public/versions/v7–v9/` (6–19 KB each), kept out of the service-worker precache (`globIgnores`). Test `src/versions/previews.test.ts` (files exist, at most 150 KB, before resolution).

## What was done

Version dialog previews (J336), product owner, staging only.

Journal record:

Product owner: show before/after screenshots in the "What changes in Version N" dialog so switching versions is not confusing (swipeable, lazy, 402px-safe with a sticky footer, accessible; v8 and v9 filled). Done as U247 (staging).

## Files and pages touched

`src/versions/versions.ts`, `src/versions/VersionPreviews.tsx`, `src/versions/previews.test.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `054f549` 2026-12-09 code / content commit recorded in the update log (U247)
- `966d122` 2026-12-09 Logs U247 / J336: version dialog previews

Revert: `git revert --no-commit 054f549 && git checkout HEAD -- docs/`. | [patch](patches/U247-054f549.patch)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Before/after screenshots in the version dialog (U247, J336)"
- `docs/update-log/patches/U247-054f549.patch`
