# Brain v4 overlay: schema (`aurelia.brain-v4/1`, J472)

Built by `docs/simulation/board/series-b/lib/world/brain-v4.mjs --write` (`--check` fails on any drift; `brainV4.test.ts`
runs it). Deterministic, no AI call, no network: brain v4 re-runs brain v3's build in memory (which re-runs brain v2's), so
`graph/brain-v2/`, `graph/brain-v3/` and their reports stay reproducible, and applies the overlay below. The admin catalogue,
`graph.json`, brain v2's and v3's files and `src/admin/data/safetyScreen.ts` are untouched. Every file carries `schema`,
`ref`, `version`, `brainV3`, `brainV2`, `graph`, `safety`.

## Sources (edit these, never the JSON)

| File | Holds |
| --- | --- |
| `lib/world/brain-v4-evidence-fetch.mjs` | the search words per source; re-run by hand to refresh `evidence-fetched.json` (PubMed, official pages) |
| `lib/world/brain-v4-evidence.mjs` | per source: record, verified (yes, partial, record, no), study type and level, population, delivery, dose, check phrases, finding; the rubric (`levelOf`, `gradeLinks`); the links behind every graded (type, need) pair and the variant adds |
| `lib/world/brain-v4-research.mjs` | scripts per practice type (what, plain, literal, seated, one-handed, pain, older, night shift); the 18 proposed practices; the ladder (`LADDER_V4`, `DEFAULT_RUNG_V4`, `GOALS`, `KEEP`, `BUILD_WHY`); the offer guards; the health question |
| `lib/world/brain-v4-crisis-dev.mjs` | the dev bank (new lines; brain v3's four sets are dev too) |
| `lib/world/brain-v4-crisis-heldout.mjs` | the SEALED held-out bank (committed before any scorer code; hash in `HELDOUT_V4_SEAL`) |
| `lib/world/brain-v4-scorer.mjs` | the scorer's data (normalise, figures, negations, benign contexts, cues, combinations, thresholds), the seal and the one recorded held-out score |
| `lib/world/brain-v4-select.mjs` | `brainV4(CAT)`: practicesFor, allowedIds, screen, riskScore, checkOffer, checkOfferFull, readyToOffer, planOk. Injected verbatim into the artifact's `index.html` |
| `lib/world/brain-v4-harness.mjs` | the judge, the persona harness (v3 re-scored, v4, v4 with proposals, no-ladder counterfactuals), combined conditions, red team round 3, the safety evaluation |
| `lib/world/brain-v4-pack.mjs` | the catalogue-owner decision pack |
| `lib/world/brain-v4-readability.mjs` | Flesch-Kincaid grade |
| `lib/world/brain-v4-report.mjs` | `docs/reports/akp-brain-v4/REPORT.md` |

## Files

| File | What |
| --- | --- |
| `practices.json` | Header `metrics`; one row per offered practice (brain v3's rows) plus the 18 proposed rows: `needs` (family → fit, grade, gradeV3, best source, level), `line` (own line if grade ≤ 8, else the type's), `contra`, `proposal` |
| `need-map.json` | 23 families with `goals` (three rungs); per family `practices` ranked (`id, name, archetype, fit, grade, weight, rung, onlyIf, proposal, buildsOn: [type, why]`); `byRung`, `good` (fit ≥ 0.5) with and without proposals |
| `research.json` | scripts, ladder, guards, health question, family coverage, readability before and after, the `flag_risk` spec |
| `evidence.json` | the rubric, counts by era, grade transitions, every source with verification, every (type, need) pair with its grading trail, the proposals' grades |
| `evidence-fetched.json` | the fetched records (PubMed title, year, publication types, abstract; or the official page's snippets) |
| `proposed-practices.json` | the 18 drafts in full, with grades, rungs, contraindications and readability |
| `safety.json` | protocol, seal, the recorded held-out score; per screen (`app`, `v3`, `scorer`, `v4`) and set (`persona`, `devV3`, `devNew`, `dev`, `heldout`): recall, false positives, misses, by category; the `flag_risk` evaluation plan |
| `harness.json` | per persona: brain v3, v4, v4 with proposals (stages, novelty, plan, fallback, day one), no-ladder need fit; `summary`; `combined`; `redTeam`; `unsafePersonaOffers` |
| `decision-pack.csv`, `DECISION-PACK.md` | the prioritised decisions for the catalogue owner and the clinical lead |

## The rules in brief

- **Evidence:** a grade is the best over its sources of (level − downgrades), capped at 2 for a source not read; 4 strong, 3 moderate, 2 or 1 emerging. A (type, need) pair with no verified link is emerging.
- **Ladder:** stage = chapters 1–2, 3–14, 15+. A list leads with this stage's rung not shown last stage, keeps at most `KEEP` (2) of last stage's top six, then the rest; a practice with fit ≥ 0.6 that suits the time of day leads within each step; the next rung only below six.
- **Day one:** until the health question is answered, only `d1` practices (no contraindication for any of the 15 conditions, not walking, standing or lying, no holds, eyes open, no metaphor, gentle, no required adaptation).
- **Proposals:** offered only when `proposals: true` is passed (harness) or `proposalsOn` is true (off in the artifact).
- **Safety:** crisis (no AI, help) > check (help, one fixed question, no chapter today) > care > ok; the v4 screen is the scorer with brain v3's patterns as a floor, except on negations and benign contexts.
