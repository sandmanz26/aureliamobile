# J432 pre-registration: Iteration 6th, a known life event stays in view

**Written 20 Dec 2026, after Iteration 5th was run, checked and committed (J431), and before any run of this change,
its power check or the seeds below; committed alone.** The machine-readable copy is `J432.json` beside this file; the
generator's constants must equal it (the audit checks). Nothing here is changed after a result is seen. A later change
is a dated amendment at the end, with its reason.

The product owner: "cek yang ke 5 dan lanjutkan ke 6" (check the 5th, then go on to the 6th). Iteration 6th is "a known
life event stays in view", built on 5th and compared with 5th.

## 1 · The change (one), on top of Iteration 5th

When a person has **told** the coach about a life event (`iteration3/life.mjs`: a deadline week, travel, a sick child, a
cold, a rota change, bad news, a good day), the coach keeps it in mind until it ends:

- **While it lasts**, every later chapter offered on a day the event is still on adapts the way the told day already
  does: a harder event (anything but a good day) makes the chapter shorter (half its length, at least 3 minutes) and,
  except for a deadline, moves the reminder after a miss to the morning; a good day changes nothing in the chapter. The
  coach says one line that it knows the event is still on, with **no question** (one such line a chapter).
- **Once it is due to end** (the first chapter offered on a day after its last day), the coach **asks how it went,
  once**, as the chapter's first question. Asked once, answered or not; never asked again.
- **Never forgotten or re-asked:** the natural layer's memory callback no longer brings a told event up on its own (it
  did, sometimes while the event was still on: "Hope the rota change went alright" on its second day); the lines above
  replace it, and a chapter with one of them has no other callback.

Events only seen in a connected calendar, and never told, keep today's behaviour (the told day only). Nothing else
changes: the way back of 5th, the chapter itself, the check-in, the steer, the referral, the playbook.

## 2 · How our rules read it (no new assumption)

- **While it lasts:** the existing play rule. A shorter chapter avoids the −0.12 for a chapter longer than the person's
  `maxMin` when the full length was over it and the half is within it; a morning reminder avoids the −0.10 kids'-bedtime
  clash (Siti). The life event's own effect (A-life) is unchanged: the event still lowers the chance to play.
- **When it ends:** the question is a typed question before the chapter, so the existing rules apply to it exactly as to
  a playbook question: it is answered if a roll (new key `<person>|<chapter>|lvask|<event>`) is under the person's talk
  rate (times a life event's effect, if one is on), counts as one of the chapter's at most two questions, and when it goes
  unanswered it costs −0.10 on that chapter's play chance and nothing more is asked that chapter. That is a cost the
  change carries under our rules, not hidden.
- The answer is a short line from a new bank of each person's own words (content only, by the event's kind: busy, hard
  or good), under five words, picked by a new roll key; the coach says it back through the natural layer's existing
  short-echo rule.
- No rule ties a chapter's length or a coach line to how a person feels, so **mood per person can move only through who
  keeps playing** (as in 5th). No assumption is added; the assumption registry is unchanged.

## 3 · The comparison

- **Control = Iteration 5th as committed** (Iteration 3rd's product + the way back, learner L-v2 among the plan's own
  leads, the frozen engine with the hook points). **Iteration 6th = the control + the change.** Same learner, priors,
  Thompson keys, stay rule, people order, seeds and reality; only the switch differs (asserted).
- **Inert proof:** at seed `it5-001` the control must reproduce Iteration 5th's committed row field for field (both
  realities); the engine hash is unchanged (`engine.mjs --check`).
- **Reality for the verdict: as our rules are** (Iteration 3rd's reality: A-life, A-voice). + A-resp reported, not judged.

## 4 · The verdict rule: version 2, unchanged

As J430 / J431: mood per person decides (better in more seeds, median > 0, sign test p < 0.05); end outcome (StateFlip 2,
stopped 1, safety pause 0) and chapters played guard under Holm (worse only with more seeds worse and Holm p < 0.05);
Worse, Mixed, Same, Not better as written there. Diagnostics, never judged: chapters adapted while an event is on,
end-of-event questions asked and answered, StateFlips, pauses, stops, goal score, uplift sums, Brier, cost.

## 5 · The power check for this mechanism (before the run)

- **Seeds:** `pw6-001 … pw6-400` (fresh), 2,000 resamples at 20, 30, 40, 50, 60, 80, 100 and 200 seeds.
- **Base:** the control (Iteration 5th), as our rules are. **Arms** (paired on the same seed): **plant r** = every
  chapter offered on a later day of an event the person told (not the day they told it) has its play chance +r on each of
  its days, nothing else (r = 0.1, 0.2, 0.3); **null** = the base again.
- **Reported:** how often mood per person, the end outcome and chapters played move the right way (more seeds better,
  p < 0.05), how often the verdict is Better and flagged Worse; how many such chapters a run has.
- **The mechanism's own size**, from the base arm only: over those chapters, the mean of 0.12 if the chapter's length was
  over the person's `maxMin` and half of it is within it, + 0.10 for a reminder in the kids' bedtime that the morning
  would avoid (computed as the engine's clash rule would).
- **Seed count (adoption), the same rule as 5th's:** N = the smallest of 20, 30, 40, 50, 60, 80, 100 at which **plant
  0.2** moves chapters played or the end outcome the right way in at least 80% of resamples; if none does, **20**,
  labelled underpowered for this mechanism.

## 6 · Seeds

`it6-001 … it6-N`, N from §5, never run before. Seed `iter1` is the run the board shows (both arms).

## 7 · Expected (written now)

- **Told events:** about 10 to 15 a run of 10 people; **chapters adapted while an event is still on:** a handful a run;
  **end-of-event questions:** about as many as told events whose end the person reaches, answered about as often as other
  typed questions (a third to a half).
- **Mood per person:** about the same. **Chapters played:** about the same (the shorter chapters while an event is on
  help a little; an unanswered end-of-event question costs a little). **End outcome:** about the same.
- **Verdict: Not better.** Feature need "keep a known life event in view" (event-span) lower: only calendar-only events
  left. Cost a little lower (shorter chapters while an event is on).

## 8 · What counts

Better / Mixed / Worse / Same / Not better exactly as §4. One attempt. A defect found in the check (a broken rule, a gate
failure, a wrong number on the page) is fixed with a dated note and the run repeated once; a result is never a defect.

## 9 · Also measured

Feature and UI needs for every seed of the 6th arm as our rules are, aggregated; the naturalness gate on 6th's file; a
read of at least 30 turns including the chapters during and after a told event; the audit; the page probe; all 100
business-owner actions; no skipped chapters.

## 10 · The coach's and the people's new words

Part of the iteration (`iteration6/lifeview.mjs`), not the engine, following the natural-conversation skill: the event
named the way the coach already names it (`EVENT_GIST`), never its catalogue or internal label; the while-it-lasts line
asks nothing and gives no advice; the end question is one question whose possible answers are the person's bank (C5);
no evening words to day people (C7); at least three variants per kind and tone, spread over people (C3); the people's
answers are short, in their own register, English only, no thanks or app praise, no digits. Display text never feeds a
rule.

## 11 · What it cannot show

Everything is simulated under our rules. Whether a real person feels better looked after when the coach remembers what
they told it is what a pilot or interviews would show; here it can only move whether they play.

## Amendments

None.
