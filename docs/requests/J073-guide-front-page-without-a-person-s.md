# J073 · /guide front page without a person's name and more detailed; Aurelia branding on every doc

| | |
| --- | --- |
| **Date** | 2026-11-11 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code + Doc |
| **Journal** | J073 in `docs/WORK-JOURNAL.md` |
| **Update** | U065 (`8002466`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

`/guide` front page without a person's name and more detailed; Aurelia branding on every document, strongest on the playbook

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Aurelia branding on every document (logo, gradient, Home's glow, network artwork), strongest on the playbook; `/guide` front page rewritten plainly, without naming a person. On production.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, **`web_prod`** (on request).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `8002466` 2026-11-11 code / content commit recorded in the update log (U065)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-11 — Branded documents, plainer /guide front page (U065, J073)"
- `docs/update-log/patches/U065-8002466.patch`
