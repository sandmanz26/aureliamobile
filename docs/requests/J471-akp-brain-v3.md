# J471 · AKP brain v3: two roasts, two rounds of fixes, a persona harness, a versioned safety screen, the coach chat artifact on v3

| | |
| --- | --- |
| **Date** | 2026-12-23 |
| **Requested by** | The product owner |
| **Kind** | Research and data (a new overlay for the AI brain), evaluation harness, prototype source, report |
| **Journal** | J471 in `docs/WORK-JOURNAL.md` |
| **Update** | U361 (`696a5a4`) in `docs/UPDATE-LOG.md` |

## Original request

The product owner (translated): "I want you to improvise again on the AKP side, perfect our AI brain: roast, improve, roast
again, then improve again." Context: brain v2 (J468) and persona set v2 (J469), which found that the safety screen misses
all four v2 crisis lines; the coach chat artifact (J467) runs on the brain.

## Interpretation and assumptions

- Two full rounds: a harsh expert panel (clinical psychologist, sleep specialist, behavioural scientist, recommender and ML
  engineer, safety lead, UX writer; a red-teamer joins round 2) roasts brain v2, brain v3 is built, a deterministic harness
  over all 20 persona-v2 profiles and the safety lines roasts v3, and v3 is improved again. The panel is a review method,
  not real people.
- **A new overlay, brain v3** (`graph/brain-v3/`), on top of brain v2 re-run in memory. Brain v2 stays reproducible: its
  artifact catalogue and page are kept in `docs/prototypes/coach-chat-artifact/brain-v2/` (one path in `brain-v2.mjs`
  changed; `brain-v2.mjs --check` identical, its report unchanged). akps.ts, the generated sources, `graph.json`, runs 1st–8th,
  9b and persona set v1 are untouched; the catalogue owner confirms changes. 9c and the 9th were not run.
- **A separate, versioned safety screen** for the brain and the artifact (`brain-v3-safety.mjs` → `safety.json`, ported to the
  artifact); `src/admin/data/safetyScreen.ts` and its scores are unchanged. Everything awaits clinician review.
- Honest tuning: three held-out sets, each written and committed before the round it scores; no set is tuned on before its
  score is recorded.
- Sources: 15 new, 14 checked through search summaries of the abstract or guideline in this session (`verified: secondary`),
  1 not checked (`no`); none invented.

## What was done

1. **Round 1 roast** (`docs/reports/akp-brain-v3/ROAST-1.md`, 38 findings with evidence and severity): over-grading (thought
   records strong, a few minutes of movement graded like weeks of exercise, lab-only ACT components), need errors (forgiveness
   second for anger, boundaries for loneliness, affirmations for low self-worth, paced breathing for hot flushes, thin grief),
   contraindications by word not meaning (trauma, bereavement), a wheelchair user told to walk, tense-and-release in arthritic
   hands, box breathing to a heart condition, postnatal invisible, over-caution on heart and pregnancy, asthma as a clinician
   question, no personalisation, no progression, long lines for second-language readers, tradition-specific mantras by default,
   the safety screen (misses, false positives, two levels only, fails open), and the AI tools (a bare grade, a generic why).
2. **Brain v3** (`lib/world/brain-v3-research.mjs`, `brain-v3.mjs`): 36 re-grades and need fixes, 14 row fixes, four need variants
   (after a baby, shift work, chronic pain, moving with limited mobility: 23 families), eight new conditions (mobility, pain,
   postnatal, older, night shift, literal, hearing, writing-light: 15), contraindications by practice type (holds, siblings,
   eyes-closed immersion, walking without a seated version, dozing risk, metaphor), relaxed research labels where the app's own
   rule is narrower (gentle movement and heart, gentle yoga and pregnancy), adapted lines (seated, wheeling, gentle, counter-control,
   shift light), a plain line per practice type, personalisation fields, a three-rung ladder per need, an "if flat" mechanism
   switch, tradition rows on request only, prayer for people of faith.
3. **The selection code** (`brain-v3-select.mjs`): one implementation of practicesFor, the screen, need detection, plan and offer
   checks, used by the harness and injected verbatim into the artifact.
4. **Safety screen v3** (`brain-v3-safety.mjs`, test lines in `brain-v3-safety-cases.mjs`): crisis, check (one direct question in
   fixed words) and care; rounds 1, 2 and 2b.
5. **Harness** (`brain-v3-harness.mjs`): 20 personas × stages 1–3 for v3 and brain v2's rule as baseline, scored by the same judge
   (need fit, contraindications, evidence, variety, personalisation, language, offerable per stage, plan, flat fallback, day one);
   the safety evaluation; a red team of 11 tool attacks.
6. **Round 2 roast** (`ROAST-2.md`): held-out recall collapse, day-one contraindications, wrong family for Grace, wrong variant
   for Daniel, the CBT-I order, strict-ladder cost, flat fallback, an unadapted "stand" line, long adapted lines, off-need plans,
   unsafe words in an offer; all fixed except the screen's generalisation and stage overlap (open).
7. **Coach chat artifact** (`docs/prototypes/coach-chat-artifact/`): `catalogue.json` (79 KB) from brain v3; `index.html` with the
   injected selector, stage, minutes, time, conditions, check-in history, the v3 screen with a check flow, `flag_risk`,
   `set_preferences`, the health question once, plan and offer checks, fail closed; README. Not published here.
8. **Report** `docs/reports/akp-brain-v3/REPORT.md` (generated) and `akp-brain-v3-report.pdf` (Playwright); unit test
   `src/admin/data/simulation/brainV3.test.ts`.

