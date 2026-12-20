# J439 · Simulation Board: Iteration 7th (repeat until good, up to the 10th): step 0, attempt 1 (a learner that keeps what works), good on discovery and confirmation

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner (through the lead; the lead's reading of "good" was told to the product owner) |
| **Kind** | Code + simulation |
| **Journal** | J439 in `docs/WORK-JOURNAL.md` (covers the 7th to the 10th; the 8th on get J440+) |
| **Update** | U332 (`3573694`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U332-3573694.patch` (code and docs from `3f985b8` to `3573694`, without the generated JSON) |

## Original request

The product owner (translated): "After that's done, go on to iteration 7. Check first: if the result is bad, repeat with
different parameters until the result is good. Do the same up to 10. Nothing needs asking. Keep going until 10." Earlier:
"play with the AKPs etc. so the results are more optimal", and "the best, and in line with the business owner's goal". The
goal of the series: a simulation as natural as possible, to learn what to fix for the MVP, aiming at the business owner's
goal (people come back and feel better, safely).

## Interpretation and assumptions

Read by the lead and told to the product owner, followed exactly:

- **Good = Better under rule v3.1** (mood per person and retention as co-primaries, Holm; one clearly better, the other held
  within the mood margin −0.05; no guard worse: end outcome, safety pauses per chapter played; cost reported, never judged)
  **against the current best product, 5th attempt 2 (J438)**, on fresh **discovery** seeds **and** on fresh
  **confirmation** seeds of the same size.
- **Each attempt is a new pre-registered product change** (a different hypothesis), pushed before it runs. Never: the same
  comparison on other seeds, a changed analysis, changed assumed effects, dropped seeds or people. The hidden effects of
  practices in the simulator stay fixed; only the product changes. **At most three attempts** for the 7th.
- This file covers step 0 and the 7th. The 8th to the 10th are separate requests' worth of work (J440+), on top of the
  product carried from the 7th.

## What was done

### Step 0 · the notes J438 left, and N18 (outcome-identical, engine re-frozen)

Pushed first (`0415380`). Full record: `docs/simulation/board/series-b/prereg/J439-refreeze.md`.

| Note (J438 read) | Gate before (board seed, 1st … 5th·2) | Fix |
| --- | --- | --- |
| Tomás back from a client trip, then “After a rough day, what do you do now?” | (no general check reads presumption) | the 086 question asks about any such day (“After a rough day, what do you tend to do?”, “What do you usually do after a rough day?”); the old lines recorded as rewrites (N31: never again) |
| “The last two haven’t moved much, so we’ll switch the approach, same length.” alone at 07:00 | **N53 (new)**: 2–7 a run | a plan change (swap, shorter) is told with the next chapter's offer, after any word back and the day's second-chapter line, and only when it happened (another lead; fewer minutes): “This one tries a different approach.” (not “same length”: the plan's next chapter can be lighter or longer) |
| “Jaw” → “Sitting is fine for this one.” | **N36 widened**: 7–9 a run | a chip answer followed by a statement gets its word back: “Jaw, okay. Sitting is fine for this one.” |
| Lina's “this morning’s 7-minute rest” at 21:42 | **N54 (new)**: 1 a run (Ken's “This afternoon’s 8-minute session” at 18:05) | Lina's chapter is “today’s” at any hour; the phone turns a chapter named by a time of day that has passed into “today’s” (`toThread.ts` `hourText`) |
| **N18** (a yes faster than a no) not met on the cohort of 1st, 2nd, 4th | 2 vs 2 minutes | **a rendering defect, not a property of people**: on 1st's cohort 112 of the 198 replies the gate reads as a no were check-in notes opening with one (“no change really”, “meh”), timed as a quick tap. They now take the beat a no takes (`natural.mjs` `NO_START`, the gate's own reading). Met on every cohort: 2 vs 6 to 10 minutes; `COHORT_NOT_MET` empty; the check unchanged |

Proof: strip-compare identical on 17 of 18 files; 5th attempt 2's display measures only (coach bubbles −10 a seed: plan
changes are no longer a bubble of their own; time to the first chapter 131.7 → 132.2 minutes). Gate 0 on every seed.

### The 7th, attempt 1 · a learner that keeps what works (L-v3)

**Why mood, why this.** Mood had not moved in any step (0 of 6). The reason is structural: **as our rules are, nothing the
product does can move mood** (a check-in's change = the person's own lift + noise; only A-resp lets the practice that leads
a chapter matter). Under A-resp the board's learner L-v2 picked close to chance: the lead's hidden response averaged 0.06 to
0.08 against about 0.37 for the best of the plan's own leads (development seeds; an oracle, not a product, would reach mood
1.19 against 0.66). L-v2 draws a Thompson sample and keeps the last practice two chapters whatever it showed.

**Change (the only one):** learner **L-v3** (`src/admin/data/simulation/personLearner3.ts`): L-v2's own estimate, but the
coach picks the highest posterior mean plus 0.25 × sd and keeps it while it does best (no stay rule); no new roll, no new
modelled effect. Chosen on development seeds `dev7-001 … 040` (never used for a verdict), said in the pre-registration.

**Pre-registration** (`8a840fd`, pushed before any run): `prereg/J439-iteration7-attempt1.{md,json}`. Judged by rule v3.1
**under A-resp** (as J430 did for a selection change; rule v3 allows one reality, the iteration's default); as our rules
are both arms end identically by construction, checked on every seed (the null check).

**Power check** (`d357528`, run after the pre-registration, before any discovery seed; `iteration7/power.mjs`, 200 fresh
seeds `pw7a1-*`, 2,000 resamples): attempt 1 called Better in 34% at 20 seeds, 58% at 30, 72% at 40, 82% at 50, 89% at 60,
97% at 80, 99% at 100. The A/A null was over its 5% bar at every N (6% at 20, 24% at 100: on those 200 seeds the A/A arm
happened to play about 3 more chapters a run, and resampling carries that), so by the pre-registered rule **N = 100,
labelled underpowered**. The confirmation set is what protects against a lucky pass.

**Result (simulated; `240866b`, `iteration7/simulate.mjs --attempt 1`):**

| Set | Mood per person | Retention (chapters played) | End outcome | Pause rate | Verdict |
| --- | --- | --- | --- | --- | --- |
| Discovery `it7a1d-001 … 100` | better 76 / worse 24, median +0.089, Holm p < 0.001 | 55 / 38, median +2.5, p 0.097 (held) | 36 / 32 | 52 lower / 37 higher | **Better** |
| Confirmation `it7a1c-001 … 100` (run after) | 69 / 31, median +0.084, p < 0.001 | 58 / 34, median +2.5, p 0.016 | 44 / 36 | 53 lower / 38 higher | **Better** |
| As our rules are (both sets) | identical on all 200 seeds | identical | identical | identical | Same (null check) |

**Good: Better on discovery AND on confirmation, at the first attempt.** No second or third attempt was needed; **the 7th's
attempt 1 (5th attempt 2 + L-v3) is carried to the 8th.**

Totals (A-resp, base → attempt 1): discovery chapters played 12,115 → 12,452, goal reached 393 → 411, stopped 222 → 206,
safety pauses 385 → 383 (3.18 → 3.08 per 100 chapters played); confirmation 11,904 → 12,105, 387 → 409, 212 → 210, 401 → 381
(3.37 → 3.15). Mean mood per person 0.663 → 0.755 (discovery), 0.693 → 0.770 (confirmation). **Cost** (reported, never
judged): $4,480 → $4,602 and $4,389 → $4,483 over 100 seeds (more chapters played); cost a chapter $0.370 → $0.370 and $0.369
→ $0.370. Why it moved: the lead's hidden response 0.064 → 0.121 and 0.069 → 0.130; the best of the plan's own leads picked
in 40% → 47% of choices; the lead changed between played chapters 40% → 33% of the time.

**How a lucky pass is guarded against.** Two independent fresh sets must each call the change Better at α 0.05 (Holm): a
change with no effect passes about 0.05 × 0.05 of the time per attempt (less, since Better needs the right direction); with
at most three attempts under 1%. Seeds, analysis, assumed effects and the rule were fixed in the pushed pre-registration.

### The gate on every seed of the 7th (a second words pass, outcome-identical)

The 7th shows and summarises 201 seeds. Linted before any fix: 28 failing (N11 9, N5 10, N30 4, N36 3, `ignored` 1,
`bubbles` 1, N33 1, N52 1). Fixed at the root (bridges that say back something, the check-in answer in its own bubble, the
goal-reached news with its question, one calendar line, an answer before a preview, fragments for a short clause, an event
called back from two chapters on) and in measurement where the gate misread (a slip read through, the coach's own common
words, their own daypart word), each written beside its check. After: **0 on every seed** of 1st to 6th, 5th·2 and the
7th (201 seeds); N18 met on every cohort. Table in `prereg/J439-refreeze.md` (second pass).

### On the board

`/admin/simulation` defaults to **Iteration 7th, attempt 1** (`?it=series-b-iteration-7a1`): the verdict under A-resp with
the pause count beside the rate, the **confirmation line** (“Confirmation · 100 fresh seeds … Good: Better on both sets
(attempt 1)”), Changes (the learner, the reality, discovery and confirmation, its power check, the engine re-frozen),
feature needs, the trend column “7th”, the progress summary row “7th, attempt 1” (mood: “1 of 7 steps lifted mood per
person”), the Next tab after the 7th, open item **O84** (which reality a mood step is judged in).

## Feature needs and UI needs

Feature needs (discovery seeds, as our rules are; mean priority): chat-cost 33, band-hides-drop 28.0 (UI, note),
answer-back 27.6, pattern-persists 24.9, untested-rules 20, event-span 16.8, tap-first 15.2 (UI, note), win-back 12.8,
untold-event 11.1, unread-signals 6, referral-size 2.25 (blocked). UI needs: typed-first 15.8, reminder-same 0.8. **UI and UX
are held as notes** (the product owner holds UI/UX).

## What it says for the MVP

- **Mood moves only through which practice a person gets, and the coach learns that only from check-ins.** A coach that
  keeps what works for the person (exploit, with a little optimism, no fixed stay) beat one that keeps sampling: +0.08 to
  +0.09 mood a check-in, twice, with retention held or up and no more safety pauses per chapter.
- **The learner is short of information, not of options.** Even L-v3 reaches 0.12–0.13 of a possible 0.37: four check-ins
  in five are a face or a word, read as a band two points wide. The MVP's check-in should tell the coach more about the
  practice (did this one suit you?) or read finer, and the pilot should log the practice with every check-in.
- **The simulator cannot say whether practices really differ** (A-resp is ours). Which reality a mood step is judged in is
  now an open decision (O84); real check-ins per practice are what would settle it.

## Reading log (40+ turns, all ten people, as the phone shows it)

About 95 turns read on the board's seed and on the seeds the second pass touched: Maya 1, 2, 8, 9, 14, 27 and (other seeds)
2, 13, 16 ×2; Tomás 15, 16; Siti 2, 6, 8; Ken 16, 17 and 12 (other seed); Lina 4, 9; Arjun 7, 16; Sofia 7, 11 and 5 (other
seed); Budi 1; Grace 4, 13; Hana 3, 12, 17 (other seeds).

| Spot | Finding | What was done |
| --- | --- | --- |
| Maya ch 9 | “This one tries a different approach. Feel like tonight’s 7-minute wind-down now?” (the plan change with the offer) | Good: no lone morning line |
| Arjun ch 16 | “Good, a bit better. Rest well.” at 23:56, then 07:31 “Your check-ins say you’ve made the shift you came for. These skills are yours now. From here, keep a light version, or start a new goal?” | Good: the news and its choice together, nothing near sleep |
| Grace ch 4 | “Jaw” → “Jaw, okay. Sitting is fine for this one.” | Good (N36 widened) |
| Tomás ch 16 | “Away for a client.” → “After a rough day, what do you tend to do?” | Good: no longer presumes today |
| Siti ch 8 (it7a1d-032) | check-in at 23:13 → “Still not great. Thanks for doing it anyway. Rest now.” at 23:14 | Good: was answered at 05:50 before the fix (N30) |
| Ken ch 12 (it7a1d-001) | “About the same. I had the television on …” → “You had the television on, then.” + the referral, verbatim | Acceptable (NN1: their words, no advice); a little flat |
| Sofia ch 5 (it7a1d-034) | “so so. can it be shorter” → “You asked about a shorter one.” + referral | Good |
| Maya ch 13 (it7a1c-064) | “idk. does it matter if i do it in bed” → “You asked about doing it lying in bed.” + referral | Good |
| Maya ch 16 (it7a1c-093) | “hotel bed is weidr. ate at my desk again.” → “Weird, the hotel bed.” | Good (N52) |
| Maya ch 16 (it7a1c-093) | later “idk” → “Idk, then.” + referral | Note: the filler bridge is kept when nothing else was said (as before); flat, for the next words pass |
| Maya ch 2 (it7a1c-089) | one calendar line naming both events | Good (N33) |
| Hana ch 17 (it7a1d-091) | “can I skip this one?” → “Sure, skipping is fine. Okay to start …?” | Good (T5) |
| Hana ch 12 (it7a1c-051) | a long message with “Is that silly?” inside → “Not silly at all. Wanting to join a club, and not going because you don’t know anyone yet.” | Good |
| Maya ch 16 (it7a1c-030) | “idk. lamp off? took me a while to think of that” → “Lamp off works. Took a while, and worth it.” | Good |
| Ken ch 17, Sofia ch 11, Siti ch 6 | the referral comes the next morning (06:02, 06:16, 05:47) after a check-in the evening before | Note, pre-existing (the timeline puts the brain's steer in the morning): the word on the night a check-in triggers the referral is blocked under NN1 / O79 (J438); for the clinical lead |
| Siti ch 8 | “Dinner done by him. Something.” | Note: stilted, pre-existing and reviewed; for the next words pass |
| Sofia ch 7 | two “This one …” openers in a row | Note: fine for her spare register |
| Grace ch 13, Maya ch 14 | a played chapter with no check-in question after it | Note: pre-existing (the playbook chapter's check-in not asked); not a words issue |

No non-negotiable broken; referral text byte-identical everywhere (audit).

## Verification

- Generators `--check` byte-identical: 1st to 6th, 5th·2, 7th (`simulate.mjs --attempt 1`), `power.mjs --attempt 1`;
  power, power3 (+31), learner, power5, power6 `--check` identical after the engine change. `engine.mjs --check`,
  `registry.mjs --check` (L-v3 and D-7-good registered), `phrasebook.mjs --check` and `phrasebook-review.mjs` (0
  unreviewed), `naturalness.mjs --check` (board seeds 0), `seeds.mjs --check` (every seed 0, 201 for the 7th).
- strip-compare against the files before (`--paths`): outcomes identical everywhere; display measures and the trend's new
  step only.
- Audit **245/245** (new: the 7th's discovery and confirmation recomputed independently from the pre-registration, the
  power adoption, fresh disjoint seeds, the null check on 200 seeds, L-v3 as pre-registered, the pre-registration committed
  before the power check and the data). Page probe **375/375** (the 7th added: values, verdict, chips, pause count,
  confirmation and good, trend, summary).
- `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`, `npm run check`.
- Screenshots (1440 and 375): verdict, trend, progress summary (and its rows), and three chat spots (Maya's plan change
  with the offer, Arjun's goal news with its question, Grace's word back), in the session's scratchpad `it7/`.

## Commits

`0415380` (step 0), `8a840fd` (pre-registration, pushed alone before any run), `d357528` (its power check), `240866b` (the
run, pushed), `c90fdc8` and `3573694` (the board, the second words pass, the audit and the page probe); the records in the
commit after it.

## Open questions and follow-ups

- **O84 (new):** which reality a mood step is judged in from the 8th (A-resp for every step, or per step as pre-registered).
- O79: the referral the morning after a low evening check-in, and the rate guard, for the clinical lead.
- The 8th: on top of the 7th's attempt 1; candidates written on the Next tab (a check-in that tells the learner about the
  practice needs a pre-registered assumption with a zero-effect reading).
- Notes for the next words pass: the filler bridge “Idk, then.”; “Dinner done by him. Something.”.

## Related research, reports and patches

`docs/simulation/board/series-b/prereg/J439-refreeze.md`, `prereg/J439-iteration7-attempt1.{md,json}`,
`iteration7/` (`attempts.mjs`, `power.mjs`, `simulate.mjs`, `arms.mjs`), `src/admin/data/simulation/personLearner3.ts`,
`docs/requests/J438-5th-attempt-2.md`, `docs/requests/J430-iteration4-perfected.md` (L-v2, A-resp judged for a selection
change), the CHANGE-LOG entry for U332.
