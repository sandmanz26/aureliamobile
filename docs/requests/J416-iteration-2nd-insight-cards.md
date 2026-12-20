# J416 · Simulation Board: Iteration 2nd, every new insight on a card, against Iteration 1st

| | |
| --- | --- |
| **Date** | 2026-12-18 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging) |
| **Journal** | J416 in `docs/WORK-JOURNAL.md` |
| **Update** | U310 in `docs/UPDATE-LOG.md` |

## Original request

(Product owner, in Indonesian.) "Continue to iteration 2."

Read as: run **Iteration 2nd**, the one change Iteration 1st's Next iteration tab planned: when the brain has a new
insight, the next After window shows it on an insight card in every chapter it fires, instead of only in the playbook's
few insight-card chapters. Everything else identical (personas, voices, sources, seeds iter1 + 19, plans, rules,
scoring, cost model, learning loop and variant). Register it as "Iteration 2nd" through the extensible registry with
Iteration 1st selectable as the baseline; every tab works for it; Results shows Iteration 2nd vs 1st with attribution
against a control and the 20-seed bands; check Iteration 1st's expectations against what happened; new AI ideas and a
fresh Next iteration tab proposing Iteration 3rd; persona voice rule kept (tests); the new cards in the phone through
the real Aurelia UI. Owner's style: icons, big numbers, few words, ⓘ for details, charts; desktop admin only.

## Interpretation and assumptions

- **Where the card goes:** in a chapter where `decideFromSignals` gives insights, the chapter was played, and no
  playbook card already carries them, the After window opens with a card (`DS-insight`, Flip Evaluator, "Something your
  data shows:") holding the brain's insight text, trigger and sources. "In every chapter it fires" is taken literally:
  the same insight is shown again when it fires again. An unplayed chapter has no After window (the journey ends there),
  so an insight there is not seen.
- **No persona rule reads a card.** Said plainly on the board. Reported twice, as the request preferred:
  - **as our rules are**: outcomes cannot move; the generator proves every end and every play is the same as Iteration
    1st under all 20 seeds, or refuses to write;
  - **with assumption A-card**, set on 18 Dec 2026 **before Iteration 2nd was first run**, hidden from the brain, never
    tuned: after a played chapter whose cards showed an insight the person had not seen, the next chapter's play chance
    is **+0.04**; if every insight shown was one already seen, **−0.02** (repetition). No mood effect (a card is not a
    practice). The control (Iteration 1st) runs under the same assumption, so only the change differs.
- **Attribution** = Iteration 2nd − control, per seed and with a two-sided sign test.
- **The learning variant** is re-run under Iteration 2nd and checked identical to Iteration 1st's (it reads no card), so
  the board loads Iteration 1st's variant file for both instead of committing a duplicate.
- **Engine:** one shared generator (`series-b/iteration1/simulate.mjs`) with two switches, both off for Iteration 1st;
  imported by `series-b/iteration2/simulate.mjs` it writes nothing and re-checks Iteration 1st byte for byte.
- **Next iteration:** Iteration 3rd = Stage C, one AI idea reviewed by a person, tested against Iteration 2nd.
  Expectations written now, before it exists.
- **Brain readiness:** reviewed; v13 recorded with no score change (the brain's rules and insights are unchanged; no
  real-user evidence; the learning judgement stays 94).

## What was built

U310 (staging, admin, `/admin/simulation`):

- Generator: `MODE` switches and `CARD_NEW` / `CARD_REPEAT` in the shared engine; the variant section as
  `buildVariant(ref)`; an `ENGINE` export; `series-b/iteration2/simulate.mjs` (four arms × 20 seeds, null check per
  seed, variant check, `--check`). Data: `src/admin/data/simulation/seriesB-iteration2.json` with `iteration`.
- Registry: `ITERATIONS` = Iteration 2nd (default) then Iteration 1st; new modules `vsBaseline` and `expectedActual`
  (Iteration 1st reads "not measured in Iteration 1st"); new values `mood-uplift`, `typed-answered`, `prediction`
  (readable from any run, listed by both).
- `iterationCompare.ts` (pure): types, `COMPARE_ROWS`, `attribution`, `seedDiff`, `changedPeople`.
- `SimulationCompare.tsx`: Results → **Iteration 2nd vs 1st** (reality switch "As our rules are" / "With assumption
  A-card", five big tiles, a 12-row table with control, this iteration, attribution and a 20-seed dot strip with sign
  test, who moved, learning-variant check) and **Expected vs actual** (four cards with a verdict); Next iteration → **the
  AI's ideas now vs Iteration 1st** (gone / kept / new).
- `nextIteration.ts`: `NEXT_EXPECT_3`, `NEXT_PLAN_3`, `NEXT_BY_ITERATION`, `nextFor(id)`, `expectedVsActual`; the Next
  iteration tab reads the open iteration's own proposal.
- `seriesB.ts findingsB`: Iteration 2nd's three findings and its next proposal.
- Behind the scenes labels the new card "Brain shows a new insight on a card"; the Learning tab notes the variant check.
- Tests: `iteration2.test.ts` (7), persona voice linted on both runs (`describe.each`), registry, page and seriesB tests
  updated; a page test for the comparison, expected vs actual and the Next tab.
- Docs: `docs/simulation/board/series-b/iteration2/README.md`; board README (Iteration 2nd, the rule for a change no
  persona rule reads, the registry note); Iteration 1st README (ran as Iteration 2nd; shared engine).
- Brain readiness v13 (no score change).

## Files and pages

- Page: Admin → Wellness model → Simulation Board (`/admin/simulation`, staging, `RELEASES.simulationBoard`), picker
  "Iteration 2nd · 18 Dec 2026 · 20 seeds" (default) and "Iteration 1st".
- Code: `src/admin/data/simulation/{simulation,iterationCompare,iterationValues,nextIteration,seriesB}.ts`,
  `src/admin/pages/{SimulationCompare,SimulationBoardPage,SimulationScore,SimulationLearning,SimulationRegistry}.tsx`,
  `src/admin/data/brainReadiness.ts`.
- Generator and data: `docs/simulation/board/series-b/iteration1/simulate.mjs`,
  `docs/simulation/board/series-b/iteration2/{simulate.mjs,sim.json,README.md}`,
  `src/admin/data/simulation/seriesB-iteration2.json`.

## Goal, baseline, done when

- **Goal:** know whether showing every insight changes anything, and say honestly what this simulation can and cannot
  tell.
- **Baseline:** Iteration 1st: 2/4/4, insights seen 5 of 44, typed 13 of 42, goal score −24.53, uplift 57, $38.48,
  uplift per $ 1.48, Brier 0.197.
- **Done when:** Iteration 2nd is selectable and default, every tab works, Results compares it with Iteration 1st (both
  realities, 20 seeds, attribution), the expectations are checked, the Next tab proposes Iteration 3rd, the phone shows
  the new cards, and both generators' `--check` pass.

## Results (simulated, honest, not tuned)

**As our rules are (seed iter1):** insights seen **5 → 42 of 44** (37 new cards: Maya 26, Siti 5, Lina 5, Hana 1; the 2
unseen fired in the chapter the person never played: Budi ch 1, Hana ch 3). Everything else identical: 2/4/4, 97
chapters, typed 13 of 42, feels better 59%, goal score −24.53, uplift 57, $38.48, uplift per $ 1.48, Brier 0.197. Under
all 20 seeds only insights seen differs (higher in 20 of 20).

**With assumption A-card (control = Iteration 1st with the same assumption):** 2/4/4 → **2/3/5**: Maya, shown the
same "tasks still open at 23:00" insight in almost every chapter, stops at chapter 21 instead of being paused for safety
at 29; Hana stops at chapter 3 instead of 4. Chapters played 98 → 88; insights seen 5 of 45 → 33 of 36; typed 13 of 42 →
12 of 36; feels better 58% → 61%; goal score −25.07 → −20.58; uplift 57 → 55; cost $39.04 → $35.27; uplift per $ 1.46 →
1.56; Brier 0.199 → 0.201. **20 seeds:** StateFlips 0 more / 1 fewer; stopped more in 3; chapters played more in 1, fewer
in 4; goal score better in 4, worse in 10 (p 0.18); uplift better 1, worse 3; prediction error worse in 11, better in 1
(p 0.006: the brain does not know about the nudge). **Read:** showing every insight works as designed, but no outcome
moves unless we assume a reaction, and under the reaction we assumed it does slightly worse because the brain repeats
one insight. Our assumption, not a finding about people.

**Expected (Iteration 1st's tab, written before) vs actual:** insights "all" → 42 of 44 (**partly**: all in chapters
played); outcomes "same" → 2/4/4 → 2/4/4 (as expected); feels better "same" → 59% → 59% (as expected); goal score
"≈ same" → −24.53 → −24.53 (as expected).

**The AI's own ideas:** "Insights never reach the person" is gone; mood falling after several chapters (wellness
reviewer), referral on small dips (clinical lead) and typed questions unanswered remain.

