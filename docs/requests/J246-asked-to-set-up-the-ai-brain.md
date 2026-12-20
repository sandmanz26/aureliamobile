# J246 · Asked to set up the AI brain framework for voice, music, image and video before the backen

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J246 in `docs/WORK-JOURNAL.md` |
| **Update** | U185 (`6097be6`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner asked to set up the AI brain framework for voice, music, image and video before the backend generates them, per the business owner's 1 Dec ask ("similar process to build voice, music, image and videos", "becomes a big prompt", backend assembles files into an audiobook session)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Media production frameworks (staging only, `RELEASES.mediaFrameworks`): after Script's 16 steps, /admin/session-builder adds Voice (6 steps) → Music (6) → Image (5) → Video (5) → Assembly, each step with inputs, AKP layers read (counted from the catalogue: Wellness 533 across 17 partly steps, 5 missing, 0 exist; Brand 120, 9 partly, 13 missing), output, quality check, status and a generic supplier (TTS, music, image, video generation; no vendor lock-in). One Production Brief JSON per chapter (sleep ch7: real AKP uIds, cost $0.22765 = chapters.ts), supplier fan-out, assembly timeline, pipeline AKPs → brief → suppliers → files → assembly → app → check-in → learn; Wellness / Brand toggle and differences. `src/admin/data/mediaFrameworks.ts` exports the types; FOR-BACKEND §1.11 contract draft.

## Files and pages touched

`src/admin/data/mediaFrameworks.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.mediaFrameworks`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `6097be6` 2026-12-04 code / content commit recorded in the update log (U185)
- `2f5e78f` 2026-12-03 Logs U185/J246

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Media production frameworks (U185, J246)"
- `docs/update-log/patches/U185-6097be6.patch`
