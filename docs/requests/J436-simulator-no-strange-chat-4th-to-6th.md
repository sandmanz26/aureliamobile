# J436 · Simulation Board: no strange or senseless chat in Iterations 4th to 6th (a full read, 18 classes, gate N34–N51)

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner (the lead, as head of product, added the spot and two product decisions) |
| **Kind** | Code (words, turn-taking, display timing, gate, skill; outcome-identical) |
| **Journal** | J436 in `docs/WORK-JOURNAL.md` |
| **Update** | U329 (`e827509`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U329-e827509.patch` (code only, generated data JSON left out) |

## Original request

The product owner, in Indonesian (translated): "Make sure the natural answers to questions are in place from iteration 4
to 6. I don't want any chat that is strange or makes no sense. Remember the goal is a simulation as natural as possible,
so we know what to fix, and touching the MVP optimally." The fourth time they found strange chat; the gate had passed each
time.

The lead's own reading of the spot the product owner had screenshotted (Iteration 6th, Maya, chapter 2, at 375px):
"slept before one lol" → "Before one. Nice. Where do you hold it most, would you say?" and, in the same minute, the
chapter card and the offer (the question is never answered and nothing lets it go; "it" has no referent; "Before one.
Nice." parrots); then at 07:12 the next morning, after "Still hard, then. Get some rest.", a card "Helped most so far:
Respiratory Awareness, +1 on average over 2 check-ins (simulated)" (a catalogue name, and a cheerful number the morning
after a hard night). The lead decided, as head of product, that the phone shows plain practice names (catalogue name in
admin only) and asked for a rule, enforced by the gate, for data cards after a low check-in.

## Interpretation and assumptions

- "Natural answers to questions" covers both sides: a question the coach asks must get a chance to be answered, and an
  answer the person gives must be heard. Read with judgement, not only the checks: every class a normal reader would find
  odd, then a check for each that fails before and passes after.
- Words, turn-taking and display timing only. Every outcome must stay identical (strip-and-compare, as J429 Phase A and
  J435). A fix that would move an outcome was to be reported, not made; none did: the wait after a question left
  unanswered is a display time (`reply.wait`, its own roll key), not a roll the play rule reads.
- Safety (NN1): the referral's text, chip and moment are unchanged; what changed is that nothing (a data card) comes
  between the check-in that triggered it and the referral.
- The frozen iterations' runs get no new features; MVP gaps are inputs for the next iterations.

## What was done

1. **The read.** Every chapter of every person on the board's seed, Iteration 6th (572 turns, all ten people), read as a
   person would; Iterations 4th and 5th by the before/after diff and samples (Tomás 3–4, Ken 3–4, Lina 3–4, Sofia 3, Hana
   1); and three other seeds of the 6th's arm (`it6-002`, `it6-009`, `it6-017`; 231 turns: Maya 1–3, Hana 1–6, Budi 1–3
   in each, plus the spots the gate pointed at). Reading log below.
2. **Root causes and fixes** (18 classes, table below), in the coach's banks (`iteration1/coach.mjs`), the persona and
   talk banks (`iteration1/natural.mjs`), the natural layer's post-pass (`iteration1/simulate.mjs` `naturalize`), the
   timeline (`src/admin/data/simulation/timeline.ts`), the phone (`toThread.ts`, `src/sim/SimChatScreen.tsx`) and the
   types (`simulation.ts`).
3. **The gate** (`audit/naturalness.mjs`): N34–N51, zero tolerance, written from the read, run on the committed files with
   the renderer as it was (the before column, from a worktree of the previous commit), 0 after.
4. **The phrasebook** (`audit/phrasebook*.{mjs,json,md}`): card lines and practice labels now extracted too; 250 new
   templates read and accepted; 52 replaced lines reviewed "rewrite" (they may not return, N31); every earlier entry is
   kept in the ledger (J435 rebuilt it from "before" and "now" only, so a line added in J435 and gone since could have
   returned unread).
5. **The skill** (`.claude/skills/natural-conversation/SKILL.md`, `checklist.md`): N34–N51 in the gate table, 18 failure
   classes, two dated decisions, the reading sample widened (questions left unanswered, the day's second chapter, the
   morning after a low check-in).
6. **Engine re-frozen** (`prereg/ENGINE.json`, `engine.mjs`, `prereg/J436-refreeze.md`); every compared iteration
   regenerated; every generator `--check` byte-identical.

### The classes, before → after (verbatim, Iteration 6th unless noted)

| # | Class (check) | Root cause | Before → after |
| --- | --- | --- | --- |
| 1 | Hanging question (N34) | The persona's reply roll said "no reply"; the timeline stamped the next bubble at once, and nothing let the question go | Maya ch 2: 21:12 “… Where do you hold it most, would you say?” 21:12 [card] 21:13 “This one is about letting your body settle.” → 21:12 “Before one is earlier than usual. Nice. Where do you hold the tension most, would you say?” 21:28 [card] 21:29 “Fine to skip that one. This one is about letting your body settle. Tonight’s 5-minute wind-down is there whenever suits.” |
| 2 | Question with no referent (N35) | Short-register variants clipped to fragments or a bare “it” | “More the clock, or tomorrow?” → “Is it more the clock, or tomorrow’s worries?”; “Which could shift a little?” → “Which of these could you shift a little?”; “Your own phrase for it?” → “Got a phrase of your own for closing the day?” |
| 3 | Answer passed over (N36) | The chip echo bank has silent variants; a cue’s echo was moved past another question; an answer-back dropped what was told | Tomás ch 2: “Shoulders” → “More the clock, or tomorrow?” → “Shoulders, okay. Is it more the clock, or tomorrow’s worries?”; Sofia ch 3: “Wash up” → “What eats into it most …” → “Washing up, okay. What gets in the way of your reset most, if anything?”; 4th Hana ch 1: “Sunday evening, nobody in the kitchen, felt so far from home. Is it ok to do it lying in bed?” → “Yes, in bed is fine …” → “Yes, in bed is fine, whatever lets you settle. An empty kitchen on Sunday and home feeling far away. …” |
| 4 | Chapter line glued to their words (N37) | Subjectless revisit lines after a reflection | Maya ch 20: “A head that keeps listing things. A repeat of last time.” → “A head that keeps listing things. This one stays on familiar ground.” |
| 5 | Contradicted later (N38) | The busy-day preview ignored the answer to “busy, normal or calm” | Ken ch 9: “Calm” … “This one is for the busy days.” → “This one is the short, simple version, and it works on any kind of day.” |
| 6 | Their words in the coach’s mouth (N39) | A cue said back verbatim, unquoted | Ken ch 12: “Start with my coat and the door, then tonight’s 8-minute session?” → “Start with your coat and the door, …” |
| 7 | Catalogue name on a card (N40) | Card rows and lines carried the catalogue name | “Helped most so far: Respiratory Awareness, +1 …” → “What has helped most so far: noticing your breath, +1 on average over 2 check-ins (simulated).” |
| 8 | Card the morning after a low check-in; “helped most” on no help (N41) | The morning hold line ignored the night; the card line said “helped most” on ±0 or one check-in | Maya ch 2, 07:12: “One thing from your data, whenever you want it. Nothing to act on:” → “After a hard one, no need to look now. Something from your data, for later:”; Tomás ch 2: “Helped most so far: Breathing Techniques, ±0 …” → “Nothing has clearly helped yet: slow breathing, ±0 on average over 2 check-ins (simulated).” |
| 9 | Misread or nonsense from the brain (N42) | The brain’s “already ok” line placed after a backchannel; “not enough readings” meant a wearable’s | Maya ch 27: “ok” (to a card) → “Good to hear you feel ok. …” → “The last one went well, so we’ll keep going as we are.”; Maya ch 26: “Not enough readings to compare yet, so the plan carries on.” (19 check-ins) → “Your last check-in was a good one, so the plan stays as it is.” |
| 10 | Empty bubble (N43) | An entry whose words moved elsewhere (the “next” line and the answer to a check-in) stayed as a bubble | Maya ch 16, Arjun ch 7: a blank Aurelia bubble at 07:15 → gone |
| 11 | “Sleep well” at breakfast (N44) | The post-pass estimated the check-in time without the day’s first chapter; only the timeline knows when a late reply is answered | Grace ch 14, 07:21: “A dip, then. Sleep if you can.” → “A dip, then. Sorry.” |
| 12 | Asked twice (N45) | Tomás’s talk asked where he felt it, then the chapter’s chip question asked again | “Where do you feel it now?” “Jaw, as always.” “The jaw again. Where do you feel it?” → “Did you get a break after it?” “No. Straight into the next call.” “Straight into the next one, no break. Where do you feel the tension?” |
| 13 | Curriculum after bad news (N46) | The stage line was merged into the first question regardless of the news told | Seed it6-009, Hana ch 3: “Your grandma in hospital, and you so far away. …” “From here, we work on making this a habit. What small thing …” → the stage line waits |
| 14 | Two “tonight’s” in one evening (N47) | The plan puts two chapters on one day; nothing said so | Maya ch 9 (18:43 and 21:56) → “Another one today, if you want it. …” |
| 15 | A card before the safety referral (N48, NN1) | The morning card was kept between the check-in and the referral | 2nd Maya ch 29, 07:15: [card] then “Your check-ins have stayed low …” → the referral first, no card |
| 16 | Parrot (N49) | Good news written first answered with only their words | “slept before one lol” → “Before one. Nice.” → “Before one is earlier than usual. Nice.” |
| 17 | Says the opposite (N50) | The revisit line (a repeated part of the plan) said “the same practice”, untrue after a swap | Maya ch 7–8: 07:15 “… we’ll switch the approach, same length.” 18:25 “Same practice as last time.” → “We’re staying on this part of the plan a little longer.” |
| 18 | Notation or a metric on a card (N51) | Card lines in chart notation; a brain insight naming HRV | “7 check-ins; first 4→6, latest 4→4 (0–10, simulated).” → “7 check-ins so far: the first went from 4 to 6, the latest stayed at 4 (0 to 10, simulated).”; “HRV under your usual” → “Your body looks less rested than usual today, going by your readings.” |

Also fixed in the read without a check of their own (each enforced by the phrasebook, N31): “This one is for the morning
after.” said the evening before (now “This one is about looking back on a rough night, calmly.”), “Your habit stage so far”
(an internal stage name), “fewer words is an option on the change sheet” (product jargon), Ken’s “Went to the club after
all.” (a doubt he never told), “One off day is just one.” said to a sleep person (now “night”), “Morning light” met with
nothing (now “Morning light, good, that one is for the daytime.”), and the time shown on the bubble after a wait.

### Product decisions (the lead, as head of product)

- **Plain practice names.** The phone never shows a catalogue name. `coach.mjs` `PLAIN_NAME` holds a plain label for every
  practice any committed run can put on a card: the 45 that led a chapter on the board, the 80 more of Iteration 4th's
  first-attempt wider pool and the 26 the learner test plants (152, written one by one from the catalogue’s description,
  reviewed in the phrasebook, side “name”; none equal to a catalogue name). Card rows carry `plain` beside `name`; the
  phone shows `plain`, the admin detail keeps `name`. A row with no label makes the generator throw, so a new practice
  cannot reach the phone under its catalogue name.
- **The morning after a low check-in.** After a check-in that went down, or stayed in the bottom two bands, a data card said
  later (the next morning) opens with a word about it (“Sorry the last one didn’t lift. For later, nothing to act on:”);
  a card never says a practice “helped most” on ±0 or less (“Nothing has clearly helped yet: …”) or on one check-in (“Too
  early to say what helps: …”); in a referral chapter no card comes before the referral. Enforced by N41 and N48.

## Files and pages touched

- `docs/simulation/board/series-b/iteration1/coach.mjs`, `natural.mjs`, `simulate.mjs`; every `iteration*/sim.json`;
  `src/admin/data/simulation/seriesB-iteration1..6.json`.
- `src/admin/data/simulation/timeline.ts` (wait after silence), `toThread.ts` (time on the bubble after a wait; sleep words
  in the morning), `simulation.ts` (types), `src/sim/SimChatScreen.tsx` (plain row labels).
- `docs/simulation/board/series-b/audit/naturalness.mjs` (N34–N51), `strip-compare.mjs` (drops `reply.wait`),
  `phrasebook.mjs`, `phrasebook-review.mjs`, `phrasebook.json`, `phrasebook.md`, `phrasebook-extract.json`.
- `docs/simulation/board/series-b/prereg/engine.mjs`, `ENGINE.json`, `J436-refreeze.md` (new).
- `.claude/skills/natural-conversation/SKILL.md`, `checklist.md`.
- Page: Admin → Wellness model → Simulation Board (`/admin/simulation`), the phone.

## Staging location

Admin → Wellness model → Simulation Board, staging only (`RELEASES.simulationBoard`). Not on production.

## Goal, baseline and "done when"

Goal: no exchange in Iterations 4th to 6th that a normal reader finds strange or senseless, and a gate that fails on each
class found. Baseline: the before column below. Done when: every N34–N51 at 0 on 1st to 6th (and on the three spot-check
seeds), J423's 15 checks and N1–N33 as before, the phrasebook at 0 unreviewed and 0 banned, every outcome identical, 150+
turns read and logged, screenshots before and after.

## Results and numbers

All simulated (10 made-up people, seeded rolls).

**Gate, before → after** (before: the committed files with the renderer of the previous commit; after: 0 everywhere).

| Check | 1st | 2nd | 3rd | 4th | 5th | 6th | Seeds it6-002 / 009 / 017 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| N34 hanging question | 34 | 34 | 28 | 28 | 35 | 39 | 41 / 40 / 37 |
| N35 unanchored question | 46 | 46 | 45 | 45 | 55 | 54 | 50 / 64 / 39 |
| N36 answer passed over | 18 | 18 | 18 | 18 | 21 | 21 | 13 / 21 / 13 |
| N37 glued chapter line | 9 | 9 | 11 | 11 | 12 | 10 | 5 / 5 / 3 |
| N38 contradicted later | 2 | 2 | 2 | 2 | 3 | 3 | 3 / 2 / 2 |
| N39 “my” in the coach’s mouth | 1 | 1 | 1 | 1 | 1 | 1 | 0 / 0 / 0 |
| N40 catalogue names on cards | 28 | 28 | 55 | 72 | 78 | 78 | 48 / 53 / 53 |
| N41 card after a low check-in | 9 | 14 | 16 | 12 | 11 | 11 | 12 / 14 / 15 |
| N42 misread / nonsense | 1 | 1 | 5 | 5 | 5 | 5 | 5 / 1 / 2 |
| N43 empty bubble | 0 | 0 | 2 | 2 | 2 | 2 | 2 / 2 / 3 |
| N44 sleep words in the morning | 0 | 0 | 0 | 0 | 1 | 1 | 1 / 1 / 0 |
| N45 asked twice | 1 | 1 | 1 | 1 | 1 | 1 | 0 / 0 / 0 |
| N46 curriculum after hard news | 0 | 0 | 0 | 0 | 0 | 0 | 1 / 1 / 2 |
| N47 second chapter not said | 13 | 13 | 12 | 12 | 17 | 17 | 15 / 14 / 8 |
| N48 card before the referral | 0 | 2 | 0 | 0 | 0 | 0 | 2 / 0 / 1 |
| N49 parrot | 5 | 5 | 5 | 5 | 5 | 5 | 6 / 1 / 6 |
| N50 says the opposite | 0 | 0 | 0 | 2 | 2 | 2 | 1 / 0 / 0 |
| N51 notation on a card | 13 | 13 | 13 | 13 | 15 | 15 | 13 / 11 / 8 |

J423's 15 checks: 0 → 0 on 1st to 6th. N1–N33: pass as before (N20, N21, N25 `NOT_MET`, unchanged); N1 0.088–0.135 →
0.097–0.145, N2 0.547–0.582 → 0.545–0.584, N3 0.938–0.953 → 0.939–0.953, N12 1.125–1.152 → 1.123–1.149, N16 0.223–0.237 →
0.226–0.243, N28 0.070–0.086 → unchanged.

**Phrasebook:** 1,504 templates in the ledger (1,266 keep, 237 rewrite, 1 delete); 1,118 on the phone now (733 coach
sentences, 291 person bubbles, 31 reminders, 27 card titles and lines, 36 practice labels shown) plus the 152 practice
labels; 0 unreviewed, 0 banned said again.

**Outcomes identical** (`prereg/J436-refreeze.md`): strip-and-compare identical on 14 of 15 files; Iteration 3rd's
`safety.guarded` 1,327 → 1,323 (the two empty entries N43 removed counted for 4 guarded texts). Plays, check-ins,
answers, picks, swaps, outcomes, uplift, goal score, Brier, verdicts, power, cost, feature and UI needs: unchanged.

### MVP coverage in Iterations 4th to 6th (board seed; verdict measures over 20 seeds)

The MVP: the seven approved What's next features (A99) and the Feature review v2 top seven (real first chapter,
onboarding, reminder, Plus offer, player, chapter card and check-in, safety screen). Counts are 4th / 5th / 6th.

| MVP feature | Exercised in the chat? | How often | How naturally (after J436) | Effect measured in the outcomes? |
| --- | --- | --- | --- | --- |
| First chapter in three minutes (and the real first chapter) | Yes: a 3-minute chapter 1 offered to all 10 after the plan card | 10 / 10 / 10 offered; 8 / 9 / 9 played | Optional first question, then the offer after a wait if unanswered | Partly: chapter 1 played and the end outcome; the time from first message to first chapter is not measured |
| Onboarding | Only as its result: the opener quotes what they said in onboarding | 10 / 10 / 10 | Natural (their own words) | No: onboarding itself is not simulated |
| Safety screen and route to care | The check-in referral (falling check-ins) with Get help now; no crisis brief | 4 / 5 / 5 referrals | Referral verbatim; one bridge line; nothing between (N48) | Yes: “care” is an end outcome and safety pauses guard the verdict (count, O81) |
| A StateFlip for every brief (plans beyond sleep) | Yes: sleep, stress, anxiety and low mood plans | 10 / 10 / 10 | Plan card in plain words | Yes: StateFlip end outcome (2 / 2 / 2 on the board seed) |
| Proactive chat | Partly: insight, weekly and data cards, the brain’s “already ok”, talk threads; no opener that picks the chapter from readings | cards 71 / 75 / 74; talk turns 72 / 74 / 74 | Cards plain, with a word first after a low night (N41) | Only under assumption A-card (2nd’s variant); not in 4th to 6th’s verdict |
| A check-in that steers | Yes: after every played chapter; swap, dose-down, keep | check-ins 100 / 114 / 114 (answered 83 / 90 / 90); swaps 7 / 7 / 7 | Asked plainly; answered warmly; “we’ll switch the approach” no longer contradicted (N50) | Yes: mood per person decides the verdict (rule v2; rule v3 from 7th adds retention) |
| Flexible pacing and a reminder | Reminders yes (and the 5th’s way back, the 6th’s shorter chapters while an event is on); pace modes no | reminders 37 / 34 / 34; way backs 0 / 9 / 9; event chapters 0 / 0 / 4 | Reminders varied (N28); Lina’s still land in her night shift (open) | Retention (chapters played) measured; pace modes not simulated |
| Monthly recap | No (weekly cards only) | weekly 17 / 17 / 16 | — | No |
| Plus offer | No | 0 | — | No (cost is chapter builds only) |
| Player | Yes: “Played …” notices; no in-player experience | played 105 / 120 / 120 chapters | — | Yes: chapters played |
| Chapter card and change sheet | Yes: the chapter card on every offer; Apply / Review changes | sheets 22 / 26 / 25, picked 13 / 15 / 15 | The answer to “which could shift” is now said back; the sheet offers sound changes, not the day change they named (gap) | Picks feed the next chapter’s build; no effect on mood is modelled for a pick |

**Gaps, as inputs for 5th attempt 2 and the 7th and 8th** (not added to the frozen runs):

1. Monthly recap, the Plus offer and pace modes (standard, short track, carer, shift) are not in the simulated chat at
   all; a pace mode is the obvious fix for Lina (reminders and plays inside her night shift).
2. Proactive chat that opens with the chapter the readings point to is not simulated; the cards are.
3. The crisis screen of a brief (onboarding route to care) is never exercised: no persona writes a crisis brief.
4. The “which could shift a little” answer (morning light, caffeine, movement) has no effect anywhere: the change sheet
   offers only sound and voice changes. Either the sheet offers day changes, or the question goes.
5. First chapter “in three minutes” has no time measure; the board shows minutes between messages but no metric.
6. Change-sheet picks and cards have no modelled effect on mood (only A-card in the 2nd’s variant).
7. Two chapters on one day are planned for some people (12–17 a run); whether the plan should do that is a product
   question (the chat now says so).
8. The gate is enforced on the board’s seed only. On the three other seeds the new checks are 0 after, but J423’s `time`,
   `reuse`, `title` and `ignored`, and N5, N32, N33 still fire on some (they did before too); a 7th should run the gate on
   every seed it shows or summarises.

## Verification

- `npm run typecheck`, `npm run lint`: pass. `npx vitest run --maxWorkers=2` after the merge with J437: 223 files, 1,577
  passed, 1 skipped (with the two new `toThread.test.ts` tests: the wait and its time label; sleep words in the morning). `npm run build`: passes.
- Byte-identical `--check`: Iterations 1st to 6th, `power/power.mjs`, `power/learner.mjs`, `power/power3.mjs`,
  `iteration5/power.mjs`, `iteration6/power.mjs`; `prereg/engine.mjs --check`; `assumptions/registry.mjs --check`.
- `audit/audit.mjs --check`: 231 of 231. `naturalness.mjs --check`: 0. `phrasebook.mjs --check`: 0 unreviewed, 0 banned.
- Page probe: 256 / 256 before the merge with J437, 286 / 286 after it (J437 added 30).
- Strip-and-compare as above.
- Screenshots (Playwright, real board, before = a worktree of the previous commit, after = this one; 375 and 1440, 17
  spots each, 68 files, no horizontal overflow at 375): `scratchpad/natural3/shots/{before,after}-{375,1440}-it{N}-{person}-ch{N}.png`
  for 6th Maya ch 2, 7, 8, 9, 16, 20, 27; Tomás ch 2; Ken ch 9, 12; Grace ch 14; Siti ch 2; Lina ch 2; Arjun ch 7; 2nd Maya
  ch 29; 5th Sofia ch 3; 4th Hana ch 1.

### Reading log (the 30-turn read, many times over)

| Person | Read (Iteration 6th, board seed) | Turns | What was found (class #) |
| --- | --- | ---: | --- |
| Maya | ch 1–27, every turn | 130 | 1 (ch 2, 5, 13, 25, 26, 27), 2 (ch 2, 9, 11, 15, 25, 27), 4 (ch 17, 18, 20, 24), 8 (ch 2, 7), 9 (ch 26, 27), 10 (ch 16), 14 (ch 9, 11, 14, 21), 16 (ch 2), 17 (ch 7–8), 18 (ch 9, 14); “for the morning after” (ch 7, 9); “Bigger picture” said twice (ch 9) |
| Tomás | ch 1–14 every turn, the rest by diff | 71 | 1 (ch 10, 11, 13), 2 (ch 2, 4, 7, 9, 12), 3 (ch 2, 7, 9), 8 (ch 2, 6: ±0 “helped most”), 12 (ch 2), 14 (ch 14); “Understood.” after sympathy (left: a persona backchannel, noted) |
| Siti | ch 1–6 | 27 | 1 (ch 1, 2, 3, 6), 2 (ch 2, 4, 5), 3 (ch 2), 8 (ch 2) |
| Ken | ch 1–17 | 91 | 1 (ch 1, 2, 4, 13), 5 (ch 9), 6 (ch 12), 9 (ch 10, 11: “Very well.” → “Glad you feel ok”), 4 (ch 12, 15, 16), 14 (ch 9, 14); “after all” (ch 2); the visit said in two chapters the same day (left: the 6th’s own treatment) |
| Lina | ch 1–9 | 35 | 1 (ch 2, 5, 6, 7, 8), 2 (ch 2, 7), 3 (ch 2), 18 (HRV), 14 (ch 9); chat and play inside her night shift (open) |
| Arjun | ch 1–16 | 88 | 1 (ch 2, 3, 7, 14, 16), 3 (ch 8, 10), 5 (ch 11), 10 (ch 7), “One off day” to a sleep person (ch 15) |
| Sofia | ch 1–11 | 54 | 1 (ch 1, 5, 11), 2 (ch 2, 3, 5, 9, 11), 3 (ch 3: the cue said back after the next answer), 8 (ch 6), 4 (ch 7) |
| Budi | ch 1 (journey ends day 4) | 3 | 1 |
| Grace | ch 1–15 | 54 | 1 (ch 2, 3, 5, 7, 9, 10, 14), 2 (ch 4, 11, 13), 5 (ch 12), 11 (ch 14), 14 (ch 2, 4, 7, 10, 14) |
| Hana | ch 1–3 | 19 | 3 (ch 1: lonely Sunday not said back) |
| Seeds it6-002, 009, 017 | Maya 1–3, Hana 1–6, Budi 1–3 each, and every spot the gate named | 231 | 13 (009 Hana ch 3: grandma in hospital, then a stage line), “the change sheet” (002 Budi ch 1), 15 (002) |
| 4th, 5th | Tomás 3–4, Ken 3–4, Lina 3–4 (4th), Sofia 3 (5th), Hana 1 (4th), and the before/after diff of every line | — | the same classes; nothing new |

After the fixes the same chapters were read again (the before/after diff of every line of 4th to 6th) and three new
problems found in that read were fixed before the records: “That can wait. … can wait till you’re ready.” (the let-go bank
lost that line), “Morning light, good, something to try in the daytime. Something gentle to try …” (reworded), and the
wait not visible on the phone (the bubble after a wait now shows its time).

## Commits

- `e827509` J436: words, turn rules, display timing, gate N34–N51, phrasebook, skill, re-freeze, regenerated data.
- Merge of `origin/web_app` (J437 / U330) and the records commit.

## Open questions

- **O83 (journal Open items): the gate on every seed, and Lina's night shift.** The gate is enforced on the board's seed
  only; other seeds still trip older checks (gap 8). Her reminders come at 21:00, inside her shift, and a chapter played on the reminder's day is
  stamped then (Day 14 21:01); her day's early chapter is chatted at 06:42, still on shift. A pace mode for shift
  workers (an MVP feature not simulated) is the fix; moving her stamps across midnight would change the day a played
  chapter shows. Left as it was (J429's open list).
- **The day's second chapter** is planned by the plan (two on one day, 12–17 a run). The chat now says “Another one today”;
  whether the plan should do it is a product question.
- **The 6th's life event said in two chapters on the same day** (Ken ch 8 and 9: “Hope your daughter’s visit is going
  well.”, “Enjoy your daughter’s visit.”) is the 6th's own pre-registered treatment (one while-on line a chapter); left.
- **A swap notice alone at dawn** (“The last two haven’t moved much, so we’ll switch the approach, same length.” at
  06:30) reads as an app notice; kept.
- **The gate on other seeds** (gap 8 above).
- From J435 and still open: a check-in that triggers the referral gets no word that night (O79, clinical lead).

## Related

J435 (the phrasebook and N29–N33), J429 (Phase A and B), J423 (the composer and the gate), J427 (the skill), J432 (6th),
J431 (5th), J430 (the frozen engine), J437 (the progress summary, merged before this).
