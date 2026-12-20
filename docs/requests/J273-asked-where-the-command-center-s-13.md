# J273 · Asked where the Command Center's 13 features come from.

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Question |
| **Journal** | J273 in `docs/WORK-JOURNAL.md` |
| **Update** | None linked in the logs (no U-entry names this request). |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner asked where the Command Center's 13 features come from.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Journal record:

Answered: the AI brain feature ranking (`src/admin/data/aiBrain.ts`, U147/U162), each row citing its origin (buyer agent tests 8/9, B2B2C features report, business funnel decision, product opportunities, Insight Timer quick wins, StateFlips, user journey). Noted the language feature is not in the default MVP set although buyer agent v2's top objection is language. No code.

## Files and pages touched

`src/admin/data/aiBrain.ts`

## Staging location

- Not stated in the logs for this request (no U-entry is linked to it).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `543ef6f` 2026-12-04 Logs J273

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- None beyond the journal and update-log rows.
