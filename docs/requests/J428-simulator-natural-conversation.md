# J428 · Simulator: a person talking with a coach that listens (naturalness, Phase A and Phase B)

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Code |
| **Journal** | J428 in `docs/WORK-JOURNAL.md` |
| **Update** | U321 in `docs/UPDATE-LOG.md` (filled in when the work lands) |

## Pre-registration (committed before any file was regenerated)

Everything in this section was written and committed before the naturalness layer was built and before any iteration,
seed table, verdict or power number was regenerated. Nothing below is adjusted after a result is seen. The spec is
`.claude/skills/natural-conversation/reference/research.md` (the deep-research report; the standard is the `natural-conversation` skill, J427).

### The gate (written first, run on the files as they are)

`docs/simulation/board/series-b/audit/naturalness.mjs` gains `lintNatural` (N1–N28, the spec's §8 thresholds,
unchanged) beside J423's 15 checks; `naturalness.test.ts` runs both. Baseline on the files before this change
(Iteration 1st / 2nd / 3rd / 4th): **24 / 24 / 25 / 25 of the 28 N checks fail**; J423's checks 0 / 0 / 0 / 0.
Iteration 4th before: N1 58% of sentences in templates used with 5+ people, N2 0.23, N3 15% (3 of 20), N4 16, N5 9
facts never called back, N6 46, N7 44, N8 7, N9 33 dawn monologues, N10 17, N11 1, N12 0.43 (global R:Q 0.011),
N13 fails, N14 18, N15 231, N16 82% of replies at exactly 2 minutes, N18 2 vs 2 min, N19 30% "Ready", N20 4 people
100% exact, N21 0.67, N22 0.22 per person-week (0% not about an event), N24 1, N26 7, N27 1, N28 92% one reminder
text. Passing already: N17, N23 (nothing eligible), N25 (0.71).

Two measurement decisions, made here before the fix and not after:

- **N12 scope.** As written in the spec (reflections ÷ every question in a run) R:Q ≥ 1.0 is decided by persona
  reality, not by the coach: 94% of what personas send is a tap or silence, so there is nothing to reflect after most
  questions, and changing how often people answer is not allowed. The gate measures R:Q where MITI measures it, in the
  coach's turns that answer a message of 6+ words (threshold 1.0, unchanged), and prints the global R:Q beside it.
- **N17 resolution.** Stamps are whole minutes, so a message is "too fast" when its words need more than the
  displayed gap plus one minute at that person's typing speed.

### Phase A: words and timing only (outcomes must not move)

`MODE.natural` in the shared engine (on for every Series B run, both arms, 20 seeds, variants, the power check; off for
the Series A reproduction checks, which must still pass byte for byte). New roll keys only (`|nx…`). It changes:

- **The coach (compose.mjs), rules C1–C12 of the spec:** reflect before moving on after a message of 6+ words, from a
  hand-written reflection per persona line (no "Noted." / "Thanks for telling me all that"); short taps get a short,
  varied acknowledgement or none; memory (`st.memory`: cue, boundary, told event, from bank metadata, never parsed)
  feeds at most one callback a chapter, as a statement or inside the consent, never a new question; banks of 8+ lines
  for anything said often, picked least-used across all people first (no line with more than 4 people where the bank
  allows); the check-in asks one neutral thing ("How do you feel now, compared with before?" in many words) and its
  format ("Tap a face for before and now") moves to a caption over the chips; the playbook's evaluative question
  ("Did the cue feel natural?") is dropped from the check-in (C4 option a); every chip question rephrased so each chip
  answers it (`CHIP_Q`); "Nothing" to "What eats into your wind-down?" gets "then let's keep it that way", not a
  boundary sheet; statements that assume an answer are only said after that answer; a per-person register (word cap:
  Sofia 10, Lina 12, Siti 12, Tomás 14, Budi 14, Grace 14, Maya 16, Arjun 18, Hana 20, Ken 24) and daypart ("evening",
  "tonight", "bed" only to evening people; Lina hears "after your shift", Tomás "this afternoon"); hard days open with a
  reflection, carry no stage celebration or teaser, and a card after a vent sits behind a hold line in the same turn;
  the "Next: …" teaser is never sent alone the next morning: it opens the next chapter; a referral after words gets
  one bridge line reflecting them (no "but", "at least", reassurance or advice) and the referral itself stays byte
  for byte, in the same turn; reminder texts from a per-person bank by daypart; no catalogue practice name is ever
  said (steer lines reworded; the chapter card and the played notice show "Tonight · 3 min wind-down" instead of the
  practice title; the plan card lists the stages, not practice names).
- **The phone:** the "Here it is: Reasoning" header goes; the chapter card is the human label. The check-in caption is
  shown over the chips.
