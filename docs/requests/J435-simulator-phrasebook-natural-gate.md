# J435 · Simulation Board: every line read, and a gate that catches what the product owner saw

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner |
| **Kind** | Code (words, turn rules, rendering, gate, skill; outcome-identical) |
| **Journal** | J435 in `docs/WORK-JOURNAL.md` |
| **Update** | U328 in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U328-18d618b.patch` (code only, generated data JSON left out) |

## Original request

The product owner, with a screenshot of the Simulation Board phone (Iteration 6th, Maya, chapter 2), in Indonesian
(translated): "What is this, I can still find this. I told you the simulation must run very naturally so the results can
be accurate. Do it well. Think and work as an AI engineer and a senior engineer. The conversation must be truly natural.
Check again." The screenshot: the chapter card "Tonight · 5 min wind-down / Chapter 2"; Aurelia: "Today is about the body
side of settling. Let the mattress and pillow hold you. They're steady; you don't have to be. No rush. Tonight's 5-minute
wind-down will keep."; Day 5; a reminder; "Played … 23:17"; Aurelia 23:23 "How has that left you, against before?"; You
23:25 "low → low", and nothing after it. The third time; the gate had passed while it shipped.

## Interpretation and assumptions

- Treated as a gate failure, not a one-off: find why every check passed, fix the class at the root, and make the gate fail
  on it.
- The text is generated from banks, so the set of distinct lines is finite: read every one (the phrasebook), not a sample.
- A tapped check-in is shown as what was tapped (pills: Before Low · Now Low), the way the app shows a widget answer; a
  typed reply stays the person's words. One rendering, everywhere.
- Words and rendering only: every outcome must stay identical (strip-and-compare, as J429 Phase A). If a turn-rule change
  had moved an outcome, the work would have stopped and been reported; none did.
- Safety flow unchanged (NN1, HANDOFF §2): the referral's text, its moment and its one bridge line are untouched, so a
  check-in that triggers a referral still gets no word that night (see Open questions).

## What was done

1. **Root cause.** The gate counted shapes (bubbles, questions, reflections, templates shared across people) and the
   30-turn read sampled; nobody had read every line. Grammatical, short, stilted lines passed every check ("How has that
   left you, against before?" is one question, no leading word, a "how" question). "low → low" was the check-in chip's own
   text, typed into the person's bubble. The answer to a check-in was folded into the next morning's message when there
   was one ("Lighter, then." at 07:13 for a check-in at 23:22), and was a bare verdict when there was not ("Unchanged.
   Okay."). The offer stacked a preview, a framing line meant for inside the practice, and a consent into five sentences,
   sent the evening before the chapter played.
2. **The phrasebook** (`docs/simulation/board/series-b/audit/phrasebook.mjs`, `phrasebook-review.mjs`, `phrasebook.json`,
   `phrasebook.md`, `phrasebook-before.json`, `phrasebook-extract.json`): every distinct template the phone shows in
   Iterations 1st to 6th (coach sentences, person bubbles, reminders, card titles; slots for names, numbers, the time of
   day, the person's own words and events). Before: 996 templates (668 coach, 290 person, 31 reminder, 7 card). All read
   as a native speaker texting a coach app. Ledger: **1,254 templates, 1,068 keep, 185 rewrite, 1 delete**, each with its
   reason; the phone now shows 1,041. `phrasebook.test.ts` fails when a template on the phone is not reviewed or a
   rewritten or deleted line returns; `phrasebook-review.mjs` marks every new line "unreviewed" until it is read and
   accepted (`--accept-new`). The learning-variant files carry no conversation text (stripped chapters), so the six
   iteration files are every line a person can read.
3. **Words** (`iteration1/coach.mjs`, `reflect.mjs`, `iteration6/lifeview.mjs`, `iteration3/voices3.mjs`): the check-in
   asks plainly ("How do you feel now?", "How are you feeling after that?"), with a near-sleep set ("Before you sleep: how
   do you feel now?"); the answer to a check-in is warm and brief by what they tapped (easier, the same, still not great,
   lower), never a bare verdict, with a near-sleep version that lets them rest ("Still hard, then. Get some rest."); frames
   describe ("It's mostly about letting the bed take your weight"), never order; previews say "This one is about …", not
   "Today …"; clipped offers, stage labels, change-sheet lines, card intros and reminders rewritten; 58 parroting
   reflections get a short human reaction; every told life event is said back (33 new reflections: "Nights from today,
   then.", "The flu. Hope you feel better soon."); "how did it go" after a life event is answered by kind and how it went;
   answers to the person's questions are one thought; Sofia's "sick" reads "sick today".
4. **Turn rules** (`iteration1/simulate.mjs`, natural layer post-pass): the answer to a check-in comes right after it in
   its own bubble (an early chapter's same-evening message may carry it, keeping two bubbles); near sleep (after 22:15 or
   within 90 minutes of bedtime, a little wider than the gate's 22:30 and 75) is computed from the replies' own timing and
   a way back's reminder, and an answer that arrives after bedtime gets the plain words in the morning; a bubble before the
   chapter keeps at most three sentences (a repeat line, then a frame, then a preview go first); the frame and the repeat
   line go when a preview is said; a cue is said back once ("Tea it is. The same cue most days is enough."); "One rough
   night doesn't undo the trend" only after they said it was one rough night; a first conversation greets first; the
   "Nothing" answer is not acknowledged twice.
5. **Rendering** (`src/admin/data/simulation/toThread.ts` `tappedAnswer`, `src/sim/SimChatScreen.tsx`): a tapped check-in
   or change-sheet pick is an `answer` item, pills on the person's side; a chapter the way back shortened shows its card at
   play, not beside the first offer that named the old length.
6. **The gate** (`audit/naturalness.mjs`, `naturalness.test.ts`): N29 notation in a person's bubble, N30 a feeling left
   unanswered over 10 minutes (the safety referral answers it), N31 a phrasebook-banned line said again, N32 near sleep
   (check-in over 10 words, or an answer that night that asks, shows a card, runs past two bubbles or does not let them
   rest), N33 more than three sentences in a bubble, or a body instruction over an hour before the chapter. Written to fail
   on the screenshot spot and on the files before; zero-tolerance.
7. **The skill** (`.claude/skills/natural-conversation/SKILL.md`, `checklist.md`): N29–N33 in the gate table, seven new
   failure classes, the phrasebook as step 0 of every iteration ("every new template enters the phrasebook reviewed before
   a run"), near-sleep and low check-ins in the reading sample; the guard test checks every N and the phrasebook step.
8. **Engine re-frozen, words only** (`prereg/ENGINE.json`, `engine.mjs`, `prereg/J435-refreeze.md`); every compared
   iteration regenerated.

## Files and pages touched

- `docs/simulation/board/series-b/iteration1/coach.mjs`, `reflect.mjs`, `simulate.mjs`; `iteration3/voices3.mjs`;
  `iteration6/lifeview.mjs`; every `iteration*/sim.json`.
- `docs/simulation/board/series-b/audit/naturalness.mjs`, `strip-compare.mjs` (`--paths`), `audit.mjs` (label),
  `audit.json`, `phrasebook*.{mjs,json,md}` (new); `prereg/engine.mjs`, `ENGINE.json`, `J435-refreeze.md` (new).
- `src/admin/data/simulation/toThread.ts`, `seriesB-iteration1..6.json`, `naturalness.test.ts`,
  `naturalConversationSkill.test.ts`, `toThread.test.ts`, `phrasebook.test.ts` (new), `__snapshots__/uiNeeds.test.ts.snap`;
  `src/sim/SimChatScreen.tsx`.
- `.claude/skills/natural-conversation/SKILL.md`, `checklist.md`.
- Page: Admin → Wellness model → Simulation Board (`/admin/simulation`), the phone.

## Staging location

Admin → Wellness model → Simulation Board, staging only (`RELEASES.simulationBoard`). Not on production.

## Goal, baseline and "done when"

Goal: the phone reads like a person texting a coach who listens, and the gate fails on the class of line the product owner
found. Baseline: N29 88–97, N30 4–19, N31 453–529, N32 31–39, N33 17–22 per iteration (1st to 6th, the committed files and
renderer). Done when: every check at 0 on 1st to 6th, the phrasebook covers 100% of templates, every outcome identical, 60+
turns read and fixed, screenshots and a blind pack ready.

## Results and numbers

All simulated (10 made-up people, seeded rolls).

**The screenshot spot (Iteration 6th, Maya, ch 2), before → after, verbatim:**

Before: [Tonight · 5 min wind-down · Chapter 2] "Today is about the body side of settling. Let the mattress and pillow hold
you. They're steady; you don't have to be. No rush. Tonight's 5-minute wind-down will keep." · Day 5 · Reminder 21:00 ·
Whenever suits tonight. · Played · 23:17 · Aurelia 23:23 "How has that left you, against before?" · You 23:25 "low → low",
"no change really" · Aurelia 23:28 "Unchanged. Okay." · Day 6, 07:12 "For when you've rested, one thing from your data,
nothing to act on:" [card].

After: [Tonight · 5 min wind-down · Chapter 2] "This one is about letting your body settle. No rush. Tonight's 5-minute
wind-down is there whenever suits." · Day 5 · Reminder 21:00 · Whenever suits tonight. · Played · 23:17 · Aurelia 23:23
"How are you feeling? No need to say much." · You 23:25 [Before Low] [Now Low] (tapped), "no change really" · Aurelia 23:28
"Still hard, then. Get some rest." · Day 6, 07:12 "One thing from your data, whenever you want it. Nothing to act on:"
[card].

The gate on that spot, before: N29 1 ("low → low"), N31 8 (the five stilted lines, "Unchanged.", "Okay.", the notation),
N32 1 (23:28 answer with no rest), N33 2 (five sentences; a body instruction 26 hours before the chapter). After: 0.

**Gate, before → after** (Iterations 1st / 2nd / 3rd / 4th / 5th / 6th): N29 89 / 89 / 88 / 88 / 97 / 97 → 0; N30 4 / 19
/ 11 / 11 / 11 / 11 → 0; N31 453 / 459 / 460 / 457 / 515 / 529 → 0; N32 38 / 31 / 36 / 36 / 39 / 39 → 0; N33 18 / 18 / 17
/ 17 / 20 / 22 → 0. J423's 15 checks 0 → 0; N1–N28 pass or not met as before (N20, N21, N25, `NOT_MET`). N1 0.12–0.15,
N2 0.55–0.58, N3 0.94–0.95.

**Phrasebook:** 996 templates before; 1,254 in the ledger; 1,068 keep, 185 rewrite, 1 delete; 1,041 on the phone now
(712 coach sentences, 291 person bubbles, 31 reminders, 7 card titles); 0 unreviewed, 0 banned said again.

**Outcome-identical (prereg/J435-refreeze.md):** strip-and-compare identical on Iterations 1st and 2nd, all three variant
files, the learner, power, power5, power6 and trend files; on 3rd to 6th every differing path is text-derived:
`safety.guarded` 1,303 → 1,327 (more coach texts guarded), `needsAcross.ui` (the check-in format need 18–19 seeds → 0,
the same-reminder need 18 → 10, 19 → 9, 18 → 5 seeds), and 6th's quoted life-event example lines. Every verdict, seed row,
power and cost number unchanged; every generator's `--check` byte-identical, the power, learner and rule v3 power checks
identical.

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2`: 222 files, 1,565 passed, 1 skipped (after
  the merge with J434). `npm run build`: passes.
