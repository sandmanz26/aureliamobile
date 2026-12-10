# J172 · Mark the price each buyer-agent iteration tested; Cost report with supplier pros and cons

| | |
| --- | --- |
| **Date** | 2026-11-24 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J172 in `docs/WORK-JOURNAL.md` |
| **Update** | U117 (`bd2daaf`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Mark the price each buyer-agent iteration tested; Cost report with supplier pros and cons, variations, the user's condition and a connected graph

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Buyer agent report: every iteration shows the **price tested** (v1 the admin's mock $9.99, v2 mock regional prices, v3 offers A and B, the re-run the app's $10 or $100), with a table and a warning where it differs from the app. New **Cost report** (`/admin/reports/cost`, staging): a supplier catalogue per media with price, source, label and pros and cons; Lean, Balanced and Premium presets plus the 2025 measured baseline; a bad-to-good model with the user's starting condition, adherence, chapter length, personalisation, models and the Causal AI stage; a connected, interactive graph; a cost-against-uplift chart and profit per flip.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Route(s): `/admin/reports/cost`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `bd2daaf` 2026-11-24 code / content commit recorded in the update log (U117)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-24 — Price tested; Cost report (U117, J172)"
- `docs/update-log/patches/U117-bd2daaf.patch`
