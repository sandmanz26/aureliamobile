# J446 · The mapping audit for the next iterations, and a naturalness recap of iterations 1st to 8th

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | The product owner |
| **Kind** | Code (audit, one words fix, a gate check) and analysis |
| **Journal** | J446 in `docs/WORK-JOURNAL.md` |
| **Update** | U339 in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "After that is fixed, double-check the mapping we will use for the next iterations; make
sure it is truly mature. Then recap the communication that happened during the simulation and re-check whether it is
really natural, and whether it fits the conditions we have, like a human."

Standing rules that applied: iterations change only the coach's brain (no new features or UI); one data source
(`seriesB-report.json`) for the board, the summary and the PDF; the natural-conversation skill for every line judged.

## Interpretation and assumptions

- **Mapping** = every link a run walks: need → StateFlip → practice (the plan's lead, the kit, the learner's candidate
  pool) → chapter, plus persona → need, sources and life events, and coach module → whether it can act in the world.
  Checked against the **admin catalogue** (`src/admin/data/akps.ts`, 4,058 AKPs, 1,680 wellness strategies), the one the
  coverage denominators use.
- **Mature** = no link that is broken, wrong-need, unnamed, duplicated or silent goes into the 9th unknowingly. Fix only
  what is outcome-identical for the runs already shown; rank the rest.
- **Natural like a human** = beyond the gate: would this person, at this hour, in this state, write this; does the coach
  answer only from what is known (connected sources, told events, earlier check-ins).

## What was done

1. **Mapping audit, as a script** (`docs/simulation/board/series-b/audit/mapping.mjs` → `mapping.json`, `--check`):
   reads every committed run and the admin catalogue through vite; read-only.
2. **The AKP graph can be built on the admin catalogue** (`lib/world/akp-graph.mjs`, `akpGraph(file, { admin })`): 4,058
   AKPs, 1,680 wellness strategies, 125 StateFlips (checked in `mapping.json` `graph.onAdmin`). The default stays the
   3,106 export **because no run reads the graph** (only the scale bench and its test), every export id is in the admin
   catalogue (0 missing) and the admin list needs vite to load. Outcome-identical by construction; a 9th that picks from
   the graph passes `{ admin }`.
3. **Missed-day cause tag, read side** (in `mapping.json` per run, `miss: { life, product }`): a missed attempt is "life"
   when the life events on that day are what pushed the roll over (it would have played without their penalty), else
   "product". Nothing in a run changes. 8th: 2 life, 50 product; 1st: 0 / 39. So nearly every missed day is one a
   better coach could still win back: retention's ceiling is not capped by life in this world.
4. **Naturalness recap**: the phone of every persona of the 8th (board seed) printed with `audit/read-phone.mjs`
   (1,170 turns printed) and spot reads of the 1st and 4th (Maya, Ken, Lina, Siti, ch 1–3, 6, 10; 333 turns); about 420
   turns read line by line (below). 5th·2 and the 7th were read through the same lines on the board's seed (their threads
   share the 8th's opening chapters word for word on seed iter1).
5. **One class fixed at the root** (words only): a short answer said back twice in one bubble. N55 added to the gate.
   Engine re-frozen (`prereg/J446-refreeze.md`).

## Part 1 · Mapping: defects found (counts on the committed runs)

| # | Link | Finding | Count | Status |
| --- | --- | --- | --- | --- |
| M1 | practice in a run → admin catalogue | every practice id any run names exists in the catalogue and in the 3,106 export | 0 missing | fine |
| M2 | plan lead → wellness strategy | every lead is a wellness strategy | 0 | fine |
| M3 | practice → plain name (`PLAIN_NAME`) | every lead has a reviewed plain name; 106 of 152 named practices are never used by any run | 0 missing | fine |
| M4 | kit slot modality (Script / Voice / Music / Image) → the AKP's modality | every kit item fits its slot | 0 | fine |
| M5 | duplicates in a chapter | none | 0 | fine |
| M6 | **lead or candidate → the persona's StateFlip (wrong need)** | the catalogue's `flips` do not list the person's StateFlip: 15 pairs (1st–3rd), 293 (4th, the wide pool), 17 (5th on). Low mood is the worst: of Ken's leads only WS-SK2 lists SF-EMO-01; Grace's and Hana's leads (WS-C1-09, WS-C3-03, WS-F26, WS-H3) none | 17 pairs, 3 personas (low mood), plus Tomás/Sofia (WS-SK2, WS-SK3, WS-M2 → SF-EMO-11) and Siti/Budi (WS-H1, WS-M2, WS-H5 → SF-EMO-02) | **remaining** (changes which practice leads: moves outcomes) |
| M7 | **practices a need can draw from** (serving its StateFlip and named) | sleep 10 of 14, stress 5 of 9, anxiety 5 of 9, **low mood 1 of 12**, foggy head 4 of 12 | low mood 1 | **remaining** |
| M8 | candidate pool → a real choice | 13 chapters a run (5th on) offer only 2 candidates (two per person at the start) | 13 | remaining (minor) |
| M9 | **coach module → can it act** | `learner-v1` on in 1st–3rd with 0 choices (no pools then); `pace-by-routine` (5th·2, 7th, 8th) moved 6 reminders but lifted 0 retry days (`acted` 0) | 2 modules | **remaining** (`pace` needs a persona whose busy window meets a retry day) |
| M10 | persona → need, sources, routine | plausible: Lina (night shifts) Health Connect only; Ken (67, widower) and Grace no sources; Siti (two kids) calendar only. One mismatch kept as an open decision: Lina's "Late workouts, slower nights" card (skill §9) | 1 | remaining (open decision) |
| M11 | the 5th need, foggy head | no persona has it; coverage 4 of 5 needs | 0 personas | **ready list below** |
| M12 | the AKP graph on the export | moved onto the admin catalogue as an option; default unchanged (no run reads it) | 1 | **fixed** (outcome-identical) |
| M13 | missed-day cause | no tag | — | **fixed** read side (`miss`) |

