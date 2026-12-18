# Simulation, iteration 2 (J403, U297; O69)

Iteration 2 of the Aurelia simulation, shown at Admin → Simulation Board (`/admin/simulation`, iteration picker → Iteration 2). The product owner approved it. Iteration 1 is `../v4/` (seed `iter1`, 40-chapter plans).

**Two inputs changed, one at a time on the board:**

1. **The brain plan (U296).** Each persona carries an explicit bad state `{ flipId, severity, trigger }` (table below). Its chapters come from `flipFacts(goal, { severity, trigger })` (`src/v14/proto/scenarioGraph.ts`) and the plan facts (start, difficulty, stage split, leads per layer) from `planForBadState` (`src/admin/data/badStatePlan.ts`). The generator checks that both agree on the flip chapter. Plans run 12–32 chapters, not 40.
2. **The playbook (the hypothesis).** The typed question in slot 1 (actions 001, 011, 072, 082) becomes chips with an optional “say more” field. It is iteration 1's recorded proposal (`../v4/build-page.mjs` `change`, shown as `sm.change` on the v4 page), unchanged. Everything else in the playbook is the same.

**Control.** `control.json` is “iteration 2-control”: the new plans with iteration 1's playbook. It is not an iteration in the picker; `iteration2.json` carries its per-persona summary (`control`) so the board can split the deltas: iteration 1 → control is the **brain-model effect**, control → iteration 2 is the **playbook effect**.

**Same engine, rules, seed.** `simulate.mjs` is `../v4/simulate.mjs` with the plan and playbook as inputs. Before it writes anything it runs this engine on iteration 1's plans and playbook and checks that it reproduces iteration 1 (`../v4/sim.json`; the app copy `iteration1.json` was deleted in U301) byte for byte (all 10 personas). Persona traits, rolls (seed `iter1`), the play rule, the brain's `steer()` and `TOLERANCE_DAYS` are untouched. The only rule change is the one the chips imply: a slot-1 question is answered under the existing chips rule (`tap − 0.07 × earlier questions`) instead of the typed rule (`talk`); after a tap, “say more” is typed if a third roll is under `talk` (it never blocks the chapter). No weights were tuned.

## Bad state per persona

| Persona | StateFlip | Severity | Trigger | Plan (flip ch · days) | Why |
| --- | --- | --- | --- | --- | --- |
| Maya | Sleep, SF-PHY-01 | moderate | racing-mind | 32 · 68 | Asleep after 1 am, mind racing about work |
| Tomás | Stress, SF-EMO-11 | moderate | body-tension | 18 · 40 | Tense jaw by 4 pm, still functioning |
| Siti | Anxiety, SF-EMO-02 | moderate | worry-spiral | 17 · 37 | Worries spike once the kids are in bed |
| Ken | Low mood, SF-EMO-01 | moderate | setback | 20 · 43 | Flat since his wife died, still walks and listens to the radio |
| Lina | Sleep, SF-PHY-01 | moderate | body-clock | 32 · 68 | Rotating night shifts |
| Arjun | Sleep, SF-PHY-01 | mild | environment | 16 · 41 | 6 h and a 3 am waking he checks on his phone |
| Sofia | Stress, SF-EMO-11 | mild | always-on | 12 · 34 | Talks all day, wants quiet |
| Budi | Anxiety, SF-EMO-02 | moderate | uncertainty | 17 · 37 | Founder mid-fundraise |
| Grace | Low mood, SF-EMO-01 | severe | low-energy | 24 · 43 | “Severe low mood for months; low energy” |
| Hana | Low mood, SF-EMO-01 | moderate | withdrawal | 20 · 43 | Lonely since moving |

Source: `badStates.mjs` (ours, from `../v4/personas.mjs`). Severity is always passed explicitly.

## The 20 → N mapping, generalised

Iteration 1's rule per stage (Mood 1–7, Habit 8–14, Skill 15–20 onto the brain's layer of the same name), now for any number of brain chapters N per stage:

