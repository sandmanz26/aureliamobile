# J461 · Perfect the persona app behaviour: banners, re-finding, slow network, text size, thumb zones, rhythm

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Code (simulation model; no consumer UI change) |
| **Journal** | J461 in `docs/WORK-JOURNAL.md` |
| **Update** | U354 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "the U5 decision can wait; first perfect the behaviour." Personas must test the app
like a human: model the gaps J459 left open with research-backed formulas from traits and age (banner blindness, going
back to find something, slow network, text size and low vision, thumb zones), do a second research pass for what still
looks scripted, add gate checks and metrics, extend the persona attribute rows, update the skill, and re-run the dry run
(not the 9th).

## Interpretation and assumptions

- **U5 is not decided** and no threshold is loosened; how it moves is reported.
- Every behaviour is a written formula of Big Five, age, AI trust, the routine and the map, copied into the run's
  manifest (`FORMULAS` in `policy.mjs`), deterministic, from a third seeded stream (`seedOf(seed, person, day, 'j461')`).
- Positions and sizes come from the map: `map.mjs` now keeps each element's centre and size at the 402 px frame (the
  `--check` compares keys and edges only, as before). 1.3× text is a stretch of that read, not a read at 1.3 (open).
- The latency distribution is an assumption about a future backend (the app today is bundled and precached).
- Findings are held notes, never UI changes (NA8). `persona-psychology.json` untouched.

## What was done

- **Banner blindness** (skill §3.7): `adLikeOf` (world.mjs) from shape (a lone full-width card ≥ 72 px), promotional
  words and section; skipped with adLike × bannerBlind, `bannerBlind = clamp(0.65 + 0.1·z_C − 0.15·z_O, 0.3, 0.9)`;
  a goal on an ad-like card overlooked with 0.5 × fam(k), found on a second look. Benway & Lane 1998; Pagendarm &
  Schaumburg 2001; Owens et al. 2011; NN/g 2018.
- **Re-finding** (§3.8): `refindPerSession = clamp(0.12 + 0.08·z_O + 0.04·z_C, 0.03, 0.3)`, target weighted 1 ÷ days
  since; `p(recall) = exp(−Δdays ÷ τ)`, `τ = clamp(4 × (1 + 0.2·z_C + 0.1·z_O) × (0.8 at 55+), 2, 8)`; not recalled, half
  the time a wrong tab first. Tauscher & Greenberg 1997; Teevan et al. 2007; Ebbinghaus / Murre & Dros 2015.
- **Slow network** (§3.9): 15% slow sessions; lognormal latency (350 ms σ 0.6 / 2,500 ms σ 0.8; × 1.5 opening, × 2
  player; cap 45 s, assumption); re-tap after `clamp(0.3 × waitBudgetS, 1, 5)` s (chance fragile); leave after
  `waitBudgetS`. Nielsen 1993; Google 2016; Dean & Barroso 2013.
- **Text size** (§3.10): 55+ page × `1 + 0.7 × 0.3`, reading × 1.1; targets below the fold scrolled to from geometry.
  WCAG 2.1 1.4.4; Legge 2007; Bernard et al. 2001.
- **Thumb zones and slips** (§3.11): one-handed 0.49, right-handed 0.9; zone from the thumb base (0.95 W, 1.05 H): natural
  ≤ 0.6 H, stretch ≤ 0.8 H, hard beyond; +0 / 150 / 350 ms; `p(slip) = (slipOnSmall × ((44 − size) ÷ 44)^1.5 × zoneMul +
  reach) × fatigue × night`; lands on the nearest element within 48 px. Hoober 2013; Bergstrom-Lehtovirta & Oulasvirta
  2014; Parhi et al. 2006; Hourcade & Berkel 2008.
- **Reading pass** (§3.12; ten sessions read, one per persona, before and after): scroll and tap on one millisecond (447
  → 0), fixed gaps (20 s check-in 224 times, 1.2 s scroll 96 times → none), instant first screen, no idle glance, no
  accidental touch, no pause before a commit, no peek at Progress, habit opens on the minute with no weekend shift, no
  fatigue, reading the whole page below the fold, rage taps after a slip. Each now a formula with a source
  (`reference/gaps.md` §S).
- **Gate** U14–U20 (`use-gate.mjs`): banner skip without ad-likeness, re-find from nowhere, network exit or re-tap with
  no load, below-the-fold tap with no scroll, uncaused slip, scripted gaps (one exact gap > 10%), commit with no pause.
