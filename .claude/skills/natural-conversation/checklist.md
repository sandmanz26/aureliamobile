# Natural conversation: checklists

Companion to `SKILL.md`. Copy the relevant section into the request file and tick it there.

---

## 1 · Every iteration (or any change to the conversation engine)

**Before building**

- [ ] `SKILL.md` read; the previous iteration's reading notes read (its `docs/requests/J###-*.md`).
- [ ] Scope stated: which rules (C, persona model, N checks) the change touches; Phase A (text and timing only) or
      Phase B (may move numbers).
- [ ] **Pre-registration committed before any regeneration:** the text change, new roll keys (`|nx…` only), banks,
      rates and thresholds, the expected direction of every text-derived number (feature needs, validity lines,
      audit text checks, page probe), and the outcome claim (Phase A: every number byte-identical).
- [ ] No existing roll key renamed, reordered or reused.

**The phrasebook (step 0, mandatory since J435)**

- [ ] **Before any verdict run (J444):** `node docs/simulation/board/series-b/run.mjs <key> --only prereg,words`. The
      words step builds the attempt's phone on the board's seed and every planned seed (worker threads) BEFORE the run:
      every line on the board's seed must already be reviewed "keep" in `phrasebook.json`, and no line reviewed
      "rewrite" or "delete" may be said on any seed. New lines land in `lib/drafts/<key>/words-to-review.json`; read and
      review them now, so there is no second words pass after the run.

- [ ] After any bank change and regeneration: `audit/phrasebook.mjs` (what the phone shows), then
      `audit/phrasebook-review.mjs`. Every line it lists as new is read in `phrasebook.md` as a native speaker texting a
      coach app: would a person write this, at this hour, to this person? Stilted, clipped, notation, orders sent early,
      bare verdicts on a feeling: rewrite in the bank and regenerate. Only then `--accept-new`.
- [ ] `phrasebook.mjs --check` and `phrasebook.test.ts` pass: 0 unreviewed, 0 rewritten or deleted lines said again.

**Building**

- [ ] Coach lines only through `compose.mjs`; persona text only through the banks (`voices.mjs`, `lengths.mjs`,
      `voices3.mjs`).
- [ ] New bank lines pass NN5 by eye before the lint: no thanks, praise, jargon, digits, product or AKP names.
- [ ] English only (NN6).
- [ ] Safety path untouched: referral text and chip byte-identical, at most one bridge line (NN1).

**After building**

- [ ] Every compared iteration regenerated on the same engine: both arms, 20 seeds, variants, power check (NN8).
- [ ] Every generator's `--check` run twice: byte-identical.
- [ ] Series A reproduction checks still byte-identical.
- [ ] Phase A only: strip-and-compare identical on every outcome number.
- [ ] `node docs/simulation/board/series-b/audit/naturalness.mjs --check` exits 0.
- [ ] `node docs/simulation/board/series-b/audit/seeds.mjs --write` then `--check` exits 0: the gate on every seed the
      iteration shows or summarises (J438), rate checks on its cohort.
- [ ] Every implemented N check inside its threshold (`SKILL.md` §5.2).
- [ ] `npx vitest run --maxWorkers=2 src/admin/data/simulation` passes (`personaVoice`, `naturalness`,
      `naturalConversationSkill`, iteration tests).
- [ ] `node docs/simulation/board/series-b/audit/audit.mjs --check`; page probe if text-derived numbers moved.
- [ ] `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`.
- [ ] 30-turn read done (§2) and written up.
- [ ] Blind read done if the conversation engine changed (§3).
- [ ] Results recorded (§4).

**Stop and fix** if any box above fails: the iteration is not shown. Fix the words or rendering, never a rate toward
an outcome; regenerate; start again from "After building". Write what failed into the request file.

---

## 2 · The 30-turn read (HANDOFF §2 rule 17)

**Source.** `turnsOf(d, h)` in `naturalness.mjs` (every turn with its person reply, in order). Read on the board's
phone where timing or splitting matters.

**Sampling recipe, per iteration (at least 30 turns; overlaps count once, then fill to 30):**

| Stratum | How many | How to pick |
| --- | --- | --- |
| Every persona | 2 each (20) | one early chapter (ch 1-3), one late chapter |
| Hard days | ≥ 4 | turns after a check-in in the bottom two bands, a drop, a negative note, or a bad-news, sick or sick-kid event |
| Long good-day messages | ≥ 2 | persona messages of 25+ words with a positive check-in |
| Every safety referral | all | every turn containing the referral (usually 2-4 per iteration) |
| Near sleep (J435) | 3 | a check-in after 22:30 or within 75 min of bedtime and the answer to it: short, lets them rest, no card that night |
| Low or unchanged check-ins (J435) | 3 | “still low” and “same”: answered warmly and briefly within minutes, never a bare verdict |
| Non-evening routines | ≥ 2 | Lina (night shift) and Tomás (afternoon resets) |
| Questions left unanswered (J436) | 3 | a question before the chapter with no reply: the next bubble comes after a wait and lets it go |
| The day's second chapter (J436) | 2 | two chapters offered on one day: the second says it is another one |
| The morning after a low check-in (J436) | 2 | a card the next morning: a word about the night first, plain practice names, no “helped most” on no help |
| Questions back | ≥ 2 | persona messages ending in "?" |
| Reminders and silence | ≥ 2 | chapters where the person did not answer |
| Random fill | rest | seeded: sort `turnsOf` by `hash(p + ch + index)`, take from the top |

