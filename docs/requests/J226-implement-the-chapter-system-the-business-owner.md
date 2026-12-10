# J226 · Implement the chapter system the business owner wants (one unit for progress, learning, co

| | |
| --- | --- |
| **Date** | 2026-12-01 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J226 in `docs/WORK-JOURNAL.md` |
| **Update** | U170 (`7634c4b`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Implement the chapter system the business owner wants (one unit for progress, learning, cost and habit; layers script → voice → music → image → video; Coach Planner game plan), with strong visuals in the admin

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin → AI brain → **Chapters** (`/admin/chapters`, staging only, `RELEASES.chapters`): the chapter as the one unit for progress, learning, cost and habit. `chapters.ts` is the shared contract (id, StateFlip, step, layer, 3–8 minutes, score before/after, five layers script/voice/music/image/video with AKPs and cost, draft prompt, check-in, status) read from the one model, plus `gamePlan`/`replan` for the Coach Planner. The page: journey strip 1–42 with the score line and X/Y/Z, a chapter taken apart (layers, cost bars, progress ring, check-in, pipeline, copyable draft prompt), cost per chapter with the running total and the bridge to cost per StateFlip ($17.65 at these lengths; $26.46 in the model at 10 minutes), and the game plan simulator with worse/same/better re-plans. Linked from StateFlips, Dictionary and AI brain Overview; backend contract in FOR-BACKEND §1.10.

## Files and pages touched

`chapters.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.chapters`.
- Route(s): `/admin/chapters`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `7634c4b` 2026-12-01 code / content commit recorded in the update log (U170)
- `2d353e2` 2026-12-01 Logs U170/J226

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-01 — Chapters in the admin (U170, J226)"
- `docs/update-log/patches/U170-7634c4b.patch`
