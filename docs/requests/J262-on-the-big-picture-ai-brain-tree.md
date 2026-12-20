# J262 · On the Big picture AI brain tree

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J262 in `docs/WORK-JOURNAL.md` |
| **Update** | U193 (`7f2e441`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner on the Big picture AI brain tree: "I want grouping, or some label saying what this is" and "also visualise chapter and DOJO, or add other terms".

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin → Big picture (staging, `RELEASES.bigPicture`): level labels on every tree (column heads on desktop, small caps per level on mobile), tinted sibling groups ("Wellness dimensions (what a session is made of)", "Business segments (who buys)"), type tags; new sections One chapter as a tree, DOJO (sheets and SF-PHY-01's DOJO rows → lead AKPs per step) and Other words you will meet (12 linked terms).

Journal record:

Done as U193, staging only; production waits for a request. DOJO = the business owner's knowledge workbook (docs/briefs/2026-11-26-dojo-objective-learning.xlsx).

## Files and pages touched

`src/admin/pages/BigPicturePage.tsx`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J276, U200).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.bigPicture`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `7f2e441` 2026-12-04 code / content commit recorded in the update log (U193)
- `6472d74` 2026-12-04 Logs U193 / J262

Revert: `git revert --no-commit 7f2e441 && git checkout HEAD -- docs/`

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Big picture level labels, chapter, DOJO, term map (U193, J262)"
- `docs/briefs/2026-11-26-dojo-objective-learning.xlsx`
- `docs/update-log/patches/U193-7f2e441.patch`
