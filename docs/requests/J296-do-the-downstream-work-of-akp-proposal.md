# J296 · Do the downstream work of AKP proposal 2.1 in advance and hidden, ready for the business o

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code (prepared, not live) |
| **Journal** | J296 in `docs/WORK-JOURNAL.md` |
| **Update** | U212 (`ea20292`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: do the downstream work of AKP proposal 2.1 in advance and hidden, ready for the business owner's yes: the feature analysis (MVP set, AKP readiness) under 2.1 with buyer agent v2 evidence, and a buyer agent v3 on persona set v5 and the 2.1 Business dimensions, each like for like with live.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Prepared for approval (J296), two packages on the hidden hub `/admin/next` (registry entries, routes `admin/next/features` and `admin/next/buyers`, `PreparedHeader`; no menu link). **Feature analysis on AKP 2.1** (`src/admin/next/features/featuresV21.ts`, page `FeaturesV21Page`): each feature's needed AKPs mapped to their naming v2 ids, plus one Business slot per 2.1 Business dimension the feature acts on (`FEATURE_BUSINESS_DIMS`, ours, to review); buyer agent v2 evidence added as labelled lifts on “chooses Plus” (language objection 330 of 975 → Bahasa +2 pts, rises 12th → 10th; trust objection 109 → creator voice +0.3 pts); MVP re-selected with the live `selectMvp`, budget 10. Live vs prepared: same 7 features, 48% share of targets reached, 6 of 12 targets; AKP slots 234 → 244, AKPs that exist 339 → 458, Foundation 104 → 113, reviewed 0 → 0, 119 ids change. **Buyer agent v3 prepared** (`src/admin/next/buyers/buyerAgentV3.ts`, page `BuyersV3Page`, version field v3 · prepared): v2's own `simulateBuyer`/`v2Tallies` on the 1,000 persona-set-v5 people with their own StateFlip, offers and objections filed under the 18 Business dimensions; v2 294/975 (30%) → v3 289/1,000 (29%), best price $70 both, best offer B2B2C partner both ($22.07 → $20.94), expected margin per buyer $18.75 → $18.01, top objection “Not in my language” 330 → 338. Hub status text “Ready · waiting on approval”. Tests prove the live Command Center set, the feature ranking and lifts, and buyer v2 (294/975, $70, versions 1–2) unchanged after import; determinism; consistency; registry → routes. Live Command Center, aiBrain, buyer agent v1/v2 and AKP data untouched.

Journal record:

Built as U212 under /admin/next/features and /admin/next/buyers. Finding: the MVP set does not change at budget 10 (Bahasa gains evidence but costs L); readiness grows to 458 AKPs, none reviewed; v3 converts 29% against v2's 30%, same $70 and offer. Waiting on: the business owner's yes to proposal 2.1; the feature → Business dimension map and the objection → dimension map are ours, to review.

## Files and pages touched

`src/admin/next/**`, `src/App.tsx`

## Staging location

- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Route(s): `/admin/next`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** hub with 2 packages → 4

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `ea20292` 2026-12-05 code / content commit recorded in the update log (U212)
- `119338d` 2026-12-05 Merge hidden feature analysis and buyer agent v3 on AKP 2.1 (U212/J296)
- `0760320` 2026-12-05 Logs for U212/J296: prepared feature analysis on 2.1 and buyer agent v3

Revert: `git revert --no-commit ea20292 && git checkout HEAD -- docs/`

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — Prepared for approval: feature analysis on 2.1 and buyer agent v3 (U212, J296)"
- `docs/update-log/patches/U212-ea20292.patch`
