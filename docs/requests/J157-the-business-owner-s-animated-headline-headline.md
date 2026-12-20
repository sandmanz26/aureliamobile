# J157 · The business owner's animated headline (Headline in Motion), the animated text asked about

| | |
| --- | --- |
| **Date** | 2026-11-24 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J157 in `docs/WORK-JOURNAL.md` |
| **Update** | U111 (`bde496b`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

The business owner's animated headline ("Headline in Motion"), the animated text asked about in J156

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Home's headline on desktop is the business owner's Headline in Motion: "Create the ___ you imagine." with the gold italic word cycling peace → mind → energy → state, a 500ms ease-in-out cross-fade, the line sliding to fit, still under reduced motion. Every version on desktop, v5 included; below lg each version keeps its static headline (mobile frozen). New `ui/RotatingWord`. Staging and production.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `bde496b` 2026-11-24 code / content commit recorded in the update log (U111)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-24 — Headline in Motion (U111, J157)"
- `docs/update-log/patches/U111-bde496b.patch`
