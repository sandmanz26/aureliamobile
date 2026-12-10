# J087 · Production remapped to three versions (v1 = staging v3, v2 = staging v4, v3 = staging v5)

| | |
| --- | --- |
| **Date** | 2026-11-13 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + Release |
| **Journal** | J087 in `docs/WORK-JOURNAL.md` |
| **Update** | U075 (`593dc17`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Production remapped to three versions (v1 = staging v3, v2 = staging v4, v3 = staging v5), opening on v3; production updated

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Production offers three versions — v1 = staging v3, v2 = staging v4, v3 = staging v5 — and opens on v3. Shipped with U073–U074.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, **`web_prod`**.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `593dc17` 2026-11-13 code / content commit recorded in the update log (U075)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-13 — Production's three versions (U075, J087)"
- `docs/update-log/patches/U075-593dc17.patch`
