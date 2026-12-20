# J422 · Simulation Board: an adversarial validity audit of every iteration

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | The product owner |
| **Kind** | Code + audit (admin, staging only) |
| **Journal** | J422 in `docs/WORK-JOURNAL.md` |
| **Update** | U315 in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "Then make sure once more that our iterations are truly valid."

## Interpretation and assumptions

- A full, **adversarial** validity audit of Iterations 1st to 4th and of the new feature-needs analysis (J421): try to
  break each claim, not confirm it. Fix any real defect with a principled fix; say plainly if a number or a verdict
  changes; do not tune toward a result.
- Eight areas: reproducibility, pairing and fairness, independence, metric correctness, the verdict rule, persona and
  AI text, feature needs, records.
- The full method and results are in `docs/simulation/board/series-b/VALIDITY-AUDIT.md`.

## What was done

- `docs/simulation/board/series-b/audit/audit.mjs` (`--check`): **109 checks**. It recomputes the numbers from the
  JSON with code written for the audit (outcomes, uplift, typed, insights, distinct AKPs, the prediction loop and Brier,
  the goal score, cost per chapter and per StateFlip, the sign test, the verdict rule, every chip measure, pairing, the
  text checks, feature needs and the numbers in records) and compares them with the board's functions. Run against the
  code before the fixes, it fails 5 checks, so its checks can fail.
- `audit/page-probe.mjs`: the real page against the data, **61 of 61** numbers.
- A clean clone at `45dc9db`: every generator's `--check` byte-identical. Git history of the assumptions and the
  pre-registration checked by hand, plus a reading of 60 persona and 60 AI messages.
- **Six defects fixed:**
  - **D1:** a reality label on Iteration 4th's values (they read seed iter1 as our rules are; the verdict reads A-resp).
  - **D2:** "Insights seen" leaves repeats held by design out of the count (3rd and 4th: 10 of 41 → 10 of 12, 29 held).
  - **D3:** the power table never rounds to 0% or 100% unless exact (null at 50 and 100 seeds: 0% → <1%; +0.1 at 50:
    100% → >99%).
  - **D4:** feature needs read the 36 check-in notes (answer-back 2 → 8, now 2 people; messages 24 → 60).
  - **D5:** the CHANGE-LOG code fence.
  - **D6:** "What we learnt" on 3rd and 4th still carried Iteration 2nd's wording (A-card named over 4th's A-resp
    numbers; "31 fired in a chapter never played", really 29 held and 2 unplayed).
- A **Validity check** line on Loop & math (`src/admin/data/simulation/validity.ts`, tested to equal `audit.json`'s
  summary), linking the audit file.

## Files and pages touched

- `docs/simulation/board/series-b/VALIDITY-AUDIT.md`
- `docs/simulation/board/series-b/audit/` (`audit.mjs`, `audit.json`, `page-probe.mjs`)
- `src/admin/data/simulation/`: `validity.ts` (+ test), `iterationValues.ts`, `iterationCompare.ts`, `seriesB.ts`,
  `featureNeeds.ts` (+ snapshot)
- `src/admin/pages/`: `SimulationVerdict.tsx` (`RealityNote`, power rounding), `SimulationBoardPage.tsx`,
  `SimulationLearning.tsx` (`ValidityLine`), `SimulationNeeds.tsx`
- `docs/CHANGE-LOG.md`

## Staging location

- `/admin/simulation?tab=math` (Validity check)
- `?it=series-b-iteration-4&tab=results` (reality note, insights seen, What we learnt)

## Goal, baseline and "done when"

Done when every claim the board makes has been attacked, every real defect is fixed or recorded as open with a reason,
and the full verification passes.

## Results and numbers

- **No iteration number changed. No verdict changed:** 2nd Same; 3rd Not better; 4th Not better under A-resp.
- 109 of 109 automated checks pass; 61 of 61 page numbers match the data.
- **Open:**
  - **O1:** A-card and A-life were committed together with their first results, so git cannot prove they came first.
    They are unchanged since. Proposed: an assumption goes in its own commit before any run.
  - **O2:** the ranking card shows an internal id ("Calmness (WS-M2) … check-in(s)").
  - **O3:** a template slot reads "fixing feeling anxious or on edge".
  - **O4:** "Name your own reset cue" is repeated across chapters.

  O2 and O3 are copy fixes in the engine, left for the next run so that committed results are not rewritten.
- **By design, said plainly:** StateFlips and safety pauses are guards, so "Not better" for 3rd vs 2nd sits beside
  StateFlips up in 12 of 20 seeds and pauses down in 13.

## Verification

- `npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2` (208 files, 1,442 passed), `npm run build`.
- Every generator's `--check`, and `audit.mjs --check`.
- Playwright over 4 iterations × 6 tabs × 375 / 768 / 1440 with every disclosure open: no horizontal page scroll.
- Page probe 61 of 61.

## Commits

See U315 in `docs/UPDATE-LOG.md`.

## Open questions

- O1's proposed standing rule: an assumption is committed on its own before any run.
- The copy fixes O2 and O3, and O4 (playbook repetition), for the business owner.

## Related

- `docs/requests/J421-simulator-feature-needs.md`
- `docs/requests/J420-simulator-verdict-power-responsive.md`
- HANDOFF §4.8
