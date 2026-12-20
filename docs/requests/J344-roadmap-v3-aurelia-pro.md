# J344 · Roadmap v3: Aurelia Pro, corporate wellness track

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Product owner, for the business owner's ask A35 / O32 |
| **Kind** | Code |
| **Journal** | J344 in `docs/WORK-JOURNAL.md` |
| **Update** | U255 (`bd0ad4d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: add Aurelia Pro / Corporate Wellness (B2B) to the Roadmap as its own track (not only the worst-case "pivot to employers"), researched against competitor B2B offers, in every view; Pro goals in productGoals; an optional HR dashboard mock plan; the proposal markdown, A35 status, version chip and help text.

## Interpretation and assumptions

a fifth lane `pro` in `LANES` with deliverables in every phase, 8 bars and 10 dependencies (none on the critical path), a RACI row; `PRO_TRACK` per phase (offer, ICP with HR or People lead as buyer, price ranges, sales motion design partners → paid pilots → contracts, gate with KPIs, dependencies, team, budget inside the phase budget: $3k–10k, $5k–15k, $40k–110k, $120k–350k); `PRO_COMPETITORS` (Headspace for Work, Calm Business, Modern Health, Spring Health, Unmind; public estimates with links, no vendor list prices); `PRO_BRANCHES` (long sales cycles, privacy, low seat activation; trigger, warning, contingency, owner, impact); `PRO_GTM` (HR communities, LinkedIn, design partners, brokers and platforms); Pro gates drawn on the Pro lane's third row (Gantt) and as cards per phase (phone); the Gate 2 branch now reads "Lead with Aurelia Pro". Pricing hypotheses $2–4 per eligible employee a month or $6–10 per activated seat, paid pilot $5k–15k. Four goals in a new `b2b` group: seat activation 30/35/40% (guardrail 15%), monthly active seats 20/20/25%, pilot to paid 50% (guardrail 25%), renewal intent 70% (guardrail 50%); the 30% and 70% were already the roadmap's employer numbers and those strings now read from the goals.

## What was done

Roadmap v3: Aurelia Pro (corporate wellness) as a planned track, staging only (`RELEASES.roadmap`) (J344), the business owner's A35 / O32.

Journal record:

Product owner (the business owner's A35 / O32): add Aurelia Pro, corporate wellness, to the Roadmap as a planned track in every view, researched, with B2B goals and an HR dashboard mock plan. Done as U255 (staging). Pro per phase: design partners (1–3, free) → free 8-week pilots (30–150 seats) → paid pilots ($5k–15k) and annual contracts ($2–4 per eligible employee a month or $6–10 per activated seat) → 10–30 contracts and platforms. Gates: partners ready, employees use it (activation 30%, monthly active seats 20%), employers pay (pilot to paid 50%, renewal intent 70%), Pro pays for itself (renewal 70% actual). Open: the business owner's decision to pursue Pro and his pricing view (A35 partial).

## Files and pages touched

`src/admin/data/roadmap.ts`, `productGoals.ts`, `productGoalsLive.ts`, `roadmapPro.test.tsx` (new), `productGoals.test.ts`, `elementVersions.ts`, `pageHelp.ts`, `src/admin/pages/RoadmapPage.tsx`, `ProductGoalsPage.tsx`, `src/admin/components/ProDashboardWireframe.tsx` (new), `docs/research/aurelia-roadmap-proposal.md` §7, `docs/briefs/EUGENE-CONTEXT.md` (A35).

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.roadmap`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** employers only as a worst-case branch and one pilot cohort → a planned Pro track in all six views with gates, KPIs, pricing, risks, B2B goals and an HR dashboard mock plan; Roadmap chip v2 → v3.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `bd0ad4d` 2026-12-10 code / content commit recorded in the update log (U255)
- `ff1030b` 2026-12-10 Logs U255 / J344: Aurelia Pro corporate wellness track on the Roadmap

Revert: `git revert --no-commit bd0ad4d` then `git checkout HEAD -- docs/`. Patch `docs/update-log/patches/U255-bd0ad4d.patch`.

## Open questions and follow-ups

- Open items referenced: O32 (status in `docs/WORK-JOURNAL.md` Open items).
- Business owner's asks referenced: A35 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-10 — Roadmap v3: Aurelia Pro, corporate wellness track (U255, J344)"
- `docs/research/aurelia-roadmap-proposal.md`
- `docs/briefs/EUGENE-CONTEXT.md`
- `docs/update-log/patches/U255-bd0ad4d.patch`
