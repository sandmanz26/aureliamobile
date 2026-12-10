# J339 · v9 dialog, shift tiles and chapter block chart

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J339 in `docs/WORK-JOURNAL.md` |
| **Update** | U250 (`15932a7`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: (1) in the v8 → v9 dialog put each screen's changes next to its screenshot instead of below; (2) redesign Progress "Your shifts" into something more modern; (3) replace the line chart with one block per chapter, every block tappable for its detail (bottom sheet on a phone, popover on desktop).

## Interpretation and assumptions

per-preview `changes: string[]` (2–4 short bullets) in `versions.ts`; when every slide of a version has them (`hasPerScreenChanges`, only v9) the slide is a 140px screenshot with the screen name and bullets beside it, the Before / After toggle stays at every width and the grouped list under the carousel is dropped (intro sentence and sticky Cancel / Switch kept); v8 and earlier unchanged. Shifts: a 2-column grid of tiles (ring in the StateFlip colour with the % inside, full label on two lines, weekly delta pill, selected tile tinted and outlined). Chart: one rounded block per chapter, height = score; done solid, now ringed with "Now", forecast hatched and dashed-outlined up to the goal chapter, dashed goal line. Detail: chapter, day, score and change, check-in face, session and AKPs played (sleep only: the sleep chapter plan; other StateFlips say there is no plan per chapter), minutes (`chapterMinutes`); forecast adds the likely range (model at pace × BAND) and what to do. Portalled, focus trapped, Escape closes and returns focus, "Example" kept. Forecast days assume one chapter a day (labelled).

## What was done

v9 dialog, shifts and chapter chart (J339), product owner, staging only, v9 only (explicit mobile change).

Journal record:

Product owner (explicit mobile change, v9 only): v8 → v9 dialog with each screen's changes beside its screenshot; "Your shifts" redesigned; the line chart replaced by one block per chapter with a detail on tap. Done as U250 (staging): per-preview `changes` and a side-by-side slide for v9 only (grouped list dropped, intro and sticky footer kept); shifts as a 2-column grid of ring tiles; a chapter block chart (done solid, now ringed, forecast hatched to the goal line) whose blocks open a portalled bottom sheet at 402 and a popover at 1280 (score and change, check-in, session and AKPs, minutes, forecast range and what to do), data from `progressV9.ts` `chapterDetails`, tested. v1–v8 unchanged.

## Files and pages touched

`src/versions/versions.ts`, `VersionPreviews.tsx`, `VersionSwitcher.tsx`, `previews.test.ts`, `src/lib/progressV9.ts` (`ChapterV9`, `chapterDetails`), `progressV9.test.ts`, `src/components/wellness/ProgressInsightsV9.tsx`, `src/designsystem/catalogue.ts`, `public/versions/v9/progress.webp`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** dialog: screenshot pair + caption + grouped bullets → screenshot with its own bullets beside it; shifts: rows with a thin bar → ring tiles; chart: line with faces → tappable chapter blocks with a detail sheet / popover.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `15932a7` 2026-12-10 code / content commit recorded in the update log (U250)
- `5b89381` 2026-12-10 Logs U250 / J339: v9 dialog bullets, shift tiles, chapter block chart

Revert: `git revert --no-commit 15932a7` then `git checkout HEAD -- docs/`.

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-10 — v9: changes beside each preview, shift tiles, chapter block chart (U250, J339)"
- `docs/update-log/patches/U250-15932a7.patch`