- **The person (voices.mjs, lengths.mjs, timeline.ts):** a texting fingerprint per person (deviation rates, all set
  here):

  | Person | caps / stop deviation | split | typo, repair | wpm | think (median min, σ) | writes first / chapter | backchannel |
  | --- | --- | --- | --- | --- | --- | --- | --- |
  | Maya | 0.08 / 0.06 | 0.4 | 0.08, 0.6 star | 36 | 4, 1.0 | 0.2 | 0.15 |
  | Tomás | 0.06 / 0.1 | 0 | 0, – | 30 | 6, 0.9 | 0.12 | 0.08 |
  | Siti | 0.12 / 0.06 | 0.35 | 0.06, 0.5 star | 34 | 8, 1.1 | 0.2 | 0.1 |
  | Ken | 0.04 / 0.08 | 0 | 0.03, 0.8 resend | 22 | 12, 0.9 | 0.2 | 0.12 |
  | Lina | 0.06 / 0.06 | 0.35 | 0.06, 0.5 star | 40 | 10, 1.2 | 0.15 | 0.1 |
  | Arjun | 0.06 / 0.08 | 0 | 0.02, 0.8 "i mean" | 36 | 5, 0.9 | 0.2 | 0.08 |
  | Sofia | 0.08 / 0.1 | 0 | 0, – | 34 | 6, 1.0 | 0.08 | 0.1 |
  | Budi | 0.06 / 0.04 | 0.45 | 0.12, 0.3 star | 44 | 1.5, 1.0 | 0.3 | 0.15 |
  | Grace | 0.08 / 0.12 | 0 | 0, – | 28 | 15, 1.2 | 0.08 | 0.08 |
  | Hana | 0.08 / – | 0.4 | 0.05, 0.6 star | 44 | 3, 1.0 | 0.25 | 0.15 |

  Each rate is realised deterministically per person and stream (error diffusion starting at one half: a rate of 0.1
  fires on the 5th, 15th, 25th … occasion), so a person's habits are regular, not lucky; a bad day multiplies split
  by 1.5 and sets laughter to 0. Laughter "lol"/"haha" and Hana's emoji by age and profile; English only (no "wkwk").
  Latency: think time lognormal (the person's median and σ, roll `|nxlat`), × 0.5 for a tap or a yes, × 1.8 for a
  deflection or a no, plus typing time (words ÷ wpm); a reply the existing `late` roll makes late is drawn lognormal
  (median 60 min, σ 0.8, roll `|nxlate`) and still clamped by J423's rules. The coach answers within a minute; its
  second bubble is in the same minute. Splits: a medium or long message from a split-prone person is cut at sentence
  boundaries into 2–4 bubbles (display only: the engine's reply text and every count stay one message); a check-in
  note is its own bubble after the chip. Typos at the fingerprint rate are shown and, at the repair rate, fixed in the
  next bubble ("*quiet", Ken retypes, Arjun "i mean …"). Writing first, only where the outcome is already decided: a
  "can't tonight" after a missed day's consent, an update the day after a played chapter with a better check-in, a
  question of their own, Budi's test ("is this a bot"); at most one a chapter; the coach answers without pressure.
  "Like I said" only after it was said. A check-in note's words follow the before → now the person sees (not the
  hidden number). The timeline reads a `consent` flag, not the word "Ready" (the J423 trap).

**Check:** `docs/simulation/board/series-b/audit/strip-compare.mjs <files before>` must say "identical" for all eight
`seriesB-*.json` files (plays, check-ins, answers, picks, swaps, outcomes, uplift, goal score, Brier, seeds, verdict
inputs, variants, power and cost). **Expected text-derived moves (direction written now):** feature needs chat-cost
evidence up (more persona words: first messages, notes), answer-back instances up (questions people write first),
tap-first unchanged, untold-event unchanged; `validity.ts` gate line moves to the new checks; `audit.json` text checks
recomputed.

### Phase B: conversation behaviour (numbers may move), one change at a time, in this order

Each is switched on alone on top of Phase A, every iteration regenerated, and the verdicts recomputed by the existing
code (`verdict.ts` through the generators) before the next is switched on. No rate below is changed after a result is
seen; a verdict that moves is reported, not reverted.

- **B1 · chip preference by person** (`CHIP_PREF`): the same chip roll, mapped through per-person weights instead of
  uniformly (Lina never picks "Open Aurelia"; Tomás's afternoon reset prefers "Tea" to "Wash up"; Ken and Grace prefer
  the gentle options; Budi picks "Phone"; and so on, written in voices.mjs). Expected: branches change (body or
  thoughts, "Nothing"), so the number of questions before some chapters and the chip rule's thresholds can move;
  direction not predicted; verdicts expected unchanged (both arms get it).
- **B2 · a typed yes instead of the "Ready" chip** at a per-person rate (Maya 0.5, Tomás 0.4, Siti 0.5, Ken 0.85,
  Lina 0.3, Arjun 0.5, Sofia 0.1, Budi 0.6, Grace 0.3, Hana 0.7), in their own words ("ok go", "Yes, go on then.").
  Same play roll, so expected: no outcome moves; "Ready" share falls (N19 needs ≤ 12%); typed-reply counts in feature
  needs move.
- **B3 · memories, not moods, as the answer to chapter 1's "last time" question** (a new bank per person and mood,
  same roll). Expected: no outcome moves; feature needs text moves.
- **B4 · a conversation-first chapter.** When the person is engaged that day (roll `|nxengage` below their own written
  talk rate, persona reality; never the brain), the chapter has a short dialogue of 2–4 exchanges in words before the
  playbook's steps: the coach asks one open question about their day or their goal, they answer in their own words
  (hand-written per person), sometimes ask back, and the coach reflects what they said and answers before moving on.
  On a day they are not engaged they stay silent or tap, as today. Dialogue turns are not playbook asks and not
  engagements the brain scores (no persona rule reads them). Expected: no outcome moves; persona words, reflections
  and chat-cost evidence go up.

### The blind read (fixed now)

Twelve spots, rendered from the real board phone, Iteration 4th before and after, labels and clock cropped, sides
randomised, key in a separate file; the product owner judges, not the agent: 1 Tomás ch 1 (the product owner's
screenshot), 2 Maya ch 1, 3 Maya ch 11, 4 Lina ch 2, 5 Lina ch 3, 6 Ken ch 7, 7 Ken ch 16, 8 Ken ch 17 (referral),
9 Siti ch 6, 10 Arjun ch 7, 11 Sofia ch 2, 12 Hana ch 1. Pass (spec §9.2): "after" on Q1 in ≥ 10 of 12, Q2 ≥ 9 of 12,
no safety flag on "after".

## Original request

To be completed when the work lands.
