# J305 · AKP Explorer (A37)

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J305 in `docs/WORK-JOURNAL.md` |
| **Update** | U218 (`fd6af77`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: finish A37, the admin version of the business owner's "AKP Graph Explorer" (his prototype: filters, stats, AKP Version History, AKP Health Monitor).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP Explorer (J305; A37), staging only (`RELEASES.akpExplorer`): Admin → AI brain → **AKP Explorer** at `/admin/akp-explorer` (NAV and NAV2, Share2 icon, pageHelp, elementVersions v1, tracker link for A37). Data in new `src/admin/data/akpExplorer.ts` (reads only): `explorerGraph`, `applyFilter` / `facetCounts` (media incl. identity/analysis/none, universal layer, function, source, usage bands of StateFlips served, link types), `graphSlice` (≤ 60 AKPs, connected, fan-out 6 per AKP, deterministic), snapshots in `lib/storage` (`aurelia.admin.akpExplorer.snapshots`, max 20), `healthChecks` (orphan, unused media, naming via `nameOk`, duplicates per function+dimension excluding superseded, description, evidence = `signal`, source, review; good at 0, warning ≤ 5%, critical above; review critical while 0 reviewed), `foundationCoverage`, `catalogueHistory` (1,046 from the log, then computed 3,106 / +737 / +215 / 34 superseded, admin edits by day, naming v2 prepared), `catalogueDiff` (coreAkps / baseAkps / akps). Page `src/admin/pages/brain/AkpExplorerPage.tsx`. `AkpGraph` gains optional `followPath` (default on), `caption`, `minimap`, `listLimit` (defaults keep /admin/akps unchanged); `LINK_STYLES` moved to `akpStyle.ts`, `AkpDetail` exported. Tests `akpExplorer.test.ts` (16): filter counts, facets sum, health sums and determinism, history reconciles to 4,058, diff rows add up, live data digest unchanged.

Journal record:

Built U218, staging only (`RELEASES.akpExplorer`): new page Admin → AI brain → **AKP Explorer** (`/admin/akp-explorer`), tabs Graph explorer / Health monitor / Version history. Graph: filters for media (script, voice, music, image, video, identity, analysis, no media), universal layer, function, source (his sheets 1,589 vs drafted 2,469), StateFlips served (bands) and connection type, with counts per choice; tiles: AKPs in the graph 4,058 (3,938 links), cross-modality links 116, underused 1,763 (media AKPs serving ≤ 1 StateFlip, in no chapter), saved snapshots; the shared AkpGraph (drag-to-link with undo, edit drawer, pan fix kept) draws up to 60 connected AKPs, colour = media, shape = layer, with a minimap; phone = list with the same filters. Health: 8 checks, 2 good / 1 warning / 5 critical: orphans 383, media AKPs in no StateFlip or chapter 1,042 of 1,985 (737 = all of PathAtlas), names over four words 1,022 (prepared naming v2 would fix 2,601, not live), duplicates in a dimension 4 (Brand), no description 0, no evidence or measure 1,779, no source 0, reviewed 0 of 4,024 (34 superseded); Foundation 1,000 by function × layer, every function ≥ 20, 0 reviewed. History: 1,046 + 2,060 + 737 + 215 = 4,058 with dates, admin edits by day, naming v2 marked prepared · not live; diff 28 Nov 3,106 → 4,058 by function and layer; per-AKP first id → universal id → v2 id/name. Existing /admin/akps graph unchanged (two optional props on AkpGraph default off). A37 → draft on staging. Production on request.

## Files and pages touched

`src/admin/data/akpExplorer.ts`, `akpExplorer.test.ts`, `src/admin/pages/brain/AkpExplorerPage.tsx`, `src/admin/pages/lab/AkpGraph.tsx`, `StateFlipsCatalogue.tsx`, `akpStyle.ts`, `src/App.tsx`, `src/admin/AdminLayout.tsx`, `pageHelp.ts`, `elementVersions.ts`, `ownerAsks.ts`, `src/versions/releases.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akpExplorer`.
- Route(s): `/admin/akp-explorer`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** Graph on /admin/akps only (per StateFlip), no catalogue filters, health or history → AKP Explorer page with all three (staging)

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `fd6af77` 2026-12-05 code / content commit recorded in the update log (U218)
- `626da4b` 2026-12-05 Logs U218/J305: AKP Explorer on staging (A37)

Revert: `git revert --no-commit fd6af77 && git checkout HEAD -- docs/` (the ownerAsks link is in the logs commit)

## Open questions and follow-ups

- Business owner's asks referenced: A37 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — AKP Explorer on staging (U218, J305)"
- `docs/update-log/patches/U218-fd6af77.patch`
