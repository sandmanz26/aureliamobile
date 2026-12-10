# J326 · Feature review page, and the v8 before / after page hidden

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J326 in `docs/WORK-JOURNAL.md` |
| **Update** | U237 (`6b8d011`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: hide the v8 before / after page from the admin menu, and a new admin page "Feature review": an iterative, simulated research review of the consumer app's features with persona set v5 and all our models (behind the scenes process, feature × persona heatmap, features needed and why, improve / build / remove).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Feature review page and v8 menu item hidden (J326), product owner. `/admin/feature-review` under Overview, staging only (`RELEASES.featureReview`): process diagram (inputs → persona walkthroughs → rubric → synthesis → iterations), rounds 1 and 2 with what changed, limits (simulated); 15 features × 6 personas from set v5 as a heatmap (table on desktop, cards below lg), scores computed from a weighted 1–5 rubric; 14 recommendations with priority, problem, personas, model signals, funnel target (FUNNEL_TARGETS) with assumed uplift range, effort range, backend dependency; grouped improve / build / remove. Data `src/admin/data/featureReview.ts` + test; help entry; `docs/research/feature-review-2026-12.md`. v8 before / after: `hidden: true` in the menu, route unchanged. Revert: `git revert --no-commit 6b8d011` then `git checkout HEAD -- docs/`.

Journal record:

Done as U237 (staging only, `RELEASES.featureReview`); top needs: safety screen and crisis route, accounts that keep history, a real first chapter with an honest wait, onboarding in three questions.

## Files and pages touched

`src/admin/data/featureReview.ts`, `docs/research/feature-review-2026-12.md`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.featureReview`.
- Route(s): `/admin/feature-review`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `6b8d011` 2026-12-09 code / content commit recorded in the update log (U237)
- `c111ecd` 2026-12-09 Logs U237 / J326: Feature review page, v8 before / after hidden

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Feature review page; v8 before / after hidden from the menu (U237, J326)"
- `docs/research/feature-review-2026-12.md`
- `docs/update-log/patches/U237-6b8d011.patch`
