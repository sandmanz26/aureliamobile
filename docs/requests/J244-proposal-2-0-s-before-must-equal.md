# J244 · Proposal 2.0's BEFORE must equal 1.0's AFTER (bug); business owner

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J244 in `docs/WORK-JOURNAL.md` |
| **Update** | U184 (`0fa5a76`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: proposal 2.0's BEFORE must equal 1.0's AFTER (bug); business owner: "Business is business. Inside its.. b2c..b2b etc" and "I like this structure" (2.0 tree canonical); AKP data to production, UI stays staging; final AKP approval audit; chapter repetitions research deferred to next

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP fix + release split: proposal 2.0's BEFORE · 1.0 is exactly 1.0's AFTER (shared `akpProposalParts.tsx`, 1.0 snapshot `coreAkps()` 3,106: Wellness 1,443, Product 754, Business 304, Brand 400, Analysis 205), like-with-like blocks. The 2.0 tree he liked is canonical: `uDimension` = its branch everywhere (PathAtlas → Wellness Script, workbook rows → Brand branches), new `uSub` second level (Business segment B2C 99 / B2B 47 / B2B2C 83 / Shared 75 inside each branch; Path category; workbook dimension), in the tree view and export (`u_sub`); every branch counted. "Ready for your approval" audit on /admin/akp-proposal-2. `RELEASES.akpImportData` (true, both sites) = the 952 imported AKPs, superseded marks, Path steps 5–7; `akpUpdate` = Tree / Media pipeline views, staging only. Production /admin/akps: 4,058.

## Files and pages touched

`akpProposalParts.tsx`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akpImportData`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `0fa5a76` 2026-12-04 code / content commit recorded in the update log (U184)
- `1457108` 2026-12-03 Logs U184/J244: proposal 2.0 fix, canonical tree, approval audit, AKP data split; chapter repetitions next

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — AKP proposal 2.0 fixed, Business dimensions, AKP data on production (U184, J244)"
- `docs/update-log/patches/U184-0fa5a76.patch`
