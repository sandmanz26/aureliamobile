# J240 · Asked to implement the universal AKP naming (proposal 2.0, approved in principle by the bu

| | |
| --- | --- |
| **Date** | 2026-12-03 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J240 in `docs/WORK-JOURNAL.md` |
| **Update** | U181 (`ac9edf2`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner asked to implement the universal AKP naming (proposal 2.0, approved in principle by the business owner) on staging and push it to production; the rest stays on staging

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Universal AKP naming on every AKP (approved in principle by the business owner, goes to production): new fields `uId` (FUNCTION-LAYER-NNN, e.g. WL-MET-012), `uFunction` (Wellness/Product/Business/Brand + Analysis as signals), `uDimension` (knowledge-tree branch), `uLayer` (Outcome/Mechanism/Method/Technique/Skill/Person context/Signal), `media` and `legacyId`, old fields kept (`akpUniversal.ts`, the mapping proposal 2.0 used, now its single source). /admin/akps defaults to the universal names: 4 functions + Analysis tiles, Function/Dimension/Layer/Media/Source/Set/Status filters, old family/layer/modality under "Old names", uId with "was <old id>", search on both ids; CSV/xlsx lead with u_id, u_function, u_dimension, u_layer, media, legacy_id. Graph, sleep chapter, Chapters, AI brain overview and the Dictionary (4 new words) follow. No names rewritten; `nameOk` reports 994 names over four words.

## Files and pages touched

`akpUniversal.ts`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms` (production push by the parent session on request).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `ac9edf2` 2026-12-03 code / content commit recorded in the update log (U181)
- `e555da7` 2026-12-03 Logs U181/J240

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-03 — Universal AKP naming (U181, J240)"
- `docs/update-log/patches/U181-ac9edf2.patch`
