# J468 · AKP brain v2: the script practices cleaned by meaning, evidence-ranked per need, before/after report

| | |
| --- | --- |
| **Date** | 2026-12-22 |
| **Requested by** | The product owner |
| **Kind** | Research and data (an overlay for the AI brain), prototype source, report |
| **Journal** | J468 in `docs/WORK-JOURNAL.md` |
| **Update** | U358 (`edf9b68`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "let's first tidy the AKPs, improve the AKPs, combine them with the other data, do deep
research on this, make the AI brain better; make a before/after progress report." Context from the same conversation:
the coach chat artifact (J467) offers practices only through the brain's catalogue tools, and the product owner asked
whether "AI brain + an AI model" beats a model alone. Known problems: StateFlip tags matched by words, not meaning (226
suspect edges, 486 templated definitions, 331 orphans, a 278-item review queue, J454); low mood was served "Call to
Action", "Goal Setting", "Feedback Mechanism"; sleep was served "Three good things".

## Interpretation and assumptions

- Work as a senior AI engineer with clinical-content care, on the **1,147 script practices** (the family the coach offers
  as a chapter's lead); music, image, video and voice keep their kit role.
- **An overlay, not an edit:** `src/admin/data/akps.ts` and the generated sources are the catalogue owner's to change; the
  brain reads `graph/brain-v2/`, and the catalogue owner decides through `proposals.csv`. `graph.json` and everything runs
  1st–8th read are untouched (their outputs stay byte-identical; nothing was re-run). The 9th and 9c were not run.
- Deterministic: rules plus reviewed judgement, each row with its rule; low-confidence rows go to the review list.
- Evidence grades are a literature summary, not a clinician's review. A source not re-checked this session is marked
  `verified: no` and treated as an assumption.

## What was done

1. **Research** (`lib/world/brain-v2-research.mjs`, also as `graph/brain-v2/research.json`): 19 need families covering all
   125 StateFlips (the five chat needs first), each with a summary, a referral line and sources; 66 practice types with a
   plain line, mechanism, fit and grade per family, minutes, contraindications, cautions, time of day and identity hints;
   51 sources, 30 checked against an abstract in this session, 3 through secondary reports, 18 from prior knowledge
   (assumptions). Per need: sleep (CBT-I: stimulus control strong; paradoxical intention, relaxation moderate; a sleep
   window strong but with weeks of lower alertness, so not self-guided; sleep hygiene weak alone; gratitude only
   correlational for sleep), stress and anxiety (slow and exhale-led breathing, PMR, mindfulness moderate; worry
   postponement emerging; defusion moderate; exposure therapist-only), low mood (behavioural activation and walking
   strong; self-compassion, problem solving moderate; gratitude and three good things small; affirmations can backfire
   with low self-worth), foggy head (micro-breaks, attention training, movement, sleep first: all emerging), and the rest
   at family level.
2. **Classification** of all 1,147 rows (`lib/world/brain-v2.mjs`): a real practice 490 (self-guided 298; no evidence
   known 131, mostly energy and esoteric healing; clinician-only 33; unsafe 28, intense breathwork), a concept or framework
   574 (DOJO objectives 151, frameworks 174, script building blocks 128, whole courses or therapies 72, states and skills
   28, sound 19, unmatched 2), a non-wellness term 27 (Call to Action, Feedback Mechanism, Goal Setting, Time Management,
   Accountability Partners…), a duplicate 56 (36 groups). Each row gets a plain name and one line, mechanism, evidence,
   minutes, time, needs by meaning (and `notFor`), contraindications (the `safetyScreen.ts` rules read at build time plus
   research labels), cautions, identity hints, its StateFlip tags marked kept or dropped by meaning, its reviewed edges,
   and a simulated signal from runs 1st–8th (labelled; ±0.01 tie-breaker only).
3. **Need map**: per family, the practices ranked by fit × evidence (+ reviewed edge, own line, tag kept, technique row,
   simulated), an `offer` of 12 with one per practice type first, and the first-line types with no catalogue row
   (`gaps`: a sleep window). `removed.json` lists every row left out and why, and the 29 reviewed edges dropped.
4. **The review list** (`proposals.csv`, 281 items ranked by impact): remove reviewed edge 29, retire non-wellness 1,
   missing practice 1, clinician question 4, word-matched tag 23, write definition 175, merge duplicate 36, confirm
   exclusions 3, classify 9.
5. **The coach chat artifact** (`docs/prototypes/coach-chat-artifact/`): `catalogue.json` regenerated from brain v2;
   `practicesFor` uses the need map (family of the StateFlip), only real practices, one per practice type first, no
   repeated plain name, and drops whatever the person's health notes rule out; a `note_health` tool and a message check
   for the seven safety-screen conditions; the AI sees evidence, minutes, best time and cautions; rules say prefer stronger
   evidence and never present a grade as a promise. Not republished here (the main session republishes it).
6. **Report**: `docs/reports/akp-brain-v2/REPORT.md` (generated by the same build) and `akp-brain-v2-report.pdf` (Playwright).

## Files and pages touched

`docs/simulation/board/series-b/lib/world/brain-v2.mjs`, `brain-v2-research.mjs`; `docs/simulation/board/series-b/graph/brain-v2/`
(`practices.json`, `need-map.json`, `removed.json`, `proposals.csv`, `research.json`, `SCHEMA.md`);
`docs/prototypes/coach-chat-artifact/` (`index.html`, `catalogue.json`, `README.md`); `docs/reports/akp-brain-v2/`
(`REPORT.md`, `akp-brain-v2-report.pdf`, `report.html`, `build-pdf.mjs`); `src/admin/data/simulation/brainV2.test.ts`.
No app page changed.

## Staging location

None in the app: files in the repository; the coach chat artifact uses them once republished. No flag changed; `web_prod`
not moved.

## Goal, baseline and "done when"

Goal: the brain offers only real practices, by meaning, with evidence and safety. Baseline: the J467 artifact's list
(reviewed edges, then StateFlip tags by words). Done when every script row is classified with a rule, every offered
practice has a line, grade, minutes and need, business terms and contraindicated practices are never offered, and the
catalogue owner has a ranked review list.

## Results and numbers (computed; evidence grades are a literature summary)

| Measure | Before | After |
| --- | ---: | ---: |
| Not-a-practice rows offered, 5 needs | 37 of 55 | 0 of 60 |
| Not-a-practice rows offered, all 125 StateFlips | 644 of 901 | 0 of 1,343 |
| Business terms offered, 5 needs | 4 | 0 |
| Suspect word-matched script tags the brain can serve | 23 | 5 (kept by meaning) |
| Script tags kept by meaning | 617 by words | 74 |
| Offered without a real definition, 5 needs | 5 | 0 |
| Orphan practices | 331 | 0 offered |
| Rows with an evidence grade | 0 | 470 (offered: strong 9, moderate 110, emerging 179) |
| Rows with a contraindication label | 111 | 160 |
| Contraindicated practices offered after a condition is named | 12 | 0 |
| Reviewed need edges kept | 49 | 20 |

Top of the offer, after: sleep, bed is for sleep (strong), not trying to sleep, slow breathing, tense and release;
stress, slow breathing, tense and release, long out-breath sighs, box breathing; anxiety, slow breathing, checking a
thought (strong), tense and release, noticing the moment; low mood, one small step (strong), moving a little (strong),
checking a thought, a self-compassion break; foggy head, a short break, one thing at a time, noticing the breath, an aim
for the day. Low mood no longer gets Call to Action, Goal Setting or Feedback Mechanism; sleep no longer gets Three good
things (it stays for low mood).

## Verification

`node docs/simulation/board/series-b/lib/world/brain-v2.mjs --check` (identical); `brainV2.test.ts` (files current,
deterministic, all 1,147 classified, every offered practice complete, no business term or not-a-practice for any of the 125
StateFlips, the named problems fixed, contraindications from `safetyScreen.ts` and none offered once named, `graph.json`
unchanged); `graph.test.ts` still passes; the artifact driven in Chromium with a stub model (sleep plus "I have asthma":
seven practices, no paced breathing, health notes shown); `npm run check` and the build.

## Commits

`edf9b68` (brain v2, artifact source, report, test); the records commit follows.

## Open questions and follow-ups

- The catalogue owner's decisions on `proposals.csv` (281 items), then fold the accepted ones into the catalogue.
- Four clinician questions (asthma and paced breathing, paradoxical intention, a self-guided sleep window, affirmations).
- A clinician's review of the evidence grades and the 18 unverified sources.
- Republish the coach chat artifact (main session).
- A future config may read brain v2 (not the 1st–8th, not the 9th as registered).

## Related research, reports and patches

`docs/reports/akp-brain-v2/REPORT.md` and `.pdf`; `docs/simulation/board/series-b/graph/QUALITY.md` (J454);
`docs/reports/ai-gap-audit-2026-12-22.md`; `docs/requests/J467-coach-chat-artifact.md`;
`docs/update-log/patches/U358-edf9b68.patch` (generated data left out); CHANGE-LOG entry of 2026-12-22 (J468).
