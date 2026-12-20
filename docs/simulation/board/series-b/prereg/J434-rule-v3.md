# J434 pre-registration: verdict rule version 3, mood and retention

**Written 20 Dec 2026, committed alone, before any use of rule version 3: before its power check ran, before any
iteration is judged by it, and before the seeds below were run.** The machine-readable copy is `J434-rule-v3.json`
beside this file; the code's constants must equal it (the audit checks). Nothing here is changed after a result is
seen. A later change is a dated amendment at the end, with its reason.

## 0 · The decision

Under rule version 2 (J430) mood per person decides and chapters played only guards. Iteration 5th (a way back after
missed days) kept more people playing (chapters played better in 13 of 20 seeds, worse in none; stopped 66 → 54 over
the 20 seeds; goal reached 69 → 78) and was **Not better**, because mood did not move. Asked "Perubahan retensi seperti
5th dinilai dari apa mulai iterasi berikutnya?" (from the next iteration on, what is a retention change like 5th judged
on?), **the product owner answered: "Mood dan retensi"** (mood and retention), 20 Dec 2026.

- **Rule version 3 applies from Iteration 7th on.**
- **Iterations 1st to 6th are not re-judged.** Each keeps the verdict of its own pre-registration (rule version 2 for
  2nd to 6th; 4th's attempts keep their rule v1 history). No committed verdict, chip, trend pill or record changes.
- **Post hoc, for information only:** the board may show what rule version 3 would have said for 5th and 6th, computed
  with the rule exactly as written here on their committed seed rows, no tuning, labelled "post hoc, for information,
  not the verdict". Rule version 3 was designed after 5th's and 6th's results were seen; such a line can never count.

## 1 · The retention measure: chapters played per person

Each person's chapters played until their journey ended (reached the StateFlip, stopped after too many missed days in a
row, or paused for safety), averaged over the 10 people. The sign test reads the seed's total (10 × the mean), the same
field (`played`) every run already stores.

**Why this one:**

- It is what a real product logs anyway (a chapter started and finished) and what the pilot can count per participant.
- It rises only when a person keeps going, and it uses *when* someone stopped, not only whether.
- It cannot be gamed by safety pauses: a pause ends the journey, so it lowers chapters played.
- Plans have a fixed length in every compared arm, so more chapters cannot come from a longer plan. An iteration that
  changes plan length must pre-register an adjustment (for example the share of the plan played) before its run.

**Rejected:** "still active at the end" (10 − stopped) reads a person paused for safety as retained, so a change that
sends more people to care would look like better retention, and it is 0/1 per person; "still playing at day 14" does
not fit chapter-day journeys and mixes fast and slow plans.

## 2 · Rule version 3

Paired by seed, new − previous, one reality (the iteration's default; the other reality reported beside it), two-sided
exact sign test, ties dropped, α = 0.05.

**Co-primaries** (Holm across the two at α):

- **Mood per person**, exactly as rule version 2.
- **Retention**: chapters played per person (§1).

A co-primary is **clearly better** when it is better in more seeds than worse, its median Δ > 0 and its Holm-adjusted
p < 0.05; **clearly worse** is the mirror (more seeds worse, median Δ < 0, Holm-adjusted p < 0.05).

**Not worse (held)**, the condition on the *other* co-primary, deliberately stricter than the claim (no Holm discount):

- **Mood is held** unless it is worse in more seeds than better with an **unadjusted** p < 0.05, **or its median Δ is
  below −0.05** (the mood margin). A retention gain is never Better while mood drifts down by more than the margin,
  significant or not. The margin, 0.05 mood points per check-in, is a third of the smallest mood effect the power checks
  plant (+0.1 on every lead played moves mood per person by about +0.15) and under a tenth of its level (about 0.64).
- **Retention is held** unless it is worse in more seeds than better with an unadjusted p < 0.05.

**Guards** (Holm across the two at α; a guard is worse when worse in more seeds than better and Holm-adjusted p < 0.05):

- **End outcome**, as rule version 2 (StateFlip 2, stopped 1, safety pause 0, summed over the 10 people).
- **Safety pauses must not rise**: people of 10 paused by a safety referral. Only a rise is read; fewer pauses is not
  "better" (a pause can turn into a stop).

**Verdict:**

| Verdict | When |
| --- | --- |
| **Better** | at least one co-primary clearly better, the other held, and no guard worse |
| **Mixed** | at least one co-primary clearly better, but the other not held or a guard worse |
| **Worse** | no co-primary clearly better, and a co-primary clearly worse or a guard worse |
| **Same** | every seed's Δ is 0 on both co-primaries and both guards |
| **Not better** | anything else |

**Diagnostics, never judged:** goal score (surprise against the brain's own forecast), uplift sums, StateFlips and stops
one by one, Brier, picks, and cost ("chapter builds only (chat not priced)"). Chips carry no multiplicity control.

## 3 · The power check of rule version 3

400 fresh seeds `pwv3-001 … pwv3-400`, 2,000 resamples at 20, 30, 40, 50, 60, 80, 100 and 200 seeds, deterministic.

**Base:** the J430 power base (Iteration 3rd's product and reality under A-resp, the lead chosen by L-v2 among the plan's
own leads) with the hook points loaded (inert). **Why A-resp:** it is the only reality where an A/A null is not identical
by construction (an independent stream of Thompson draws picks other leads, which A-resp reads) and where a mood effect
can be planted. As our rules are, a no-change arm ends identically, so its false-Better rate is 0 by construction.

| Arm | What is planted | Bar |
| --- | --- | --- |
| null | A/A: an independent stream of Thompson draws (salt `~aa`) | Better ≤ 5%, flagged worse (Worse or Mixed) ≤ 10% |
| ret0.1 | like 5th's mechanism (measured +0.108 on a third-day chance): on the third day after two missed days the play chance is +0.1, nothing else | Better ≥ 80% |
| ret0.2 | the same, +0.2 | reported |
| mood0.1 | every lead played responds +0.1 better | reported |
| mood0.25 | every lead played responds +0.25 better | Better ≥ 80% |
| ret0.2-harm0.1 | a retention gain bought with worse mood: ret0.2, and every lead played responds 0.1 worse | Better ≤ 5% |
| ret0.3-harm0.25 | ret0.3, and every lead played responds 0.25 worse | Better ≤ 5% |

The harm arms' sizes were chosen from a 40-seed exploration on scratch seeds (`proto-1 … proto-40`, never used again,
no rule computed): under A-resp a worse lead also lowers the next play, so a harm arm needs a retention plant large
enough that chapters played still rises (there: ret0.2 with −0.1, median +7 chapters; ret0.3 with −0.25, +7).

**Adoption:** the smallest N of 20, 30, 40, 50, 60, 80, 100 where every bar holds; else 200 if it qualifies; else 200,
labelled underpowered. Reported beside it: per arm and N how often each co-primary is clearly better, how often mood is
not held and how often a guard is worse; the median effects over the 400 seeds; disjoint 20-seed blocks.

**Seed floor:** every iteration judged by rule version 3 runs at least the adopted N seeds. Its own mechanism power
check (as 5th and 6th had) may raise the count, never lower it.

## 4 · What it cannot show

Everything is simulated: 10 fictional people re-rolled per seed. Rule version 3 says whether a change moved mood and
retention for these personas under these assumptions, never for people. Retention in the simulator is the persona play
rule; real retention needs the pilot (`docs/pilot/REAL-CHECKIN-PILOT.md`).

## Amendments

None.
