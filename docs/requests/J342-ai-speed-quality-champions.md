# J342 · AI speed and quality appendix, and Champions (A32, A50)

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Requested by** | Business owner's asks, relayed by the product owner |
| **Kind** | Code |
| **Journal** | J342 in `docs/WORK-JOURNAL.md` |
| **Update** | U253 (`c348a7d`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row, the update-log row, the CHANGE-LOG entry and the research documents. Nothing here is newer than those logs.

## Original request

Ask, as recorded in the update log: an admin appendix proving 30–60 s generation at streaming-level quality with suppliers, caching, quality bars and fallback, modelled in a tested module with cited research; champions computed per StateFlip slot from the tournament / simulation data, shown in the Wellness simulator, a Champions view and a Dashboard tile.

## Interpretation and assumptions

no AKP tournament existed, so it is defined over the existing data only: the simulator's candidate rule, AKP 3.0 tier and evidence, and the sleep chapter uplift split by `ROLE_SHARE`; fit factors, evidence weights and trial noise are ours and labelled. Effectiveness = head-to-head win rate against the runner-up (the prototype's 94% is shown beside ours, never tuned to). Latencies are vendor claims where found, otherwise assumptions; costs reuse `mediaCostWith`.

## What was done

AI speed and quality (A32) and Champions (A50), staging only (`RELEASES.aiSpeedQuality`, `RELEASES.champions`) (J342).

Journal record:

Business owner asks A32 (AI speed and quality appendix, 30–60 s at streaming-level quality, O25) and A50 (champions, the prototype's "127 champions, 94% effectiveness"). Done as U253 (staging, `RELEASES.aiSpeedQuality`, `RELEASES.champions`). A32: Admin → Integrations → AI speed and quality, model `src/admin/data/aiSpeedQuality.ts` (pipeline brief → script → voice / music / image → mix → deliver, critical path with parallel steps, P50 and P95, first audio streamed, fallback share, cost per session from the API Hub); recommended Fast config P50 23.0 s, P95 33.7 s, first audio 3.7 s, $0.21 a session; Balanced 33.0 / 50.5 s, $0.41; Premium without cache 57.0 / 86.1 s, 43% would take the fallback, $1.37. Quality bars (−16 LUFS ±1, ≤ −2 dBTP, 48 kHz master, AAC 256 kbps), voice rubric, QA checklist, fallback; research `docs/research/ai-speed-quality.md` (vendor claims cited, the rest assumptions). A50: `src/admin/data/champions.ts`, the AKP tournament per StateFlip × slot (evidence-weighted simulated uplift, 400 seeded simulated sessions): 500 champions (125 StateFlips × 4 slots), 445 distinct AKPs, 206 contested, average effectiveness 57% (beats its closest challenger), 42% against the whole field, 294 uncontested; shown on Admin → AI brain → Champions, as badges with a why-it-won drawer in the Wellness simulator (AKPs, chapter plan, media), and as a Dashboard tile. Goals: `AI_SPEED_QUALITY_GOAL` (first-session completion, cost per StateFlip) and `CHAMPIONS_GOAL` (feels better, simulation quality) in productGoals.ts. EUGENE-CONTEXT A32 and A50 updated.

## Files and pages touched

`src/admin/data/aiSpeedQuality.ts` (+test), `champions.ts` (+test), `productGoals.ts`, `pageHelp.ts`, `src/admin/pages/AiSpeedQualityPage.tsx`, `ChampionsPage.tsx`, `WellnessSimPage.tsx`, `BrainDashboardPage.tsx`, `src/admin/components/ChampionBadge.tsx`, `ChampionsTile.tsx`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/versions/releases.ts`, `docs/research/ai-speed-quality.md`, `docs/briefs/EUGENE-CONTEXT.md`.

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Reached (from CHANGE-LOG): `web_app`, `admin_cms` (staging). Not `web_prod`. Not `mobile_app`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.aiSpeedQuality`, `RELEASES.champions`.

## Goal, baseline and "done when"

Recorded in the logs: Goals: `AI_SPEED_QUALITY_GOAL` (first-session completion, cost per StateFlip) and `CHAMPIONS_GOAL` (feels better, simulation quality) in productGoals.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** no speed/quality appendix, champions undefined (0) → Fast config P95 33.7 s (within 60), first audio 3.7 s, $0.21 a session; 500 simulated champions, 57% effectiveness.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `c348a7d` 2026-12-10 code / content commit recorded in the update log (U253)
- `5d7e151` 2026-12-10 Logs U253 / J342: AI speed and quality (A32) and Champions (A50)

Revert: `git revert --no-commit c348a7d` then `git checkout HEAD -- docs/`.

## Open questions and follow-ups

- Open items referenced: O25 (status in `docs/WORK-JOURNAL.md` Open items).
- Business owner's asks referenced: A32, A50 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-10 — AI speed and quality appendix and Champions (U253, J342)"
- `docs/research/ai-speed-quality.md`
- `docs/briefs/EUGENE-CONTEXT.md`
- `docs/update-log/patches/U253-c348a7d.patch`
