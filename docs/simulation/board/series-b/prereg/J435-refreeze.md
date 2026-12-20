# J435 · The engine re-frozen for words and rendering only (2026-12-20)

**Why.** The product owner found a third unnatural conversation on the Simulation Board after the naturalness gate had
passed (Maya, chapter 2, Iteration 6th: "How has that left you, against before?", "low → low" in her bubble, "Unchanged.
Okay." at 23:28, and "Let the mattress and pillow hold you" sent the evening before the chapter played). The fix changes
the coach's words (`iteration1/coach.mjs`, `reflect.mjs`), a few persona words (`iteration3/voices3.mjs`: Sofia's "sick"
→ "sick today"), the natural layer's post-pass (`iteration1/simulate.mjs`: the answer to a check-in in its own bubble, a
near-sleep version, no paragraphs, the cue said back once, no "One rough night…" unless they said so, the greeting before
a first conversation), and how the phone renders a tapped check-in (`src/admin/data/simulation/toThread.ts`, not an
engine file). It changes no roll, no rate, no threshold and no rule.

**What is frozen.** `ENGINE.json` keeps `frozen: 37ddcf2` (the outcome engine) and records this re-freeze in
`refrozen`. Every compared iteration (1st to 6th, both arms, the variants, the power checks, the learner test) was
regenerated on the re-frozen files; every generator's `--check` is byte-identical afterwards.

**The proof (strip-and-compare, as J429 Phase A).** `node docs/simulation/board/series-b/audit/strip-compare.mjs <the
committed files before> --paths` against copies taken before any change:

- **Identical after stripping text and time (10 files):** `seriesB-iteration1.json`, `-iteration2.json`, the three variant
  files, `seriesB-learner.json`, `seriesB-power.json`, `-power5.json`, `-power6.json`, `seriesB-trend.json`. The power
  and learner files are byte-identical (no text in them; their generators' `--check` pass).
- **Iterations 3rd to 6th: every differing path is text-derived**, listed in full:
  - `iteration.safety.guarded` 1,303 → 1,327 (3rd only): how many coach texts the run passed through the diagnosis
    guard; the answer to a check-in is now its own bubble, so there are more texts to guard.
  - `iteration.needsAcross.ui` (4th, 5th, 6th): the UI-needs detectors read the words. "Check-in questions that a
    before-and-now scale cannot answer" disappears (seen in 18–19 seeds → 0: every check-in is now a plain "how do you
    feel" question); "The same reminder line, again and again" falls (18 → 10, 19 → 9, 18 → 5 seeds) with the reminder
    bank's clipped lines rewritten.
  - `iteration.lifeView.rows[].ask.q` and `.on[].line` (6th): the example lines the board quotes for the life-event
    change, now in the new words ("So, how did the quarter-end close go?").
- **Unchanged everywhere:** plays, check-in values, answers taken or not, chip and change-sheet picks, swaps, outcomes,
  uplift, goal score, Brier, seed rows, verdict inputs, verdicts, power, cost.

Expected direction, stated here as found (the change was words and rendering, not pre-registered as moving numbers): the
check-in format need falls to 0, the same-reminder need falls, the guarded-text count rises. No outcome may move; none did.
