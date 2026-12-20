# J438 · The engine re-frozen: the naturalness gate on every seed (2026-12-20)

**Why.** J436 found that the gate held on the board's seed only; on other seeds older checks still fired (open item O83).
The lead decided, as head of product, that every seed an iteration shows or summarises must pass the gate. The product
owner's spot came back once more (6th, Maya ch 2): "Before one is earlier than usual. Nice." reads stilted; a person
writes "Earlier than usual, nice."

**What was measured first.** `audit/seeds.mjs` (new) rebuilds, seed by seed, the arm each iteration's file shows (its own
product as our rules are, checked equal to the committed file at seed "iter1") and runs the gate on it. Before any fix,
with the J436 gate: Iteration 1st 19 of 20 seeds failing, 2nd 19, 3rd 19, 4th 20 of 21, 5th 20, 6th 20 (1,300+ findings
over 35 checks; the largest: N32 133, N5 118, `ignored` 112, N33 108, N24 71, N16 63, `reuse` 59, N18 56, N30 37).
The full before log is in the request file `docs/requests/J438-5th-attempt-2.md`.

**What changed (no roll, rate of an outcome, threshold or rule).** Words, rendering and display timing only:

- Banks (`iteration1/coach.mjs`, `natural.mjs`, `reflect.mjs`, `voices.mjs`, `iteration3/voices3.mjs`,
  `iteration6/lifeview.mjs`): Hana's "Better? One of them …" (a question nobody answered) → "Better I think. …"; Siti's
  put-off "later ok" → "not now ok"; reflections for short add-ons, way-out messages and the 6th's answers; more ways to
  ask for missing data and to say "the last one went well"; the brain's mixed already-ok without "Glad you feel ok"; a
  dose-down to this chapter's own length said without the number twice; "while {gist} lasts" agreement; 21 lines that made
  the person's words the subject of a clause rewritten (N52).
- The composer's post-pass (`iteration1/simulate.mjs` `naturalize`): the referral bridge never says a question back as a
  statement and never parrots a whole message (it names what they asked, or their told words, without "but"); one memory a
  chapter counts lines the chapter already has (an event still on, the calendar's week); the day's second-chapter line
  survives a consent rewritten with their cue and goes after their word back; a paragraph sheds optional lines in a fixed
  order, and a bubble longer than the person's register sheds the same lines; the answer to a check-in that sat on a later
  entry moves next to it; close to sleep the answer lets them rest even when the timeline places it a little later than the
  estimate; the day's early chapter does not show a card the same evening after a low check-in or near sleep (display
  only; the brain's decision is unchanged); a late answer read in the morning opens the card's message (two bubbles, not
  three); no one-word reply to a message that hands over to a sheet or a card; a question already answered is not asked
  again in the same words; a person's sentence of three words or more is not sent twice word for word; an answer that
  drifted into their day is not stored as a cue; an event due a callback goes before an older cue.
- The latency and texture model (`iteration1/natural.mjs`, the composer): a quick tap can land in the same minute; a "no" or
  a put-off takes a beat longer than a yes; a split-prone person's first long message arrives split; a slip is only counted
  where one can happen.
- Display (`src/admin/data/simulation/timeline.ts`): the wait after an unanswered question is capped at the person's next
  bedtime after the chat starts (Lina's evening on shift was capped by the morning already gone); a split message never
  runs past bedtime, and a message that cannot be typed before bed is sent in the morning; an early chapter's evening also
  ends at the person's bedtime.

**The gate (`audit/naturalness.mjs`).** N52 (new, zero tolerance): fails 8–9 times per iteration on the board's seed before,
0 after. Measurement fixes, each written beside its check: a question in the words that triggered a referral is not
"ignored" (NN1 outranks T5); "launch week" is not a consent; for N5 a word the person wrote in the same chapter is a
reflection, common coach words (through, later, hard, down, tomorrow) and practice words (dim, breath, close, light …, for
the cap only) do not mark a callback, a slip is read through, the coach quoting the start of their words is a callback, two
facts sharing a word are one memory, and an answer the persona engine marks as an aside or a put-off is not a fact; a kept
habit or a plain "No." answering a yes/no question is not a vent (N10, N26 reads a note's opening words); "the evenings this
week" and their own words said back are not an evening word (N14); a retyped fix adds no words (N4); N24 is per person over
every run in the file.

**The proof (strip-and-compare).** `node docs/simulation/board/series-b/audit/strip-compare.mjs <the committed files before>
--paths`:

- Identical after stripping text and time (14 of 17 files): Iterations 1st, 2nd and 4th, the three variant files, learner,
  power, power3, power5, power6, trend, summary.
- Text-derived paths only: 3rd `iteration.safety.guarded` 1,323 → 1,327 (four more coach texts pass the diagnosis guard
  as entries); 5th and 6th `iteration.needsAcross.ui[reminder-same].priority` 1.15 → 1.05 and 0.55 → 0.45 (the reminders
  vary more on long journeys); 6th two `lifeView.rows` lines (the words of a told event's lines).
- Unchanged everywhere: plays, check-in values, answers taken or not, chip and change-sheet picks, swaps, outcomes, uplift,
  goal score, Brier, seed rows, verdict inputs, verdicts, power, cost, feature needs.

**After.** `audit/seeds.mjs --check`: 0 findings on every seed of 1st to 6th (20 or 21 seeds each, "iter1" included); every
rate check met on each iteration's cohort except N18 (preferred replies faster than a "no": both medians 2 minutes on the
cohort; it holds on the board's seed), reported in `COHORT_NOT_MET`, never loosened. `naturalness.mjs --check` on the
board's seed: 0. Phrasebook: 0 unreviewed, 0 banned said again (two J438 lines recorded as rewrite).