**Foggy head, ready list (not built):** (1) one persona with `fog|moderate|…` (a shape from `badStatePlan.ts` for SF-MEN-04;
a plausible life: a new parent back at work, or a long-hours analyst), voice, routine, sources and life events in the
world registry; (2) plain names for at least 8 more of the 12 practices serving SF-MEN-04 (4 named today), reviewed in the
phrasebook; (3) its plan (chapters, stages) through `planForBadState`; (4) chip banks whose questions fit a foggy head (not
"the clock, or tomorrow's worries"); (5) pre-registration and the gate on its seeds.

### Ranked "before the 9th"

1. **M6 / M7: low mood picks practices the catalogue does not map to low mood**, and only 1 named practice serves it.
   Either the plan's practices for SF-EMO-01 are right and the catalogue's `flips` (word-matched, `flipsByWords`) miss
   them, or the plan is wrong. Decide which with the catalogue owner, then name enough practices. Moves outcomes: a
   pre-registered change, not a fix.
2. **M9: pace by routine never lifts a day.** Either drop it from `EIGHTH_1` as inert, or give the world a person whose
   busy window meets a retry day; say which in the 9th's pre-registration.
3. **N-a (below): a sleep-onset question asked to every need.** Words only; can be fixed outcome-identically if the
   question's chips stay the same roll.
4. **M11: foggy head** (the ready list above).
5. **N-b, N-c, N-d (below)**: words only.
6. **M8, M10** minor.

## Part 2 · Naturalness recap, per persona

Read on the 8th's board seed (all chapters printed; the opening chapters read line by line), with the 1st and 4th as spot
checks. "Fixed" = fixed in this request.

| Persona (need, life) | Natural | Still odd (verbatim, iteration, chapter) | Fixed |
| --- | --- | --- | --- |
| Maya (sleep, designer, work trip) | "slept before one lol" → "Earlier than usual, nice."; the launch thread in ch 5 ("Laptop shut by ten i guess. and actaully eating dinner" / "*actually") | "in a hotel the next few nights" → "Now it's about making it a habit. Which cue would you use?" (8th ch 3: a habit cue the night a trip starts, N-c) | "Tea" → "Tea, then. Tea it is." (8th ch 3) → "Tea it is." |
| Tomás (stress, sales, afternoons) | "Straight into the next one, no break." | "Is it more the clock, or tomorrow's worries?" at an afternoon reset (8th ch 2, N-a) | "Tea" → "Tea, then. Tea it is." (8th ch 3) |
| Siti (anxiety, two kids) | "kids finally down, kitchen a mess" → "Kids down, kitchen a mess. Is the mess waiting for you?" | "Is it more the clock, or tomorrow's worries?" (8th ch 2, N-a) | — |
| Ken (low mood, widower, 67) | the post office and the postman (ch 1); "The roses she always pruned." | "Yes, a bit." as his note to "how are you feeling?" (1st, 4th, 8th ch 1, N-b); "Sunday evenings are hard." typed on Day 8, a Monday (8th ch 4, N-d) | "Okay, tea. Tea it is." (8th ch 3) → "Tea it is. …" |
| Lina (sleep, night shifts) | "can i do it on the bus home" → "Yes, on the bus is fine."; post-shift wording, "Get some sleep." in the morning | "Is it more the clock, or tomorrow's worries?" at 08:00 after nights (8th ch 2, N-a); "Late workouts, slower nights" card (open decision) | — |
| Arjun (sleep, engineer, ring) | "The colder room. Worth keeping an eye on." | "Slept through till the alarm again." on day 3 when day 1 was "Woke at three" ("again" with no earlier instance, N-d) | — |
| Sofia (stress, teacher, few words) | short register kept ("Long day?" / "yes. loud") | "Loud. Which cue would you use?" (8th ch 3: abrupt; reads as a reaction to "loud") | — |
| Budi (anxiety, founder) | "chaos lol. two calls moved" → "Two calls moved. Chaos." | (one chapter; drops) | — |
| Grace (low mood, severe) | "Can't tell." → "Still hard." | "Is it more the clock, or tomorrow's worries?" to low mood (8th ch 5, N-a) | — |
| Hana (low mood, student abroad) | "my best friend back home but she's asleep haha 🥲" → "Your best friend, asleep on the other side of the world." | "It's about giving yourself a quiet place to land." (8th ch 1: close to therapy-speak); N-a in ch 2 | — |

