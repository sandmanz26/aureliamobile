# J316 · API Hub v6: the middle ground

| | |
| --- | --- |
| **Date** | 2026-12-08 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J316 in `docs/WORK-JOURNAL.md` |
| **Update** | U227 (`1d7a8f1`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner on API Hub v5: "Now it feels too simple. Take the middle ground. Adding text is OK. The problem is the boxes are too big, especially on web."

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

API Hub v6 (J316), "the middle ground" between v4 (too dense) and v5 (too sparse). Interpretation: smaller tiles carrying more words, plus a structured table for density. Tiles: auto-fill min 200px (4 per row at 1280, ~241 × 166; 1 per row as compact full-width rows on a phone, ~370 × 144), 32px icon, 16px title, 24px count with a small "suppliers" label, 16px padding, 12px gap; each tile says what the task does in our pipeline, the default with its cost per chapter (computed, `mediaCostWith`) and the status counts. New "All suppliers" table below the tiles (task, supplier, vendor, price, status; grouped by task, zebra rows; a phone shows stacked rows); a row opens the existing supplier drawer. "Who uses what" and the tournament card each gained one explanatory sentence; the tournament card lists each task's champion with its cost per chapter. Sections 32px apart. Version chip v6 (was v5); help text updated. Files: `src/admin/pages/ApiHubPage.tsx`, `src/admin/components/read/readPass.test.tsx` (new test: every supplier is in the table and each row opens its card), `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts`. Before → after: tiles ~245 × 210 with 3 short lines → ~241 × 166 with 4 informative lines; no supplier list on the page → all 22 in a table. Revert: `git revert --no-commit 1d7a8f1 && git checkout HEAD -- docs/`.

Journal record:

Done as U227 (API Hub v6): compact tiles with what each task does, the default with its price per chapter and status counts; an "All suppliers" table grouped by task whose rows open the supplier drawer; the matrix and tournament cards with a sentence and key values. Screenshots `apihub3-*` (402/1280, light/dark). Tiles at 1280 ~241 × 166 (slightly above the 120–140 asked, because of the two-line default with price; see the report). → U227

## Files and pages touched

`src/admin/pages/ApiHubPage.tsx`, `src/admin/components/read/readPass.test.tsx`, `src/admin/data/elementVersions.ts`, `src/admin/data/pageHelp.ts`

## Staging location

- Not stated in the logs for this request. See "Files and pages touched" and the CHANGE-LOG entry for what it reached.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `1d7a8f1` 2026-12-08 code / content commit recorded in the update log (U227)
- `33f0d19` 2026-12-08 Logs for API Hub v6 (U227, J316)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-08 — API Hub v6: the middle ground (U227, J316)"
- `docs/update-log/patches/U227-1d7a8f1.patch`
