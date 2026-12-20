# J338 · Product metric goals and the feature improvement loop

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code + research |
| **Journal** | J338 in `docs/WORK-JOURNAL.md` |
| **Update** | U249 (`d98b3aa`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: make the feature improvement report clear; create the product's metric goals if none exist.

## Interpretation and assumptions

audit first (targets existed in the Business funnel, roadmap FUNNEL_TARGETS copied by hand, the AI brain's 12 MVP targets, prose in What's next and the roadmap gates; conflicts: two definitions of "pays 15%" with readings 9% and 25%, the Sean Ellis question at day 14 vs week 8, labels defined three times, no target for simulation quality or AKP readiness); keep every existing number, add a North Star built from two of them (1,000 × D7 15% × feels better 60% = 90), AKP readiness 90 is the one new target.

## What was done

Product goals (J338), product owner, staging only.

Journal record:

Product owner: every feature must add value; when it meets its goal we iterate again; make the feature improvement report clear; do we have metric goals, and if not create them. Answer: yes, but in four places (funnel, roadmap, AI brain, prose). Done as U249 (staging): one canonical model `src/admin/data/productGoals.ts` (North Star: weekly better-feeling listeners per 1,000 sign-ups, target 90; 19 goals in six groups with targets per phase, guardrails, owner roles, sources), old sources read from it (tested), a value loop on every What's next feature, Admin → Overview → Product goals, a Feature improvement report on What's next and a Goals strip on the Dashboard (`RELEASES.productGoals`). Report `docs/research/product-metric-goals.md`. A20 partial, A55 done as a process rule, A96 partial.

## Files and pages touched

`src/admin/data/productGoals.ts`, `productGoalsLive.ts`, `productGoals.test.ts`, `businessFunnel.ts`, `roadmap.ts`, `aiBrain.ts`, `whatsNext.ts`, `featureReview.ts`, `src/admin/pages/ProductGoalsPage.tsx`, `WhatsNextPage.tsx`, `BrainDashboardPage.tsx`, `src/admin/components/GoalsStrip.tsx`, `FeatureLoopReport.tsx`, `AdminLayout.tsx`, `App.tsx`, `releases.ts`, `docs/research/product-metric-goals.md`, EUGENE-CONTEXT A20/A55/A96.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.productGoals`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** targets in four places, no North Star → one model the others read, a tree with phase targets and owners, every feature with a loop.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `d98b3aa` 2026-12-09 code / content commit recorded in the update log (U249)
- `0b65e84` 2026-12-09 Logs U249 / J338: product metric goals

Revert: `git revert --no-commit d98b3aa` then `git checkout HEAD -- docs/`.

## Open questions and follow-ups

- Business owner's asks referenced: A20, A55, A96 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Product goals: North Star, metric tree, feature loop (U249, J338)"
- `docs/research/product-metric-goals.md`
- `docs/update-log/patches/U249-d98b3aa.patch`
