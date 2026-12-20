# J440 · Pre-registration: Iteration 8th, attempt 1 (a population prior: the coach starts from what earlier people with the same needs taught it)

Written 20 Dec 2026, before any discovery or confirmation run of this attempt and before its power check ran; committed and
pushed alone (after step 0 and after the assumption A-cohort, each in its own commit). Machine-readable twin:
`J440-iteration8-attempt1.json` (the generator refuses to run if the code differs).

## 1 · The request and how "good" is read

The product owner (20 Dec 2026, translated): run iterations up to the 10th; if a result is bad, repeat with different
parameters until it is good; nothing needs asking. The rule, as for the 7th (J439, registry decision D-7-good): **good =
Better under rule v3.1 against the current best product, now the 7th's attempt 1 (5th attempt 2 + learner L-v3,
`series-b-iteration-7a1`), on fresh discovery seeds AND on fresh confirmation seeds** of the same size. Each attempt a new,
pre-registered product change (a different hypothesis), pushed before it runs; at most three attempts for the 8th; never
the same comparison on other seeds, a changed analysis or assumed effect, or dropped seeds or people.

**Judged under A-resp (O84, decided by the lead as head of product, J440).** As our rules are, no product change can move
mood (a check-in's change is the person's own lift plus noise); per-person difference between practices is the premise of
the personalisation the product is built on. So from the 8th each step is judged primarily under A-resp, and every verdict
also reports our rules as the null check. A-resp is an assumption the real pilot must verify (the pilot must log which
practice each check-in follows).

## 2 · What step 0 found (before this file)

- **The 7th's A/A null (24% at N = 100) was a finite-pool artifact** (`power/aa-null.mjs`, 1,000 fresh seeds in five pools):
  the 7th's power check resampled with replacement from one pool of 200 seeds whose A/A arm happened to play more (110
  better / 80 worse, sign p 0.035); the same bootstrap on five fresh pools gives 0.2%, 1.4%, 1.4%, 0.7% and 10.8%, swinging
  with each pool's own split. Over the 1,000 seeds the A/A difference centres on 0 (chapters played 464 / 489, p 0.44; mood 496 / 500), and two
  salted streams behave like the unsalted one against a salted one, so the arms are not asymmetric (not b). The test's
  exact null (N seeds without replacement, each pair's arms swapped with probability 1/2) calls Better 1.9% at N = 100
  (2.6% between two salted streams), and ten disjoint sets of 100 call it Better 0 times: the test is not anti-conservative
  (not c). **The 7th's verdict stands**: its discovery and confirmation sign tests ran on fresh seeds and are exact; read with
  the exact null, its own power check would have adopted N = 50 (attempt 82%, null 1.7%), so its N = 100 was more than
  needed, not less.
- **The power check's null is therefore read with the exact null from the 8th on** (section 4); the 7th's bootstrap null is
  reported beside it, never used to adopt N.
- Words (outcome-identical, engine re-frozen): the filler bridge before a referral ("Idk, then.") is gone (the referral
  alone, NN1); Siti's "Dinner done by him. Something." reads "Good, one less thing with dinner sorted."; a bridge the phone
  shows on a later day than the person's message says which message it is about ("About last night."); the referral's text
  and its timing (O79) unchanged.

## 3 · Hypothesis, and why this one

The 7th found the learner far from the best: the lead practice's hidden response 0.12–0.13 against about 0.37 for the best
of the plan's own leads. The lead's reading was "starved of information: four check-ins in five are a face or a word". **On
development seeds that reading did not hold, and the numbers point elsewhere** (dev8-001 … 030, A-resp, the 7th's product;
never used for a verdict):

| Learner variant (development only) | Mood per person | Lead's hidden response |
| --- | --- | --- |
| L-v3 as the 7th (baseline) | 0.773 | 0.156 |
| L-v3 reading every check-in at full resolution (the felt 0–10 change, no band) | 0.767 | 0.167 |
| L-v3 with a reading after **every** played chapter (no skipped check-in), dev8-001 … 020 | 0.773 (base 0.769) | 0.185 (base 0.162) |
| L-v3 knowing each practice's shared part (what works for people in general; an oracle, not a product), dev8-001 … 020 | 0.998 | 0.304 |
| An oracle that knows each person's response (not a product), dev8-001 … 020 | 1.170 | 0.417 |

A richer or more frequent check-in barely moves anything (a person has about four choices per stage among about 3.3
practices: their own check-ins cannot separate the practices in time, however finely read). **What is missing is what works
for people in general**: A-resp gives each practice a shared part (half of the response) that is the same for everyone,
and a coach that knew it would lift mood per person by about +0.23. A cohort of ten people, each meeting a plan's
practices a few times, cannot learn it; a product that keeps what it learned from the people before can.

**Change (the only one): a population prior.** The coach starts each person from what the **30 earlier people with the same
needs** taught it (three earlier cohorts of the same ten needs through the same product), instead of from nothing. The
learner is L-v3, unchanged (the same reward, model, priors and choice); the earlier people's data reaches the measured
people only through L-v2's shared part, as data from other people always has. In product terms: personalisation is pooled
across users with the same need (a hierarchical prior), and each person's own check-ins move them from there.

**How it is simulated** (`iteration8/attempts.mjs`): before the measured ten, three earlier cohorts of the same ten profiles
run through the 7th's product under their own seeds (`<seed>~w1`, `~w2`, `~w3`: their own days, answers, play and life
events), in the same world: each practice's shared part of A-resp is the measured seed's, each earlier person's own part is
theirs. One learner carries through, with the earlier people under their own ids (`<id>~w<k>`). The measured people, their
rolls and the product they see are unchanged; as our rules are both arms end identically by construction (checked).

