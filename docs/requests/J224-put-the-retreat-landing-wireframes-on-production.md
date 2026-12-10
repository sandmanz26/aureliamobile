# J224 · Put the retreat landing wireframes on production; the business owner's bug (Regenerate but

| | |
| --- | --- |
| **Date** | 2026-12-01 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Ops + code |
| **Journal** | J224 in `docs/WORK-JOURNAL.md` |
| **Update** | U168 (`eaeaf1f`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Put the retreat landing wireframes on production; the business owner's bug (Regenerate button hidden behind the tab bar on session details, v5 mobile) and request (remove Monthly Challenge from the MVP); should the AKP count grow

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Retreat landing wireframes /landing1–3 switched on for production (`RELEASES.retreatLanding` = true), on request.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.retreatLanding`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `eaeaf1f` 2026-12-01 code / content commit recorded in the update log (U168)
- `e50563a` 2026-12-01 Logs U168/J224

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-01 — Retreat landing on production (U168, J224)"
- `docs/update-log/patches/U168-eaeaf1f.patch`
