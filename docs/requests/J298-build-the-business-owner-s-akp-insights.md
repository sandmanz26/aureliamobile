# J298 · Build the business owner's AKP Insights (A84–A86) on staging for review, properly and with

| | |
| --- | --- |
| **Date** | 2026-12-05 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J298 in `docs/WORK-JOURNAL.md` |
| **Update** | U213 (`8cb9a7e`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: build the business owner's AKP Insights (A84–A86) on staging for review, properly and with the earlier context: the outcome that drives good sleep (minutes, days, chapters, euros), which AKPs drive the uplift and by how much, AKPs per chapter across the 5 media, the AKP journey, the causal network as chapters move (his Vimeo, his AKP Graph Explorer), and how the AI Judge selects and finds synergies.

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

AKP Insights (J298; A84–A86), staging only (`RELEASES.akpInsights`): Admin → AI brain → **AKP Insights** at `/admin/akp-insights` (NAV and NAV2, Waypoints icon; pageHelp entry; elementVersions v1; Your asks A84–A86 link to it on staging). Pure module `src/admin/data/akpInsights.ts`, tested: **outcome** read from the one model (sleep, start 25: 591 listening min = 273 min of new audio × listens, 85 listens, 65 days at 15 min/day, 42 chapters (middle person 34), cost per StateFlip $17.65 ≈ €15.18 at an assumed 0.86 EUR/USD (one journey $13.16), chance 49%), shown beside the business owner's example (150 min · 24 days · 33 chapters · €25) and not tuned to it; **uplift attribution** (assumption, labelled Modelled): each chapter's model uplift shared by role and phase (`ROLE_SHARE`: lead 36/42/46%, support 22/24/22%, voice 16/13/12, music 16/12/12, image 10/9/8 for mood/habit/skill; video 0), summed per AKP over the 60.7-point lift (25 → 85.7). Top 5: Relaxation Routines (WL-MET-126) 7.15, Sleep Quality (WL-MET-112) 4.89, Breathing Techniques (WL-MET-183) 4.53, Three good things (WL-TEC-434) 4.53, Tempo slowing (WL-MEC-024) 3.29; by media script 38.8 (64%), voice 8.3, music 8.1, image 5.5, video 0. **AKPs per chapter**: 5 in every chapter (2 script, 1 voice, 1 music, 1 image, 0 video), 20 distinct (11/3/3/3/0), phase × media matrix. **AKP journey**: one row per AKP, 42 chapter cells coloured by phase (Mood/Habit/Skill, "Phase" with the proposed-word note). **Causal network**: 20 AKP nodes sized by credited points and coloured by media, 58 co-use links (48 cross-media), computed column layout (phase of the mean chapter, stacked by media), chapter scrubber with play, media and layer filters, stats (AKPs, cross-media links, underused = under 5 chapters: 3), a per-chapter list of who adds what. **AI Judge**: candidates per slot from the catalogue (Wellness script 1,147, voice 114, music 173, image 138, video 108), score (fit to phase, past uplift, novelty, cost), pick, check-in → learn; status future backend component, today the plan picks; **synergy discovery**: 3 modelled pairs from co-use where the plan keeps one AKP into the next phase and drops the other (Relaxation Routines + Breathing Techniques 1.33 pts/chapter → habit ch 10–12; + Tempo slowing 1.19 → ch 10–12; Sleep Quality + Relaxation Routines 0.99 → skill ch 23–25). Checked at 402px and 1280px in light and dark (page contrast check 0 failures). Live pages and the model unchanged.

Journal record:

Built as U213 at /admin/akp-insights (staging only). Our figures come from the one model and differ from his example (591 listening min, 65 days, 42 chapters, $17.65 ≈ €15.18 vs 150 min, 24 days, 33 chapters, €25); the split of each chapter's uplift among its AKPs is our labelled assumption until check-ins exist. Top drivers: Relaxation Routines 7.15, Sleep Quality 4.89, Breathing Techniques 4.53, Three good things 4.53, Tempo slowing 3.29 points of 60.7. Waiting on: his review on staging; production only on request.

## Files and pages touched

`src/admin/data/akpInsights.ts`, `akpInsights.test.ts`, `src/admin/pages/brain/AkpInsightsPage.tsx`, `src/admin/AdminLayout.tsx`, `src/App.tsx`, `src/versions/releases.ts`, `src/admin/data/pageHelp.ts`, `elementVersions.ts`, `ownerAsks.ts`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms`.
- Flag(s) in `src/versions/releases.ts`: `RELEASES.akpInsights`.
- Route(s): `/admin/akp-insights`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

Baseline and outcome (before → after) as logged: see "Results and numbers".

## Results and numbers

**Before → after:** no AKP Insights page → `/admin/akp-insights` on staging

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `8cb9a7e` 2026-12-05 code / content commit recorded in the update log (U213)
- `b179bbb` 2026-12-05 Logs for U213/J298: AKP Insights on staging

Revert: `git revert --no-commit 8cb9a7e && git checkout HEAD -- docs/`

## Open questions and follow-ups

- Business owner's asks referenced: A84, A86 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-05 — AKP Insights on staging (U213, J298)"
- `docs/update-log/patches/U213-8cb9a7e.patch`
