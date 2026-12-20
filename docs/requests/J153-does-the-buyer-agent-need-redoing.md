# J153 · Does the buyer agent need redoing?

| | |
| --- | --- |
| **Date** | 2026-11-23 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + release |
| **Journal** | J153 in `docs/WORK-JOURNAL.md` |
| **Update** | U108 (`3639fcf`), U109 (`cdb7225`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Does the buyer agent need redoing? Build the Business funnel; put every decision on staging and production; roast again and improve so the business owner has nothing to complain about

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Admin → Product lab → **Business funnel** (`/admin/business-funnel`): The business owner's four stages plus staying, each with targets the team can edit, the buyer agents' prediction for a chosen production version beside the feedback group's measurement (a ceiling), the biggest gap ringed, moments linked to the user journey, a decision log (proposed → measured) and a guide. The buyer re-run now walks the free limit and the Upgrade screen (metric 8). Every staging-only flag released: journey tags, the folding sidebar rail, personas, buyer agent results and the funnel are on production.

Business funnel after a roast as the business owner: a **Fix next** panel under the stage cards (the biggest gap in one sentence, why agents leave across the funnel, and the change proposed for that stage), a real proposed decision for staying (d7: the next chapter's time set in the check-in, no streaks; new defaults merge into a saved log), the shortlist metrics each stage still needs a backend for, and the feedback group labelled sample data. Staging and production.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.
- Route(s): `/admin/business-funnel`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `3639fcf` 2026-11-23 code / content commit recorded in the update log (U108)
- `cdb7225` 2026-11-23 code / content commit recorded in the update log (U109)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-23 — Business funnel: Fix next (U109, J153)"
- `docs/update-log/patches/U108-3639fcf.patch`
- `docs/update-log/patches/U109-cdb7225.patch`
