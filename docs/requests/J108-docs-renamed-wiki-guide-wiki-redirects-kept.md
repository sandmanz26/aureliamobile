# J108 · Docs renamed Wiki (/guide → /wiki, redirects kept); design system merged in as a wiki tab

| | |
| --- | --- |
| **Date** | 2026-11-17 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + Release |
| **Journal** | J108 in `docs/WORK-JOURNAL.md` |
| **Update** | U083 (`de65993`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Docs renamed Wiki (/guide → /wiki, redirects kept); design system merged in as a wiki tab

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Docs become the Wiki: /guide → /wiki (old links redirect), "Wiki" everywhere, and the design system joins it as a sixth tab (/designsystem redirects). Staging and production.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, **`web_prod`** (J076).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `de65993` 2026-11-17 code / content commit recorded in the update log (U083)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-17 — Docs become the Wiki (U083, J108)"
- `docs/update-log/patches/U083-de65993.patch`
