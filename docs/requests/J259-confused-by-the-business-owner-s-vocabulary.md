# J259 · Confused by the business owner's vocabulary

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J259 in `docs/WORK-JOURNAL.md` |
| **Update** | U191 (`724727e`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner confused by the business owner's vocabulary: build one visual admin page.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin → AI brain → Big picture (/admin/big-picture, `RELEASES.bigPicture`, staging only): the business owner's vocabulary as diagrams, one colour per concept. Hero chain AKP → Chapter → StateFlip → Tournament with a restaurant analogy; word cards (Definition, AKP, Chapter, StateFlip, Tournament) with example, link and status from `akpSummary()`; the 0–100 sleep score bar from `stateFlipSleep.ts` and `sleepChapterPlan()`; Layer (AKP tree vs chapter stage); Dimension (area, branch, identity trait, product dimension) with a lookup table; the whole system on one canvas.

Journal record:

Done as U191, /admin/big-picture, staging only (`RELEASES.bigPicture`); production waits for a request.

## Files and pages touched

`stateFlipSleep.ts`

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

- `724727e` 2026-12-04 code / content commit recorded in the update log (U191)
- `b3cfd76` 2026-12-04 Logs U191 / J259

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Admin Big picture page (U191, J259)"
- `docs/update-log/patches/U191-724727e.patch`
