# J249 · Hide the decision and ready-for-approval sections, the business owner rarely ticks them an

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J249 in `docs/WORK-JOURNAL.md` |
| **Update** | U188 (`40bfe53`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: hide the decision and ready-for-approval sections, the business owner rarely ticks them and prefers chat.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

"Ready for your approval" (proposal 2.0) and "Your decisions" (proposal 1.0, 2.0, /admin/versions/v6, v7) hidden behind `RELEASES.approvalSections` = false; the business owner answers in chat instead. Content kept in code. Revert: `git revert 40bfe53` or set the flag true.

Journal record:

Done as U188 on staging; production waits for an explicit request. Decisions D1–D11 are now asked in chat.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod` (J250).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.approvalSections`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `40bfe53` 2026-12-04 code / content commit recorded in the update log (U188)
- `a4c8325` 2026-12-03 Logs U188/J249

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Approval and decision sections hidden (U188, J249)"
- `docs/update-log/patches/U188-40bfe53.patch`
