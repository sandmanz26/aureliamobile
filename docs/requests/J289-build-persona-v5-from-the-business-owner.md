# J289 · Build persona v5 from the business owner's Audience CNN (clusters → personas, allocation b

| | |
| --- | --- |
| **Date** | 2026-12-04 |
| **Requested by** | Product owner |
| **Kind** | Code |
| **Journal** | J289 in `docs/WORK-JOURNAL.md` |
| **Update** | U206 (`5e89442`) in `docs/UPDATE-LOG.md` |

> Backfilled on 10 Dec 2026 from the journal row (and the update-log row where one exists). Nothing here is newer than those logs.

## Original request

Product owner: build persona v5 from the business owner's Audience CNN (clusters → personas, allocation by his weights, onboarding round trip, states, identity, StateFlips, buyer side, provenance), v4 kept, a v4 ↔ v5 switch with a like-for-like "What changed". Assumed clusters sit above and people are made from them (AUD-1 still open).

## Interpretation and assumptions

None recorded beyond the request as written.

## What was done

Persona set v5 (staging, `RELEASES.personasV5`; J289, A80): 1,000 people generated FROM the business owner's 195 Audience CNN clusters, seeded (20289). Assumption (AUD-1 unanswered): clusters are the targeting layer above; people are made from them, each borrowing a v4 person as its body (age band and gender matched). Allocation: segment share of his 215 rows × (0.5 + 0.5 × his Entropy Gain and Utility Index, min–max scaled), floor 1, cap 12 → 4–7 per cluster, all 195 covered; the 20 repeated names are one cluster with both ids, people alternate ids. Each person: cluster/segment/type (his), targeting attributes from his Segments options, answers to his 15 OnUsers questions that place them back in their own type (our three-answer profile per type + priority list; round trip 1,000/1,000 in a test), his states (21 clusters) or three drafted from BS 2 by a fixed template (174, ours), the v4 identity model and mindspace conditioned on the cluster, primary and secondary StateFlip (improved match: 128 clusters by words, 67 on the area's most common StateFlip, marked fallback), buyer side (B2C/B2B/B2B2C, income, price sensitivity, AI attitude, English) ready for buyer agent v2 (its results unchanged), his/ours/computed per field. /admin/personas: Set v5 tab (default on staging), "What changed from v4" with the same six measures for both (v4 1,000 / 15 of 15 situations / 49 StateFlips / no segment or buyer split / 0% his; v5 1,000 / 195 of 195 clusters / 52 / D 267 · B 194 · I 54 · L 311 · P 174 / B2C 709 · B2B 138 · B2B2C 153 / 11% his · 18% ours · 71% computed), list filterable by segment, cluster and area, a drawer with provenance badges, clusters → people coverage; Help, version tag (Personas v5, Persona set v5 v1). Assumptions in `docs/briefs/2026-12-04-persona-v5-assumptions.md`; AUD-1 to AUD-4 note the defaults in use. Set v4 untouched. Revert: `git revert --no-commit 5e89442` then `git checkout HEAD -- docs/`.

Journal record:

Done as U206, staging only; committed locally, not pushed (Vercel deploy limit). | [U206](UPDATE-LOG.md)

## Files and pages touched

`docs/briefs/2026-12-04-persona-v5-assumptions.md`

## Staging location

- Staging only (`web_app` / `admin_cms`); not on production.
- Branches (from CHANGE-LOG): `web_app`, `admin_cms` (staging only, `RELEASES.personasV5`; not `web_prod`).
- Flag(s) in `src/versions/releases.ts`: `RELEASES.personasV5`.

## Goal, baseline and "done when"

Not recorded for this request in the logs.

## Results and numbers

No before / after figures are recorded for this request in the logs.

## Verification

Not recorded separately in the logs for this request. The standing rule is that typecheck, lint and `npx vitest run src/guides` pass before every push.

## Commits

- `5e89442` 2026-12-04 code / content commit recorded in the update log (U206)
- `3931c1f` 2026-12-04 Logs U206 / J289: persona set v5 from the Audience CNN clusters

## Open questions and follow-ups

- Business owner's asks referenced: A80 (status in `docs/briefs/EUGENE-CONTEXT.md` §0).

## Related research, reports and patches

- `docs/CHANGE-LOG.md`: "2026-12-04 — Persona set v5, made from the Audience CNN clusters (U206, J289)"
- `docs/briefs/2026-12-04-persona-v5-assumptions.md`
- `docs/update-log/patches/U206-5e89442.patch`
