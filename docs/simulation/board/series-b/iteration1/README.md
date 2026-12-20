# Iteration 1st (recorded until J415 as Series B · Iteration 1): baseline with data sources (J406, U300)

Shown everywhere as **Iteration 1st** since J415 / U309; the id `series-b-iteration-1`, this folder and the file names are unchanged.

**The iterations were restarted from 1 on 18 Dec 2026, at the product owner's request.** The earlier runs
(`../../v4/` = iteration 1, `../../iteration2/` = iteration 2) are now **Series A (archived)**: their files are
unchanged and the Simulation Board still offers them under "Archived · Series A". This run is **Series B ·
Iteration 1**, and it is what `/admin/simulation` opens on.

Simulated, not real users. Every number below is computed from `sim.json` by the board
(`src/admin/data/simulation/seriesB.ts`); none is typed in.

## What this run is

A baseline. Nothing in the playbook is being tested:

| Input | This run |
| --- | --- |
| Personas | The same 10 (`../../v4/personas.mjs`): traits, response rates, routines (`timeline.ts`). |
| Bad state | Iteration 2's pairing table (`../../iteration2/badStates.mjs`), every severity explicit. |
| Brain plan | `planForBadState` per persona, the business owner's 100 actions mapped with the generalised 20→N rule. Coverage 100/100 for every plan shape (checked by the generator and a test). |
| Playbook | The business owner's original. **Slot 1 stays a typed question** (no chips change). |
| **Data sources (new)** | Each persona's connected sources (`sources.mjs`, an assumption), a seeded signal series from `personaSignals.ts`, and the brain's `decideFromSignals` (`signalRules.ts`) run before every chapter, under consent (`dataConsent.ts`). |
| Engine, rules, seed | Unchanged (`iter1`). Weights not tuned. Persona response rules unchanged. |

## Data sources per persona (ASSUMPTION)

Ours, read from each persona's written story; nobody was asked. Only the sources `personaSignals.ts` can
simulate are used (Apple Health, Health Connect, Garmin, Todoist, Google Calendar).