**Learning variant:** re-run under Iteration 2nd, identical to Iteration 1st's (null check, control, variant, 20 seeds).

**Next: Iteration 3rd (proposed, not run):** Stage C: a person reviews the AI's ideas and picks one; first candidate
needing no clinical review: typed questions → chips with an optional say more, for the people it fires for; control
Iteration 2nd, same 20 seeds. Expectations: typed answered up; outcomes a small move either way; goal score ± small.

## Verification

Typecheck, lint, `npx vitest run --maxWorkers=2` (full, after the last change), build, generator `--check`
byte-identical for Iteration 1st (`seriesB-iteration1.json`, `seriesB-iteration1-variant.json`, unchanged) and Iteration
2nd (`seriesB-iteration2.json`); Playwright 1440×900 on a local dev server with a throwaway site password: the picker
with both iterations, Results Iteration 2nd vs 1st (as our rules are and with A-card), expected vs actual, a new insight
card in the phone (Maya ch 3, the real chat UI), the Next iteration tab, Iteration 1st's Results with "not measured".
Screenshots kept outside the repo.

## Commits

`93468c7` (code, docs, data), then the records commit.

## Open questions

- Which of the AI's ideas does a person approve for Iteration 3rd? (product owner; the practice and safety ideas need
  the wellness reviewer and the clinical lead)
- Keep A-card as the standing assumption for card reactions, or replace it once there is real-user evidence?
- Should a repeated insight be shown again (as the planned change said) or only when it changes? Only with evidence.
- Unchanged from J415: whether a planted signal counts toward the learning judgement; ablations; the harness.

## Related documents

`docs/simulation/board/series-b/iteration2/README.md`, `docs/simulation/board/README.md`,
`docs/simulation/board/series-b/iteration1/README.md`, HANDOFF §4.8,
`docs/requests/J415-iteration-1st-credit-seeds-registry.md`.
