# J438 pre-registration: Iteration 5th, attempt 2 (the 5th's way back plus the chat-engine feedback)

**Written 20 Dec 2026, committed alone, before any run of this iteration, before the rate guard's power check ran, and
before the seeds below were run.** The machine-readable copy is `J438-5th-attempt-2.json` beside this file; the generator's
constants must equal it. Nothing here is changed after a result is seen. A later change is a dated amendment at the end.

## 0 · The request and what this is

The product owner (translated): "Re-check iteration 5, based on the earlier feedback, because I expect it should improve if
it follows the direction of the earlier feedback. UI and UX feedback is on hold, it will be kept as notes. The feedback to
work on is the one focused on the chat engine."

Past iterations are never re-judged after the fact and never tuned toward a result. So this is a **new, pre-registered
iteration, "5th, attempt 2"**: the 5th's change (a way back after missed days) **plus** the chat-engine feedback collected
from the 4th to 6th runs that can be built and read by our rules, on the current engine (re-frozen J438), judged by rule
v3.1 below. The 5th's own verdict (rule v2, Not better) stands. If attempt 2 is not better, that is the finding.

## 1 · Decision recorded before this pre-registration: the safety-pause guard is a rate (O81)

**20 Dec 2026.** The product owner delegated open item O81 to the lead ("the best, and in line with the business owner's
goal"); the lead, as head of product, chose **a rate**: the safety-pause guard reads safety pauses ÷ chapters played, per
arm and seed, with the raw count displayed beside it. Rationale: a count penalises a retention gain (more chapters played
→ more pauses even when no chapter is riskier), which blocks the business owner's goal of more people coming back; a rate
still guards that each chapter is not riskier. The false-Better rate and the protection against a retention gain bought
with worse mood are unchanged in the J434 exploratory reading; this pre-registration orders the full power check (§5). To
be confirmed by the clinical lead (a note under O79, not a blocker). This is **rule version 3.1** (`RULE3_1`, `judge31`
in `src/admin/data/simulation/verdict.ts`): rule v3 exactly as J434 pre-registered it, with that one guard read as a rate.
Iterations 1st to 6th keep their verdicts; 5th and 6th show a post-hoc rule v3.1 line beside the post-hoc v3 line,
labelled, never the verdict.

## 2 · The feedback, sorted (only chat-engine items are built)

Chat engine = what the coach says, does, plans or remembers, and when. Every UI/UX item is held as a note (the product
owner put UI/UX feedback on hold). The full table with sources is in `docs/requests/J438-5th-attempt-2.md`.

| Item | Source | In attempt 2? | Why |
| --- | --- | --- | --- |
| Pace by routine: no reminder or way back inside a person's busy window (Lina's shift, Siti's kids' bedtime …) | J436 MVP table ("flexible pacing": pace modes not simulated), O83 (Lina), J431 read | **Yes** | What the coach plans and when; acts through an existing rule (the clash term) and the display |
| One chapter a day (the plan offered two on one day 12–17 times a run) | J436 gap 7 | **Yes** | What the coach plans; acts through existing day-keyed rules only |
| Time to the first chapter is not measured | J436 gap 5 | **Yes, as a measure** | Reported, not judged |
| Price chat turns in the cost model | featureNeeds `chat-cost` (4th–6th top need) | **Reporting only** | Chat turns counted and reported; no agreed price exists in the repository (`chapters.ts` prices media only), so not priced; cost is never judged |
| A proactive opener that picks the chapter from the readings | J436 gap 2, MVP "proactive chat" partial | No (later) | Picking the chapter is a choice of the lead practice; J430 decided no practice-selection iteration until pilot data (the learner test failed (b)); words alone change no rule |
| The change sheet offers sound and voice only, so "which could you shift a little" changes nothing | J436 gap 4 | No (later) | Picks have no modelled effect on mood or play (J436 gap 6); a sheet that offers the named day change tests nothing measurable here; for the 7th with an assumption, or the pilot |
| Keep a known life event in view for its span | featureNeeds `event-span` | No | Tested on its own as Iteration 6th (Not better); adding it would mix a tested change into this one |
| A way back after missed days | featureNeeds `win-back` | Already the 5th's change | Kept |
| Answer a question the person asks back | featureNeeds `answer-back` | Already in the simulated chat | App work, not a simulation change |
| Offer a change when the same pattern keeps showing; notice a hard time nobody told | featureNeeds `pattern-persists`, `untold-event` | No (later) | Need new detectors and a modelled effect; for the 7th or 8th |
| Use connected signals; test stress and energy rules; more practices where the catalogue is thin | featureNeeds `unread-signals`, `untested-rules`, `thin-catalogue` | No (later) | Data sources and content, not the chat |
| A word on the night a check-in triggers the referral | J435, NN1, O79 | **Blocked** | Clinical lead; not changed |
| Referral that weighs the size of a dip; see a drop in a face or word check-in | featureNeeds `referral-size`, `band-hides-drop` | **Blocked / held** | Safety (clinical lead) and the check-in's format (UI) |
| Tap to answer first; reminders that vary | uiNeeds `typed-first`, `reminder-same` | Held as notes | UI/UX |
| Monthly recap, Plus offer | J436 MVP table | No (later) | Screens and an offer, not what the coach says in the chat |
| The crisis screen of a brief | J436 gap 3 | No (later) | Onboarding and safety; no persona writes a crisis brief |

