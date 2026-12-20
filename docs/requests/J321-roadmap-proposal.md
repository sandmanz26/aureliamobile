# J321 · Roadmap proposal for the business owner

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner, as head of product |
| **Kind** | Code + proposal |
| **Journal** | J321 in `docs/WORK-JOURNAL.md` |
| **Update** | U232 (`338218d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner asked, as head of product, for a roadmap proposal for Aurelia to show the business owner: where we are (real 4 / design 49), phases 0–3 with goal, deliverables per lane, team, duration range, exit criteria tied to the funnel targets and readiness, gates; marketing per phase (positioning, ICP and v5 personas, channels, pricing, hypotheses, CAC/activation/D7/D30/NPS); a swimlane timeline with worst-case branches at each gate; risks, decisions, next two weeks. New admin page /admin/roadmap (AI brain, second after Dashboard), staging only (`RELEASES.roadmap`), plus `docs/research/aurelia-roadmap-proposal.md`. Phases: Foundation 8–12 wk, closed pilot 8–12 wk (20–50 then 60–100), soft launch 12–20 wk, scale 26–52 wk; gates at wk 8–12, 16–24, 28–44, 54+. Seven decisions D1–D7 for the business owner (D2 start backend now, D3 freeze simulation, D4 two engineers). | Done (U232)

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Roadmap proposal (J321), product owner's ask as head of product: Admin → AI brain → **Roadmap** at `/admin/roadmap`, staging only (`RELEASES.roadmap`). Data in `src/admin/data/roadmap.ts` (phases with week ranges, headcount, deliverables per lane, exit criteria, gates; swimlane bars; 7 worst-case branches with trigger, path, cost; marketing per phase; personas from v5 segments; risks, assumptions, decisions, next two weeks). `FUNNEL_TARGETS` equal the Business funnel's (tested); where-we-are reads `readiness()` live. Page uses the read primitives; the timeline is an SVG (20 px a week, 78 weeks, natural width, scrolls sideways) with gates as diamonds and range whiskers and dashed forks to branch boxes; phases and branches open drawers. Markdown at `docs/research/aurelia-roadmap-proposal.md`. Help text and element version added. Test `src/admin/data/roadmap.test.tsx`.

## Files and pages touched

`src/admin/data/roadmap.ts`, `src/admin/pages/RoadmapPage.tsx`, `src/admin/data/roadmap.test.tsx`, `src/versions/releases.ts`, `src/App.tsx`, `src/admin/AdminLayout.tsx`, `src/admin/data/{pageHelp,elementVersions}.ts`, `docs/research/aurelia-roadmap-proposal.md`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.roadmap`.
- Route(s): `/admin/roadmap`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** No roadmap → a phased roadmap with gates, worst-case branches and marketing, staging only

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `338218d` 2026-12-09 code / content commit recorded in the update log (U232)
- `a66e188` 2026-12-09 docs: log U232 / J321, roadmap proposal (asked for by the product owner)

Revert: `git revert --no-commit 338218d && git checkout HEAD -- docs/` (or set `RELEASES.roadmap` false)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Roadmap proposal in the admin (U232, J321)"
- `docs/research/aurelia-roadmap-proposal.md`
- `docs/update-log/patches/U232-338218d.patch`
