# J423 · Simulator: natural coach turns, a real clock, and a standing naturalness gate

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J423 in `docs/WORK-JOURNAL.md` |
| **Update** | U316 (`0946369`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U316-0946369.patch` |

## Pre-registration (committed before any verdict was recomputed)

Written and committed before Iterations 3rd and 4th, the 20-seed comparisons and the power check were rerun. While the
composer was being built, Iterations 1st and 2nd were regenerated locally to debug it, and their outcome lines were seen
(Iteration 1st: Siti ended "drop at chapter 2" before and "care at chapter 6" after; Iteration 2nd's as-is and assumed
headline lines). No verdict, no seed table and no power number had been looked at.

**What changes (one thing: how the coach's messages are composed, in every arm of every iteration):**

1. The shared engine gets the coach's turn composer (`MODE.compose`, `docs/simulation/board/series-b/iteration1/compose.mjs`),
   on for every Series B run: both arms of every iteration, every seed, the learned-weights variants and the power
   check. It is off only for the Series A reproduction checks, which must still pass byte for byte.
2. Its rules, fixed now: one turn has at most two bubbles and one question; one consent ask per chapter, last; the
   branch follows the person's answer; before a chapter at most two questions (a data ask counts) and one change sheet,
   and nothing more is asked after a question goes unanswered; a question the person answered is not asked again (one
   left unanswered is asked once more at most); agents' and the playbook's lines merge by priority (text joins the next
   bubble, a weekly or ranking card waits a chapter, a playbook card that does not fit is dropped); the chapter is
   referred to naturally, its length said once, its title never; a question the person asks back is answered first;
   one check-in per chapter in every iteration (the playbook's later check-ins fold into it); the brain's "already ok"
   line and the data card's question become statements (no one answers them).
3. Roll keys do not change. The person-side rules do not change. The persona voice rule (HANDOFF §2 rule 16) and J420's
   reply-length mix do not change.

**What can move a number, and why (expected, not observed):** fewer questions before a chapter, so the existing play
rule's −0.10 per unanswered question and the chip rule's −0.07 per earlier question bite less often; the play decision
now sits after the chapter's questions (it used to sit at the first of up to three consent asks), so an unanswered
question before it now counts; the ranking or weekly card can wait a chapter; Iterations 1st and 2nd lose the
duplicated "same check-in" cards of merged chapters. Expected direction: slightly more chapters played; typed and chip
answers counted over fewer asks. Expected effect on verdicts: none expected, because both arms of every comparison get
the same composer; but this is not assumed.

**Verdicts are recomputed, not chosen.** Every verdict, chip, power figure, audit number, feature need and validity
number is recomputed by the existing code (`verdict.ts`, `power.mjs`, `audit.mjs`, `featureNeeds.ts`) on the regenerated
files, with no threshold, assumption, seed or rule changed. Whatever they say is reported, before → after, in this file,
in the iterations' Changes blocks and in HANDOFF §4.8. No tuning toward a result: if a verdict moves, it is reported as it
lands, and the composer is not adjusted to move it back.

**The gate.** `docs/simulation/board/series-b/audit/naturalness.mjs` (and `naturalness.test.ts` in `npm run check`)
must fail on the files before this change and pass on the regenerated ones.

## Original request

The product owner sent a screenshot of the phone in the simulator: "Look at this, it's completely unreasonable and not
natural. I want every iteration to be more natural and produce the best result. Re-check so no mistakes happen."


What the screenshot showed (Iteration 4th, Maya, chapter 1, phone with the clock at "Day 3 · Wed · 11:15"): "Chapter 1
is ready: Sleep Optimization, 3 min. Start when you're comfortable?", then "When the evening winds you up, is it more in
your body or your thoughts?", Maya at 00:35: "Body", and Aurelia at 00:36 sending five bubbles: the body breath line, a
second consent ask naming the chapter again, the thought-loop label question, the "parked" line with the length again,
and a third consent ask naming the chapter a third time; then a "Day 2 · Tue" separator under the Day 3 clock.

## Interpretation and assumptions

- "More natural" is made checkable: a gate with 15 checks (below) that must fail on the files as they were and pass
  after, plus a reading of at least 30 sampled turns per iteration. Both are now a standing rule (HANDOFF §2 rule 17).
- "The best result" is read as the most natural chat the product could send, not a better verdict: the verdicts are
  recomputed by the same rule and reported as they land (pre-registration above, committed first as `34d97d1`).
- New wording is ours (the composer's banks in `compose.mjs`): calm, non-clinical, no exclamation marks; every
  "Example readings" label and the safety referral are unchanged; no diagnosis words (the audit's guard still passes).
- The clock is our assumption, as before (each persona's written routine); it now also has a bedtime per persona.

## What was done

**Root causes (three, all in the code, not in this one thread):**

1. **The engine concatenated the playbook.** A brain chapter that covers two or three of the business owner's playbook
   chapters ("merged") ran every Before action of each in order: three consent asks (the first, with the play roll,
   before any question), every slot-1 question whatever the earlier answer, every framing line. Each consent template
   named the chapter's title and length. Nothing limited a turn. (`series-b/iteration1/simulate.mjs`, the `acts` loop.)
2. **The timeline was not a clock.** `stampChapter` never wrapped midnight (minute 1475 shown as 00:35 under Day 1),
   started the chat on the plan's day instead of the day the chapter was offered (so a chapter missed for two days
   showed its chat under an earlier day than the chapter before it), let a late reply run 194 minutes past bedtime,
   stamped two chapters planned for the same day at the same evening slot, and `clockAt` read a missing reply's stamp.
3. **Copy gaps the J422 audit had left open:** O2 the internal id and "check-in(s)" on the ranking card (and, in
   Iteration 4th, AKP ids where the name was not in the plan: steer "Two chapters of ws-f10"), O3 "fixing feeling
   anxious or on edge", O4 "Name your own reset cue" asked again in chapters 15, 19 and 22.

**The composer** (`docs/simulation/board/series-b/iteration1/compose.mjs`, `MODE.compose` in the shared engine, on for
every Series B run, off only for the Series A reproduction checks, which still pass byte for byte):

- one turn = at most two bubbles and one question; one consent ask per chapter, last before the chapter;
- the branch follows the answer (`CONTRA`, `FRAME_BY_ANSWER`): "Body" no longer gets the thought-loop label question,
  "Thoughts" gets the "parked" line, "Calm" no longer hears "on a heavy day";
- at most two questions before a chapter (a data ask counts) and one change sheet; after an unanswered question
  nothing more is asked (the consent becomes a statement, or is not sent when the turn is full; the play moment stays
  in the data as `quiet`);
- a question answered is not asked again; one left unanswered at most once more; a check-in had twice gets other words;
- agents and the playbook merge by priority: text joins the next bubble; the weekly card or ranking waits a chapter;
  a stage card says its line; a playbook card that does not fit goes;
- the chapter is "tonight's 3-minute wind-down" (this afternoon's reset for Tomás, this morning's for Lina), its length
  said once, its title never; the greeting goes on the plan card; the brain's "already ok" line and the data card are
  statements (nobody answers them); the check-in's format part is a statement, so the check-in is one question;
- a question the person asks back is answered first ("Yes, lying in bed is fine."); a short acknowledgement after an
  answer, a fuller one after a long message; a check-in that came with words gets a line that fits how it went.

**The timeline** (`src/admin/data/simulation/timeline.ts`, `toThread.ts`): times only run forward and wrap into the next
day; the chat is on the day offered (`offerDay`); a late reply lands at most 10 minutes before the chapter's slot, or,
after the chapter, the next morning when it would pass the persona's new `bed`; two chapters on one day: the first moves
earlier and its follow-up is said that evening; "Ready" on the day offered starts the chapter right then; the clock is
the newest visible step. The chapter list and the all-chapters view show the offer day.

**The gate** (`docs/simulation/board/series-b/audit/naturalness.mjs`, run by `src/admin/data/simulation/naturalness.test.ts`
inside `npm run check`): it builds every thread with the board's own `thread`, `withBuilds`, `stampChapter`, `toItems`
and `clockAt`, and checks: bubbles per turn, questions per turn, repeated consent, consent before a question, branch
contradictions (its own table, written apart from the composer's), title or length said more than once, internal ids,
times and separators in order and in waking hours, clock vs newest message, openers or questions used more than 3 times
by one person or asked again after an answer, persona lines repeated word for word, broken template grammar, questions
from the person not answered, therapy-speak or exclamation marks, replies that follow no question.

**Regenerated:** all four iterations (both arms, 20 seeds, the learned-weights variants), the power check, `audit.mjs`
(`audit.json`), feature needs, `validity.ts`. Test expectations that pinned old numbers were updated, each with a
J423 comment giving before → after.

## Files and pages touched

- `docs/simulation/board/series-b/iteration1/compose.mjs` (new), `iteration1/simulate.mjs`, `iteration2/simulate.mjs`,
  `iteration3/simulate.mjs` (coverage counts merged actions), every `sim.json` / `variant.json` / `control.json`,
  `power/power.json`, `audit/audit.mjs` (record expectations), `audit/audit.json`, `audit/naturalness.mjs` (new)
- `src/admin/data/simulation/timeline.ts`, `toThread.ts`, `simulation.ts` (`quiet`, `merged`, `answersBack`, the
  Changes lines), `featureNeeds.ts` (answer-back reads the written answers), `validity.ts`, every `seriesB-*.json`
- `src/admin/pages/SimulationBoardPage.tsx` (offer day), `SimulationLearning.tsx` (validity line: the gate)
- Tests: `naturalness.test.ts` (new), and updated pins in `iteration2/3`, `learning`, `personaVoice`, `seriesB`,
  `sessionScore`, `simulation`, `timeline`, `toThread`, `sourceImpact`, `SimulationBoardPage`, two snapshots
- Page: Admin → Wellness model → Simulation Board (`/admin/simulation`), every tab that reads an iteration

## Staging location

Admin → Wellness model → Simulation Board, staging only (`RELEASES.simulationBoard`). Not on production.

## Goal, baseline and "done when"

- Goal: every phone thread reads like one real chat. Baseline: the gate on the files before: 1,168 / 1,173 / 1,645 /
  1,604 findings (Iterations 1st / 2nd / 3rd / 4th). Done when: 0 findings in all four, and a reading of at least 30
  sampled turns per iteration finds nothing the gate missed. Met: 0 / 0 / 0 / 0, and 64 AI turns + 60 persona replies read.

## Results and numbers

All simulated (10 made-up people, seeded rolls). Before → after:

**The gate, findings per check (1st / 2nd / 3rd / 4th), before:** bubbles 60 / 68 / 77 / 76; questions 55 / 56 / 111 /
111; consent 21 each; consent before a question 20 each; branch 8 / 8 / 9 / 9; title or length 141 / 141 / 153 / 97;
ids 8 / 8 / 17 / 35; time 729 / 725 / 1,083 / 1,083; clock 70 / 70 / 83 / 83; reuse 30 / 30 / 37 / 37; persona repeats 0;
grammar 23 / 23 / 32 / 30; ignored questions 3 / 3 / 2 / 2; tone 0; order 0. **After: 0 in every check of every
iteration.** Turns 477 / 468 / 476 / 476 → 436 / 429 / 423 / 424; Aurelia bubbles 741 / 778 / 815 / 808 → 554 / 572 / 576 / 575.

**The screenshot spot (Iteration 4th, Maya, chapter 1).** Before: Day 1 21:10 plan card, "Hi Maya. When bad sleep last
showed up…", "Tonight isn't about forcing sleep…", "Chapter 1 is ready: Sleep Optimization, 3 min. Start when you're
comfortable?", "When the evening winds you up, is it more in your body or your thoughts?"; You · 00:35 "Body"; Aurelia ·
00:36: five bubbles (above). After: Day 1 · Mon, Aurelia · 21:10: "Hi Maya. Here's the plan I made for you." [plan
card] / "Think of the last time you had a bad night: what was it like? No scores, just your words." Maya does not answer,
so nothing more is asked. Day 2 · Tue: reminder 21:00, the chapter card, "Played Sleep Optimization · 3 min · 23:16",
"Quick check, no effort: how are your shoulders, jaw and mind now? Tap a face for before and now." Day 3 · Wed · You ·
07:46 "😕 → 😐"; Aurelia · 07:47 "One thing from your data:" [Open tasks, busy nights] / "A quieter mind is easier to
settle into your body. That's next." The clock reads Day 3 · Wed · 07:49 with the last message at 07:47.
The same "Body" branch where it is answered (Hana, chapter 1): "Yes, lying in bed is fine. Whatever lets you settle.
When the evening winds you up, is it more in your body or your thoughts?" → "Body" → "Noted. Tonight isn't about fixing
anything. It's about giving yourself a quiet place to land." / "Your first one is short: tonight's 3-minute session.
Want to try it now?" → "Ready" → played at 23:14.

**Verdicts (recomputed, 20 seeds, the same rule):**

| Comparison | Reality | Before | After |
| --- | --- | --- | --- |
| 2nd vs 1st | our rules | Same | Same |
| 2nd vs 1st | A-card | Not better (goal better 4 / worse 10, p 0.18) | **Worse** (goal 2 / 11, p 0.022) |
| 3rd vs 2nd | our rules + life events | Not better (goal 8 / 12, felt 10 / 10) | Not better (goal 8 / 12, felt 12 / 6, p 0.238) |
| 3rd vs 2nd | + A-card | Not better | Not better (goal 10 / 10, felt 14 / 5, p 0.064) |
| 4th vs 3rd | A-resp (default) | Not better (goal 10 / 10, felt 9 / 11, StateFlips fewer in 11 p 0.118, pauses more in 9 p 0.424) | **Worse** (goal 9 / 11, felt 8 / 11, StateFlips more in 2 / fewer in 11 p 0.022, pauses fewer in 3 / more in 12 p 0.035) |
| 4th vs 3rd | our rules | Same | Same |
| 4th attempt 1 | A-resp | Not better | Worse |

**Power check (20 seeds):** +0.25 found 97.8% → 98.2% (19 → 20 of 20 disjoint blocks); +0.1 83% → 79.6%; +0.5 98% →
97.1%; null called better 0% → 0%, worse 12.7% → 13.3%. Still adopted at 20 seeds (the rule written before).

**Seed iter1 files (as our rules are):** Iteration 1st and 2nd: chapters played 97 → 107; outcomes 2 / 4 / 4 unchanged
(Ken's referral chapter 7 → 17); typed answered 13 of 42 → 7 of 24; mood uplift +57 → +60; goal score −24.53 → −2.06;
Brier 0.197 → 0.183 over 391 → 343 moments; AI cost $38.48 for 101 chapters → $41.03 for 111. Iteration 3rd and 4th:
played 105 → 105; typed 16 of 43 → 7 of 22; goal −3.85 → 3.33; Brier 0.198 → 0.186; cost $39.99 → $38.85. Outcomes changed
by data sources (1st): 0 → 1 (Siti: the brain's reminder move out of the kids' bedtime now decides her third try).
Change sheets offered (1st): 30 → 22.

**Feature needs (4th):** top 5 and top need unchanged (chat-cost 33, band-hides-drop 30, win-back 24, event-span 20,
untested-rules 20); tap-first 14 → 16 (8 people, 16 instances); evidence counts: chat-cost 861 → 626 written replies vs
builds, event-span 12 → 8, untold-event 4 → 9 (priority 8 unchanged); answer-back 8 unchanged, now reading "answered by
the simulation's written bank; the product has no step that answers them".

**Why the goal score jumps:** it scores each moment against the brain's forecast; fewer questions means fewer unanswered
moments. Compare iterations only on the same composer (all four are now on it).

## Verification

- `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (209 files, 1,448 passed, 1 skipped), `npm run build`.
- Every generator's `--check` (1st to 4th, power) identical; the Series A reproduction checks pass with the composer off.
- `audit.mjs --check`: 109 of 109, identical to `audit.json`. `page-probe.mjs`: 61 of 61 page numbers match the data.
- The gate: `naturalness.mjs --check` exits 0 (0 findings); the same gate on the tree before (`dee5ea1`) exits 1
  with the counts above; `naturalness.test.ts` also proves it catches the screenshot chapter as it was.
- Read by hand: 64 AI turns (16 per iteration, evenly through every turn) and 60 persona replies (40 with words, 20 of
  all), after the fix.
- Playwright on the real page (dev server) at 375, 768 and 1440: Maya, Hana, Ken and Tomás, chapters 1 to 3 each, Show
  all: the clock always equals the newest message, no horizontal page overflow, no page errors. Screenshots
  `j423-*.png` (before and after of the screenshot spot) kept in the session's scratchpad, not committed.

## Commits

- `34d97d1` pre-registration (this file's first section only)
- `0946369` the code, data, gate and tests (U316)
- the records commit that follows it (journal, update log, HANDOFF, AI-KNOWLEDGE, CHANGE-LOG, this file, patch)

## Open questions

- O1 from J422 stays open (git cannot prove A-card and A-life came before their first results).
- The verdicts moved (2nd under A-card, 4th under A-resp: Not better → Worse). Whether the next iteration should
  respond to that is the product owner's call; nothing was tuned here.
- The plan card still lists the plan's own first leads while Iteration 4th's chooser may lead with another practice
  (Maya chapter 1: plan "Respiratory Awareness", played "Sleep Optimization"). A card, not speech; left as is.
- Typed questions are asked about half as often as before (the cap and the stop rule). Fewer typed answers for the
  feature-need and voice analyses to read; reported, not tuned.

## Related

- J422 (validity audit; O2 to O4 closed here), J420 (reply lengths, verdict rule, power check), J411 (persona voice).
- `docs/simulation/board/series-b/VALIDITY-AUDIT.md` (J423 addendum), HANDOFF §2 rule 17 and §4.8.
