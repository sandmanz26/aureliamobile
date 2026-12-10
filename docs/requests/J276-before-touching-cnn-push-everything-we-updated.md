# J276 · Before touching CNN, push everything we updated to prod so the business owner sees it too.

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Release |
| **Journal** | J276 in `docs/WORK-JOURNAL.md` |
| **Update** | U200 (`7fb4435`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: "before touching CNN, push everything we updated to prod so the business owner sees it too". U200 flips the admin flags (not v6/v7 mobile); web_prod fast-forwarded. Also received PathAtlas_CNN_1.xlsx (saved as 2026-12-04-pathatlas-cnn-1.xlsx): same 7 tabs and row counts as the 3 Dec PathAtlas already imported in U183, small cell edits only; it is not the script atlas FILE-1 asks for. Re-import deferred per the J267 rule until the product owner confirms.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Released to production on request (J276): 12 staging-only admin flags set true: adminHelp, bigPicture, akpUpdate (Tree/Pipeline), akpProposal21, chapters (+Coach Planner admin), buyerTestList, buyerAgentV2, audienceCnn, elementVersions, competitorsReport, apiHub, commandCenter. Mobile app versions v6/v7 stay staging. akpImport test updated for the new decision. Checked on a production build at 402px: 11 pages, no errors, no sideways scroll. Revert: `git revert 7fb4435`.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `7fb4435` 2026-12-04 code / content commit recorded in the update log (U200)
- `c029f8a` 2026-12-04 J276 note: PathAtlas_CNN_1 is a revision of the imported PathAtlas, not the script atlas
- `d096231` 2026-12-04 Logs U200/J276; script atlas received

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Admin work released to production (U200, J276)"
- `docs/update-log/patches/U200-7fb4435.patch`
