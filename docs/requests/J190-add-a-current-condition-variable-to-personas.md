# J190 · Add a current-condition variable to personas (mental health now and what else is needed, a

| | |
| --- | --- |
| **Date** | 2026-11-26 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J190 in `docs/WORK-JOURNAL.md` |
| **Update** | U138 (`cdc5ef7`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Add a current-condition variable to personas (mental health now and what else is needed, as head of design and wellness expert), for the next buyer iteration and for cost

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Persona v4 current condition: five dimensions (mental, emotional, relational, spiritual, physical) 0–100 with a 5×10 issue list from DOJO duals and prevalence, main need, acuity, readiness, confidence, support, coping, time, goal and targets; `conditionForBuyer` and `conditionForCost` with written formulas; population cost about $15.13 per person (stage 1, risk-flagged excluded). Personas drawer, section and filters; 10 Report metrics. Existing persona data unchanged.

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

- `cdc5ef7` 2026-11-26 code / content commit recorded in the update log (U138)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-26 — Persona current condition (U138, J190)"
- `docs/update-log/patches/U138-cdc5ef7.patch`
