# J271 · A49, the business owner's use 10,087 AKPs to identify the minimum viable feature set

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J271 in `docs/WORK-JOURNAL.md` |
| **Update** | None linked in the logs (no U-entry names this request). |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

A49, the business owner's "use 10,087 AKPs to identify the minimum viable feature set": built /admin/command-center on staging (U198). At budget 10 (simulated): 7 features, share of targets 35% → 48% (ceiling 50%); 339 AKPs behind it, 104 in the Foundation 1,000, 0 reviewed. Open: who reviews AKPs; real lifts; whether his 10,087 includes AKPs we do not have. | done → [U198](UPDATE-LOG.md)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Recorded in the journal row quoted above; the row holds the request and its outcome together.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (flag on since U200, J276).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `a41af4d` 2026-12-04 Logs U198 / J271: Command Center (A49)

## Open questions and follow-ups

- Business owner's asks referenced: A49 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Command Center (U198, J271)"
