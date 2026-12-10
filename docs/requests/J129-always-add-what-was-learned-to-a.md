# J129 · Always add what was learned to a file other AIs can read

| | |
| --- | --- |
| **Date** | 2026-11-18 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + Docs |
| **Journal** | J129 in `docs/WORK-JOURNAL.md` |
| **Update** | U097 (`9ee49e0`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Always add what was learned to a file other AIs can read: `docs/AI-KNOWLEDGE.md`, enforced by a test

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

`docs/AI-KNOWLEDGE.md`, the agent's working knowledge for other AIs, kept current on every request; a test fails when it falls behind the journal; included in the knowledge-base export.

## Files and pages touched

`docs/AI-KNOWLEDGE.md`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `9ee49e0` 2026-11-18 code / content commit recorded in the update log (U097)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-18 — AI-KNOWLEDGE.md (U097, J129)"
- `docs/update-log/patches/U097-9ee49e0.patch`
