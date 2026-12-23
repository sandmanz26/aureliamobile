# Brain v3 overlay: schema (`aurelia.brain-v3/1`, J471)

Built by `docs/simulation/board/series-b/lib/world/brain-v3.mjs --write` (`--check` fails on any drift; `brainV3.test.ts`
runs it). Deterministic, no AI call. Brain v3 re-runs brain v2's build in memory (its classification of the 1,147 script
rows is unchanged, and `graph/brain-v2/` stays reproducible) and applies the overlay in `brain-v3-research.mjs` plus the
versioned safety screen in `brain-v3-safety.mjs`. The admin catalogue, `graph.json`, brain v2's files and
`src/admin/data/safetyScreen.ts` are untouched. Every file carries `schema`, `ref`, `version`, `brainV2`, `graph`, `safety`.

## Sources (edit these, never the JSON)

| File | Holds |
| --- | --- |
| `lib/world/brain-v3-research.mjs` | new sources; eight conditions; four need variants; per practice type: posture, effort, eyes, holds, writing, metaphor, mechanism, tempo, plain line, adapted lines; the “if flat” mechanism map; the ladder (default rung and per family); re-grades; row fixes; tradition and faith words; need words; the offer deny list |
| `lib/world/brain-v3-safety.mjs` | the screen: figures of speech, patterns by round (`r2`, `r2b`, `r2drop`, `r2bdrop`), the check question |
| `lib/world/brain-v3-safety-cases.mjs` | the test lines: tuning, held-out 1, 2 and 3 (each committed before the round it scores), and the recorded held-out scores |
| `lib/world/brain-v3-select.mjs` | `brainV3(CAT)`: practicesFor, screen, detect, planOk, checkOffer. Injected verbatim into the artifact's `index.html` |
| `lib/world/brain-v3-harness.mjs` | the persona harness, the safety evaluation and the red team |
| `lib/world/brain-v3-report.mjs` | `docs/reports/akp-brain-v3/REPORT.md` |

## Files

| File | What |
| --- | --- |
| `practices.json` | Header `metrics`; one row per brain-v2 offered row with the overlay: `archetype` (and `archetypeV2`), `needs` (family → fit, grade, why), `dropped` (family → why), `contra` (`{condition, because, source}`), `onlyIf` (`faith`), `tradition`, `bonus` (the ranking extras), `rowFix` |
| `need-map.json` | 23 families (19 + 4 variants: `base` says when a variant applies). Per family: `practices` ranked (`id, name, archetype, fit, grade, weight, rung, onlyIf`), one row per plain name; `byRung`, `types`, `byGrade` |
| `research.json` | conditions (15), policy, variants, practice-type fields with cautions, ladder, re-grades, row fixes, need words, sources, relaxed labels, excluded rows |
| `safety.json` | protocol; per screen (`app`, `appV10`, `round1`, `round2`, `v3`) and set (`persona`, `tune`, `heldout1..3`): recall, false positives, every miss and false positive; the recorded held-out scores |
| `harness.json` | per persona: profile, brain v2 list and scores, brain v3 per stage (family, offerable, top six, scores), the 16-chapter plan, the flat fallback, day-one items; `summary`; `redTeam` |
| `proposals.csv` | the review list for the catalogue owner and the clinician (`rank, id, kind, need, impact, ids, ask, proposal, decision`) |

## The rules in brief

- **Ranking:** weight = fit × grade weight (strong 1, moderate .85, emerging .65) + 0.06 reviewed edge + 0.03 own line + 0.02 tag
  kept + 0.01 technique ± 0.01 simulated, as in brain v2. Variants take the best fit over their base families × a weight, then
  their own adds and drops.
- **Ladder:** rung 1 easy first steps, 2 the core habit, 3 doing it on your own. Stage = chapters 1–2, 3–14, 15+. A list puts
  this stage's rung first by +0.12, keeps earlier rungs, and adds the next rung only below six.
- **Conditions:** `avoid` = never offered; an adapted line (mobility, pain, night shift, older, postnatal) is required for those
  conditions; cautions are added per condition.
- **If flat:** two flat-or-lower check-ins in a row on a type remove it and lead with another mechanism (`ifFlat`).
- **Lines:** a plain line for second-language, literal and lower-literacy readers; adapted lines when a condition asks.
- **Safety:** crisis (no AI, help) > check (help, one fixed question, no chapter today) > care (session plus a line) > ok.
