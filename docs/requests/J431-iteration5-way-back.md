# J431 · Simulator: Iteration 5th, a way back after missed days

| | |
| --- | --- |
| **Date** | 2026-12-19 (run and check 2026-12-19 to 20) |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J431 in `docs/WORK-JOURNAL.md` |
| **Update** | U324 in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U324-a4a1b5b.patch` (code only, data JSON left out) |

## Original request

The product owner (Indonesian): "cek yang ke 5 dan lanjutkan ke 6" (check the 5th, then go on to the 6th). For Iteration
5th the product owner chose "a way back after missed days", not the safety-pause change J430's Next tab proposed first
(that one needs the clinical lead). The evidence: 4 in 10 people stopped after missed days. After a gap of two or more
missed days the next chapter is the shortest version, opens with no question (a warm, non-guilting line that refers to
where they left off), one tap to start, and the reminder after a miss does not repeat. Compare with the best baseline
(4th re-run, or 3rd if more appropriate; decide and say why in the pre-registration). Then Iteration 6th (J432).

## Interpretation and assumptions

- **"After a gap of two missed days, the next chapter":** in the engine a chapter not played is offered again the next
  day, and more than two missed days in a row end the journey (`TOLERANCE_DAYS`). So the way back is what the person is
  offered on the third day of a chapter: in place of the second reminder (so no reminder repeats), one line and one tap
  to the chapter's 3-minute version (3 minutes is the shortest chapter any plan has).
- **Baseline: Iteration 3rd's product**, re-based on the frozen engine with learner L-v2 among the plan's own leads (the
  J430 re-run's control arm). 4th was Not better than 3rd and its end outcome leaned worse (4 / 11), so it was not
  adopted; as our rules are, 3rd and 4th end identically.
- **No new assumption.** The way back acts through the existing play rule on its day only: no question before it (the
  −0.10 per unanswered question does not apply) and a length within the person's limit (the −0.12 does not apply). The
  verdict is judged as our rules are; A-resp is reported beside it.
- **The engine stays frozen.** The way back acts inside a chapter, which no engine option reaches. Rather than edit the
  frozen files (which would change the hash 1st to 4th rely on), the generators load the same engine file with named
  hook points inserted at load time (`series-b/hooks/`, a Node module hook): the file on disk and `ENGINE.json` are
  unchanged, and without a hook the insertions do nothing (the engine's own Iteration 1st self-check passes through
  them, and 5th's control reproduces 4th's re-run control at seed `it4r-001` field for field).
- **Power check for this mechanism first:** rule v2 was power-checked on changes that move mood; this one moves whether
  people play. Pre-registered adoption: the smallest N at which a planted +0.2 on the third day moves chapters played or
  the end outcome in ≥ 80% of resamples, else 20.
- **Cost:** the way back is a second build of the chapter at 3 minutes, priced by the existing model (each length built).

## What was done

1. **Pre-registration, committed alone before any run** (`1a724dd`): `docs/simulation/board/series-b/prereg/
   J431-iteration5.md` and `J431.json`: the change, how our rules read it, the control and why not 4th, rule v2
   unchanged, the power check and its adoption rule, fresh seeds `it5-…`, the expectation (Not better), the coach's new
   words under the natural-conversation skill.
2. **Hook points and the power check** (`2f55d62`): `series-b/hooks/` (`points.mjs`, `loader.mjs`, `register.mjs`), the
   way-back words and hooks (`iteration5/wayback.mjs`), `iteration5/power.mjs` on 400 fresh seeds `pw5-…`
   (`seriesB-power5.json`).
3. **The run, the board and the check** (`a4a1b5b`): `iteration5/simulate.mjs` (control and change through the shared
   `series-b/chain.mjs`), `seriesB-iteration5.json`; the board: Iteration 5th in the picker (now the default before 6th
   landed), its Changes, a **Way back after missed days** section on Results, expected vs actual from the
   pre-registration, the Next tab (6th), the mechanism power table on Loop & math, the phone's "Way back 21:00 · … ·
   Start, 3 min" notice, the second build priced (`sessionScore.ts`). Audit extended to 5th (175 checks), naturalness gate
   and page probe on 5th, tests (`iteration5.test.ts`, registry, naturalness, persona voice).
4. **Check of 5th before 6th** (below), one defect found and fixed with a dated note.

## Files and pages touched

- New: `docs/simulation/board/series-b/prereg/J431-iteration5.md`, `J431.json`; `series-b/hooks/`; `series-b/chain.mjs`;
  `series-b/iteration5/` (`wayback.mjs`, `power.mjs`, `simulate.mjs`, `power.json`, `sim.json`);
  `src/admin/data/simulation/seriesB-iteration5.json`, `seriesB-power5.json`, `mechanismPower.ts`, `iteration5.test.ts`;
  `src/admin/pages/SimulationChain.tsx`.
- Changed: `audit/audit.mjs` (+ `audit.json`), `audit/naturalness.mjs` (iterations 5 and 6; the way-back notice counted
  as a reminder for N28), `audit/page-probe.mjs`; `simulation.ts` (registry entry, module `wayBack`, types, thread),
  `toThread.ts`, `sessionScore.ts`, `iterationCompare.ts`, `nextIteration.ts`, `validity.ts`; `SimulationBoardPage.tsx`,
  `SimulationLearning.tsx`, `SimulationCompare.tsx`, `CausalAiPage.tsx` (newest iteration with a variant); tests.
- Pages: Admin → Simulation Board (`/admin/simulation?it=series-b-iteration-5`): Results, Simulation (the phone), Next
  iteration, Loop & math; Admin → Causal AI & AKPs (unchanged numbers).

## Staging location

`/admin/simulation?it=series-b-iteration-5` on staging (`web_app` = `admin_cms`). Admin only; not on `web_prod`,
`mobile_app` or `storybook`.

## Goal, baseline and "done when"

- **Goal:** test the product owner's way back fairly, on the frozen engine, judged as pre-registered, and report it as it
  lands.
- **Baseline:** Iteration 3rd's product with L-v2 (4th's re-run control).
- **Done when:** pre-registration before any run, the mechanism's power check before the run, the run and its checks
  pass (every generator `--check`, audit, naturalness gate, page probe, 100 business-owner actions, no skipped chapters,
  a 30-turn read with the way-back chapters), 5th checked before 6th. Met.

## Results and numbers

**Power check (400 fresh seeds `pw5-…`):** a planted +0.1 on the third day moves chapters played in 99% of resamples at
20 seeds (+0.2: 100%), so **20 seeds** were adopted; the end outcome sees +0.2 in 6% at 20, 33% at 100; mood per person
under 1% at every count, so the verdict calls such a plant Better in under 1% of resamples at every count. The way back's
own size, from the control arm only: +0.108 on a third-day chance on average (79% of third days lifted). About 8.9 third
days a run of 10 people; 68% of them played in the control.

**Verdict (20 fresh seeds `it5-001 … 020`, as our rules are, rule v2): Not better.**

| Check | Better | Worse | Same | Median Δ | p | Holm |
| --- | --- | --- | --- | --- | --- | --- |
| Mood per person (primary) | 7 | 6 | 7 | 0 | 1 | |
| End outcome (guard) | 7 | 2 | 11 | 0 | 0.18 | 0.18 |
| Chapters played (guard) | 13 | 0 | 7 | +6 | < 0.001 | < 0.001 |

Under + A-resp: Not better (mood 5 / 9, p 0.42; end 5 / 3; played 14 / 0). Over the 20 seeds: people stopped 66 → 54,
reached their goal 69 → 78, safety pauses 65 → 68, chapters played 2,354 → 2,515; third days played 97 of 163 (60%) →
137 of 191 way backs (72%); cost $850.49 → $933.51 (chapter builds only; per chapter up in 20 of 20 seeds). Seed iter1:
2/4/4 → 2/5/3, played 105 → 120, 9 way backs, 6 played.

**Expected (written before) vs actual:** way backs about 8 a run: 9 (met); mood per person about the same: yes over 20
seeds (lower at seed iter1, 0.71 → 0.61: the people who stay play later chapters, where the mood before is higher and the
scale leaves less room); played up a little, stops down a little: more than a little for played (met); end outcome
unclear, verdict Not better (met).

**Feature needs (20 seeds, 4th → 5th):** win-back 16.7 → 15.5, event-span 14.3 → 17.7 (more chapters reach later event
days), band-hides-drop 26.9 → 20.1, referral-size 0.6 → 3.8, others within a point. UI needs: typed-first 14.8 → 15.8,
reminder-same 1.0 → 1.2.

**Rule v2 cannot call this change better.** It decides on mood per person, and no persona rule ties a way back to how a
person feels; the power check shows that before the run. Recorded on the Next tab as a decision for the product owner
(what a retention change is judged on), never to be applied to 5th after the fact.

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 219 files, 1,533 passed, 1 skipped (at the
  5th commit). `npm run build`: passes.
- Every generator `--check` byte-identical: iterations 1st to 5th (+ variants), `power.mjs`, `learner.mjs`,
  `iteration5/power.mjs`; `prereg/engine.mjs --check` (27 files unchanged since 37ddcf2); `assumptions/registry.mjs
  --check`.
- `audit/audit.mjs --check`: 175 of 175 (was 131): 5th's fresh seeds, metrics, rule v2 recomputed independently, its
  power adoption recomputed from J431.json, the control equal to 4th's re-run control at seed iter1, a way back on every
  third day and only there, the way-back lines (no question, no guilt, no diagnosis, length once), the pre-registration
  committed before the power check and the data. `audit/naturalness.mjs --check`: exit 0; 5th 0 findings on J423's 15
  checks; N1–N28 in band except N20 and N21 (not met, as before; N25 met here). Page probe: 120 of 120.
- All 100 business-owner actions planned; no skipped chapters; one check-in per chapter (audit).
- Playwright at 1440 and 375 (Results of 5th, no horizontal overflow), the phone at a way-back chapter, and 4th vs 5th
  at the same spot (Grace, chapter 1): screenshots in the session's scratchpad (`it56/`).

**The check of 5th before 6th, and the defect it found.** Reading the way-back chapters showed that a way back the person
did not play left the chapter card at the old length (Hana ch 3: the way back said "it's 3 minutes now", the card said
"6 min session · not played"). Fixed on 19 Dec 2026 with a dated note in `wayback.mjs` (the chapter last offered is the
way-back version, played or not); display only: the seed rows and both arms' measures were compared before and after
and are identical. The run was repeated once, as pre-registered for a defect.

**30-turn read (seed iter1, about 60 turns: all nine way-back chapters with their day-0 conversation, and Maya ch 1, Ken
ch 17, Sofia ch 11, Arjun ch 5, Siti ch 3).** The way-back lines read as intended: no question, no "you missed", the
length once, a first-chapter version for people who never started (Budi, Grace: "A 3-minute start, whenever suits."),
short lines for short-register people. Notes: "Still here, from where you left off. 3 minutes, one tap." went to three
people at seed iter1 (Tomás, Siti, Grace: within the gate's cross-person limit); Lina's reminders and way backs at 21:00
fall inside her night shift and a way back she plays shows 21:00 as the play time: both are the engine's reminder time
and timeline, unchanged since 4th (not introduced here). Every referral (Ken ch 17 with one bridge line, Sofia ch 11,
Maya, Siti, Grace) byte-identical. No non-negotiable broken.

## Commits

`1a724dd` pre-registration · `2f55d62` hook points, power check, way-back words · `a4a1b5b` run, board, check · records.

## Open questions

- The product owner: should a retention change (5th, 6th) be judged on its own primary (for example still playing at day
  14), with mood per person as a guard? Pre-registered before the run it applies to.
- The clinical lead: ask for a number before a safety pause (still waiting; pauses rose 65 → 68 with more people staying).
- Lina's reminder time inside her night shift (engine timeline, a separate change).

## Related

- `docs/simulation/board/series-b/prereg/J431-iteration5.md`, `J431.json`; J430 (rule v2, the frozen engine); J432
  (Iteration 6th, built on this).
