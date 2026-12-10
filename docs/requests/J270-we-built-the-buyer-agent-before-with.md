# J270 · We built the buyer agent before; with the data variables we have now it should get better.

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J270 in `docs/WORK-JOURNAL.md` |
| **Update** | None linked in the logs (no U-entry names this request). |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: "we built the buyer agent before; with the data variables we have now it should get better. Iterate on it again, and there must be versioning."

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Journal record:

Built Buyer agent v2 beside v1 (kept intact, switch on the page): cluster × persona buyers on Audience CNN, the 125 StateFlips model, chapter time, Buyer StateFlip states, competitor anchors, v4 personas and identity. Simulated result: 30% buy (v1 test 9: 25% would pay), best tested price $70/yr (v1: $10/month only), B2B2C partner best offer by margin × likelihood, Lifestyle top segment, top objection "not in my language". | [U197](UPDATE-LOG.md)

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

- `bca94b9` 2026-12-04 Logs U197/J270: buyer agent v2 and versioning; A62 row without a personal name (fixes aiBrain test)
- `b5933fb` 2026-12-04 Buyer agent v2: cluster × persona buyers on today's variables, v1 ↔ v2 switch and what changed (U197, J270)
- `4e18cf0` 2026-12-04 Buyer agent v2: cluster × persona buyers on today's variables, v1 ↔ v2 switch and what changed (U197, J270)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Buyer agent v2 with versioning (U197, J270)"