| Persona | Connected | Why (one line) |
| --- | --- | --- |
| Maya | Todoist, Google Calendar | "No wearable"; her mind races about work, so her task list and work calendar. |
| Tomás | Apple Health, Google Calendar | "Apple Watch connected" in his traits; a sales manager's day is his calendar. |
| Siti | Google Calendar | No wearable; she runs the family on a shared calendar (the kids' bedtime block is on it). |
| Ken | none | Retired, prefers voice, radio and walks; no device in his story. |
| Lina | Health Connect (Oura ring) | "Oura ring" in her traits; she syncs only on day-shift weeks, so night-shift weeks have no readings. |
| Arjun | Apple Health | Checks his Oura score every morning; the ring writes to Apple Health. |
| Sofia | Google Calendar, **paused** | "Wants control": connected her school calendar, then paused it on day 1. Paused gives nothing. |
| Budi | Todoist, Google Calendar | Tech-native founder in a fundraise: Todoist and a calendar of investor calls. |
| Grace | none | Low energy, struggles to start things; connecting an app is one more thing to start. |
| Hana | Google Calendar | Her classes and library hours are in her university calendar; no wearable. |

**Two departures from the examples in the request, on purpose:** the request suggested a Garmin for Tomás and
"nothing or only a phone" for Lina. Tomás's written trait is "Apple Watch connected" and Lina's is "Oura ring", so
the story wins: Tomás has Apple Health, and Lina has her ring with a sync gap. As a result no persona has a
Garmin, so the stress-level and low-energy rules (Garmin-only signals in `personaSignals.ts`) could not fire.

## How the brain's decisions enter the run (and only there)

Before each chapter the brain reads the persona's readings up to that day (`now` = the chapter's day at the
persona's chat time; journey day 1 = Mon 5 Jan 2026). Its decisions are wired only where it says so:

| Decision | Wired as | Existing rule it then meets |
| --- | --- | --- |
| Insight | The playbook's insight card carries the insight text (rule id, trigger, sources), when the playbook has an insight card in that chapter. | none (a card; no reply) |
| Dose-down | The chapter is offered at the brain's minutes. | the chapter-length vs persona-limit play rule (−0.12) |
| Reminder timing | A reminder is sent at the brain's time (`sent at HH:MM`). | the reminder clash: still a persona trait (Siti), but now only when the reminder lands inside her kids' bedtime |
| Missing data | A typed ask is added before the chapter. | the typed-question rule (answers if roll < talk); unanswered costs −0.10 like any before-chapter question |
| "I'm already ok" | A statement before the chapter, when the person's last after-chapter score was 7 or more (our reading of "I feel ok"). | none: no persona rule picks maintenance, so the plan continues |

Consent: a paused or unconnected source gives no readings to the brain (Sofia: every chapter's "used" is empty
and her calendar is listed as ignored). Every decision is in Behind the scenes with its rule id and the signal
values that caused it.

## Persona voice (J411 / U305)

Persona text follows the standing rule in `../../README.md` ("Persona voice"): each persona types from its own
profile in `voices.mjs` (one line on the board, profile behind ⓘ). Only the words changed: the same roll values pick
the lines, a mood rating is the chip with a few words only sometimes (a new roll key, used by nothing else), and the
control keeps the old bank so it still equals Series A's control. `--check` is byte-identical and every outcome,
play, answer and count below is unchanged. Lint: `src/admin/data/simulation/personaVoice.test.ts`.

## Results

- **Outcomes:** 2 reached the goal (Tomás ch 18/18, Arjun ch 16/16), 4 paused for safety (Maya ch 29/32, Siti 6/17,
  Ken 7/20, Sofia 11/12), 4 stopped (Lina 9/32, Budi 1/17, Grace 1/24, Hana 3/20).
- **Typed answer rate:** 31% (13/42), of which the brain's missing-data asks 0/3.
- **Brain decisions fired: 107.** Insight 44 (5 reached a card; Maya, Siti, Lina, Budi, Hana), reminder moved 50
  (12 chapters actually sent one), "I'm already ok" 9, missing-data ask 3 (Lina), dose-down 1 (Lina ch 2, 5 → 3 min).
- **Data-source effect against the control:** goal/safety/stopped 2/4/4 without data, 2/4/4 with. **0 of 10
  outcomes changed**; 97 chapters played in both. The brain changed the play chance or length in 7 chapters
  (Siti ch 1, 2, 6: reminder moved out of the kids' bedtime; Lina ch 2 dose-down; Lina ch 5, 6, 7 missing-data
  asks), none of which flipped a roll's result.

### Findings

1. **0 of 10 outcomes changed by data sources.** The decisions that touch the play rule are few (7 chapters) and
   small, and the rolls on those chapters landed the same way. Cites: Siti ch 1, Siti ch 2, Siti ch 6.
2. **5 of 44 insights reached an insight card** (4 of 43 chapters with one). The playbook shows that card only in a
   few chapters, so most insights fire and are never seen. Maya's "tasks still open at 23:00" fired in 27 chapters
   and was shown once (ch 14). Cites: Maya ch 14, Siti ch 2, Lina ch 2.
3. **3 of 10 people gave the brain nothing** (Ken and Grace with no source, Sofia paused); Lina's 3 missing-data
   asks were never answered (talk 0.2), each costing −0.10 on the play chance. Cites: Lina ch 5, 6, 7.

**Proposed for Series B · Iteration 2 (one change):** when the brain has a new insight, the next After window shows it
on an insight card, in every chapter it fires, instead of only in the playbook's few insight-card chapters.

**Ran on 18 Dec 2026 as Iteration 2nd (J416 / U310):** see [`../iteration2/README.md`](../iteration2/README.md). Since U310 this file's `simulate.mjs` is also the shared engine: two switches (`MODE.every`, `MODE.cardEffect`), both off here, so every file it writes is byte-identical; imported by Iteration 2nd it writes nothing and re-checks this run.

## What is not grounded in data

- The sources table, Lina's sync gap and Sofia's pause are ours.
- Every signal is simulated by `personaSignals.ts` (seeded); it uses the routine's play time as bedtime, so Tomás's
  "sleep onset" sits around his 16:00 desk-break chapter and his reminder moves to about 15:40. That is an artefact of
  the generator, shown as is.
- Every rule threshold in `signalRules.ts` is an assumption flagged `needsReview`.
- "I feel ok" = a last after-chapter score of 7 or more is our reading.
- Personas, traits, response rates and the routine times are simulated, as in Series A.
- No persona rule reacts to an insight's content; insights can only matter through the decisions above.

## Files and rebuild

| File | What it is |
| --- | --- |
| `simulate.mjs` | The generator: Series A iteration 2's engine plus the data-source inputs. Checks that it still reproduces Series A iteration 1 exactly, that the no-data control equals Series A iteration 2-control exactly, and coverage 100/100. |
| `sources.mjs` | The sources-per-persona assumption table. |
| `sim.json` | The run (also copied to `src/admin/data/simulation/seriesB-iteration1.json`, which the board reads). |
| `control.json` | The control: same everything, no data sources. Used only for attribution; not shown as an iteration. |

```bash
node docs/simulation/board/series-b/iteration1/simulate.mjs           # writes sim.json, control.json and the src copy
node docs/simulation/board/series-b/iteration1/simulate.mjs --check   # reruns and compares byte for byte; writes nothing
```

## The change sheet (J408 / U302)

The business owner: the chat's "Change this session" sheet lets the person choose, from the AKPs our AI recommends in the context of the current chapter, what goes into the next build. Every `change` action in the run carries `sheet`: "Based on your diagnosis" = the brain tweaks offered there, each against the AKP it replaces in that chapter; "Experiments" = up to 2 Voice/Music/Image AKPs serving the StateFlip (`akpsForFlip`, plus the sleep chapter-1 graph), not yet in the chapter, rotated by chapter (assumption). No expected %: the brain has no measured effect. Picks: the existing change roll opens the sheet and picks the diagnosis row; each experiment is added if a new roll < tap × 0.5 (assumption), only when a change was picked, and goes into that build only (`trial`). Result: 20 of 120 suggestions added (diagnosis 17/82, experiments 3/38; opened 27/30). Outcomes: 0 of 10 changed versus before, because no rule reads a build's AKPs.

## Prediction vs actual: the brain's Analysis loop (J412 / U306)

The business owner: the brain should predict before each engagement and check its own work afterwards. Built as a pure module, `src/brain/analysis.ts` (tests `analysis.test.ts`), run over this iteration by `src/admin/data/simulation/predictionLoop.ts` (tests `predictionLoop.test.ts`).

- **Predict** before each of 391 engagements (play the chapter 101, typed answer 42, chip answer 120, check-in 98, adds a suggested change 30; merged-chapter repeats left out) from only what the brain knows: a population prior (ASSUMPTION, round guesses set before any result: play 75%, typed 50%, chip 70%, check-in 70%, adds a change 40%, mood +1) and this person's own past outcomes of that kind (Beta–Bernoulli, prior weight 4; mood a shrunk mean, prior weight 2).
- **Reality is separate.** Actuals are read from this committed run, where the persona's traits and seeded rolls decided them before the loop existed. The adapter reads no roll, threshold or trait (tested: changing them changes no prediction) and changing a later actual changes no earlier prediction (tested).
- **The loop measures; it feeds no decision.** Every outcome, play and answer is unchanged and `--check` is byte-identical. A variant where predictions steer the brain would be a separate, labelled iteration.
- **Result (honest, not tuned):** with the loop Brier 0.197, 70% right calls, mood off by 0.74 points; the static prior Brier 0.201, 68%, mood 0.71. The loop helps most on typed answers (52% vs 31% right) and slightly hurts the mood guess. Calibration: predicted 32/50/71/86% → happened 30/56/71/81%.
- Shown on the board: Results tab (KPI tiles, calibration, "does it learn?" per 5 chapters, right calls per moment), Simulation tab (real-time log streaming each prediction → actual with ✓/✗ and ⓘ, plus the agent graph per chapter). The harness (running real agents on that graph) is later: not built.

## Scoring, cost, metrics, wellness map and the AI's ideas (U307, J413)

Read at view time from `sim.json`'s src copy; nothing here changes the run. The log is two-way: AI actions (insights,
uplifts, coach messages, builds) score 0 and the person's moments score against the brain's forecast
(`src/brain/goalScore.ts`, weights assumptions). AI cost per chapter reuses `chapters.ts mediaCostAt` (estimate; chat
turns unpriced). Metrics: `src/brain/metrics.ts`. Wellness map per session and the AI's ideas
(`src/brain/ideas.ts`): `src/admin/data/simulation/sessionScore.ts`. Typed answers come from the bank of the question's
intent (`voices.mjs`). Iteration 1: goal score −24.53 (4 of 10 ahead), cost $38.48 ($0.38 a chapter, $19.24 per
StateFlip vs target $4.98). Full state: `docs/HANDOFF.md` §4.8.

