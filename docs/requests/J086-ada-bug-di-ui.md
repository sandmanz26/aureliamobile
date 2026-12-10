# J086 · Ada bug di UI

| | |
| --- | --- |
| **Date** | 2026-11-13 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J086 in `docs/WORK-JOURNAL.md` |
| **Update** | U074 (`168c32d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

"Ada bug di UI": the Journal note overflow again (production lacks U073); a wrapping fallback added

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Journal note wrapping: `word-break: break-word` fallback beside `overflow-wrap: anywhere` (older Safari). On production with U075.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Not stated in the logs for this request. See "Files and pages touched" and the CHANGE-LOG entry for what it reached.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `168c32d` 2026-11-13 code / content commit recorded in the update log (U074)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/update-log/patches/U074-168c32d.patch`
