# J144 · Roast the user journey as head of product, make it work, add a guided overlay with a guide

| | |
| --- | --- |
| **Date** | 2026-11-19 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J144 in `docs/WORK-JOURNAL.md` |
| **Update** | U105 (`6f24a04`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Roast the user journey as head of product, make it work, add a guided overlay with a guideline

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

User journey: with tags on, screens are tied to the Product surface tag (a moment shows its surfaces' screens), with a Product surfaces strip. Adds three real screenshots (Journal, Progress, Share sheet), persona demand per moment (of 300), saved maps upgraded in place, and a guided overlay tour (9 steps, opens on the first visit, Guide button to replay).

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `6f24a04` 2026-11-19 code / content commit recorded in the update log (U105)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-19 — User journey that works, with a guide (U105, J144)"
- `docs/update-log/patches/U105-6f24a04.patch`