- **Metrics** (10 new): `app-banner-skip-rate`, `app-refind-time`, `app-refind-recall`, `app-network-abandon`,
  `app-impatient-retaps`, `app-reach-difficulty`, `app-slips`, `app-scrolls-text-size`, `app-progress-peek`,
  `app-pacing-spread`. Held notes add ad-like elements, goals overlooked as banners, small targets, slips by screen and
  hard-to-reach taps.
- **Persona attributes**: 17 new rows (groups attention, memory, network, vision, reach, rhythm) in every
  `natural-use/<id>.json`, shown by the character sheet automatically.
- Panel screenshots wait past any loading skeleton (`.u-shimmer`, the Loading status), in the page and its frames.

## Files and pages

`docs/simulation/app-explore/{map.mjs,app-map.json,natural-use.mjs,natural-use/*.json,use-gate.mjs,NATURAL-USE.md}`,
`docs/simulation/board/series-b/lib/app/{runner,policy,world,gate,run,panel}.mjs`, `lib/metrics/app/index.mjs`,
`.claude/skills/natural-app-use/{SKILL.md,reference/gaps.md}`, tests `src/admin/data/appExplore/{naturalUse,appLayer}.test.ts`,
`docs/reports/app-explore/app-dry/` (regenerated; `README.md` J461 section), `src/sim/app/samples/app-dry.json`,
`docs/reports/app-explore/board-*.png`. Staging: `/admin/simulation?tab=simulation&app=app-dry`; the character sheet on
the Simulation tab shows the new rows.

## Goal / baseline / done when

Goal: every open gap modelled from traits with a source, the reading pass's scripted patterns gone, gate checks for each.
Baseline: J459 (U1–U13, 17 metrics, U5 2). Done when: U14–U20 at 0, every other gate 0 except U5, 1st–8th identical,
naturalness gate 0, panel targets met, `map.mjs --check` matches, `npm run check` and the build pass.

## Results and verification

See `docs/reports/app-explore/app-dry/README.md` (J461 section) for the metrics before → after. Gates A1–A7 0; U1–U4,
U6–U20 0 on every seed; **U5 3** (was 2: Arjun devapp1 10 of 12, Sofia devapp1 10 of 11, Tomás devapp2 10 of 12).
Identical with 0 and 2 workers. `map.mjs --check` matched on the first read (53 screens, 30 routes, 768 elements, 455 edges). Naturalness gate 9 runs, 0 findings, `seeds.json` identical; report identical; audit 279/279 identical (1st to 8th untouched); page probe 597/597; real-app panel route agreement **1.00** (≥ 0.90), taps found by name **0.902** (≥ 0.80; was 0.986), screens per person-day Δ **0.00** (±1); board screenshots at 1440 and 375 taken after any loading skeleton and a blank lazy screen. `npm run typecheck`, `npm run lint`, the vitest suite and the build pass.

**U5, reported, not decided.** Perfect sessions fell from 60.1% to 57.1% (slips, re-taps and re-find guesses add
detours where there is a cause), but the peek at Progress adds short perfect sessions (Home, Progress, leave), and
Arjun crossed 80% (10 of 12). U5's own text lists "a wait" as a detour, but the gate counts waits only from decisions,
so a seen load is not one: if a load of 1 s or more counted, perfect sessions would be 28.4% and U5 0. That reading,
and how U5 should judge habit users, are the product owner's decisions; nothing in U5 was changed.

## Commits

`61b0c55` (code, data, skill, tests, request file); the records commit after it. See `docs/UPDATE-LOG.md` U354.

## Open questions

- U5 (above): count a seen load as "a wait"? judge habit users differently? The product owner's call.
- Read the map at 1.3× text (reflow) instead of stretching the 1.0 read.
- Calibrate latency, slip and zone coefficients against real sessions when real users exist.
- The board's held-notes panel shows dead taps, edge-only taps and unreached screens; the J459 and J461 notes are in
  `held-notes.json` and the sample but not drawn yet (admin only, a small follow-up if wanted).

## Related documents

`.claude/skills/natural-app-use/SKILL.md` §3.7–3.12, §6, §9, §10; `reference/gaps.md` §S; `NATURAL-USE.md` §8;
J459, J460.