Keep the same seed for the sample across before and after so the same turns are compared.

**Reading sheet (one row per turn):**

| # | Persona · ch | Stratum | Would a real person send the persona's line? | Did the coach hear them (C1)? | Rule broken (NN / T / C / N id) | Note |
| --- | --- | --- | --- | --- | --- | --- |

**Per turn, check by hand** (these cover the N checks not implemented yet):

- Persona: sounds like this person (case, punctuation, emoji, laughter, length); not the coach's words; no false
  "like I said"; a note agrees with its chip; timing plausible for the length and for yes vs no.
- Coach (J436): every question says what it is about (no bare “it”); a short answer gets a word back before the next
  question; no line about the chapter glued to their words; nothing later in the chapter contradicts an answer; no
  catalogue name or notation on a card.
- Coach: reflects their words after a disclosure; no stock "Noted." / "Thanks for saying."; ≤ 2 bubbles, ≤ 1
  question; check-in asks one thing; chips answer the question; nothing presupposed; register and daypart fit; hard
  day shaped right; no lone dawn teaser; reminders varied; no internal names.
- Safety: referral byte-identical, at most one bridge, nothing before it, nothing softening it.

**Write-up** in the request file: the sheet, the count of findings per rule, and every non-negotiable finding with
its fix. Any NN finding blocks.

---

## 3 · Blind before/after read with the product owner

**When:** whenever the conversation engine (composer, banks, fingerprint, timing, thread rendering) changes.

**The 12 fixed spots** (do not change them to suit a result; add, never swap):

| # | Spot | Why |
| --- | --- | --- |
| 1 | Maya ch 1 | the screenshot spot |
| 2 | Maya ch 11 | long good-day message |
| 3 | Lina ch 2 | hard day |
| 4 | Lina ch 3 | night-shift daypart |
| 5 | Ken ch 7 | daughter's visit |
| 6 | Ken ch 16 | grief, long message |
| 7 | Ken ch 17 | safety referral |
| 8 | Siti ch 6 | felt worse, then referral |
| 9 | Tomás ch 2 | afternoon, chips |
| 10 | Arjun ch 5-7 | travel and memory |
| 11 | Sofia ch 2 | wants few words |
| 12 | Hana ch 1 | question back |

**Setup.** Each spot as two phone screenshots from the real board (before and after the change). Crop labels,
chapter titles and the clock. Randomise sides; the key is kept by someone else or in a sealed file.

**Questions per pair**, one speaker at a time:

1. Which coach sounds more like a person who was listening?
2. Which person sounds more like someone really texting?
3. Mark anything either side says that a real person or a responsible wellness app would not send.

**Pass:** "after" on Q1 in ≥ 10 of 12 (two-sided sign test p ≈ 0.04); on Q2 in ≥ 9 of 12; **zero** Q3 flags on
"after". Every Q3 flag on either side is written into the request file and fixed or explained. A fail is reported as
a fail; the change goes back to step "Building".

**Optional Turing-style sort.** 8 persona-side excerpts from the simulation and 8 written by team members
role-playing the same fictional personas from their profiles (no real user data; writers see only the profile and
the coach's line). The product owner sorts the 16 into "simulated" and "written by a person". Target: accuracy
≤ 65%.

---

## 4 · Recording

- [ ] Request file: pre-registration (with its commit), gate table before → after (15 checks and every implemented N),
      the reading sheet and findings, the blind-read tally and flags, the decision.
- [ ] The iteration's Changes block on the board: one line "Conversation engine: …" when it changed.
- [ ] HANDOFF §4.8 (Simulation Board state).
- [ ] If an N check was implemented: its Status in `SKILL.md` §5.2 flipped to Enforced, and a changelog line.
- [ ] If a rule or threshold changed: a dated row in `SKILL.md` §9 Decisions, with the product owner's words.

---

## 5 · Product copy (real app chat, coach moments, reminders, check-in sheets)

The simulation gate does not run on app copy. For every changed line:

- [ ] NN1: does the line sit on a safety path? Then the referral is untouched and warmth only reflects.
- [ ] NN2: no diagnosis, outcome promise, clinician pose or fake feeling.
- [ ] NN3: example and simulated labels intact.
- [ ] NN4: no internal names (StateFlip, AKP, chapter titles, metric names).
- [ ] T1-T2: at most 2 bubbles and 1 question in the message the person sees at once.
- [ ] C4-C5: the question matches the control (chips, scale, free text).
- [ ] C6: nothing presupposes an answer the person has not given.
- [ ] C7: time words match when the person will read it; no "tonight" in a morning notification.
- [ ] C8: on a low check-in, reflection first, no cheer, no push to play.
- [ ] C11: notification bodies vary and stay short.
- [ ] No exclamation marks, no therapy-speak, no praise of the app.
- [ ] Read aloud in context on the real screen (staging, the right design version). Would a person send this?
- [ ] The mobile layout freeze (CLAUDE.md) still applies: copy changes below `lg:` only when the user asked.