- **N ≥ his chapters:** unchanged: extra brain chapters repeat the one before (deloads first, then most revisited, earliest on a tie; never a stage's first or last).
- **N < his chapters:** brain chapter i carries his chapters ⌊i·m/N⌋ … ⌊(i+1)·m/N⌋−1 (“merged”, `bo.bos`). A merged chapter runs every Before action in order, then every After action. Play is decided at its first confirm; later confirms repeat that decision with no new roll. The brain takes one check-in per chapter, so a later rating card in a merged chapter shows that check-in (no new roll).
- **N = 0** (a mild start begins past the stage): his chapters for that stage go to the next stage.

Coverage: all 100 actions land on at least one brain chapter for each of the 10 plan shapes used (`coverage[].planned[shape]`; tested).

## Results (computed from the data)

| Persona | Iteration 1 | Control | Iteration 2 |
| --- | --- | --- | --- |
| Maya | safety, ch 13/40 | safety, ch 29/32 | safety, ch 29/32 |
| Tomás | goal, 40/40 | goal, 18/18 | goal, 18/18 |
| Siti | stopped, ch 8/40 | safety, ch 6/17 | safety, ch 6/17 |
| Ken | goal, 40/40 | safety, ch 7/20 | safety, ch 7/20 |
| Lina | safety, ch 5/40 | stopped, ch 9/32 | stopped, ch 9/32 |
| Arjun | safety, ch 20/40 | goal, 16/16 | goal, 16/16 |
| Sofia | safety, ch 15/40 | safety, ch 11/12 | safety, ch 11/12 |
| Budi | stopped, ch 1/40 | stopped, ch 1/17 | stopped, ch 1/17 |
| Grace | stopped, ch 1/40 | stopped, ch 1/24 | goal, 24/24 |
| Hana | stopped, ch 3/40 | stopped, ch 3/20 | stopped, ch 3/20 |

Goal / safety / stopped: iteration 1 2/4/4 → control 2/4/4 (4 personas changed: Siti, Ken, Lina, Arjun) → iteration 2 3/4/3 (1 changed: Grace). Slot 1: typed 13/39 (33%) in the control → chips 30/43 (70%) in iteration 2; 8 also said more.

**Findings** (the board computes them in `src/admin/data/simulation/compare.ts` `findingsVs`):

1. Chips answer slot 1 70% of the time against 33% typed on the same plans; that changed one outcome, Grace (ch 1: the answered chip kept her play chance at 0.70 instead of 0.60, and the day-3 reminder landed).
2. The bad-state plans alone changed 4 of 10 outcomes, in both directions: Arjun (mild, 16 chapters) reached the goal where iteration 1 referred him at ch 20; Ken (moderate, 20 chapters) was referred at ch 7 where he reached the goal at 40. The totals did not move (2/4/4).
3. 11 of the 36 missed first offers were chapters longer than the person's own limit (−0.12); Lina stopped on one (ch 9, 7 min against her 6, in a night-shift week).

**Proposed for iteration 3 (one change):** when a chapter runs longer than the person's own limit, Arc & Pacing offers it at that length (the brain's dose-down) instead of the full chapter. The safety referrals (4 of 10 again, all on `steer()`'s after-score rule) stay with the clinical lead, not the playbook.

## What is not grounded in data

- Every bad-state pairing is our reading of a persona's written start; no persona was assessed.
- Outside sleep, the severity bands, triggers and speeds are U296 assumptions flagged `needsReview`.
- The merged-chapter rule (several business-owner chapters in one brain chapter) is ours; the business owner's list assumes 20 chapters.
- The chip labels for 001, 011, 072 and 082 are our wording.
- Persona traits, rolls and the say-more rule are simulated, as in iteration 1.

## Rebuild

```bash
node docs/simulation/board/iteration2/simulate.mjs           # writes sim.json and control.json
node docs/simulation/board/iteration2/simulate.mjs --check   # reruns and compares byte for byte; writes nothing
```

`sim.json` was the app's `iteration2.json` until U301 (18 Dec 2026), when the product owner had Series A removed from the board; it stays here as the record. Nothing here is built by `npm run build` and nothing lives under `api/`.
