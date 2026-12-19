# J425 · Simulation Board: heading levels, spacing on Results, a calmer interface, plain words on Next iteration

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Code (interface only) |
| **Journal** | J425 in `docs/WORK-JOURNAL.md` |
| **Update** | U318 (`64d4a4e`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U318-64d4a4e.patch` |

## Original request

The product owner (Indonesian, translated):

1. Fix the heading levels on the Simulation page so it is easier to read and understand.
2. The Results tab still feels too cramped between content blocks. Add some spacing so it is more comfortable.
3. The data inside is good and complete, but the interface still feels less than optimal.
4. On the Next iteration tab, the language is not easy to understand.

## Interpretation and assumptions

- Interface only. No data, number, verdict, generator output or simulation rule changes. Every generator `--check`,
  `audit.mjs --check`, the naturalness gate and the page probe must pass unchanged.
- “Heading levels” = one semantic and visual scale on all six tabs, no skipped levels, checked by dumping h1 to h4.
- “The language” = the visible words on Next iteration (titles, short lines, section names, `when` tags) in plain, short
  English; the technical terms (Stage C, Thompson, A-resp, AKP, sign test, p, priors) stay inside the ⓘ.
- Admin page, so responsive changes at every width are allowed. Consumer pages untouched.
- The pilot agent's “Next step: real check-in pilot” card (U317) landed during this work; it is kept and now opens the
  “What we’ll change next” section.

## What was done

**Heading scale** (`src/admin/pages/simulationUi.ts`, used everywhere on the board):

| Level | Use | Style |
| --- | --- | --- |
| h1 | page title (PageHeader) | unchanged, 26 / 30px |
| h2 | a section group on a tab, through `<SimSection>` | 18px semibold, icon in a 32px badge, one muted 13px line under it |
| h3 | a block or card inside a group | 15px semibold, muted icon |
| h4 | a card inside an h3 block | 13px semibold |
| label | the small uppercase line on a stat tile | 11px uppercase, a `<p>`, not a heading |

Before, Results mixed 15px h2 group titles with dozens of 11px uppercase h2s (Typed answers, Change sheet, AI cost …),
Simulation had one h2 (the persona name) and h4s with no h3 above them, and Learning / Data used / Next / Loop & math had
only small uppercase h2s. After: every tab is h1 → h2 groups → h3 → h4 (Playwright outline below).

**Section groups per tab** (each an h2 with an icon and a one-line description):

- Results: Verdict vs previous, People’s outcomes, How the AI performed, Feature needs, Cost, Caveats (as before).
- Simulation: People and their chats; What happened, moment by moment · {name}; How this was built.
- Learning: The learning test; Variant vs control · seed iter1; Ranking by learned weight; Causal network.
- Data used: The run at a glance; The people; Data, plans and practices; Metrics, rules and assumptions.
- Next iteration: What we’ll change next; Why; What we expect; How we’ll know.
- Loop & math: The evaluation loop; How we know it works; The math, step by step; Which AI-brain models are used;
  Assumptions and limits.

**Spacing rhythm** (gap on the parent, not margins on children; CLAUDE.md “one rule per gap”): 48px between groups
(`SIM_TAB`), 20px between the blocks of a group (`SimSection`), 12 to 16px between cards, 12 to 16px inside a card
(`SIM_TILE` 14/12, `SIM_CARD` 16/14), line-height 1.45 to 1.55 on running text, chips with 6 to 8px between them.

**Interface:**

- Verdict header: a status pill (Better green, Worse red, Mixed amber, Same / Not better grey), the word at 24px
  (20px on phones), the group chips under a “By group · seeds that moved” label; semantic colours only, the gold
  accent no longer marks Mixed.
- One disclosure style (`Disclosure`) for More detail, See all and Attempt 1 numbers: a bordered button with a chevron,
  the content 16px below without a second frame.
- Tab bar: the selected tab has a soft brand fill, a 3px underline and a brand icon; 40px tall.
- Cards: one anatomy (label, value at 26px tabular-nums, sub-line); fewer borders (caveats, reality note, validity line
  and “How we’ll know” sit on a tinted background instead of a frame); badges moved out of headings.
- Plain labels on two values used across tabs: Typed answered → Typed questions answered, Distinct AKPs led → Different
  practices leading (ids unchanged, so the page probe still reads them).
- Phones: the verdict icon hides below `sm`; plan and need cards put their tag under the text.

**Next iteration copy, before → after (examples):**

| Before | After |
| --- | --- |
| What we plan · Stop looping on pool size · Two runs, both not improved. | What we’ll change next · Stop changing the size of the practice list · We tried twice. Neither run improved. |
| Real check-ins first · Then priors that mean something. · Pilot | Collect real check-ins first · Then the AI starts from evidence, not a flat guess. · With the pilot |
| One experiment slot per stage · Plan’s leads + one new AKP at a time. · Variant, later | Try one new practice per stage · Keep the plan’s practices. Add one new one at a time. · Later, as a side test |
| Coarser check-ins and referral · Clinical lead | Face and word check-ins hide mood drops · Clinical lead decides |
| Stage C: one reviewed AI idea vs a control | Test one AI idea a person has reviewed (“Stage C.” moved into the ⓘ) |
| What we expect in After Iteration 4th (empty) | What we expect · “No guesses written yet: the next run is not set up.” |
| Same 10 personas, same 20 seeds, the previous iteration as control. Not run yet. | How we’ll know: three plain lines (same 10 people and 20 seeds; compared with the iteration before; the verdict says better, worse, mixed or the same, rule text in the ⓘ) and “Not run yet. When it runs: …” |

Every fact and number kept; the `ran` lines are split into short sentences with the same facts. `IMPROVEMENT_4` (read
by the Iteration 4th generator) is untouched.

## Files and pages

- New: `src/admin/pages/simulationUi.ts` (scale and rhythm), `src/admin/pages/SimulationSection.tsx` (`SimSection`,
  `Disclosure`; replaces `ResultGroup`).
- Changed: `SimulationBoardPage.tsx`, `SimulationVerdict.tsx`, `SimulationScore.tsx` (Next iteration), `SimulationTabs.tsx`
  (Data used), `SimulationLearning.tsx` (Learning, Loop & math), `SimulationCompare.tsx`, `SimulationThird.tsx`,
  `SimulationNeeds.tsx`, `SimulationRegistry.tsx`, `SimulationSeeds.tsx`, `SimulationPilotStep.tsx` (padding; “replace
  A-resp” → “replace our assumed responses”), `data/simulation/nextIteration.ts` (titles, short lines, `ran` lines),
  `iterationValues.ts`, `iterationCompare.ts`, `simulation.ts` (two labels), the board test.
- Page: `/admin/simulation`, every tab and iteration.

## Staging location

`/admin/simulation?it=series-b-iteration-4&tab=results` (and `tab=next`, `tab=simulation`, …) on staging.

## Goal / baseline / done when

- Goal: a reader can scan each tab by its h2s and see the verdict first.
- Baseline: Results had 21 headings of which 15 were 11px uppercase h2s; Simulation had no h3; Next had three small h2s.
- Done when: no skipped levels and a visible h2 group structure on all 6 tabs × 4 iterations; no page overflow at 375,
  768 and 1440; every check unchanged.

## Results

- Outline (1440, Iteration 4th): Results h1 → 6 h2 → h3 blocks (VsBaseline, Expected vs actual, Outcome of the 10
  people, Goal score by person, What the brain predicted …) → h4 chart cards; Next: h2 What we’ll change next / Why /
  What we expect / How we’ll know. Skipped levels: 0 in 24 tab × iteration pages (also 0 before, but the visual sizes
  did not match the levels then).
- Horizontal page overflow: none at 375, 768, 1440 × 6 tabs × 4 iterations, every disclosure open.

## Verification

- `npm run typecheck`, `npm run lint` pass; `npx vitest run --maxWorkers=2`: board tests updated honestly (persona name
  is now an h3, “Baseline: nothing to compare”, “Our guesses for Iteration 3rd”); in the full parallel run eight
  unrelated heavy data tests (roadmap, market validation, persona satisfaction …) hit the 5 s timeout under load and
  pass when run alone (68 of 68). `npm run build` passes.
- Generators: `iteration1..4/simulate.mjs --check` and `power/power.mjs --check` identical; `audit.mjs --check` 109 of
  109, identical to `audit.json`; `naturalness.mjs --check` 0 findings; `page-probe.mjs` 61 of 61 numbers match.
- Screenshots (before / after, 1440 and 375): Results top, Results full, Next iteration (4th and 3rd), Simulation.

## Commits

- `bf1bb2a` interface work; `64d4a4e` merge of `origin/web_app` (the pilot, U317) keeping its Next-tab card; records
  commit after.

## Open questions

- None new. The chips’ ⓘ wraps to its own line on a 375px phone; left as is.

## Related documents

- HANDOFF §4.8, `docs/simulation/board/series-b/VALIDITY-AUDIT.md`, J420 (Results grouped), J424 (pilot).
