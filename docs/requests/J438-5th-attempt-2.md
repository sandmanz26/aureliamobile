# J438 · Simulation Board: Iteration 5th, attempt 2 (the 5th's way back plus the chat-engine feedback), rule v3.1, the gate on every seed

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner (through the lead); O81 and O83 decided by the lead as head of product, delegated by the product owner |
| **Kind** | Code + simulation |
| **Journal** | J438 in `docs/WORK-JOURNAL.md` |
| **Update** | U331 (`4fbb8d3`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U331-4fbb8d3.patch` (code and docs from `477596f` to `4fbb8d3`, without the generated JSON) |

## Original request

The product owner (translated): "Re-check iteration 5, based on the earlier feedback, because I expect it should improve
if it follows the direction of the earlier feedback. UI and UX feedback is on hold, it will be kept as notes. The feedback
to work on is the one focused on the chat engine."

## Interpretation and assumptions

Read by the lead: a **new, pre-registered iteration**, "5th, attempt 2" = the 5th's change (a way back after missed days)
plus the chat-engine feedback, on the current engine, judged by rule v3. Past iterations are never re-judged; the result is
reported whatever it is. UI/UX stays as notes. Three steps before the run:

- **Step 0 (O83, the lead's decision):** the naturalness gate on every seed an iteration shows or summarises, fixed at the
  root, outcome-identical, engine re-frozen; the product owner's spot "Before one is earlier than usual. Nice." (6th, Maya
  ch 2) → "Earlier than usual, nice.", the pattern hunted everywhere with a new check (N52).
- **Step 1:** the feedback sorted into built / held as note / blocked. The referral-night word is blocked (NN1, O79). Price
  chat turns is reporting only. Monthly recap and the Plus offer are later (not chat-engine).
- **Step 2:** pre-register before running: baseline the 4th re-run control (= the 5th's control), attempt 2 vs the 5th as a
  labelled secondary; seeds from the rule v3 power check; each new mechanism an assumption in the registry with a zero
  sensitivity reading.
- **O81, decided mid-task (20 Dec 2026):** the product owner delegated it to the lead ("the best, and in line with the
  business owner's goal"); the lead chose a **rate**: safety pauses per chapter played (per arm and seed), the count shown
  beside it. Rule v3.1. The clinical lead confirms under O79 (a note, not a blocker).

## What was done

**Step 0 · the gate on every seed** (`829c02a`). `audit/seeds.mjs` (new) rebuilds each iteration's shown arm seed by seed
(checked equal to the committed file at seed iter1) and lints it; `seeds.json` is the record, tested by
`naturalness.test.ts`. Rate checks are judged on the cohort (the mean of the seeds; N13, N18, N24 pooled per person),
zero-tolerance checks on every seed.

| Iteration | Before (J436 gate) | After |
| --- | --- | --- |
| 1st | 19 of 20 seeds failing | 0 of 20 |
| 2nd | 19 of 20 | 0 of 20 |
| 3rd | 19 of 20 | 0 of 20 |
| 4th | 20 of 21 | 0 of 21 |
| 5th | 20 of 21 | 0 of 21 |
| 6th | 20 of 21 | 0 of 21 |
| 5th, attempt 2 | (new) | 0 of 21 |

Before: 1,300+ findings over 35 checks; the largest N32 133, N5 118, `ignored` 112, N33 108, N24 71, N16 63, `reuse` 59,
N18 56, N30 37 (per iteration, e.g. 6th: N5 47, N32 29, N33 28, `ignored` 19). Fixed at the root in the banks, the
composer's post-pass, the latency model and the timeline (the list is in `prereg/J438-refreeze.md`). **N52** (new, zero
tolerance): the person's words made the subject of a clause before a reaction ("Before one is earlier than usual. Nice.");
8–9 per iteration on the board's seed before, 0 after; 21 bank lines rewritten (e.g. "Earlier than usual, nice.", "Good
sign, a looser jaw."). Proof: strip-compare identical on 14 of 17 files, text-derived paths only on the rest (3rd's guarded
count 1,323 → 1,327; 5th and 6th `reminder-same` priority 1.15 → 1.05 and 0.55 → 0.45; 6th two life-view row texts). Engine
re-frozen (`prereg/J438-refreeze.md`). **Not met, reported, never loosened:** N18 on the cohort (yes and no both have a
2-minute median in 1st, 2nd and 4th; `COHORT_NOT_MET`), and as before N20, N21, N25.

**O81 · rule v3.1** (`42d5a30`). `verdict.ts` `RULE3_1`, `judge31`, `careRate`; `judge3(pairs, p, careGuard)`; an
iteration that carries `rule: { version: 3, careGuard: 'rate' }` is judged by it; 1st to 6th keep their verdicts, and 5th
and 6th show a labelled **post-hoc v3.1 line** beside the post-hoc v3 line. Registry `D-rule-v3.1` (beside `D-rule-v3`),
assumptions `A-pace` and `A-day`. Power (`power/power3.mjs`, the rate reading after the count reading, same 400 seeds,
`seriesB-power31.json`; the count file stays byte-identical): **adopted 20, every bar met**; a 5th-like retention gain
called Better in 82% at 20 seeds (86% at 30, 92% at 60, 98% at 200), null 1%, gains bought with worse mood 0%. Counted (rule
v3): 73% at 20, 8% at 60, adopted 200, underpowered.

**Step 1 · the feedback, sorted** (full table in `prereg/J438-5th-attempt-2.md` §2):

| Group | Items |
| --- | --- |
| **In** (chat engine, built) | Pace by routine (no reminder or way back inside the busy window); one chapter a day |
| **In, measured only** | Time to the first chapter; chat turns (counted, not priced: no agreed price for a chat turn exists in the repository) |
| **Already in** | The way back (the 5th's change); answering a question asked back |
| **Not added** | A known life event kept in view (tested alone as 6th) |
| **Later** | Proactive opener that picks the chapter; change-sheet day changes; pattern-persists; untold-event; signals, rules and catalogue; monthly recap; Plus offer; crisis brief |
| **Blocked** | The word on the night a check-in triggers the referral (NN1, O79); a referral that weighs the size of a dip |
| **Held as notes (UI/UX)** | A drop hidden by the face band; tap to answer first; reminders that vary |

**Step 2 · pre-registration** (`45546f9`, committed alone before any run; pushed with the run, not before it: said plainly).
`prereg/J438-5th-attempt-2.{md,json}`: baseline the 5th's control, secondary vs the 5th, ablations (pace only, one a day
only) and the zero-pace sensitivity arm, expected results written first. Amendment 1 (dated, after the first verdict was
printed): Lina's reminder moved before her shift, not to the next morning (a time-order defect); rows identical. Amendment
2 (dated, after the verdict, from the read): two display fixes, outcome-identical (below).

**Step 3 · the run** (`8a2542c`, `318bc85`, and this push). `series-b/iteration5b/` (`attempt2.mjs`, `arms.mjs`,
`simulate.mjs`, `--check` byte-identical), 20 fresh seeds `it5b-001 … 020`; on the board as **Iteration 5th, attempt 2**
(newest), with a Changes section, feature needs and UI needs (UI as notes), the trend column "5th·2", and the progress
summary row.

## Files and pages touched

- Simulation: `docs/simulation/board/series-b/iteration5b/` (new), `iteration1/{simulate,coach,natural,reflect,voices}.mjs`,
  `iteration3/voices3.mjs`, `iteration6/lifeview.mjs`, `hooks/points.mjs`, `power/power3.mjs`,
  `assumptions/{registry.mjs,ASSUMPTIONS.json}`, `prereg/` (`J438-refreeze.md`, `J438-5th-attempt-2.{md,json}`,
  `engine.mjs`, `ENGINE.json`), `audit/` (`seeds.mjs`, `seedArms.mjs`, `seeds.json` new; `naturalness.mjs`, `audit.mjs`,
  `audit.json`, `page-probe.mjs`, `phrasebook*.{mjs,json,md}`).
- Board: `src/admin/data/simulation/` (`verdict.ts`, `iterationCompare.ts`, `simulation.ts`, `nextIteration.ts`,
  `trend.ts`, `progressSummary.ts`, `power.ts`, `validity.ts`, `toThread.ts`, `timeline.ts`, `seriesB-iteration5b.json`,
  `seriesB-power31.json`, `seriesB-trend.json`, `seriesB-summary.json`, every `seriesB-iteration*.json` regenerated, tests
  incl. new `iteration5b.test.ts`); `src/admin/pages/` (`SimulationVerdict.tsx`, `SimulationTrend.tsx`,
  `SimulationSummary.tsx`).
- Skill: `.claude/skills/natural-conversation/SKILL.md` (N52, N44 widened, every-seed paragraph, changelog), `checklist.md`.
- Page: `/admin/simulation` (default iteration now 5th, attempt 2; `?it=series-b-iteration-5b`).

## Staging location

Admin → Simulation Board on staging (`web_app`), default iteration "Iteration 5th, attempt 2"; the header trend's last column
"5th·2"; Progress summary. Admin only; no consumer change, nothing below `lg:` in the app touched. Not on production.

## Goal, baseline and "done when"

- **Goal:** see whether the 5th improves when the chat-engine feedback is followed (retention and mood, rule v3.1).
- **Baseline:** the 5th's control (Iteration 3rd's product, learner L-v2) on the same 20 seeds; secondary, the 5th.
- **Expected (written first):** vs control Better plausible, driven by the way back; vs the 5th Same or Not better.
- **Done when:** pre-registered before the run, judged by the pre-registered rule, gate 0 on every seed, 0 unreviewed
  phrasebook lines, 40+ turns read, audit and page probe passing.

## Results and numbers

All simulated: 10 fictional people, 20 seeds, our rules (the A-resp reading beside it).

**Verdict (rule v3.1) vs the control: Better** (as expected).

| Check | Better / worse seeds | Median | p (Holm) |
| --- | --- | --- | --- |
| Mood per person (co-primary) | 7 / 7 | 0 | 1 (held) |
| Retention: chapters played per person (co-primary) | 14 / 0 | +7.5 a run | < 0.001 |
| End outcome (guard) | 11 / 2 | | 0.044 |
| Safety pauses per chapter played (guard) | 11 lower / 3 higher | | 0.057 |

- Counted beside the rate: safety pauses 77 → 76 over the 20 seeds; 3.36 → 3.05 per 100 chapters played.
- With the count (rule v3): also Better. Under A-resp: Not better.
- **vs the 5th (secondary, labelled, same seeds): Not better** (mood 5 / 4; retention 8 / 2, p 0.109), as expected.
- **What the feedback items did:** **pace by routine changed nothing measurable** (the pace-only arm equals the 5th: Siti's
  reminders were already outside her kids' bedtime on these seeds, so the clash term never applied; Lina's and Sofia's moved
  reminders are display only, 91 reminders moved over 20 seeds). **One chapter a day carried the whole difference beyond the
  way back** (the one-a-day arm equals attempt 2; 262 same-day offers in the control, 0 in attempt 2, 286 chapters moved a
  day), through rules that read the calendar (which life events and night-shift weeks a chapter meets). The zero-pace arm
  equals attempt 2 (A-pace owes nothing). The 5th itself on these seeds: Better (retention 10 / 0).
- Totals over 20 seeds (control → attempt 2; the 5th): chapters played 2,294 → 2,489 (2,443); goal reached 70 → 87 (82);
  stopped 53 → 37 (38); safety pauses 77 → 76 (80).
- **Cost:** $818.07 → $912.91 over the 20 seeds (the 5th $897.32); cost a chapter $0.366, +$0.010 (way-back builds and more
  chapters). Chat turns (counted, not priced): coach bubbles 646 → 696 a seed, person messages 361 → 385; time to the first
  chapter 131.7 minutes in every arm (the changes do not touch chapter 1).
- Way backs 186 (149 played).
- Feature needs (every seed): chat-cost 33, answer-back 28.2, pattern-persists 26.85, untested-rules 20, band-hides-drop
  16.65 (UI, note), tap-first 15.3 (UI, note), event-span 14.2, untold-event 12.8, win-back 10.5, unread-signals 6,
  referral-size 3 (blocked).
- **Post hoc under rule v3.1 (for information, never the verdict):** 5th Better (mood 7 / 6, retention 13 / 0, pause rate 9
  lower / 3 higher), 6th Not better. Their verdicts stay Not better (rule v2).
- Progress summary finding updated from data: the count guard held back retention gains (73% at 20, 8% at 60); as a rate
  82% at 20 and 92% at 60. O81 removed from the open decisions.

## Reading log (attempt 2, the board's seed, as the phone shows it)

88 turns read over 26 chapters, all ten people: Lina 6, 7; Maya 1, 9, 10, 11, 13, 14; Tomás 14, 16; Siti 2, 3; Ken 9, 14;
Arjun 7, 14; Sofia 1, 7; Budi 1; Hana 3; Grace 1, 2, 3, 4, 5, 16. Way backs (Lina 6, Tomás 16, Siti 2, Budi 1, Hana 3, Grace
1, 5, 16), moved reminders (Lina 6, 7; Sofia 1, 7), one-a-day moves (Maya 14, Grace 4), low check-ins, a late answer read in
the morning (Grace 1), questions asked back (Arjun 7, Maya 11), news written first (Tomás 16, Arjun 14).

| Spot | Finding | What was done |
| --- | --- | --- |
| Lina ch 6, 19:04 | "Still heavy, then. Sleep if you can." as her night shift starts | **Fixed** (amendment 2): the phone drops sleep words outside the person's night (four hours before bed until they wake), N44 widened to check it; before 1–3 per iteration on the boards' seeds, 0 after, 0 on every seed |
| Lina ch 6, 7 | Chapter named "After your shift · 3 min rest", played at 18:56 before the next shift | **Fixed** (amendment 2): the name drops the time of day after a move before a night shift ("3 min rest") |
| Lina ch 6 | "Before your shift, if you want it." (18:55), then the way back "Nothing to make up. Carry on with a 3-minute one whenever." | Good: fits her hour, no guilt |
| Lina ch 6 | "eh. back on days thursday" → "Still heavy, then." | Acceptable: a five-word aside; C1 allows a short reply; noted |
| Maya ch 10 | "asleep before one twice" → "Before one, twice. That's a shift. What was different on those nights?" | Good: reacts, asks one thing (N52 holds) |
| Maya ch 11 | asks "can i do it on the sfoa" → "Yes, the sofa works." first | Good (T5) |
| Maya ch 11 | a 40-word good day → "Finished the thing you were dreading, walked without your phone, and skipped the scrolling. That was you doing it. Get some sleep." at 23:29 | Good (C1, C8) |
| Maya ch 14 (moved a day) | Reads as an ordinary next evening; no "another one today" | Good: one a day removes N47's second-chapter lines |
| Tomás ch 16 | "Away for a client." → "Away for a client, then. Today's is a shorter one, and it can wait." then "After a rough day, what do you do now?" | Note: the playbook question presumes a rough day after a work trip; pre-existing playbook wording, left for the next words pass |
| Siti ch 2 | "money again. car needs fixing" → "Money, and the car. Is that something you can do anything about tonight?" | Good |
| Siti ch 2 | the way back at 21:45, played 22:41; "Still hard. Rest if you can." at 22:53 | Good: near her bed |
| Ken ch 14 | "Along the river. We used to walk it on Sundays." → "Along the river, your Sunday walk." | Good |
| Arjun ch 7 | a 50-word message → "Charger in the kitchen, no checking, and through till six. Worth seeing if it holds. Sleep when you can." | Good |
| Grace ch 1 | check-in at 21:35 answered at 07:37 → "Still hard." (sleep words dropped in the morning) | Good |
| Grace ch 4 | "Jaw" (tapped 85 minutes late) → "Sitting is fine for this one." | Note: no word back; allowed by C1 for a short tap and not in N36's list (a statement, not a question or card); pre-existing in 5th and 6th |
| Grace ch 16, Arjun ch 14 | "The last two haven't moved much, so we'll switch the approach, same length." alone at 07:00 | Note: a plan change told the next morning; pre-existing in every iteration since the brain's swap; carries a change, so kept; for the lead |
| Budi ch 1, Hana ch 3 | way back sent, not played, journey ends after 3 days | Honest: the way back does not reach everyone |
| A 4th re-run seed (it4r-004, Lina ch 9) | "Want this morning's 7-minute rest now, or later?" at 21:42 | Note: Lina's chapter name is always "this morning's"; a 4th seed only (not on any phone the board shows); pre-existing |

## Verification

- Generators `--check` byte-identical: 1st to 6th and 5th attempt 2. `engine.mjs --check`, `registry.mjs --check`,
  `phrasebook.mjs` and `phrasebook-review.mjs` (0 unreviewed), `naturalness.mjs --check` (board seeds 0), `seeds.mjs`
  (every seed 0), strip-compare identical after amendment 2.
- Audit 238/238 (new: rule v3.1 recomputed independently for 5th attempt 2 and the post-hoc lines of 5th and 6th, two
  hand-made rate cases, the rate power adoption, fresh seeds, the pre-registration order read from each run's own record
  instead of the `J${430+n-4}` formula).
- Page probe 326/326 against the dev server (5th attempt 2 added: values, verdict, chips, post-hoc v3 and v3.1 lines, the
  pause count beside the rate, trend marks and deltas, summary rows).
- `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`, `npm run check`.
- Screenshots (1440 and 375): verdict, trend, progress summary, and three conversation spots (Lina's reminder before her
  shift, Maya's chapter moved a day, Grace's way back), in the session's scratchpad `it5b/`.

## Commits

`829c02a` (step 0), `42d5a30` (assumptions, rule v3.1), `45546f9` (pre-registration, alone), `8a2542c` (the run),
`318bc85` (display measures, Lina’s words), `4fbb8d3` (the board, audit, page probe, read fixes); records in the commit after it.

## Open questions and follow-ups

- O79: the clinical lead confirms the rate guard (a note, not a blocker).
- N18 not met on the cohort (reported); N20, N21, N25 as before.
- Read notes for the next words pass: the playbook question that presumes a rough day; the morning-alone plan-change line;
  Lina's "this morning's" outside the morning.
- What attempt 2 says for the next iteration: the chat-engine items our rules can read moved retention only through the
  calendar (one a day); pace changed nothing here. Mood has not moved in any step (0 of 6).

## Related research, reports and patches

`docs/simulation/board/series-b/prereg/J438-refreeze.md`, `prereg/J438-5th-attempt-2.md`,
`docs/update-log/patches/U331-4fbb8d3.patch`, the CHANGE-LOG entry for U331, `docs/pilot/REAL-CHECKIN-PILOT.md` §5.