**The coach never invented a fact in the read**: every callback came from something told (the work trip, the tea cue, the
launch) or a connected source (Maya's task list, Lina's Health Connect); Ken and Grace (no sources) got no data card.

### Odd classes still open (words only, for step 0 of the 9th)

| Id | Class | Where | Fix direction |
| --- | --- | --- | --- |
| N-a | A sleep-onset question ("the clock, or tomorrow's worries?") asked to every need and daypart | Tomás, Siti, Lina, Grace, Hana, Sofia | the question bank keyed by need and routine; same chips, same roll |
| N-b | A check-in note shaped as yes/no ("Yes, a bit.", "No.", "Not really.") under a how-do-you-feel question | Ken (every iteration), Arjun, Sofia, Hana banks | reword the `note` banks (same index, same sentiment) |
| N-c | A habit-cue ask right after a told disruption (travel, nights starting) | Maya ch 3, Lina ch 3 | widen N46 to disruptions; the stage line waits a chapter |
| N-d | Persona time words that do not fit the day ("Sunday evenings are hard" on a Monday; "again" with nothing before) | Ken ch 4, Arjun ch 2 | bank lines that name a weekday or "again" gated on the day and on memory (N27) |

## Files and pages touched

`docs/simulation/board/series-b/audit/{mapping.mjs,mapping.json}` (new), `audit/naturalness.mjs` (N55),
`audit/{seeds.json,phrasebook*.json,phrasebook.md}`, `iteration1/simulate.mjs` (the echo test),
`lib/world/akp-graph.mjs` (`{ admin }`), `prereg/{engine.mjs,ENGINE.json,J446-refreeze.md}`, every run file
(`iteration*/sim*.json`, `src/admin/data/simulation/seriesB-iteration*.json`, text only),
`.claude/skills/natural-conversation/SKILL.md` (N55 row, changelog). Admin → Simulation Board (the phone's words).

## Staging location

Admin → Simulation Board, any iteration, Maya or Tomás chapter 3: "Tea it is. The same cue most days is enough." No
consumer change; nothing on `web_prod`.

## Goal, baseline and "done when"

Done when: every mapping link is checked with a count, safe fixes are outcome-identical and the rest ranked; every persona
read; every odd class either fixed at the root with a gate check that fails before and passes after, or listed.

## Results and numbers

All simulated. Mapping: 13 defect classes checked, 2 fixed (M12, M13), 6 fine, 5 remaining (ranked). Naturalness: 1 class
fixed (N55: 3 instances a file before on the board's seed, 0 after on 406 seeds), 4 classes listed (N-a to N-d).

## Verification

- `strip-compare.mjs` against the files before: **23 of 23 identical** (every run, variant, power, learner, trend,
  summary, report): no outcome moved.
- Every run regenerated through `lib/build.mjs` (1 … 6, 5b, 7a1, 8a1); the 7th and 8th still good on discovery and confirmation.
- `naturalness.mjs --check` 0; N55 fails on the files before (Maya, Tomás ch 3 on every iteration) and passes after;
  `lib/gate.mjs --write`: 0 on all 406 seeds; phrasebook 0 unreviewed; `snapshot.mjs --check` identical;
  `engine.mjs --check` re-frozen J446; `mapping.mjs --check` identical.
- Screenshots of the board's phone (Maya ch 3, the 8th), before and after:
  `/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/mapcheck/before-maya-ch3-phone.png`,
  `…/mapcheck/after-maya-ch3-phone.png` (the phone is the board's 0.7-scale frame, taken at 1440; the board shows no
  phone at 375).
- `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`.

## Commits

See `docs/UPDATE-LOG.md` U339.

## Open questions and follow-ups

The ranked list above; N-a to N-d for step 0 of the 9th; Lina's late-workouts card (skill §9, open decision).

## Related research, reports and patches

`docs/simulation/board/LIBRARY.md`, `prereg/J446-refreeze.md`, `docs/update-log/patches/U339-*.patch`, J444, J445.
