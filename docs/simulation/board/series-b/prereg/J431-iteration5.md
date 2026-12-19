# J431 pre-registration: Iteration 5th, a way back after missed days

**Written 19 Dec 2026, committed alone, before any run of the change, its power check or the seeds below.** The
machine-readable copy is `J431.json` beside this file; the generator's constants must equal it (the audit checks).
Nothing here is changed after a result is seen. A later change is a dated amendment at the end, with its reason.

The product owner: "cek yang ke 5 dan lanjutkan ke 6" (check the 5th, then go on to the 6th), choosing for 5th "a way
back after missed days" (not the safety-pause change J430's Next tab proposed first: that one needs the clinical lead).
The evidence: in Iteration 4th's shown run 4 of 10 people stopped, every one after missed days (the journey ends after
more than two missed days in a row, the brain's `TOLERANCE_DAYS`).

## 1 · The change (one)

When a person has not played the chapter on two days in a row (offered and missed, then missed again after the next
day's reminder), on the third day the coach does **not** send a second reminder. It sends a **way back** instead:

- one warm, non-guilting line that refers to where they left off (how far they had got, or that the first one is ready),
  with **no question** before it or in it;
- **one tap to start the shortest version** of that chapter: 3 minutes (the shortest chapter any plan has), or the
  chapter's own length if that is shorter;
- the day-1 reminder is unchanged, so no reminder repeats within a gap.

Nothing else changes: the chapter itself, its practice, the check-in, the steer, the referral, the playbook.

## 2 · How our rules read it (no new assumption)

The change acts only through the existing play rule (persona rules, `docs/simulation/board/v4/personas.mjs`, and the
engine's `playDecide`), on the way-back day only:

- the chapter's **−0.10 per unanswered question before the chapter** does not apply that day (the way back asks nothing);
- the **−0.12 for a chapter longer than the person's `maxMin`** does not apply when the way-back length is within it
  (3 minutes is within every person's `maxMin`, 5 to 12);
- every other term is unchanged: the base, +0.05 after a miss (the way back is that day's nudge), −0.10 for a message in
  the kids' bedtime, the life event of the day, A-resp, A-card, the night-shift week, the deload. The same roll
  (`<person>|<chapter>|play|2`) decides.

So a person whose third day carried neither penalty is unchanged. No rule ties a chapter's length or a coach line to how
a person feels, so **the primary measure (mood per person) can move only through who keeps playing** (more chapters
raise the mood before, and the 0–10 scale caps the change). No assumption is added; the assumption registry is
unchanged.

**Cost:** the way back is a second build of the chapter at its way-back length (built when offered, played or not),
priced by the existing cost model (`mediaCostAt`); chapter builds only, chat not priced.

## 3 · The comparison

- **Control = Iteration 3rd's product**, re-based on the frozen engine with learner L-v2 choosing the lead among the
  plan's own leads: exactly the J430 re-run's control arm. **Why not 4th:** Iteration 4th (the wide pool) was Not better
  than 3rd and its end outcome leaned worse (better in 4 seeds, worse in 11), so its change was not adopted; as our rules
  are, 3rd and 4th end identically. The best product we have is 3rd's.
- **Iteration 5th = the control + the way back.** The two arms use the same learner, priors, Thompson keys, stay rule,
  people order, seeds and reality; only the switch differs (asserted in the generator).
- **The engine stays frozen** (`ENGINE.json`, 37ddcf2; `engine.mjs --check` must pass). The way back acts inside a
  chapter, so the generator loads the frozen engine file with named hook points (`series-b/hooks/`: the file on disk is
  untouched; the insertions do nothing without a hook). Proof that they are inert: the engine's own self-check (Iteration
  1st byte-identical) runs on every import, and the control arm, hooks off, must reproduce the J430 re-run's committed
  control measures on its seed `it4r-001` exactly.
- **Reality for the verdict: as our rules are** (Iteration 3rd's reality: life events A-life and how people answer
  A-voice), because the change acts through persona rules that need no assumption. The same comparison under + A-resp is
  reported beside it (both arms carry it; it is not judged).

## 4 · The verdict rule: version 2, unchanged

Paired by seed, 5th − control, two-sided exact sign test, α = 0.05 (`verdict.ts`, pre-registered in J430):

- **Better:** mood per person better in more seeds than worse, median Δ > 0, p < 0.05, and no guard worse.
- **A guard is worse:** end outcome (StateFlip 2, stopped 1, safety pause 0, summed) or chapters played worse in more
  seeds than better with a Holm-adjusted p < 0.05.
- **Worse:** mood per person clearly worse (the mirror of better), or a guard worse, unless mood is better (then
  **Mixed**). **Same:** every seed's Δ is 0 on all three. **Not better:** anything else.
- Diagnostics, never judged: way backs offered and played, people stopped after missed days, StateFlips, pauses,
  goal score, uplift sums, Brier, cost.

## 5 · The power check for this mechanism (before the run)

Rule version 2 was power-checked in J430 on changes that move mood. This mechanism moves whether people play on a third
day, so it gets its own quick check, run before the iteration on fresh seeds:

- **Seeds:** `pw5-001 … pw5-400` (fresh), 2,000 resamples at 20, 30, 40, 50, 60, 80, 100 and 200 seeds.
- **Base:** the control above, as our rules are. **Arms** (paired with the base on the same seed): **plant r** = on the
  third day after two missed days the play chance is +r (r = 0.1, 0.2, 0.3), nothing else; **null** = the base again
  (as our rules are an arm that changes nothing ends identically, so it can only read Same).
- **Reported:** how often each check moves the right way (mood per person better; end outcome better; chapters played
  better, each p < 0.05 with more seeds better), how often the verdict is Better and how often it is flagged Worse.
- **The mechanism's own size** is computed from the base arm only (no run of the change): over every third-day attempt,
  the mean of 0.10 × the unanswered questions before that chapter + 0.12 if the chapter was longer than the person's
  `maxMin`.
- **Seed count (adoption):** N = the smallest of 20, 30, 40, 50, 60, 80, 100 at which **plant 0.2** moves chapters played
  **or** the end outcome the right way (better, p < 0.05) in at least 80% of resamples; if none does, **20** (the standing
  count), labelled underpowered for this mechanism. More seeds do not help rule v2 call a change Better whose mechanism
  does not reach mood; if plant 0.2 is called Better in under 80% at every N, that is reported as what the rule can see.

## 6 · Seeds

`it5-001 … it5-N`, N from §5, never run before. Seed `iter1` is the run the board shows (both arms), as for every
iteration.

## 7 · Expected (written now)

- **Way backs:** offered to every chapter that reaches a third day (about 8 per run of 10 people at seed iter1 in 4th).
- **Mood per person:** about the same (no rule reads the change).
- **Chapters played:** up a little. **Stopped:** down a little. **End outcome:** unclear: a person who stays may reach
  the goal (2) or later be paused for safety (0), both against stopped (1).
- **Verdict: Not better** (primary unmoved; guards not worse). Cost: up by one 3-minute build per way back.

## 8 · What counts

Better / Mixed / Worse / Same / Not better exactly as §4. One attempt. A defect found in the check (a broken rule, a
gate failure, a wrong number on the page) is fixed with a dated note and the run repeated once; a result is never a
defect.

## 9 · Also measured, same as 4th

Feature and UI needs for every seed of the 5th arm as our rules are, aggregated (seen in k of N seeds, mean reach, mean
priority). The naturalness gate (`naturalness.mjs --check`, J423's 15 checks and N1–N28) on 5th's file, a read of at
least 30 turns including the way-back chapters, the audit, the page probe, all 100 business-owner actions, no skipped
chapters.

## 10 · The coach's new words

The way-back lines are part of the iteration (`iteration5/wayback.mjs`), not the engine, and follow the
natural-conversation skill: no question, no guilt ("you missed", "it's been"), no exclamation marks, no therapy-speak,
no practice or chapter titles, the length said once, no evening words to people whose chapter is in the day (C7), at
least 8 variants spread over people (C3, C11), short-register people get short lines. They are display text: no roll
reads them.

## 11 · What it cannot show

Everything is simulated: 10 fictional people re-rolled per seed under our rules. Whether a real person comes back more
after a way back than after a second reminder is what a pilot would show.

## Amendments

None.
