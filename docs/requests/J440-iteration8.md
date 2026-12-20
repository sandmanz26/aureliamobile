# J440 · Simulation Board: Iteration 8th (repeat until good): step 0 (the 7th's A/A null explained), O84 decided, attempt 1 (a population prior), good on discovery and confirmation

| | |
| --- | --- |
| **Date** | 2026-12-20 |
| **Requested by** | product owner (through the lead; the lead decided O84 as head of product, the product owner having said nothing needs asking) |
| **Kind** | Code + simulation |
| **Journal** | J440 in `docs/WORK-JOURNAL.md` |
| **Update** | U333 (`ee4f020`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U333-ee4f020.patch` (code and docs from `75077ce` to `ee4f020`, without the generated JSON) |

## Original request

The product owner (20 Dec 2026, translated): "After that's done, go on to iteration 7. Check first: if the result is bad,
repeat with different parameters until the result is good. Do the same up to 10. Nothing needs asking. Keep going until 10."
Earlier: "the best, and in line with the business owner's goal". This file is the 8th; the protocol is the one J439 wrote
(`docs/requests/J439-iteration7-to-10.md`).

## Interpretation and assumptions

- **Good** = Better under rule v3.1 against the current best product, now **the 7th's attempt 1** (5th attempt 2 + learner
  L-v3, `series-b-iteration-7a1`), on fresh discovery seeds **and** on fresh confirmation seeds of the same size. Each attempt
  a new pre-registered product change, pushed before it runs; at most three; tuning only on development seeds never used
  for a verdict; seeds, assumptions and analysis fixed before the run; failed attempts shown, labelled; the result honest
  whatever it is (registry decision D-7-good).
- **O84 decided by the lead (head of product): judged under A-resp first.** As our rules are, no product change can move
  mood by construction (a check-in's change is the person's own lift plus noise), and per-person difference between
  practices is the premise of AKP personalisation. So from the 8th every iteration is judged primarily under A-resp, with
  our rules reported beside it as the null check; the board labels A-resp as an assumption the real pilot must verify (the
  pilot must log which practice each check-in follows). Registry decision `D-O84`; O84 closed in the journal.
- **Step 0 before anything ran:** why the 7th's power check called its A/A null Better 24% of the time at 100 seeds; and the
  three notes the 7th's read left (words only; the referral's timing is O79, the clinical lead's, and was not touched).

## What was done

### Step 0 · the 7th's A/A null (pushed first, `d143160`)

`docs/simulation/board/series-b/power/aa-null.mjs` (`aa-null.json`): 1,000 fresh seeds in five pools of 200
(`aa8-1-001 … aa8-5-200`), the 7th's baseline under A-resp, the unsalted stream, `~aa` and `~ab`.

| Explanation | Check | Result |
| --- | --- | --- |
| (a) a finite-pool artifact | the 7th's bootstrap (N seeds with replacement from one pool of 200) on five fresh pools | 0.2%, 1.4%, 1.4%, 0.7%, 10.8% (the 7th's own pool 23.1%: its A/A arm played more, 110 / 80, sign p 0.035): **confirmed** |
| (b) a real asymmetry between the "identical" arms | the A/A difference over all 1,000 seeds; unsalted vs salted against salted vs salted | played 464 / 489 (p 0.44), mood 496 / 500 (p 0.92); salted vs salted 474 / 479 and 498 / 500: **ruled out** |
| (c) an anti-conservative test | the exact null (N seeds without replacement, each pair's arms swapped with probability 1/2); ten disjoint sets of 100 | 1.9% at N = 100 (2.6% salted vs salted); disjoint: 0 Better, 1 Worse: **ruled out** |

**The 7th's verdict stands**: its discovery and confirmation verdicts are exact sign tests on fresh seeds, untouched by the
artifact. Re-read with the exact null its own power check would have adopted 50 seeds (attempt 82%, null 1.7%), not 100: it
ran more seeds than needed. From the 8th a power check reads its A/A bar with the exact null (registry decision
`D-null-exact`), the bootstrap null reported beside it. Written up in `docs/simulation/board/README.md` (the power section)
and `prereg/J440-refreeze.md`.

### Step 0 · the notes the 7th's read left (words and display only, outcome-identical)

| Note | Fix |
| --- | --- |
| The filler bridge “Idk, then.” before a referral (Maya ch 16, it7a1c-093) | a message of filler only is no words to say back: the referral alone (NN1). N11 measurement note: filler only, with the laughter or emoji the phone adds (“meh lol”, “so-so haah 🙂”) and its slips (“saem i guess”), has nothing to reflect (the engine's own `EMPTY_TOLD`) |
| “Dinner done by him. Something.” (Siti ch 8) | “Good, one less thing with dinner sorted.”; the old line a rewrite in the phrasebook (N31) |
| The referral the next morning after a low evening check-in (Ken ch 17, Sofia ch 11, Siti ch 6) | wording only: the one bridge line, when the phone shows it on a later day than their message, says which message it is about: “About last night.” or “About yesterday.” (`toThread.ts` `laterDayBridge`, tested). The referral text, chip and timing unchanged (O79) |

(The step-0 commit message says "Maya's dinner line"; it is Siti's, as the table says.)

### The 8th, attempt 1 · a population prior

**Why not a richer check-in.** The 7th's reading was that the learner is starved of information (four check-ins in five are
a face or word). Development seeds (dev8-001 … 080, never used for a verdict) said otherwise:

| Learner variant (development only, A-resp, the 7th's product) | Mood per person | Lead's hidden response |
| --- | --- | --- |
| L-v3 (the 7th), dev8-001 … 030 | 0.773 | 0.156 |
| L-v3 reading every check-in at full resolution (no band) | 0.767 | 0.167 |
| L-v3 with a reading after every played chapter, dev8-001 … 020 | 0.773 (base 0.769) | 0.185 (0.162) |
| L-v3 knowing each practice's shared part (an oracle, not a product) | 0.998 | 0.304 |
| An oracle that knows each person's response | 1.170 | 0.417 |

A person makes about four choices per stage among about 3.3 practices: their own check-ins cannot tell the practices apart
in time, however finely read. What is missing is what works for people in general (half of a response under A-resp is the
practice's shared part).

**Change (the only one):** the coach starts each person from what **30 earlier people with the same needs** taught it: three
earlier cohorts of the same ten needs go through the 7th's product first under their own seeds (`<seed>~w1 … ~w3`: their own
days, answers, play and life events), in the same world (each practice's shared part of A-resp is the measured seed's), and
the same learner L-v3 (unchanged) carries their data under their own ids, so it reaches the measured people only through the
part shared across people. Three cohorts chosen on development seeds (1, 2, 3, 5 cohorts: 0.809, 0.851, 0.866, 0.878 against
0.769; on dev8-041 … 080, 3 cohorts 0.857 against 0.790, five added little).

**New assumption A-cohort** (its own commit, `a47864d`): the earlier people are like these ten and live in the same world.
**Sensitivity reading at zero**: earlier people whose practices share nothing with this world (`transfer: false`), on the
discovery seeds, reported, never judged.

**Order:** step 0 pushed (`d143160`); A-cohort with decisions D-O84 and D-null-exact (`a47864d`); the pre-registration alone
(`f355a09`, `prereg/J440-iteration8-attempt1.{md,json}`); its power check (the next commit); the run.

**Power check** (`iteration8/power.mjs --attempt 1`, 200 fresh seeds `pw8a1-*`, A-resp, 2,000 resamples): attempt 1 called
Better in 71% at 20 seeds, 92% at 30, 98% at 40, 99% at 50 and above; the exact A/A null 1.1% to 1.9% at every N (the
bootstrap null 0.4% to 1.0%); **adopted N = 30**. Mean effect on those seeds: mood per person +0.111, chapters played +3.4 a
run.

**Result (simulated; `iteration8/simulate.mjs --attempt 1`):**

| Set | Mood per person | Retention (chapters played) | End outcome | Pause rate | Verdict |
| --- | --- | --- | --- | --- | --- |
| Discovery `it8a1d-001 … 030` | better 27 / worse 3, median +0.133, Holm p < 0.001 | 12 / 14, median 0, p 0.85 (held) | 15 / 12 | 15 lower / 13 higher | **Better** |
| Confirmation `it8a1c-001 … 030` (run after) | 26 / 4, median +0.135, p < 0.001 | 20 / 7, median +6, p 0.019 | 14 / 10 | 16 lower / 12 higher | **Better** |
| Sensitivity: A-cohort at zero (discovery, not judged) | 16 / 14, median +0.011 | 15 / 13 | 9 / 11 | 13 / 15 | Not better |
| As our rules are (both sets, the null check) | identical on all 60 seeds | identical | identical | identical | Same |

**Good: Better on discovery AND on confirmation, at the first attempt.** No second or third attempt was needed; **the 8th's
attempt 1 (the 7th's product + the population prior) is carried to the 9th.**

Totals (A-resp, base → attempt 1): discovery chapters played 3,542 → 3,607, goal reached 114 → 121, stopped 69 → 68, safety
pauses 117 → 111 (3.30 → 3.08 per 100 chapters played); confirmation 3,701 → 3,860, 123 → 132, 64 → 56, 113 → 112 (3.05 →
2.90). Mean mood per person 0.690 → 0.842 (discovery), 0.725 → 0.868 (confirmation). **Cost** (reported, never judged; the
measured people only): $1,308 → $1,336 and $1,361 → $1,427 over 30 seeds (more chapters played); a chapter $0.369 → $0.370
and $0.368 → $0.370. Why it moved: the lead's hidden response 0.131 → 0.202 and 0.115 → 0.189; the best of the plan's own
leads picked in 46% → 54% and 46% → 56% of choices; the lead changed between played chapters 35% → 23% of the time.

**The business owner's metrics** (the Cost report's four, `ownerMetrics.ts`, J443; under A-resp, means over each run's own
seeds, the step's product against its baseline on the same seeds):

| Step | Cost a chapter | Cost a StateFlip | Chapters to a StateFlip | Profit a person helped |
| --- | --- | --- | --- | --- |
| 7th, attempt 1 (100 seeds; 5th·2 → 7th) | $0.3698 → $0.3696 | $11.40 → $11.20 | 30.8 → 30.3 | $8.59 → $8.79 |
| 8th, attempt 1 (30 seeds; 7th → 8th) | $0.3692 → $0.3704 | $11.47 → $11.04 | 31.1 → 29.8 | $8.52 → $8.95 |

Per seed the 8th's cost a StateFlip and profit moved the right way in 19 of 30 seeds (p 0.2): not a clear move on its own,
reported, never judged.

### The gate on every seed of the 8th (a third words pass, outcome-identical)

The 8th shows and summarises 61 seeds. Linted before any fix: 10 failing (N11 4, N5 5, N36 1); after the first fixes, one more on the 7th's seeds (N15 1, from a new line). Fixed at the root, words only:

| Finding | Fix |
| --- | --- |
| “Much as before. I had the television on …” → “About last night. Much as before, then.” (Ken); “Can’t tell, then.”, “Don’t know, then.” (Grace) | “Much as before”, “Can’t tell”, “Don’t know”, “Hard to say” are filler (`EMPTY_TOLD`): the bridge says back what they told (“You had the television on, then.”), or the referral alone |
| “Going to a party tonight!” → “Time for tonight’s 8-minute session?” (Hana, N36) | a word the coach's own lines use (“tonight”) no longer counts as their words said back; an answer that tells what is going on instead (an aside) gets a reaction to the news (“A party tonight, nice.”): 41 aside lines got one in `reflect.mjs` (words only, no memory fact) |
| “Tax season at work” (the first wording of Siti's aside reaction, a catalogue name, N15) | “Tax work on top of everything, that’s a lot.” |
| Maya's design review never asked about: “Tea first, then this one.” three chapters running (N5, C2) | a told event that is due (over, or two chapters on) is the chapter's one callback; the preview does not name their cue again in its place |
| “not toady lol” said back as “not today” not seen (Budi, N5) | measurement note: a person's slip is matched against every word the coach said, common words too |
| “ill try it” and “at short notice” counted as callbacks in “Try to get some rest.” and “Short answer’s fine.” (N5 cap) | measurement note: `try` and `short` are the coach's stock words for the cap |
| “so-so haah 🙂” (Hana, N11) | measurement note: laughter slips (“haah”) are laughter |

After: **0 on every seed** of 1st to 6th, 5th·2, the 7th (201 seeds) and the 8th (61 seeds); every outcome identical
(strip-compare against the files before: display measures only).

## Files and pages

- `docs/simulation/board/series-b/power/aa-null.{mjs,json}`; `docs/simulation/board/README.md` (the A/A null)
- `docs/simulation/board/series-b/iteration8/` (`attempts.mjs`, `power.mjs`, `simulate.mjs`, `arms.mjs`, `power-a1.json`, `sim-a1.json`)
- `docs/simulation/board/series-b/prereg/J440-refreeze.md`, `J440-iteration8-attempt1.{md,json}`, `ENGINE.json`
- `docs/simulation/board/series-b/assumptions/` (A-cohort, D-O84, D-null-exact)
- `docs/simulation/board/series-b/iteration1/{simulate,natural}.mjs` (words); `audit/` (gate notes, audit, page probe, phrasebook, seeds)
- `src/admin/data/simulation/` (`seriesB-iteration8a1.json`, `seriesB-power8a1.json`, `simulation.ts` registry entry,
  `progressSummary.ts`, `nextIteration.ts` `NEXT_PLAN_9`, `toThread.ts` `laterDayBridge`, `seriesB-trend.json`,
  `seriesB-summary.json`, `validity.ts`, tests incl. `iteration8.test.ts`)
- `src/admin/pages/SimulationVerdict.tsx` (sensitivity line), `SimulationSummary.tsx` (“under A-resp” with ⓘ), `SimulationTrend.tsx`
- Page: `/admin/simulation` (default `?it=series-b-iteration-8a1`), the Progress summary (`?summary=1`)

## Staging location

`/admin/simulation` on staging (`web_app`); not on production.

## Goal / baseline / done when

Goal: an 8th that is good by the J439 protocol, or the honest best after three attempts. Baseline: the 7th's attempt 1.
Done when: Better on discovery and confirmation, recorded, the gate at 0 on every seed, the board and records current.

## Results

See the result table above. Feature needs and UI needs (discovery seeds, as our rules are) are on the board; **UI and UX are
held as notes** (the product owner holds UI/UX).

## What it says for the MVP

- **Pool what is learned across people.** Personalisation that learns from each person alone cannot find their practice in
  the few chapters a plan has; starting from what worked for people with the same need lifted mood per person by about
  +0.13 a check-in, twice, with retention held or up and no more safety pauses per chapter. The MVP's AI brain needs a
  population model (by need and practice), not only a per-person one, and the data pipeline to feed it.
- **It pays only if what works for others carries.** With the shared part removed (A-cohort at zero) the same change did
  nothing. The pilot should log the practice and the need with every check-in, so whether practices generalise across
  people can be measured before relying on it.
- **A richer check-in is not the bottleneck.** On development seeds a full-resolution or every-chapter reading barely
  helped; keep the check-in light.

## Reading log (40+ turns, all ten people, as the phone shows it)

About 60 turns read as the phone shows them (`audit/read-phone.mjs`), on the 8th's board seed (`iter1`, the 8th as our rules
are) for every person, an early and a late chapter each, and on the discovery and confirmation seeds the gate flagged
(before and after the third words pass): Maya 2, 9 and (it8a1c-004) 3 to 6; Tomás 3, 12; Siti 4, 8; Ken 6, 17 and
(it8a1d-027) 17; Lina 2, 7; Arjun 5, 14; Sofia 3, 11; Budi 1 and (it8a1d-008) 13 to 17, (it8a1d-019) 12; Grace 2, 9 and
(it8a1c-005) 7, (it8a1c-013) 11; Hana 1 and (it8a1d-025, it8a1c-022) 11.

| Spot | Finding | What was done |
| --- | --- | --- |
| Ken ch 17 (board seed) | 06:02 “About last night. The house going quiet after six. That’s a long stretch of evening.” then the referral, verbatim | Good: the morning line now says which message it answers |
| Ken ch 17 (it8a1d-027) | “Much as before. I had the television on …” → “About last night. Much as before, then.” | Fixed: “About last night. You had the television on, then.” (filler is not said back) |
| Grace ch 7 (it8a1c-005) | “Can’t tell. Didn’t do much else.” → “Can’t tell, then.” | Fixed: “About last night. Didn’t do much else, then.” (a little flat, their words, no advice: kept under NN1) |
| Grace ch 11 (it8a1c-013) | “Don’t know. Slept in the afternoon.” → “Don’t know, then.” | Fixed: “About last night. Slept in the afternoon, then.” |
| Hana ch 11 (it8a1c-022) | “so-so haah 🙂” → the referral alone | Good (NN1: no words to say back); the gate's note reads “haah” as laughter |
| Hana ch 11 (it8a1d-025) | cue question answered “Going to a party tonight!” → “Time for tonight’s 8-minute session?” (passed over), then after a first fix “Going to a party tonight”. That works. (a misread: news taken for a cue) | Fixed at the root: an aside gets a reaction to the news, “A party tonight, nice. Time for tonight’s 8-minute session?”; 41 aside lines got their reaction (`reflect.mjs`) |
| Maya ch 4 to 6 (it8a1c-004) | “Tea first, then this one.” three chapters running, the design review never asked about | Fixed: ch 4 “Thinking of you after the design review.”; the cue preview steps aside that chapter (C2) |
| Budi ch 13, 14 (it8a1d-008) | “not toady lol” → “Not today, then.” and “Your phrase, “not today”, then …” | Good: the gate misread its own slip (measurement note) |
| Budi ch 12 (it8a1d-019) | “Hope you’re through the pitch trip now.” and “Try to get some rest.” | Good: one callback; “try” is the coach's stock word (measurement note) |
| Siti ch 9 (it7a1c-048) | first fix said “Tax season at work” (a catalogue name, N15) | Reworded: “Tax work on top of everything, that’s a lot.” |
| Tomás ch 3 (board seed) | “A different approach this time. Ready when you are. Want to start?” (the practice changed by the 8th's learner) | Good: the change said with the offer (N53) |
| Maya ch 2 (board seed) | “What has helped most so far: breathing in rhythm, +1 on average over 2 check-ins (simulated).” after “no change really” the night before, opened by “After a hard one, no need to look now.” | Good (N41: a word first, a plain name) |
| Arjun ch 5 | travel told: “Eight hours’ difference. Local time it is, then. Shorter today, no pressure.” | Good |
| Arjun ch 14 | “On call this week.” → “On call this week, then. Today’s is a shorter one, and it can wait.” | Good |
| Ken ch 6 | “Is it alright to do it twice in a day?” → “Yes, twice is fine if you want it.” first | Good (T5) |
| Lina ch 2 | 08:47 “Sorry it’s still low. Get some sleep.” after her shift; 15:05 the “Late workouts, slower nights” card | Good for her day; the card's fit for a night-shift nurse is the open research §11 decision (pre-existing) |
| Sofia ch 3 | “yes. loud” → “Loud. Which cue would you use?” | Good for her spare register |
| Sofia ch 11 | a tapped low check-in, no words → the referral alone at 06:16 | Good (NN1) |
| Siti ch 4 | “Nothing” → “Good. Keep it that way. If you’d like a small change anyway, pick one, or keep it as is:” | Good (C5) |
| Hana ch 1 | her question in bed answered first, then her words said back | Good (T5, C1) |
| Grace ch 2, 9; Lina ch 7 | a question left unanswered, then a wait and “Only if you feel like saying.” / “No need to answer that.” | Good (N34) |
| Budi ch 1 | a chapter never played, the way back, the journey ends | Good: no guilt, length once |

No non-negotiable broken; the referral text and chip byte-identical everywhere (audit). Findings by rule: N11 3 (fixed), N36 1
(fixed), N5 4 (1 fixed in the engine, 3 measurement), N15 1 (fixed), NN none.

## Verification

- Generators `--check` byte-identical: `iteration8/simulate.mjs --attempt 1` (after the last words pass); the other
  generators regenerated and strip-compared (outcomes identical on every file; 5th·2's display measure only).
  `engine.mjs --check` (re-frozen J440), `registry.mjs --check` (A-cohort, D-O84, D-null-exact), `phrasebook.mjs --check` and
  `phrasebook-review.mjs` (0 unreviewed), `naturalness.mjs --check` (board seeds 0 on 1st to 8th), `seeds.mjs --write`
  (every seed 0: 1st to 6th, 5th·2, the 7th's 201 and the 8th's 61). `power/aa-null.mjs` and `iteration8/power.mjs` were
  run once each (deterministic; their `--check` reruns take 20 and 8 minutes and were not repeated).
- Audit **272/272** (new since J439: the 8th's discovery, confirmation, power adoption, fresh seeds, null check, learner,
  population prior, sensitivity reading and pre-registration order, and step 0's A/A null). Page probe **487/487** (the 8th
  added: the sensitivity line and “under A-resp” on each summary row).
- `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`.
- Screenshots (1440 and 375): verdict, trend, progress summary and its rows, and three chat spots (Ken's “About last night.”
  bridge, Tomás's practice change said with the offer, Maya's card naming what helped), in the session's scratchpad `it8/`.

## Commits

`d143160` (step 0), `a47864d` (A-cohort, D-O84, D-null-exact), `f355a09` (pre-registration, pushed alone before any run),
`1878fcb` (its power check), `3e06434` (the run, pushed), `ee4f020` (the board and the third words pass), `0ea90b9` (merge of
J441 to J443: the 8th's trend step carries the business owner's metrics); the records in the commit after it.

## Open questions and follow-ups

- O79 (unchanged): the referral the morning after a low evening check-in, and the rate guard, for the clinical lead.
- The 9th: on top of the 8th's attempt 1; candidates on the Next tab (fewer practices per stage; carrying a person's evidence
  from one stage to the next).
- Whether practices really have a shared part (what A-resp and A-cohort assume) is for the pilot.

## Related research, reports and patches

`docs/requests/J439-iteration7-to-10.md` (the protocol and the 7th), `prereg/J440-refreeze.md`,
`prereg/J440-iteration8-attempt1.{md,json}`, `docs/simulation/board/README.md` (the A/A null), the CHANGE-LOG entry for U333.