## Learned weights, ranked choice and the evaluation loop: the learned-weights variant (U308, J414)

The business owner (approved by the product owner): every AKP and every agent gets a weight learned from the ± goal
score of the moments it took part in, **minus heavy, plus light**; agents choose AKPs by rank with a little exploration;
one pipelined loop through the Analysis function: **predict → act → score → update weights → choose next**; a causal
network of AKPs; velocity and density ("each compute must make uplift toward the goal").

- **Weights** (`src/brain/akpWeights.ts`, tested): a Beta posterior per AKP and per agent, start Beta(2, 2) = 0.5;
  `a += 1 × max(points, 0) / 2`, `b += 2 × max(−points, 0) / 2` (ASSUMPTIONS, set before looking, not tuned); weight =
  a / (a + b), uncertainty = posterior sd, 90% band, trend over the last 5 updates. AKPs update once per chapter they
  were in (every AKP in the build, sleep chapter-1 graph left out); agents once per moment they asked for.
- **Choice**: Thompson sampling (normal approximation to the Beta, z by Box–Muller from seeded rolls `ts|…`) among the
  plan's lead AKPs for the chapter's layer; the highest draw leads. steer()'s swap is replaced by the choice; its
  dose-down and safety referral stay.
- **The loop** (`src/admin/data/simulation/learningLoop.ts`, shared by the generator and the board): after each chapter
  the brain predicts every moment from that person's past only (`analysis.ts`), scores it (`goalScore.ts`) and updates
  the weights; the next chapter's choice reads them. People run in list order and the weights carry over (assumption).
