# J330 · Design system catalogue lists CollectibleCardV8 (test fix)

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Not stated in the journal row |
| **Kind** | Code |
| **Journal** | J330 in `docs/WORK-JOURNAL.md` |
| **Update** | U241 (`f7535d2`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Test fix: `src/designsystem/catalogue.test.ts` failed on `web_app` because `wellness/CollectibleCardV8.tsx` (added U228, restyled U229) had no entry in `CATALOGUE`, while its siblings JourneyStoryV8, JourneyV8 and RecommendDeckV8 did.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Design system catalogue lists CollectibleCardV8 (J330), failing test `catalogue.test.ts`.

Journal record:

Done as U241 (staging only, no behaviour change): one catalogue entry added. See U241.

## Files and pages touched

`src/designsystem/catalogue.test.ts`, `wellness/CollectibleCardV8.tsx`, `catalogue.test.ts`, `src/components/wellness/CollectibleCardV8.tsx`, `src/designsystem/catalogue.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `f7535d2` 2026-12-09 code / content commit recorded in the update log (U241)
- `2083de9` 2026-12-09 Logs U241 / J330: catalogue lists CollectibleCardV8

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Design system catalogue lists CollectibleCardV8 (U241, J330)"
- `docs/update-log/patches/U241-f7535d2.patch`
