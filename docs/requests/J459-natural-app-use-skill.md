# J459 · Personas test the app like a human: the natural-app-use skill, the human model, a research pass, persona attributes

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Code |
| **Journal** | J459 in `docs/WORK-JOURNAL.md` |
| **Update** | U352 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "How do we improve user naturalness? I want personas to really test the app like a
human. Make a file that stores this ability; if one already exists, check it and refine it." Scope addition the same
day: a deep research pass on real user behaviour in mobile and wellness apps (sessions, scanning, navigation, error
recovery, hesitation, notifications, habits, drop-off, older and low-vision users, thumb zones, emotional state, how
test participants act), turned into rules and parameters; every per-persona attribute machine-readable with a
description and units, so an admin persona character sheet (built by another agent) can show it.

## Interpretation and assumptions

The "file that stores the ability" is a mandatory project skill beside natural-conversation:
`.claude/skills/natural-app-use/`. What existed (NATURAL-USE.md, the J456 parameters, U1–U8, the J457/J458 policy and
runner) was audited, kept and extended, never replaced. Every new behaviour comes from traits by a written formula
(A-use), is deterministic, and takes its rolls from its own seeded stream. Standing rules kept: no consumer UI change,
mobile layout frozen, `web_prod` not moved, the 1st–8th byte-identical, thresholds unchanged, the 9th not run, U5 not
decided. `persona-psychology.json` is not edited (the 1st–8th read it); its traits appear in the attribute rows.

## What was done

1. **Audit** (`.claude/skills/natural-app-use/reference/gaps.md`): 14 gaps against usability and HCI research, each
   with evidence, sources and status. Missing before: expectation vs result, label confusion, learning over days,
   interruptions, building frustration, night stress. Open: banners, search, slow network, text size and thumb zones.
2. **Skill** (`SKILL.md`): short version, scope, non-negotiables NA1–NA9, the human model §3.1–3.6 (with the research
   table of twelve areas), the per-action record, tester behaviours, the gate table U1–U13 plus A1–A7, the reading
   process (10 sessions read before anything is shown), held notes never changes, open items, changelog. Linked from
   NATURAL-USE.md, the natural-conversation skill §4.9, CLAUDE.md, HANDOFF §2 rule 19, AI-KNOWLEDGE;
   `naturalAppUseSkill.test.ts` fails `npm run check` if it goes missing or drifts from `UCHECKS`, `FORMULAS` or
   `APP_METRICS`.
3. **The model** (`series-b/lib/app/runner.mjs`, `policy.mjs`, `world.mjs`, `natural-use.mjs`): per-tap `expect`,
   `got`, `match`, `feel`, `confused`; `fam(k)` familiarity and remembered ways; `ambiguityOf` from the map and
   confusion; interruptions (notification, app switch, call) with resumption; frustration F against a tolerance;
   `nightStressMul`. Formulas in every app manifest (`FORMULAS`).
4. **Gate and metrics:** U9–U13 in `use-gate.mjs` (judged on logs of the human model); eight app metrics
   (expectation match, confusion rate and by screen, findability, lostness, learning, interruptions, frustrated leaves);
   held notes add ambiguous labels, confused taps and unmet expectations by screen.
5. **Attributes:** every `natural-use/<id>.json` has `attributes`: 30 rows of group, key, label, value, unit,
   description, source (tested).
6. **Reading:** 10 sessions read, one per persona (an interruption, a wrong turn, a frustrated exit, days 1 to 14).
   One thing looked scripted and was fixed in the model: on day 12 a person still read Home for 30 s before "Play
   tonight"; a way taken on an earlier day is now remembered (1.2 s to find it).
7. **The dry run again** (dry run, not the 9th).

## Files and pages touched

`.claude/skills/natural-app-use/`, `.claude/skills/natural-conversation/SKILL.md`, `CLAUDE.md`,
`docs/simulation/app-explore/{natural-use.mjs,natural-use/*.json,use-gate.mjs,NATURAL-USE.md}`,
`docs/simulation/board/series-b/lib/app/{runner,policy,world,gate,run}.mjs`, `lib/metrics/app/index.mjs`,
`docs/reports/app-explore/app-dry/` (regenerated, README, J459 logs), `src/sim/app/samples/app-dry.json`, tests.
No consumer file.

## Staging location

Admin → Simulation Board `/admin/simulation?tab=simulation&app=app-dry` (the regenerated sample and held notes). Staging
only; not on `web_prod`.

## Goal, baseline and "done when"

Baseline (J458): U1–U8, 9 app metrics, U5 2 findings, everything else 0. Done when the skill exists and is guarded, the
five behaviours are in the model with formulas and checks, the dry run passes every other gate, the 1st–8th are
identical, the panel meets its targets.

## Results and numbers

Mean of 4 seeds, J458 → J459: screens per session 4.49 → 4.27; dead taps 4.94 → 4.65 per 100; rage 0.23 → 0.20;
feature discovery 0.590 → 0.573; return days, chapter reach (1.00), retention unchanged. New: expectation met 0.916,
confusion 0.12 per 100 taps (the walked path's labels are clear; the ambiguous ones sit off it, listed in held notes),
findability 0.890, lostness 1.081, learning 0.253 (day-5+ reading ÷ first visit), interruptions 0.063 per session,
frustrated leaves 2.15 per 100 sessions.

## Verification

A1–A7 0 and U1–U4, U6–U13 0 on every seed; U5 2; `lib/app/run.mjs app-dry --check` identical with 0 and 2 workers;
naturalness gate 9 runs 0, `seeds.json`, report and audit identical (1st–8th untouched); page probe 597/597; panel
route agreement 0.972 (≥ 0.90), taps by name 0.986 (≥ 0.80), screens Δ 0.00; `npm run check` and `npm run build`.
`mapcheck` skipped (`--no-mapcheck`): no UI changed and `app-map.json` is untouched. The panel's new first frame and the
375 board shot caught a loading skeleton on a cold dev server; the J458 images were kept.

## Commits

`8c86598` (U352) and the records commit.

## Open questions and follow-ups

- **U5 (product owner's decision, not decided here):** still 2 findings, Sofia (devapp1, now 9 of 9 with no detour) and
  Tomás (devapp2, 10 of 11). The new behaviours add detours only where there is friction or an ambiguous label, and the
  habit path (Home, "Play tonight", listen, check-in) has neither; interruptions are not detours under U5's definition;
  remembered ways make the habit session quicker, not different. So the new behaviours do not change the decision.
- Not modelled: ignoring banners, going back to search, slow network, text size on the map, thumb zones.

## Related research, reports and patches

`.claude/skills/natural-app-use/reference/gaps.md`, `docs/reports/app-explore/app-dry/README.md`, NATURAL-USE.md §7,
J456, J457, J458, `docs/update-log/patches/U352-8c86598.patch`.
