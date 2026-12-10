# J343 · Feature review v2: simulated impact, mockups, PDF

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J343 in `docs/WORK-JOURNAL.md` |
| **Update** | U254 (`7da3181`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: the product owner wants the Feature review much more detailed, about the consumer app's features, with statistical impact, a PDF export for the business owner and mockup plans.

## Interpretation and assumptions

21 features (15 existing + 6 recommended new; the gentle reminder merged into the existing reminder), each with screens, versions v5–v9, state, problem and evidence, per-persona score and reason, recommendation, spec, effort, dependencies; impact from a 2,000-draw Monte Carlo on the predictions footing (buyer-agent start × AGENT_GAP, candidate uplift and chance where one exists, else persona review score), Cohen's h, target chance, agents served (1,000 agents grouped into the six personas, ours), confidence Medium/Low, sensitivity; impact-vs-effort map, forest bars, per-goal waterfalls; phone wireframes for the top 7 (v9 screenshot for onboarding); print route `/admin/feature-review/print` (portal, A4, `window.print()`) and `docs/reports/2026-12-10-feature-review.pdf` via `scripts/report/feature-review-pdf.mjs`.

## What was done

Feature review v2, staging only (`RELEASES.featureReview`) (J343).

Journal record:

Product owner: Feature review v2 for the consumer app, with statistical impact, a PDF export and mockup plans. Done as U254 (staging). Top by mean uplift (simulated): real first chapter +2.3 pts activation, onboarding +2.1, reminder +2.1 on back after a week (5.8% → 8.1%), Plus offer +1.7, player resume +1.7, check-in +1.6, safety +1.6; all effects very small; back after a week stays short of 15% even with its four features. PDF in `docs/reports/2026-12-10-feature-review.pdf`.

## Files and pages touched

`src/admin/data/featureReviewV2.ts`, `featureMockups.ts`, `src/admin/components/featureReview/*`, `FeatureReviewPage.tsx`, `FeatureReviewPrintPage.tsx`, `App.tsx`, `admin.css`, `pageHelp.ts`, tests, `docs/research/feature-review-2026-12.md`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.featureReview`.
- Route(s): `/admin/feature-review/print`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** 15 features scored, no impact → 21 features in depth with simulated impact, mockups and a PDF.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `7da3181` 2026-12-10 code / content commit recorded in the update log (U254)
- `ce91a2e` 2026-12-10 Logs U254 / J343: Feature review v2

Revert: `git revert --no-commit 7da3181 && git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U254-7da3181.patch`.

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-10 — Feature review v2: simulated impact, mockups, PDF (U254, J343)"
- `docs/reports/2026-12-10-feature-review.pdf`
- `docs/research/feature-review-2026-12.md`
- `docs/update-log/patches/U254-7da3181.patch`
