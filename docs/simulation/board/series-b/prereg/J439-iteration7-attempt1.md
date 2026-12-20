# J439 · Pre-registration: Iteration 7th, attempt 1 (a learner that keeps what works: L-v3)

Written 20 Dec 2026, before any discovery or confirmation run of this attempt and before its power check ran; committed and
pushed alone. Machine-readable twin: `J439-iteration7-attempt1.json` (the generator refuses to run if the code differs).

## 1 · The request and how "good" is read

The product owner (translated): "After that's done, go on to iteration 7. Check first: if the result is bad, repeat with
different parameters until the result is good. Do the same up to 10." Earlier: play with the AKPs so the results are more
optimal; the goal of the series is a simulation as natural as possible, to learn what to fix for the MVP, aiming at the
business owner's goal (people come back and feel better, safely).

Read by the lead, as told to the product owner: **good = Better under rule v3.1 against the current best product (5th
attempt 2), on fresh discovery seeds AND on fresh confirmation seeds** of the same size. Each attempt is a new,
pre-registered product change (a different hypothesis), pushed before it runs. Never: the same comparison on other seeds, a
changed analysis, changed assumed effects, dropped seeds or people. At most three attempts for the 7th; if none is good, the
honest best is carried and what was learned is written down.

## 2 · Hypothesis

Mood has not moved in any step (0 of 6). **As our rules are, nothing the product does can move it**: a check-in's change is
the person's own lift plus noise (`simulate.mjs`: after = before + lift + A-resp × the lead's response + noise), and only
A-resp lets the practice that leads a chapter matter. Under A-resp the board's learner L-v2 picks the lead close to chance:
on development seeds the lead's hidden response averages 0.06 to 0.08, against 0.37 for the best of the plan's own leads. It
draws a Thompson sample and keeps the previous lead for two chapters of a stage whatever it showed.

**Change (the only one):** learner **L-v3** (`src/admin/data/simulation/personLearner3.ts`): L-v2's own estimate (the same
reward, model and priors), but it picks the practice with the highest posterior mean plus a small optimism bonus
(`OPTIMISM` 0.25 × sd), with no stay rule; ties are broken by the same Thompson uniforms (no new roll). In product terms: the
coach keeps the practice that is doing best for this person, and tries another when the evidence says so.

**Development, said plainly.** The choice rule and `OPTIMISM` were picked on development seeds `dev7-001 … dev7-040`
(A-resp, attempt 2's product), never used for a verdict: L-v2 mood per person 0.724; greedy 0.806; optimism 0.25 0.800, 0.5
0.795, 1 0.791; with L-v2's stay rule kept 0.783 (two chapters) and 0.741 (three); an oracle that knows A-resp (not a
product) 1.188 against 0.663 on the first 20. The discovery and confirmation seeds are fresh, so a choice made on the
development seeds cannot flatter them.

## 3 · Design

- **Baseline:** 5th attempt 2 (the way back, pace by routine, one chapter a day; L-v2 among the plan's own leads).
- **Arms:** base, attempt 1 (base + L-v3). Same engine (re-frozen J439, outcome-identical), people order, priors, keys,
  hooks, seeds and reality.
- **Reality judged: A-resp**, as J430 did for the 4th re-run (an AKP-selection change) and as rule v3 allows (one reality,
  the iteration's default). As our rules are no rule reads which practice leads, so both arms end identically by
  construction: checked on every seed (every play, check-in value and end equal, or the run stops), reported as Same.
- **Rule v3.1**, unchanged: mood per person and retention (chapters played per person) co-primaries under Holm; Better = one
  clearly better, the other held (mood margin −0.05), neither guard worse (end outcome; safety pauses per chapter played).
  Cost reported, never judged.
- **No new assumption:** the change is how the coach chooses among practices it already has. A-resp (18 Dec 2026, U308) is
  untouched.
- **Power check first** (`iteration7/power.mjs --attempt 1`, fresh `pw7a1-001 … 200`, A-resp, 2,000 resamples): attempt 1
  vs base, and an A/A null (base vs base with an independent Thompson stream). **N = the smallest of 20, 30, 40, 50, 60, 80,
  100 where attempt 1 is called Better in ≥ 80% of resamples and the null in ≤ 5%; else 100, labelled underpowered.**
- **Seeds:** discovery `it7a1d-001 … N`, then confirmation `it7a1c-001 … N`, fresh.
- **Good** = Better on discovery AND Better on confirmation. The confirmation runs whatever discovery shows; both shown.

## 4 · Protection against a lucky pass

Two independent fresh sets must each call the change Better at α 0.05 (Holm): a change with no effect passes about 0.05 ×
0.05 of the time per attempt, less since Better needs the right direction; three attempts at most keep it under about 1%.
Seeds, analysis, assumed effects and the rule are fixed here.

## 5 · Expected (written first)

Discovery: Better (mood per person better in about 70% of seeds, median about +0.08; retention held, about +2 chapters a
run; guards held, the pause rate a little lower). As our rules are: Same, identical by construction. Confirmation: Better
with about the power check's probability. If attempt 1 is not good, attempt 2 is a different hypothesis (never L-v3 again on
other seeds or with another `OPTIMISM`).

## 6 · What it cannot show

Everything is simulated: 10 fictional people re-rolled per seed, under our rules and A-resp, whose effect sizes are ours. A
Better here says the coach's choosing works when practices differ the way A-resp says they do; which practice helps whom
needs real check-ins (the pilot).
