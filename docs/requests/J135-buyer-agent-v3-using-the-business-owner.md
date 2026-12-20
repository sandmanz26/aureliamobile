# J135 · Buyer agent v3 using the business owner's documents as reference; fix what v1–v2 found (th

| | |
| --- | --- |
| **Date** | 2026-11-19 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J135 in `docs/WORK-JOURNAL.md` |
| **Update** | U103 (`8a99797`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Buyer agent v3 using the business owner's documents as reference; fix what v1–v2 found (the persona generator)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Persona generator 2 (coherent: an `incoherence()` check finds 0 of 300; generator 1 kept byte-identical for runs v1–v2, 144 of 300 broken). Buyer agent v3: an A/B run on 36 generator-2 personas, today's offer against a proposal built from the business owner's documents and the research. Adds references, a control, changes traced to their source, and Try A/B by segment. Staging only.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `8a99797` 2026-11-19 code / content commit recorded in the update log (U103)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-19 — Persona generator 2; buyer agent v3 (U103, J135)"
- `docs/update-log/patches/U103-8a99797.patch`