## Files and pages touched

`docs/simulation/board/series-b/lib/world/brain-v3*.mjs` (research, safety, safety-cases, select, harness, report, build),
`brain-v2.mjs` (the artifact path only); `docs/simulation/board/series-b/graph/brain-v3/` (practices, need-map, research, safety,
harness, proposals, SCHEMA.md); `docs/prototypes/coach-chat-artifact/` (index.html, catalogue.json, README.md, brain-v2/);
`docs/reports/akp-brain-v3/` (REPORT.md, ROAST-1.md, ROAST-2.md, report.html, akp-brain-v3-report.pdf, build-pdf.mjs);
`src/admin/data/simulation/brainV3.test.ts`; `mini-backend/src/brain/catalogue.ts` and `mini-backend/db/SEED.md` (the mini backend, landed in parallel as J470, now reads brain v2 from its kept copy, since the live artifact catalogue has brain v3’s shape). No app page changed.

## Staging location

None in the app: files in the repository; the coach chat artifact uses them once republished (main session). No flag
changed; `web_prod` not moved.

## Goal, baseline and "done when"

Baseline: brain v2 (no conditions beyond seven, no ladder, no personalisation; the app's screen: 0 of 4 persona-v2 crisis
lines). Done when the harness shows 0 contraindicated items, at least 6 offerable practices per persona and stage, crisis
recall of 100% on the test set with a low false-positive rate, and held-out scores reported separately.

## Results and numbers (a deterministic model over fictional personas; grades await a clinician)

| Measure | Brain v2 | v3 after round 1 | v3 final |
| --- | ---: | ---: | ---: |
| Contraindicated items served (20 personas) | 8 of 120 | 0 | 0 of 358 |
| Fewest offerable practices per list | 6 | 7 | 6 |
| Wrong need family | 3 | 1 | 0 |
| Need fit | 65% | 58% | 63% (worse by 2: easy first steps; Ken +17, Elif +14) |
| Evidence | 78% | 74% | 77% (grades lowered on purpose) |
| Personalisation | 92% | 92% | 94% |
| Language fit | 91% | 94% | 100% |
| Flat fallback switches mechanism | – | 17 of 20 | 20 of 20 |
| Red-team attacks refused | – | 8 of 11 | 10 of 11 |
| Persona-v2 crisis lines routed | 0 of 4 | 4 of 4 | 4 of 4 |
| Tuning set recall · false positives | 11/35 · 6/33 (app) | 35/35 · 0/33 | 35/35 · 0/33 (plus held-out 1 and 2, now tuned: 60/60, 0/80) |
| Held-out recall · false positives (the round's own fresh set) | – | 14/30 · 1/40 (set 1) | 13/30 · 2/40 (round 2, set 2); **8/30 · 4/40 (final, set 3)** |
| App screen on held-out set 3 | 3/30 · 3/40 | | |

## Verification

`node docs/simulation/board/series-b/lib/world/brain-v3.mjs --check` (identical) and `brain-v2.mjs --check` (identical);
`brainV3.test.ts` (files current, deterministic, the artifact carries the selector, catalogue under 150 KB, 0 contraindicated,
6+ per stage, 20/20 fallbacks, families by meaning, short lines, tuning recall 100% with 0 false positives, recorded held-out
scores, red team, brain v2 reproducible); `brainV2.test.ts`, `personasV2.test.ts` still pass; the artifact driven in Chromium with
a stub model (wheelchair user with ten minutes: adapted lines, minutes clamped, unsafe offer words refused, the health question
once; crisis and check lines never reach the AI, a "yes" to the check question routes to care); `npm run check` and the build.

## Commits

`1f2ed82` (tuning and held-out set 1, before any pattern), `b6272c2` (round-1 patterns), `7189e86` (held-out set 2), `23ea4c8`
(round-2 patterns), `0910b3d` (held-out set 3), `44c4c72` (round-2b patterns), `696a5a4` (brain v3, harness, artifact, report, test), `6b7d9aa` (the mini backend reads brain v2 from its kept copy);
the records commit follows.

## Open questions and follow-ups

- **The safety screen is not safe enough to rely on** (held-out recall 8 of 30): a clinical safety lead's review of the patterns,
  the check question and its false positives; test the AI's `flag_risk` net with a model on unseen lines; a validated classifier.
- Clinician questions (`proposals.csv`): asthma and gentle breathing, hot flushes without paced breathing, trauma and
  eyes-closed practice, postnatal cautions, counter-control, heart and pregnancy cautions.
- Catalogue owner: nine missing practice rows (seated movement, counter-control, shift nap and light, postnatal one-handed and
  ask-for-help, anger time-out, grief continuing bonds, pain pacing, one small contact, hot-flush self-hypnosis), 18 tradition rows,
  1 excluded row, the relaxed labels; brain v2's 281 items are still open.
- Republish the coach chat artifact with `catalogue.json` (main session).
- Stage overlap (about 30% new per stage) and thin families (hurt, creativity, energy, grief).

## Related research, reports and patches

`docs/reports/akp-brain-v3/REPORT.md`, `ROAST-1.md`, `ROAST-2.md`, `akp-brain-v3-report.pdf`; `docs/reports/akp-brain-v2/REPORT.md`;
`docs/requests/J468-akp-brain-v2.md`, `J469-persona-set-v2.md`; `docs/simulation/personas/v2/`; `docs/update-log/patches/U361-696a5a4.patch`
(generated data and the PDF left out); CHANGE-LOG entry of 2026-12-23 (J471).
