# J242 · Asked to update the AKPs per the business owner

| | |
| --- | --- |
| **Date** | 2026-12-03 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J242 in `docs/WORK-JOURNAL.md` |
| **Update** | U183 (`95d7dac`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner asked to update the AKPs per the business owner: import PathAtlas (Path steps 4–10), import the Brand & Marketing workbook, Brand media pipeline for marketing, knowledge tree on /admin/akps; staging only

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP update, staging only (`RELEASES.akpUpdate`): `scripts/akp/extract.py` reads the PathAtlas CNN workbook (all 7 tabs) + PATH differentiation sheet and the Brand & Marketing workbook; `akpImport.ts` adds 952 AKPs: PathAtlas 737 under Wellness (378 methods → Method, 117 techniques → Technique part-of their method, 223 frameworks → Method, 19 script guides → Technique; dimension "Path · <category>"; 5 names already in the catalogue linked, not duplicated) and the 215 Brand workbook rows (his ids as legacyId; MK-MEC for Marketing mechanics; Audience Emotions as Buyer StateFlip states); 34 drafted Brand AKPs marked "superseded draft" (kept). /admin/akps gets List / Tree / Media pipeline views (knowledge tree Function → Dimension → Layer → AKP with counts; Wellness and Brand Script → Voice → Music → Image → Video with their feeding AKPs; script_to_marketing pipeline as data). How a session is built: step 5 Partly → Exists, 6 Missing → Partly, 7 Missing → Exists. Production unchanged (3,106).

## Files and pages touched

`scripts/akp/extract.py`, `akpImport.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akpUpdate`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `95d7dac` 2026-12-03 code / content commit recorded in the update log (U183)
- `a66952e` 2026-12-03 Logs U183/J242

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-03 — AKP update: PathAtlas, Brand workbook, knowledge tree, media pipelines (U183, J242)"
- `docs/update-log/patches/U183-95d7dac.patch`