## 3 · The treatment and its mechanisms

**Attempt 2 = the control + the 5th's way back + pace by routine + one chapter a day** (`iteration5b/attempt2.mjs`, hook
points in `hooks/points.mjs`; the engine's files are unchanged by it).

- **Way back** (unchanged from 5th, `iteration5/wayback.mjs`): after two missed days, no second reminder; one line, no
  question; the 3-minute version. Our rules: no −0.10 per unanswered question and no −0.12 for a chapter longer than the
  person's limit on that day.
- **Pace by routine** (A-pace): a reminder or way back that would land in the person's busy window (`routine.busy`) is
  sent five minutes after the window ends (Lina's at 07:35 after her shift, Siti's at 21:35 after the kids' bedtime). Our
  rules read a reminder in the busy window only for a person whose trait says so (Siti, `clash`: −0.10 on a day after a
  miss); moved out, that term no longer applies (`CLASH_LIFT` = 0.10, the existing term undone). For everyone else it is
  the time on the phone only.
- **One chapter a day** (A-day): a chapter the plan puts on the day the last one was played, or earlier, is offered the
  next day (`NEXT_DAY` = 1). No term of the play rule reads the calendar; days move which life events (A-life) and
  night-shift weeks a chapter meets. The natural layer is told no chapter is a day's early one.

No new probability is added. Both mechanisms are registered in `assumptions/ASSUMPTIONS.json` (A-pace, A-day), committed
before this file, each with a sensitivity arm at zero effect (below).

## 4 · The comparison

- **Baseline (decided): the 5th's control**, i.e. Iteration 3rd's product with learner L-v2 among the plan's own leads,
  which is the 4th re-run's control arm and exactly what the 5th was compared with. So "attempt 2 vs control" is
  comparable to the 5th's own comparison. **Secondary, labelled:** attempt 2 vs the 5th (the way back alone) on the same
  seeds, to separate what the feedback added.
- **Arms, all paired on every seed** (same learner, priors, Thompson keys, stay rule, people order, seeds, reality; only
  the hooks differ, asserted): `control` (no hooks), `fifth` (way back), `attempt2` (way back + pace + one a day),
  ablations `paceOnly` (way back + pace) and `dayOnly` (way back + one a day), and the sensitivity arm `zeroPace` (attempt
  2 with the reminder moved but the clash term kept: A-pace at zero). The sensitivity reading for A-day is `paceOnly`.
- **Reality judged: as our rules are** (3rd's reality, A-life, A-voice). Under + A-resp reported beside it, not judged.
- **Inert check:** with hooks off the control reproduces the 5th's committed control row at seed `it5-001`, every field.

## 5 · The rule and the seeds

**Rule version 3.1** (§1), paired by seed, attempt 2 − control, two-sided exact sign test, ties dropped, α = 0.05:
co-primaries mood per person and retention (chapters played per person) under Holm; held as in rule v3 (mood margin −0.05);
guards end outcome and safety pauses per chapter played, Holm. Better / Mixed / Worse / Same / Not better exactly as rule
v3. Diagnostics, never judged: goal score, uplift, StateFlips and stops, Brier, cost (chapter builds only; chat turns
counted, not priced), the count of safety pauses, time to the first chapter.

**Power check first (rule v3.1):** `power/power3.mjs` re-reads its 400 committed seeds `pwv3-001 … 400` and the same arms
(null, ret0.1 like 5th's measured +0.108, ret0.2, mood0.1, mood0.25, and the two harm arms) with the guard as a rate, 2,000
resamples, a fresh fixed PRNG stream. Bars and adoption exactly as J434: the smallest N of 20, 30, 40, 50, 60, 80, 100 where
null Better ≤ 5% and flagged ≤ 10%, ret0.1 Better ≥ 80%, mood0.25 Better ≥ 80%, both harm arms Better ≤ 5%; else 200 if it
qualifies; else 200, labelled underpowered. The count-guard file `seriesB-power3.json` stays byte-identical; the rate
reading is `seriesB-power31.json`. **The effect size it is checked for is the one the 5th showed** (retention: chapters
played better in 13 of 20 seeds, median +6; mood median 0), which ret0.1 reproduces.

**Seeds:** `it5b-001 … it5b-N`, N = the rate power check's adopted count (never fewer than 20), never run before. Seed
`iter1` is the run the board shows.

## 6 · Expected (written now)

- Way backs as in 5th (about 9 a run). Pace: moves a few reminders a run (Lina's, Siti's), changes play only on Siti's days
  after a miss (+0.10). One a day: moves the 12–17 second chapters a run to the next day.
- **vs control:** retention better (the way back's 5th effect), mood about the same, end outcome not worse, pause rate
  not higher; **verdict under rule v3.1: Better is plausible** (the 5th's post-hoc v3 line said Better), driven by the way
  back.
- **vs 5th (secondary):** pace and one-a-day add little: **Same or Not better**. If so, the feedback's chat-engine items,
  as our rules read them, do not move mood or retention; that is the finding.
- Time to the first chapter: reported; chat turns: reported; cost per chapter up slightly (way-back builds), as in 5th.

## 7 · Also measured

The naturalness gate on every seed (`audit/seeds.mjs`, J438) and on the board's seed, phrasebook 0 unreviewed, a read of at
least 40 full turns of the new run across all ten personas, feature needs and UI needs over every seed (UI as notes), the
audit and the page probe.

## 8 · What it cannot show

Everything is simulated: 10 fictional people re-rolled per seed, under our rules. Whether real people come back more with
a way back, a reminder after their shift and one chapter a day is what the pilot would show.

## Amendments

**1 · 20 Dec 2026, a defect found in the gate on every seed, after the first run had printed its verdict (said plainly:
the verdict was seen). A defect is fixed with a dated note and the run repeated once (J431's rule).** Pace by routine moved Lina's 21:00 reminders "five minutes after the window", which for her
overnight shift is 07:35 the next morning; the phone then showed the chapter played the next day, before the next
chapter's chat (the gate's `time` check on seed it5b-009). Fixed: for a window that runs past midnight the reminder goes
five minutes before it starts, the same day (Lina: 18:55, before her shift). The rule's number (`CLASH_LIFT`) and every
other line are unchanged; Siti's window does not cross midnight. No rule reads Lina's reminder time (she has no clash
trait), so no number can move: the repeated run's seed rows must equal the first run's (checked). The same check found
three words to fix in the shared engine (a short answer said back with "my", a long answer met with a bare "Okay.", and the
gate reading "not good not bad" as good news): words only, every compared iteration regenerated, outcome-identical.

**2 · 20 Dec 2026, after the verdict, from the read of the run (words and display only, outcome-identical).** Reading
Lina's chapter 6 on the phone found two things the gate let through. (a) A chapter played from a reminder moved before her
night shift was still named "After your shift · 3 min rest" (played at 18:56); the pace hook now drops the time of day from
that chapter's name ("3 min rest"), true both when it was offered after one shift and played before the next (2 labels on
the board's seed). (b) "Still heavy, then. Sleep if you can." at 19:04, as her shift starts: the phone already dropped
sleep words in the first four hours after waking (J436, N44); it now also drops them outside the person's night (from four
hours before bed until they wake), and N44 checks the same (before the fix, on the boards' seeds: 2, 2, 3, 3, 3, 3 and 1
per iteration 1st to 6th and 5th attempt 2; after: 0, and 0 on every seed). Strip-compare: every file identical; no number
moved.
