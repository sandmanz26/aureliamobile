# J327 · Wellness simulator

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J327 in `docs/WORK-JOURNAL.md` |
| **Update** | U238 (`a8934a5`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: a new admin page "Wellness simulator" (Wellness model group, staging-only flag): if a user with these criteria comes, what do they get from Aurelia: StateFlips and why, AKPs (AKP 3.0, core first, safety exclusions), chapter plan, journey with a v8 phone preview, simulated outcome range, safety and escalation. Deterministic, pure tested module, 402px friendly. | Done: U238.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Wellness simulator (J327), product owner. `/admin/wellness-simulator` under Wellness model, staging only (`RELEASES.wellnessSim`). Pure model `src/admin/data/wellnessSim.ts` (+ test): criteria (persona set v5 preset or custom: age band, life context, goal, severity, minutes a day, modality, wearable, safety flags) → StateFlip(s) (goal map, second only with 20+ min or severe at 15+) → AKP 3.0 picks (serve the StateFlip, dormant never, safety rules exclude, too-long excluded, ranked core first, modality, time fit, sleep template) → chapter plan (trajectory from severity start, chapter minutes capped to the budget, listens, scheduleListens; sleep uses its template, others marked draft) → journey, phone preview of the first session card in v8 style, outcome range (0.6×–1.5× pace, simulated), safety and escalation. Kept separate from the hidden /simulator.

## Files and pages touched

`src/admin/data/wellnessSim.ts`, `wellnessSim.test.ts`, `src/admin/pages/WellnessSimPage.tsx`, `App.tsx`, `AdminLayout.tsx`, `pageHelp.ts`, `releases.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.wellnessSim`.
- Route(s): `/admin/wellness-simulator`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** No page → page

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `a8934a5` 2026-12-09 code / content commit recorded in the update log (U238)
- `ea9d85a` 2026-12-09 Logs U238 / J327: Wellness simulator
- `a7135a6` 2026-12-09 Logs U238 / J327: simulation quality, AKP 3.0 better than before

Revert: `git revert --no-commit a8934a5` then `git checkout HEAD -- docs/`

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Wellness simulator (U238, J327)"
- `docs/update-log/patches/U238-a8934a5.patch`
