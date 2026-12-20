# J349 · Approved features built, part 1: the AI brain side

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Product owner (after the business owner's approval, A99) |
| **Kind** | Code |
| **Journal** | J349 in `docs/WORK-JOURNAL.md` |
| **Update** | U260 (`e2ddf98`) in `docs/UPDATE-LOG.md` |

## Original request

Build the seven approved What's next features. Since we claimed they raise the scores, the scores must actually go up when they ship. Part 1 of 2: the AI brain / model side as pure, tested modules the app can import later; no consumer screens (design v10 is part 2). Add a shipped state the models read, recompute every number before → after, keep production readiness honest, and report any feature that does not reach its bar as Not met.

## Interpretation and assumptions

- "Shipped (sim)" = the module exists, is tested and the simulation reads it. Nothing is live.
- A feature is Met only when its own "done when" is reached in what can be computed today; otherwise Not met with the reason.
- Scores move only through rules the scorer already named; no new assumed bump.
- Production readiness reads no design-side change, so it stays 2.
- Plan AKP choices, crisis patterns and contraindication rules are ours, labelled draft, for the wellness reviewer and the clinical lead.

## What was done

Seven pure modules (`flipPlans`, `briefMatch`, `safetyScreen`, `firstChapter`, `checkInSteer`, `pacing`, `wrapped`) and the proactive chat table; `SHIPPED` in `productGoals.ts`; simulation quality, readiness, predictions and the product-goals loop read it; What's next loop statuses set to Met / Not met; READINESS_HISTORY v6; admin shipped report (Dashboard, What's next), plans panel (Chapters), safety screen demo (Wellness simulator); `src/brain/index.ts` for the v10 UI. Full detail: `docs/research/approved-features-build.md`.

## Files and pages touched

See U260 in `docs/UPDATE-LOG.md`. Pages: `/admin`, `/admin/whats-next`, `/admin/chapters`, `/admin/wellness-simulator`.

## Staging location

- Reached: `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.

## Goal, baseline and "done when"

Goal: simulation quality 70+ (baseline 66); each feature's own "done when" in `whatsNext.ts`.

## Results and numbers

Simulation quality 66 → 74; fit 67 → 85; safety 89 → 97; effort 74 → 84; satisfied 41% → 80%; thinking 67 → 69; design maturity 49 → 52; chapter plans 1 → 4 of 125; production 2 → 2; North Star 35 → 35; mean chance per core target 13% → 14%. Met: StateFlip for every brief. Not met: first chapter, safety, check-in, pacing, proactive, recap (reasons in `shippedResults()`).

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`; screenshots at 1280 light of the Dashboard, What's next report, Chapters plans and the simulator safety screen (local vite with a throwaway site password).

## Commits

- `e2ddf98` code, U260. Revert: `git revert --no-commit e2ddf98` then `git checkout HEAD -- docs/`. | [patch](../update-log/patches/U260-e2ddf98.patch)

## Open questions and follow-ups

- Wellness reviewer to review the three plans; clinical lead to review crisis wording, helplines and the contraindication list (O59 continues).
- Part 2: design v10 consumer screens using `src/brain`.

## Related research, reports and patches

- `docs/research/approved-features-build.md`
- Previous: [J347](J347-handoff-snapshot-10-dec.md) (the approval)
