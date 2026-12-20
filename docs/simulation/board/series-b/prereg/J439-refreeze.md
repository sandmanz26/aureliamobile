# J439 · The engine re-frozen before Iteration 7th: the notes the read of 5th attempt 2 left, and N18 (2026-12-20)

**Why.** The product owner asked for Iteration 7th (and on to 10th). The lead asked for a step 0 first: fix, outcome-identically,
the notes the J438 read left for "the next words pass", and find out whether N18 (people answer "yes" faster than "no"),
not met on the cohort of 1st, 2nd and 4th, was a rendering bug or a real property, without loosening the check.

**What was found first (the gate, on the committed files before any fix).** Three new or widened checks were written from the
notes and run on the files before the fix (the baseline):

| Check | What it reads | Before, board seed (1st, 2nd, 3rd, 4th, 5th, 6th, 5th·2) |
| --- | --- | --- |
| N36 widened | a chip answer followed by a plain statement with no word back (Grace: “Jaw” → “Sitting is fine for this one.”) | 7, 7, 7, 7, 8, 7, 9 |
| N53 (new) | a plan change sent alone the next morning (“The last two haven’t moved much, so we’ll switch the approach, same length.” at 07:00) | 2, 2, 5, 4, 5, 5, 7 |
| N54 (new) | a chapter called by a time of day that has passed when it is shown (“this morning’s 7-minute rest” at 21:42; Ken's “This afternoon’s 8-minute session” at 18:05, after a wait) | 1, 1, 1, 1, 1, 1, 1 (as first written, 3 each: “this morning” said back in the evening about the morning gone is fine, so the check reads the possessive only) |

The fourth note (Tomás, back from a client trip: “Away for a client.” then “After a rough day, what do you do now?”) is a
wording that presumed the day; no general check reads presumption, so the old lines are recorded as rewrites in the
phrasebook (N31: they may never return).

**N18, the finding.** On Iteration 1st's cohort, 112 of the 198 replies the gate reads as a "no" were check-in notes that open
with one ("no change really", "meh", "not really", "no. straight into bed"). The engine timed every check-in as a quick tap
(`pref: true`), whatever its note said, so these "no"s arrived at the speed of a yes and both medians were 2 minutes. A
rendering defect, not a property of people: the skill (§4.5) says a no takes a beat. Fixed in the engine with the gate's own
reading (`natural.mjs` `NO_START`, used for check-in notes and typed replies). After: preferred 2 minutes, dispreferred 6
to 10 minutes on every cohort (1st 2 vs 6, 2nd 2 vs 6, 3rd 2 vs 8, 4th 2 vs 7, 5th 2 vs 8, 6th 2 vs 10, 5th·2 2 vs 9); the
check is unchanged and `COHORT_NOT_MET` is empty.

**What changed (no roll, rate of an outcome, threshold or rule).** Words, rendering and display timing only:

- `iteration1/coach.mjs`: the 086 question asked of any such day (“After a rough day, what do you tend to do?”, “What do you
  usually do after a rough day?”); Lina's chapter is “today’s” at any hour (it was always “this morning’s”); `CARRY`, the
  plan change said with the next offer (“This one tries a different approach.”, “This one’s shorter, so it fits more
  easily.”; not “same length”, which the read found untrue when the plan's next chapter is lighter or longer).
- `iteration1/simulate.mjs` (`naturalize`): a swap or a shorter chapter is carried to the next chapter's offer, after any word
  back and the day's second-chapter line, and said only when it really happened (another lead; fewer minutes); the paragraph
  trimmer drops it last of the optional lines, and never mistakes the day's second-chapter line for a word back; a chip answer
  followed by a statement gets its word back (“The jaw, then.”); check-in notes and typed replies that open with a no take the
  dispreferred beat.
- `iteration1/natural.mjs`: `NO_START`.
- Display, board code: `simulation.ts` `thread` does not show a carried plan change as a morning message (its words stay in the
  steer for the admin's detail); `toThread.ts` `hourText` turns a chapter named by a time of day that has passed into
  “today’s” when the message is shown (as the sleep words are fitted there).

**The gate.** N53 and N54 added (zero tolerance); N36 widened (a statement after a chip answer, the answer's first word in the
first sentence counting as a word back for that case only); N50 reads the plan change where it is now said. After: 0 on every
seed of 1st to 6th and 5th attempt 2 (`seeds.mjs --check`), the board's seeds 0 (`naturalness.mjs --check`).

**The proof (strip-and-compare).** `node docs/simulation/board/series-b/audit/strip-compare.mjs <the committed files before>
--paths`: identical after stripping text and time on 17 of 18 files (1st to 6th, the three variant files, learner, power,
power3, power31, power5, power6, trend, summary). 5th attempt 2: display measures only, counted from the board's own thread
and timeline (`iteration.shown`): coach bubbles 646.3 → 637.45 (control), 681.4 → 671.85 (5th), 696.15 → 686.3 (attempt 2)
a seed (a plan change is no longer a bubble of its own), and time to the first chapter 131.725 → 132.225 minutes (a "no"
before the first chapter takes its beat). Unchanged everywhere: plays, check-in values, answers taken or not, chip and
change-sheet picks, swaps, outcomes, uplift, goal score, Brier, seed rows, verdict inputs, verdicts, power, cost, feature
needs. Generators' `--check`: 1st to 6th and 5th attempt 2 byte-identical on a second run; power, power3, learner, power5 and
power6 `--check` identical.

**Phrasebook.** New lines read and accepted (“The same, then.”, “The {said}, then.”, the 086 question in two forms, four
ways to say the plan change); the four old 086 lines and a first “…, same length.” wording of the plan change (untrue before
a lighter chapter: Tomás ch 7, “same length” then “lighter 4-minute one”) recorded as rewrites.

## Second pass, the same day: the gate on every seed of the 7th (201 seeds)

**Why.** The 7th's attempt 1 shows and summarises 201 seeds (iter1, 100 discovery, 100 confirmation). Linted seed by seed
before any fix (after its run, its outcomes already fixed): 28 of 201 seeds failing (N11 9, N5 10, N30 4, N36 3, `ignored`
1, `bubbles` 1, N33 1, N52 1). Fixed at the root, words, rendering and display timing only; every outcome identical
(strip-compare below), the engine re-frozen again (`ENGINE.json`).

| Finding (example) | Cause | Fix |
| --- | --- | --- |
| N11: “About the same, then.” as the bridge before a referral (Ken: “About the same. I had the television on but was not really watching.”) | the bridge said back a sentence with nothing in it | the first told sentence that says something (its first clause when long: “You had the television on, then.”), else what they asked about, a question typed without a question mark included (“so so. can it be shorter” → “You asked about a shorter one.”), else their filler as before (“Meh, then.”) |
| N11: “Not sure, then.” after “Not srue” | the gate read a slip (“srue”) as a word to say back | measurement: a slip is read through (`untypo`), so there is nothing to say back |
| N5: two callbacks in one chapter (“A look back at your week” read as “My friend back home …”; “what do you notice first” as “at short notice”; “No need to answer that” as “the right answer”; a teacher's “How was school?”) | the coach's own words counted as memories | measurement, for the cap only: `back`, `notice`, `answer`, `school` join the common coach words |
| N5: a cue “tae”, fixed in the next bubble as “*tea”, never called back | the gate remembered the slip, the coach the fix | measurement: a fixed slip is remembered as fixed |
| N5: “ikd walk” remembered as a cue | the engine reads “idk …” as a put-off; the gate did not read the slip | measurement: `idk` among the slips read through |
| N5: a told event (Lina's rota change) never called back in a journey that ended three chapters later | an event still on was called back only three chapters after | engine: from two chapters after |
| N30: a check-in at 23:13 answered at 05:50 | the answer was folded into the morning card when the engine estimated the reply after bedtime, though the timeline placed it before | engine: the answer always keeps its own bubble right after the check-in (the plan change it made room for is now said with the next offer) |
| `bubbles`: the answer, the goal-reached news and its question in one morning turn | three messages after a reply read in the morning | the goal-reached news is said with its question (“Your check-ins say you’ve made the shift you came for. These skills are yours now. From here, keep a light version, or start a new goal?”), one message |
| N33: “Your calendar looks full this week (…)” twice in one message | two calendar events, one line each | one line naming both |
| N36: a story with a question inside answered only to the question (“Not silly at all.”) | the reflection looked at its parts only | the whole line's reflection after the answer |
| N36: “took me a while to think of that” → “Worth the wait.” | a reflection with none of their words | “Took a while, and worth it.” |
| `ignored`: “Can I skip this one?” → a preview, then “Sure, skipping is fine.” | the preview went before the answer | a bubble that answers their question does not carry the preview |
| N52: “Hotel bed is weird, then.” | a short clause said back with “, then.” | a reaction with their words as a fragment: “Weird, the hotel bed.” |
| N14 (on the way): “Jaw was tight all evening, then.” to Tomás | their own words, but the gate's stop list hid “evening” | measurement: the daypart word is read in their raw words too |

**Proof.** strip-compare against the files before step 0 (and the 7th's first committed run): identical on 19 of 21 files;
5th attempt 2's display measures only (coach bubbles 646.3 → 634.1 control, 681.4 → 667.9 5th, 696.15 → 682.1 attempt 2 a
seed; time to the first chapter 131.725 → 132.225); the trend file gains the 7th's step (the six earlier steps identical).
`seeds.mjs --check`: 0 on every seed of 1st to 6th, 5th attempt 2 and the 7th's attempt 1 (201 seeds); N18 met on every
cohort.
