# J134 · Criteria for buyer agent v1, clickable personas; v2 with region, wellness, age range and m

| | |
| --- | --- |
| **Date** | 2026-11-19 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J134 in `docs/WORK-JOURNAL.md` |
| **Update** | U102 (`32cdc84`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Criteria for buyer agent v1, clickable personas; v2 with region, wellness, age range and more personas, played more carefully; every version on the page

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Buyer agent results by version (v1, v2 tabs, `?v=`). Each run states its criteria, the answer definitions and the agent's instructions; persona names open the full profile. v2: 36 personas (6 regions × 6 age bands, seed 2027, v1's incoherent three left out), local prices, language, connection, wellness (struggling / strained / coping), week-one use and day 30, calibration rules, segment tables. Staging only.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `32cdc84` 2026-11-19 code / content commit recorded in the update log (U102)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-19 — Buyer agent v2, criteria and versions (U102, J134)"
- `docs/update-log/patches/U102-32cdc84.patch`
