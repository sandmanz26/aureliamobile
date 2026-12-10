# J159 · Redesign approved; build the B2B2C business funnel in the admin; keep every piece of the b

| | |
| --- | --- |
| **Date** | 2026-11-24 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Decision + code + record |
| **Journal** | J159 in `docs/WORK-JOURNAL.md` |
| **Update** | U113 (`d719cef`), U114 (`4c89df1`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Redesign approved; build the B2B2C business funnel in the admin; keep every piece of the business owner's context in one file

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Business funnel → **Creator retreat (B2B2C)** view (`/admin/business-funnel?view=retreat`): Retreat-in-a-Box as a funnel under three offers (the spec, the approved redesign at €19.99, at €39) and three outcomes (low, middle, spec). It shows one cohort step by step, the pilot's five gates, money per cohort and across creators (with what a creator keeps on a course platform), a per-ticket comparison, and editable assumptions. Numbers match the wiki's Unit economics (tested). Decision d8 (the redesign, decided) in the log. Staging and production.

No personal names on shared surfaces (the J078 rule): the B2B2C wiki pages, the funnel and buyer-agent admin texts, the wiki card and the /__demo description now say "the business owner" or "the brief"; the plan page drops internal ids.

## Files and pages touched

Not listed in the logs for this request.

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`, `web_prod`.
- Route(s): `/admin/business-funnel?view=retreat`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `d719cef` 2026-11-24 code / content commit recorded in the update log (U113)
- `4c89df1` 2026-11-24 code / content commit recorded in the update log (U114)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-11-24 — Creator retreat funnel; no names on shared surfaces (U113, U114, J159)"
- `docs/update-log/patches/U113-d719cef.patch`
- `docs/update-log/patches/U114-4c89df1.patch`