**Development, said plainly** (dev8 seeds, never used for a verdict): earlier cohorts 1, 2, 3, 5 gave mood per person 0.809,
0.851, 0.866, 0.878 against 0.769 (dev8-001 … 020); on dev8-041 … 080, 3 cohorts 0.857 against 0.790 (rule v3.1 would call
Better at 40 seeds: mood 30 / 10, median +0.078; retention 20 / 15), 5 cohorts 0.883. Three were chosen (a pilot-sized 30
earlier people; five added little). With the earlier people's data made uninformative (A-cohort at zero, below) 2 cohorts
gave 0.721 against 0.769: pooling can hurt when what worked for others does not carry.

## 4 · Design

- **Baseline:** the 7th's attempt 1 (5th attempt 2 + L-v3).
- **Arms:** base; attempt 1 (base + the population prior, 3 earlier cohorts). Same engine (re-frozen J440,
  outcome-identical), people order, priors, keys, hooks, seeds and reality for the measured people.
- **Reality judged: A-resp** (O84). As our rules are no rule reads which practice leads, so both arms end identically by
  construction: checked on every seed (every play, check-in value and end equal, or the run stops), reported as Same.
- **Rule v3.1**, unchanged: mood per person and retention (chapters played per person) co-primaries under Holm; Better = one
  clearly better, the other held (mood margin −0.05), neither guard worse (end outcome; safety pauses per chapter played).
  Cost reported, never judged (the measured people's chapters only; the earlier people's are theirs).
- **New assumption A-cohort** (registered in its own commit before this file): the 30 earlier people are like these ten (the
  same needs and profiles, their own responses re-rolled) and live in the same world (a practice's shared part of A-resp is
  the same for them). **Sensitivity reading, reported, never judged:** A-cohort at zero, earlier people whose practices'
  shared parts are re-rolled too (nothing they taught carries here), on the discovery seeds, under A-resp.
- **Power check first** (`iteration8/power.mjs --attempt 1`, fresh `pw8a1-001 … 200`, A-resp, 2,000 resamples): attempt 1 vs
  base resampled with replacement (as the 7th), and an A/A null (base vs base with an independent Thompson stream) read by
  **the exact null** (N seeds without replacement, each pair's arms swapped with probability 1/2; step 0), the 7th's
  bootstrap null reported beside it. **N = the smallest of 20, 30, 40, 50, 60, 80, 100 where attempt 1 is called Better in
  ≥ 80% of resamples and the exact null in ≤ 5%; else 100, labelled underpowered.**
- **Seeds:** discovery `it8a1d-001 … N`, then confirmation `it8a1c-001 … N`, fresh (never in any committed file, power
  check or step 0's A/A pools); the earlier cohorts' seeds are derived from them (`<seed>~w1 … ~w3`).
- **Good** = Better on discovery AND Better on confirmation. The confirmation runs whatever discovery shows; both shown.

## 5 · Protection against a lucky pass

Two independent fresh sets must each call the change Better at α 0.05 (Holm): a change with no effect passes about 0.05 ×
0.05 of the time per attempt, less since Better needs the right direction; three attempts at most keep it under about 1%.
Seeds, analysis, the assumed effects (A-resp, A-cohort) and the rule are fixed here.

## 6 · Expected (written first)

Discovery: Better (mood per person better in about 70% of seeds, median about +0.06 to +0.08; retention held; guards held).
Sensitivity (A-cohort at zero): no gain, likely Not better or worse on mood. As our rules are: Same, identical by
construction. Confirmation: Better with about the power check's probability. If attempt 1 is not good, attempt 2 is a
different hypothesis (never this prior with another cohort count, or on other seeds).

## 7 · What it cannot show

Everything is simulated: 10 fictional people re-rolled per seed, under our rules, A-resp and A-cohort, whose effect sizes are
ours. A Better here says pooling across people pays when practices have a shared part (what works for people in general) and
earlier users are like later ones; whether practices have one, and how big, needs real check-ins per practice (the pilot).
