# J238 · Asked for proposal 2.0

| | |
| --- | --- |
| **Date** | 2026-12-03 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J238 in `docs/WORK-JOURNAL.md` |
| **Update** | U179 (`78a51c0`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner asked for "proposal 2.0": the previous version (1.0) against today's update, from the business owner's newest AKP feedback (universal naming, knowledge tree, Brand media for marketing, before/after rule); staging only

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP proposal 2.0 (`/admin/akp-proposal-2`, AI brain rail after AKP proposal, staging only behind `RELEASES.akpProposal2`): before = proposal 1.0, after = 2.0 with the business owner's 2–3 Dec feedback: four universal levels Function → Dimension → Layer → AKP, glossary of 140 old layer names → 5 layers + person context + signal (counted from akps.ts), each function as a knowledge tree (Script's 6 sub-dimensions), Brand media pipeline for marketing, before/after rule; decisions D1–D11. Proposal 1.0 unchanged.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms` (not `web_prod`: it stays at ee734c5 until the next requested push).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akpProposal2`.
- Route(s): `/admin/akp-proposal-2`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `78a51c0` 2026-12-03 code / content commit recorded in the update log (U179)
- `d07c5d6` 2026-12-03 Logs U179/J238: AKP proposal 2.0

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-03 — AKP proposal 2.0 (U179, J238)"
- `docs/update-log/patches/U179-78a51c0.patch`
