# J323 · Roadmap v2: six views, more mature and detailed

| | |
| --- | --- |
| **Date** | 2026-12-09 |
| **Requested by** | Product owner |
| **Kind** | Code + proposal |
| **Journal** | J323 in `docs/WORK-JOURNAL.md` |
| **Update** | U234 (`19838a3`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Product owner: the roadmap is "kurang oke"; make it more mature and detailed, mobile-friendly, with view modes, thinking as head of product.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Roadmap v2 at /admin/roadmap (staging, RELEASES.roadmap): six views behind a sticky, horizontally scrolling switcher remembered in ?view= (Timeline, Phases, Marketing, Risks and branches, Milestones, Metrics). Timeline = desktop Gantt with the critical path outlined and arrowed, a vertical timeline below lg (phases stacked, gates as markers, branches as indented forks). Added budget ranges and hiring by role and week per phase, gate KPIs with the branch-below line, what we will not do, RACI-lite per workstream, 20 dependencies and the critical path, a go-to-market plan per phase (positioning, channel plan with budgets, pricing experiments, content themes, launch moments, partnerships, brand/PR), a worst-case decision tree (trigger, early warning, contingency, time and cost impact, owner role, next fork), a month-by-month table with blocked-by, and targets per phase. Says the Backend API Plan v2 PDF has not been read. Tables stack as cards on a phone; nothing under 13px; no page overflow at 402 (measured). Version chip v2. (J323). Files: src/admin/pages/RoadmapPage.tsx, src/admin/data/roadmap.ts, roadmap.test.tsx, elementVersions.ts, pageHelp.ts, docs/research/aurelia-roadmap-proposal.md. Before: one long page, 1,740px sideways timeline on a phone. After: six views, phone-first. Revert: `git revert --no-commit 19838a3` then `git checkout HEAD -- docs/`. Patch: `docs/update-log/patches/U234-19838a3.patch`.

Journal record:

Done as U234: Roadmap v2 at /admin/roadmap (staging, RELEASES.roadmap): six views behind a sticky, horizontally scrolling switcher remembered in ?view= (Timeline, Phases, Marketing, Risks and branches, Milestones, Metrics). Timeline = desktop Gantt with the critical path outlined and arrowed, a vertical timeline below lg (phases stacked, gates as markers, branches as indented forks). Added budget ranges and hiring by role and week per phase, gate KPIs with the branch-below line, what we will not do, RACI-lite per workstream, 20 dependencies and the critical path, a go-to-market plan per phase (positioning, channel plan with budgets, pricing experiments, content themes, launch moments, partnerships, brand/PR), a worst-case decision tree (trigger, early warning, contingency, time and cost impact, owner role, next fork), a month-by-month table with blocked-by, and targets per phase. Says the Backend API Plan v2 PDF has not been read. Tables stack as cards on a phone; nothing under 13px; no page overflow at 402 (measured). Version chip v2.

## Files and pages touched

`docs/update-log/patches/U234-19838a3.patch`, `src/admin/pages/RoadmapPage.tsx`, `src/admin/data/roadmap.ts`, `docs/research/aurelia-roadmap-proposal.md`

## Staging location

- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app` (admin only).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.roadmap`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `19838a3` 2026-12-09 code / content commit recorded in the update log (U234)
- `f075a54` 2026-12-09 Logs U234 / J323: roadmap v2
- `25f8673` 2026-12-09 Admin density, two readiness numbers, two-level menu (U234)

## Open questions and follow-ups

- None recorded for this request.

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-09 — Roadmap v2: six views, phone-first (U234, J323)"
- `docs/update-log/patches/U234-19838a3.patch`
- `docs/research/aurelia-roadmap-proposal.md`
