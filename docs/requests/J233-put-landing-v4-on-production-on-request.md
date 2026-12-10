# J233 · Put landing v4 on production on request; web_prod fast-forwarded (carries U173–U175; /admi

| | |
| --- | --- |
| **Date** | 2026-12-02 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Ops + code |
| **Journal** | J233 in `docs/WORK-JOURNAL.md` |
| **Update** | U175 (`f8bf2c7`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Put landing v4 on production on request; web_prod fast-forwarded (carries U173–U175; /admin/akp-proposal and /admin/chapters stay off there)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Landing v4 (/landing4) switched on for production (`RELEASES.retreatLandingV4` = true), on request.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.retreatLandingV4`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `f8bf2c7` 2026-12-02 code / content commit recorded in the update log (U175)
- `6bbeb73` 2026-12-02 Logs U175/J233: landing v4 on production

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-02 — Landing v4 on production (U175, J233)"
- `docs/update-log/patches/U175-f8bf2c7.patch`