- `--check` byte-identical: iterations 1st to 6th, `power.mjs`, `learner.mjs`, `iteration5/power.mjs`,
  `iteration6/power.mjs`, `power3.mjs`; `prereg/engine.mjs --check`; `assumptions/registry.mjs --check`.
- `audit/audit.mjs --check`: all pass. `naturalness.mjs --check`: 0. `phrasebook.mjs --check`: 0 unreviewed, 0 banned.
- Page probe: 200 / 200 before the merge, 256 / 256 after it (J434 added its own checks).
- Playwright at 375 on the real board, before (the committed tree) and after, 12 spots, in
  `scratchpad/natural2/shots/`: the screenshot spot (6th Maya ch 2), a low check-in (Tomás ch 13), a late-night chapter
  (Arjun ch 5), a way back (Lina ch 4), a life-event end question (Ken ch 10, Arjun ch 8), Siti ch 2, Hana ch 1, Grace ch 5,
  Sofia ch 2, Ken ch 17 (referral), Tomás ch 1. No horizontal overflow.
- Blind pack: `scratchpad/natural2/blind/spot-01..12-{A,B}.png`, sides from sha256("J435:" + spot), key in `KEY.md`. The
  product owner judges; this file does not.

**The read (more than 60 turns, all ten people, Iterations 2nd to 6th).** Read: 6th Maya ch 1, 2, 3, 5, 27; Siti 1, 2, 4,
5, 6; Ken 1, 10, 16, 17; Lina 2, 3, 4, 7; Tomás 1, 11, 13, 16; Arjun 1, 5, 8, 16; Sofia 2, 11; Budi 1; Grace 1, 2, 5, 15;
Hana 1, 2, 3; 5th Lina 6, Sofia 11; 4th Maya 11, Ken 7; 3rd Maya 7; 2nd Arjun 1, Maya 10. Found and fixed in the read:
the check-in answer folded into the next morning (Maya ch 1); a frame said a day early (Maya ch 2); "Tea" met by "Any small
cue works" (Maya ch 3); "Today is about the habit part" after "Now: making it a habit" (Maya ch 3); "Good, then let's keep
it that way. Good. Keep it that way." (Siti ch 4); "How did your daughter's visit turn out?" "It was lovely having her
here." met by the next question (Ken ch 10); "on nights from today." and "sick." echoed in lower case (Lina ch 3, Sofia ch
11); "One rough night doesn't undo the trend" when nobody said so (Arjun ch 8); "A repeat of last time" beside "This one is
for the day after a bad one" (Maya ch 27); a 5-minute offer under a 3-minute card after a way back (Siti ch 2); "Hi Arjun"
after a conversation had started (2nd Arjun ch 1); "Still low" to a face scale for a stress goal (Tomás ch 1: now "Still
not great"); "against when you started", "No need for more", "Here's how many days you've done so far" over a check-ins
card. Each fixed in the bank or the post-pass, regenerated, gate and phrasebook re-run.

## Commits

- `18d618b` J435: words, turn rules, rendering, gate, phrasebook, skill, re-freeze, regenerated data.
- Merge of `origin/web_app` (J434 / U327) and this records commit.

## Open questions

- **A check-in that triggers the safety referral gets no word that night** (Maya ch 27, Siti ch 6, Sofia ch 11, Grace ch
  15, Ken ch 17): the referral comes the next morning at wake time, with its one bridge line when they wrote words. NN1
  allows nothing between the trigger and the referral, so no acknowledgement was added. Whether the referral should come
  right after the check-in is a safety-flow decision for the product owner and the clinical lead (O79), not a words change.
- **Practice names on the data cards** ("Helped most so far: Respiratory Awareness", the ranking rows): the person never
  heard those names (the chapter card says "Tonight · 5 min wind-down"). 22 of 60 rows are practices that were never a
  chapter's lead (tweaks), so there is no chapter to name them by; what to call them is a product decision.
- Lina's "Late workouts" card and a reminder during her night shift: unchanged, as in J429's open list.

## Related

J423 (natural coach turns and the gate), J427 (the skill), J429 (Phase A and B, N1–N28), J430 (the frozen engine), J431
and J432 (Iterations 5th and 6th), J434 (rule v3, merged before this).
