# J452 · The 9th: ready candidates (DRAFT, not a pre-registration, not run)

**Status.** Draft written on 2026-12-21 for the product owner's "fix the list before running the 9th so nothing is
missed". It is not the 9th's pre-registration: the 9th's request picks one candidate (or an ablation set) from
`lib/configs/9-ready.mjs` `CANDIDATES`, copies the chosen part into `prereg/J###-iteration9-attempt1.{md,json}`, commits
and pushes it before any run (rule: pre-registration first). Every candidate below **may move outcomes**; that is why none
was done as a words fix.

All simulated. The board's seed and the 8th's files are the evidence.

## The candidates

| Id | From the list | What changes | What may move | Byte-identical when |
| --- | --- | --- | --- | --- |
| `lowMoodPool` | M6/M7 (item 3) | Low mood's pool from the graph's reviewed edges: 14 named practices (was 1 the catalogue maps to SF-EMO-01) | mood of the three low-mood people, retention | pool = the plan's own leads |
| `stagePools` | item 5 | Each stage offers ≥ 3 named practices (13 chapters a run chose between 2) | the lead of chapters 1–2; mood under A-resp | `minPool: 2` |
| `paceDrop` | M9 (item 2) | Drop pace-by-routine: inert under our rules | nothing | always |
| `paceWorld` | M9 (item 2) | A-pace-2: a reminder in anyone's busy window is half-seen (−0.05), pace lifts it | retention of Lina, Sofia, Budi, Hana | `BUSY_MISS: 0` |
| `fogPerson` | M11 (item 4) | Noor, foggy head, as an eleventh person in both arms | every cohort number | not added |

## Diagnoses (why the modules never acted)

- **Pace by routine (0 retry days lifted in 5th·2, 7th, 8th).** The only clash term in our rules is Siti's (a reminder
  in the kids' bedtime costs −0.10 on a retry day). The data-signals brain already moves her reminder to 21:45, outside the
  window, so the term is never on and A-pace has nothing to undo (`seriesB-iteration8a1.json`, Siti: "the brain moved the
  reminder to 21:45, outside the kids' bedtime, so no clash"). Its 6 moves a run are other people's reminders, which no
  rule reads. Recommendation: `paceDrop` unless the business owner wants busy windows to matter for everyone (`paceWorld`,
  a new assumption the pilot must check).
- **Learner L-v1 (0 choices in 1st–3rd).** It did act: 72 choices in the 1st and 92 in the 3rd, in the learned-weights
  variant arm (`seriesB-iteration1-variant.json`, `-3-variant.json`). The audit read the shown as-is arm, where no learner
  runs. In the 2nd it is listed in the product but no variant was run. Fixed read-side in J452 (`learner-v1.mjs`
  `firedOn: 'variant'`, `audit/mapping.mjs`); nothing for the 9th.

## The low mood mapping (item 3)

The catalogue tags practices with StateFlips by matching words, so SF-EMO-01 (low mood → emotional vitality) is served by
"Low-key lighting", "Low contrast", "Low horizon line", a low-pass filter and voice presets, and by one script (Emotional
Regulation). The plans lead with three good things, gratitude, self-compassion, writing it down, recharging and small lifts
of energy, which the catalogue never tags SF-EMO-01. The plan is right; the tags are wrong. `graph/reviewed-edges.json`
holds the reviewed edges (the plans' own, read-only, plus five more for the 9th: one small step, small goals, naming
feelings, feeling capable, noticing what helps; all already have reviewed plain names) and the rejected word matches.
To confirm with the catalogue owner; the admin catalogue itself is unchanged.

## Stages with only two candidates (item 5)

13 chapters a run (from the 5th) choose between two: chapters 1–2 of Maya, Tomás, Siti, Ken, Lina and Hana, and chapter 1
of Budi. Proposed pools in `9-ready.mjs` `stagePools`.

## Foggy head (item 4)

`lib/world/ready/fog.mjs`: Noor, 38, project manager; foggy after lunch on meeting-heavy days (moderate); Apple Health and
Google Calendar; ESTJ, Big Five O45 C75 E55 A55 N50, AI trust 0.5, disclosure 0.4 (J448 scales); a voice bank (6+6+6 typed,
5+5+5 notes, none shaped yes/no); a plan of three stages and 10 named practices (3 new plain names to enter through the
phrasebook: "One thing at a time", "Thinking clearly", "A slow body scan"); two check-in chip questions; first question,
reminders and acknowledgements in her afternoon. `fog-check.mjs` gates every line: 0 findings.

## Before the run

1. Choose candidates; write the pre-registration with thresholds, seeds (fresh), the power check and the ablations.
2. `run.mjs 9… --only words` puts every new line through the phrasebook; read them; accept.
3. The run's manifest records the graph version with `usedByRun: true`.
