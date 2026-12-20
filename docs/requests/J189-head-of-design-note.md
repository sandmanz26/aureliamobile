# J189 · Head-of-design note

| | |
| --- | --- |
| **Date** | 2026-11-26 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J189 in `docs/WORK-JOURNAL.md` |
| **Update** | U137 (`d117a31`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Head-of-design note: numbers fall between buyer runs with no reason given; every change must carry its reasoning. Also confirmed the Cost report is independent of buyers and personas

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Buyer agent "What changed and why": every run declares what changed (offer, panel, rules); each headline gets a delta line and a bridge chart split into offer, panel and rules/price effects (counterfactual replay for v5–v7, documented for v1–v3), flipped personas in the drawer, "not like for like" warnings; reasons also in the Buyer agent report and Report metrics. A run without a change record fails the check.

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

- `d117a31` 2026-11-26 code / content commit recorded in the update log (U137)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-26 — What changed and why (U137, J189)"
- `docs/update-log/patches/U137-d117a31.patch`