- **Null check (the honest answer to "can the variant differ?")**: in this run no persona rule reads which AKP leads a
  chapter, so under the committed reality the variant ends exactly like Series B · Iteration 1 for **10 of 10** people
  (71 chapters led by another AKP, 0 outcomes moved). The generator refuses to write if that ever fails.
- **Assumed responsiveness (hidden from the brain)**: so the learning has something to find, the control and the variant
  both add r ∈ −1…+1 per person × lead AKP (half shared by the AKP, half the person's own, seeded `resp|…`): mood lift
  + 1.5 × r, next play chance + 0.08 × r. Our numbers: the weights can only re-learn them. The table is in
  `variant.json` and on the board; the board grades picks with it, the brain never reads it.
- **Files**: `variant.json` (and its src copy `src/admin/data/simulation/seriesB-iteration1-variant.json`): compact
  chapters of the control and the variant, their final weights and the learning trace, the assumption table and the
  null check. `--check` compares it byte for byte too. `sim.json` is unchanged.

**Result (honest, not tuned; simulated, 10 people, one seed).**

| | As run | Control (assumed response) | Variant (learned choice) |
| --- | --- | --- | --- |
| Reached the StateFlip / safety pause / stopped | 2 / 4 / 4 | 4 / 2 / 4 | 2 / 4 / 4 |
| Chapters played | 97 | 121 | 87 |
| Goal score | −24.53 | +9.13 | −8.67 |
| Mood uplift (pts) | 57 | 81 | 49 |
| AI cost (estimate) | $38.48 | $49.27 | $35.58 |
| Uplift per interaction / per $ | 0.146 / 1.48 | 0.171 / 1.64 | 0.139 / 1.38 |
| Goal velocity (pts per chapter) | −0.167 | +0.222 | +0.019 |
| Weight move per chapter, first → last third | 0.052 → 0.035 | 0.054 → 0.034 | 0.066 → 0.037 |

The variant picked the best candidate 30% of the time against 33% for random (91 choices, 54 explored, 62 differ from the
playbook); the mean assumed response of its picks was 0.00 against 0.29 for the best and 0.00 for random. **The machine
works (weights move, ranks change, the movement falls by a third, velocity and density are measurable), but at this size
it did not find the better practice and did worse than the playbook under the same assumption.** Likely reasons, not
fixed here (no tuning): about 90 choices over 10 people; a chapter's ± score mixes the practice with every reply, tap and
play in it; exploration costs chapters. Candidates for a later iteration: credit the lead AKP only with the moments it can
affect (the check-in after it, the next play); run the 1,000 personas; several seeds.

On the board: Results → Velocity & density; the **Learning** tab (variant vs control, picks graded, ranking of AKPs and
agents with weight, band, n, trend, the top AKPs' weight paths, the causal network by run and person); the **Loop & math**
tab (the pipeline diagram, the math step by step, which AI-brain models are used and which are not, assumptions, limits).

### U309 (J415): lead-only credit and 20 seeds

- **Credit (the only rule change):** the lead AKP alone is credited, with the mood part of the check-in after it and the
  play part of the next chapter (to the lead of the last chapter played); supporting AKPs get 0.25 of that; replies, taps
  and change-sheet moments teach only the agents. The U308 table above is the old **equal split**; `variantEqual` in
  `variant.json` reproduces it exactly (picks 29.7% vs 32.5% random).
- **Seed iter1 with lead-only credit:** variant 3 / 3 / 4 (StateFlip / pause / stopped) vs control 4 / 2 / 4; chapters
  played 91 vs 121; goal score +13.14 vs +9.13; mood uplift 48 vs 81; cost $36.95 vs $49.27; picks best 36% vs random
  32% (95 choices, 46 explored, 69 differ from the playbook); response of picks +0.03 vs best +0.26. One seed: worse than
  the control on uplift.
- **20 seeds (median, 10–90% band):**

| Measure | Control | Variant · lead only | Variant · equal split | Variant vs control (seeds better / worse, sign test) |
| --- | --- | --- | --- | --- |
| StateFlips (of 10) | 2 (1…4) | 3 (1…5) | 2.5 (1…5) | 8 / 5, p 0.58 |
| Mood uplift (pts) | 46.5 (34…71) | 65 (42…79) | 59.5 (30…80) | 15 / 4, p 0.019 |
| Goal score | −13.2 (−43.9…+7.3) | −10.2 (−39.4…+6.9) | −10.6 (−33.4…−1.1) | 14 / 6, p 0.12 |
| AI cost | $41.61 ($33.21…$53.68) | $43.12 ($36.49…$52.23) | $44.44 ($35.09…$52.23) | 9 / 11, p 0.82 |
| Uplift per $ | 1.22 (0.88…1.60) | 1.35 (1.11…1.77) | 1.44 (0.68…1.87) | 15 / 5, p 0.041 |
| Picked the best AKP | – | 40% (30…50%) | 39% (28…53%) | random 32%; beats random in 17 of 20 (p 0.003); equal split 14 of 20 |
| Response of the picks | – | +0.05 (−0.03…+0.20) | +0.08 (−0.07…+0.22) | lead only vs equal split 10 / 10, p 1 |

**Honest read:** over 20 seeds the learning finds part of the planted response (picks beat random in 17 of 20) and the
variant lifts mood more than the control in 15 of 20; StateFlips do not clearly differ. **The credit change itself made
no clear difference** against the equal split; U308's single-seed "no better than random" was mostly that seed. All of
it re-finds our own assumption: no practice is shown to help anyone.

