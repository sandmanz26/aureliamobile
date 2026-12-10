# J322 · AKP readiness redefined for the backend team

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J322 in `docs/WORK-JOURNAL.md` |
| **Update** | U233 (`c11a277`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: redefine AKP readiness as readiness for the backend team to consume the AKP knowledge base; remove human validation, expert review and evidence level from the score, blockers and levers (the business owner will not do reviews); score on backend-consumable criteria from the real AKP 3.0 data with engineering levers; move review and evidence into a collapsed "Validation checklist" that does not count; add a "What AKP covers" block; update brainReadiness, history and tests; Dashboard v3.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP readiness redefined as readiness for the backend team to consume the AKP knowledge base (J322), product owner: the business owner will not do reviews, so human validation, expert review and evidence level must not count. **New score** (`akpBackendReadiness()` in `src/admin/data/akp3/backendReadiness.ts`, from the AKP 3.0 records): the mean of ten checks: schema completeness 100 (4,058 of 4,058 with every required field), unique stable ids 100, naming rules 100, no orphans 91 (383 orphans), taxonomy integrity 100 (function, layer, tier, reason valid; Wellness and Business with a sub-branch), no duplicates 100, core covers every StateFlip 100 (125 of 125), exportable JSON contract 0 (no export, no schema; `AKP_CONTRACT` flags), version fingerprint 100 (`akp3Fingerprint`, pinned by a test), chapter and time-model data 51 (125 time models, 1 chapter plan). **AKP readiness 84**, which is the Knowledge base dimension's real score (its real side now has one indicator, "Ready for the backend to consume"; reviewed/evidence/practice indicators removed; design side unchanged at 65). **Levers** (engineering steps, knowledge-base points): add a JSON export and its schema +10, write chapter plans for 124 StateFlips +5, map 383 orphans +1. **Blocker** "Review the core AKPs" replaced by "Make the AKP base backend-ready" (`akpBackendScore: 100`). **Validation checklist** (collapsed, information only, not counted): expert review of core AKPs (0 of 1,549), evidence sources (0 / 1,589 / 2,469), contraindications and safety list (not started), chapter content input (1 of 125). **What AKP covers** (information): 4,058 AKPs by function, 66 Wellness sub-branches, tiers 1,549 / 1,415 / 1,094, 125 StateFlips, 1 chapter plan, the fields of one record. Readiness model v2 (reviewed 9 Dec): real 4 → 14, design 49 unchanged; appended to `READINESS_HISTORY`. Dashboard chip v3. Verified at 1280 and 402, light and dark (`akpready-*` screenshots).

Journal record:

Built U233: AKP readiness 84 (ten checks; JSON contract 0, chapter data 51, orphans 91, the rest 100); overall real 4 → 14, design 49. Note: the Knowledge base real side now measures backend consumability, not real-world validation. Production unchanged. | Done (U233)

## Files and pages touched

`src/admin/data/akp3/backendReadiness.ts` (new), `src/admin/data/{brainReadiness.ts,brainReadiness.test.ts,elementVersions.ts}`, `src/admin/pages/BrainDashboardPage.tsx`

## Staging location

- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** AKP readiness real 13 from review and evidence, review blocker → AKP readiness 84 from ten backend checks, review and evidence in a validation checklist that does not count

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `c11a277` 2026-12-09 code / content commit recorded in the update log (U233)
- `e44039d` 2026-12-09 Logs U233 / J322: AKP readiness for the backend team

Revert: `git revert --no-commit c11a277 && git checkout HEAD -- docs/`

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — AKP readiness is now readiness for the backend team (U233, J322)"
- `docs/update-log/patches/U233-c11a277.patch`
