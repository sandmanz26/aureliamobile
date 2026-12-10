# J293 · Find the Data sources brands' logos and put them in.

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J293 in `docs/WORK-JOURNAL.md` |
| **Update** | U209 (`cda0647`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner (explicit v6 mobile change): find the Data sources brands' logos and put them in. Apple and Google Calendar from Simple Icons (CC0); Oura and Whoop are not in Simple Icons and no press-kit SVG was used, so they keep a glyph on black. Admin /admin/versions/v6 shows screenshots, not live tiles, so it still shows the old marks.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Design v6 (staging, `RELEASES.uiV6`) Data sources: Apple Watch and Google Calendar tiles now carry their real logos (Simple Icons v16.39.0, CC0, path data in `src/lib/brandLogos.ts`, no runtime dependency), white on the brand colour (black, #4285F4). Oura Ring and Whoop are not in Simple Icons, so they keep their Lucide glyph, now white on black. Conversation History, Weather and Location keep their tinted Lucide tiles. One component (`SourceTile`) serves the list, the connect sheet and the synced step; v1–v5 untouched. Test: `brandLogos.test.ts`.

## Files and pages touched

`src/lib/brandLogos.ts`, `src/lib/brandLogos.test.ts`, `src/lib/sourceSync.ts`, `src/components/wellness/SourceTile.tsx`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.uiV6`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `cda0647` 2026-12-05 code / content commit recorded in the update log (U209)
- `7bf9e08` 2026-12-05 Merge v6 brand logos (U209/J293) into web_app
- `d1509e7` 2026-12-05 Logs for U209 / J293

Revert: `git revert --no-commit cda0647 && git checkout HEAD -- docs/`

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — v6 Data sources: real brand logos (U209, J293)"
- `docs/update-log/patches/U209-cda0647.patch`
