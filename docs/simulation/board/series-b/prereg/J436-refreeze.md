# J436 · The engine re-frozen for words, turn-taking and display timing only (2026-12-20)

**Why.** The product owner, a fourth time (Indonesian, translated): "Make sure the natural answers to questions are in
place from iteration 4 to 6. I don't want any chat that is strange or makes no sense." The lead pointed at the same spot
as J435 (Iteration 6th, Maya, chapter 2): "slept before one lol" → "Before one. Nice. Where do you hold it most, would
you say?" and the chapter card and the offer in the same minute (the question never gets an answer and nothing lets it
go; "it" has no referent; "Before one. Nice." parrots), then at 07:12 the next morning, after "Still hard, then. Get some
rest.", a card "Helped most so far: Respiratory Awareness, +1 on average". A full read of Iterations 4th to 6th (every
chapter of every person on the board's seed) and three other seeds found 18 classes of strange or senseless exchange the
gate let through. Each is fixed at its root and has a gate check (N34–N51) that fails on the files before and passes
after; the request file has the list.

**What changed (no roll, rate, threshold or rule).**

- Coach words (`iteration1/coach.mjs`): questions that name what they are about (N35); a repeat line that names its
  subject and is true after a swap (`REVISIT`, N37, N50); the brain's "already ok" in plain words (`OK_SAID`,
  `OK_NEUTRAL`, N42); a morning hold line after a low check-in (`HOLD_LOW`, N41); a let-go after an unanswered question
  (`LETGO`, N34); the day's second chapter (`SECOND`, N47); the busy-day preview after "Calm" or "Normal"
  (`CALM_PREVIEW`, N38); a word back to every short answer before a new question (`CHIP_ECHO_SAY`, N36); plain practice
  labels (`PLAIN_NAME`, 152 practices) and an honest card line (`helpedLineNat`, N40, N41); card lines in words
  (`plainCardLine`, N51); a cue said back in the coach's voice (`toYou`, N39); "the morning after" previews with a
  referent; "habit stage" and "the change sheet" in plain words.
- Persona and talk words (`iteration1/natural.mjs`): good news written first is answered with a reaction that adds
  something (`UPDATE`, N49); Tomás's talk no longer asks where he feels it before the chapter asks it (N45); Ken's "after
  all" (a doubt he never told) is gone.
- The natural layer's post-pass (`iteration1/simulate.mjs` `naturalize`): an entry left with no words is removed (N43);
  a curriculum line waits after hard news (N46); in a referral chapter no card is shown before the referral (N48,
  NN1); a short answer gets a word back before a new question, a card or the change sheet (N36); the coach waits after a
  question left unanswered (`reply.wait`, 12–30 minutes, its own roll key `|nxwait`, display only) and the next bubble
  lets it go (N34); the day's second chapter says it is another one (N47); the check-in clock knows the day's first
  chapter and the wait (near-sleep words); cards carry each practice's plain label beside the catalogue name.
- Display (`src/admin/data/simulation/timeline.ts`, frozen file): a silent step after a question advances the clock by
  its `wait`, never later than ten minutes before bed. Not engine files: `toThread.ts` shows the time on the bubble after a
  wait, and drops sleep words from a message read in the first four hours of the person's day (N44);
  `SimChatScreen.tsx` shows a row's plain label.

**What is frozen.** `ENGINE.json` keeps `frozen: 37ddcf2` and records this re-freeze in `refrozen` after J435. Every
compared iteration (1st to 6th, both arms, the variants) was regenerated on the re-frozen files; every generator's
`--check` is byte-identical afterwards, and the power, learner, rule v3, 5th and 6th power checks are byte-identical
without being regenerated (no text in them).

**The proof (strip-and-compare, as J429 Phase A and J435).** `node docs/simulation/board/series-b/audit/strip-compare.mjs
<the committed files before> --paths`, against copies taken before any change. `strip-compare.mjs` now also drops
`reply.wait` (a time, like `lat`); nothing else in it changed.

- **Identical after stripping text and time (14 of 15 files):** Iterations 1st, 2nd, 4th, 5th and 6th, the three variant
  files, `seriesB-learner.json`, `seriesB-power.json`, `-power3.json`, `-power5.json`, `-power6.json`,
  `seriesB-trend.json`.
- **Iteration 3rd: one text-derived path:** `iteration.safety.guarded` 1,327 → 1,323. The 3rd's generator counts every
  coach text it passes through the diagnosis guard (an entry's text and its card's title count one each); the two empty
  entries N43 removed counted for 4 of them.
- **Unchanged everywhere:** plays, check-in values, answers taken or not, chip and change-sheet picks, swaps, outcomes,
  uplift, goal score, Brier, seed rows, verdict inputs, verdicts, power, cost, the feature and UI needs.

Expected direction, stated as found (the change is words, turn-taking and display timing, not pre-registered as moving
numbers): no outcome may move; none did. The only text-derived number that moved is the guarded-text count, by the
removed empty bubbles.
