# J428 · Simulation Board: a simpler Next iteration with features to build and UI to work on

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | product owner |
| **Kind** | Code (admin interface + a new pure analyser) |
| **Journal** | J428 in `docs/WORK-JOURNAL.md` |
| **Update** | U321 (`3bbd9dc`) in `docs/UPDATE-LOG.md`; patch `docs/update-log/patches/U321-3bbd9dc.patch` |

## Original request

The product owner (Indonesian, translated):

1. “The results are better already, but the Next iteration menu is still quite complicated and hard to understand.”
2. “In Next iteration I want there to be features and UI that must be worked on, if there are any.”

## Interpretation and assumptions

- Next iteration should read in about 30 seconds: one line on top, then what to build, what to fix on screen, what to
  do before the next run and how we will judge it. Everything else goes behind one Details disclosure.
- “Features” = the run's feature needs (`featureNeeds.ts`, J421) that are missing or partial.
- “UI” = a new, deterministic list of screen issues the run itself shows, mapped to real consumer screens and files.
  Nothing is invented: a check with no evidence says so; a check the run cannot measure says so.
- Data, numbers and verdicts unchanged. Admin page, so every width may change; consumer screens untouched.

## What was done

**New tab structure** (h1 → h2 groups → h3 cards; J425 scale and 48 / 20 / 16 spacing):

1. One line on top: “Next: collect real check-ins. Then build 5 features and fix 6 UI issues.” (Iteration 4th with the
   pilot card; without it, the plan's first step; older iterations: their plan's first step only.)
2. **Features to build**: cards from feature needs (missing or partial): plain name, one plain “why” line with “x of 10
   people”, priority word, status, group chips (People / AI / Cost / Safety), owner hint (Product / Design / Clinical
   lead), “Needs clinical review” on safety items, the full evidence, files and priority maths behind ⓘ. The High and
   Medium ones on top (5 for Iteration 4th), the rest behind See all.
3. **UI to work on**: new `uiNeeds.ts` + `uiNeeds.test.ts`, wired as module `uiNeeds` (tab next) in `FROM_4_ON`, so
   Iteration 4th and later have it and 1st to 3rd read “not measured”. Each card: what is wrong, where (screen), the fix,
   priority, “x of 10 people”, “Also a feature” when it overlaps one; evidence, verbatim examples and file paths behind ⓘ.
   “No UI issues found in this run” when empty; “checked, nothing found” and “not measurable” behind See all.
4. **Before the next run**: the pilot card (kept) plus at most 3 plan steps, numbered.
5. **How we'll know**: one line (same 10 people and 20 seeds, compared with the iteration before), the verdict rule
   behind ⓘ, and the run status line.
6. **Details** (one disclosure, its summary an h2): the rest of the plan, What we expect, the AI's own ideas, the AI's
   ideas now vs before. The old “What the product needs” block (`NeedProposals`) is replaced by section 2.

**Priority words** (`featureNeeds.ts`, `levelOf`, `PRIORITY_CUTS`): High = priority ≥ 30 (as urgent as a severity-3
problem for 3 of 10 people at high confidence), Medium = 15 to 29 (half that), Low < 15. Anchored on the formula, not
fitted; but set after Iteration 4th's feature priorities were visible (max 33), said here plainly. UI issues use the same
formula with a screen severity: 2 = the person cannot answer as asked or is told something untrue, 1 = wording.

**UI issues found in Iteration 4th** (snapshot in `__snapshots__/uiNeeds.test.ts.snap`):

| Issue | Where | Evidence | Priority |
| --- | --- | --- | --- |
| The plan card names a practice, then a different one plays | Plan card (`src/v10/FlipPlanCardV10.tsx`, sim `SimChatScreen.tsx`) | 37 of 39 chapters on a plan card played another practice, 10 of 10 people (e.g. card “Respiratory Awareness”, played “Sleep Optimization”) | High (67) |
| Check-in questions a before-and-now scale cannot answer | Check-in after a chapter (`ChapterCheckIn.tsx`; copy `v4/templates.mjs`, `voices3.mjs`) | 50 of 100 check-ins ask a yes-no or open question (“Did the cue feel natural and easy to start? Tap a face for before and now.”), 8 of 10 people | High (53) |
| An offer in words with no button to take it | Chat · weekly plan check (`ChatMessageItem.tsx`; `compose.mjs`) | 12 messages offer a lighter rhythm / maintenance with no chip for it, 5 of 10 people | High (33) |
| Catalogue practice names shown as chapter titles | Plan card and chapter card (`FlipPlanCardV10.tsx`, `SessionProgressCardV2.tsx`, `toThread.ts`) | 109 chapter cards, 33 names, 10 of 10 people | High (33) |
| Tap answers that don't answer the question | Chat · tap answers (`ChatMessageItem.tsx`; `templates.mjs` 021) | 4 yes-no questions (“Does worry about tomorrow keep pulling you back on?” → Clock / Tomorrow / Both / Neither), 4 people | Medium (27) |
| Typed questions where a tap would do (also feature “tap-first”) | Chat · question before a chapter | typed 32% (7 of 22) vs taps 79%; rests on our persona rule, low confidence | Medium (18) |
| The same reminder line, again and again (also feature “win-back”) | Reminder notification | Maya 6×, Siti 4×, Ken 5×, Lina 8× | Low (13) |

Checked, nothing found: internal words (StateFlip, AKP) in the chat. Not measurable: the face scale for older people
(the run's answer rule ignores the scale and age; needs real check-ins).

**Features to build, Iteration 4th** (unchanged numbers from J421): Price chat turns in the cost model (High 33,
missing, Cost, Product); See a drop in a face or word check-in (High 30, partial, Safety, Clinical lead, needs clinical
review); A different way back after missed days (Medium 24, Design); Keep a known life event in view for its whole span
(Medium 20, Design); Tap to answer first, typing optional (Medium 16, Design); six Low behind See all.

## Files and pages

- New: `src/admin/data/simulation/uiNeeds.ts`, `uiNeeds.test.ts`, its snapshot.
- Changed: `featureNeeds.ts` (`why` per need, `levelOf`, `PRIORITY_CUTS`, `LEVEL_TIP`, `ownerOf`, `toBuild`, `onTop`;
  no number changed), `simulation.ts` (module `uiNeeds`, `FROM_4_ON`), `iterationRegistry.test.ts`,
  `SimulationScore.tsx` (`NextIteration` rebuilt), `SimulationNeeds.tsx` (`NextFeatures`, `NextUiNeeds`, `PriorityTip`;
  `NeedProposals` removed), `SimulationBoardPage.tsx` (wiring), `SimulationBoardPage.test.tsx`.
- Page: `/admin/simulation?tab=next`, every iteration.

## Staging location

`/admin/simulation?it=series-b-iteration-4&tab=next` on staging.

## Goal / baseline / done when

- Goal: what to build and what to fix, readable in about 30 seconds.
- Baseline: four sections, the plan as six cards, the AI's ideas and the needs as two more lists, 37 headings.
- Done when: five visible groups (summary + four h2s) and one Details disclosure; features and UI lists from the run;
  no page overflow at 375, 768, 1440 on all four iterations with every disclosure open; every check unchanged.

## Results

- Headings on Iteration 4th's Next tab: h2 Features to build, UI to work on, Before the next run, How we'll know,
  Details (h3 cards under each). No horizontal overflow at 375 / 768 / 1440 × 4 iterations, disclosures open or closed.

## Verification

- `npm run typecheck`, `npm run lint` pass; `npx vitest run --maxWorkers=2` 215 files, 1,496 passed, 1 skipped;
  `npm run build` passes.
- Generators `iteration1..4/simulate.mjs --check` identical, `power.mjs --check`, `audit.mjs --check` and
  `naturalness.mjs --check` unchanged; `page-probe.mjs`: 61 of 61 page numbers match.
- Playwright screenshots before and after at 375 and 1440 (scratchpad), looked at, step icon on phones fixed.

## Commits

- `3bbd9dc` the code (U321); a merge of origin/web_app; the records commit that follows it.

## Open questions

- The UI issues rest on simulated people and our own playbook copy; confirm with real users (the pilot).
- The plan-card and practice-name issues partly come from the simulation's phone; the app's `FlipPlanCardV10` shows the
  same practice names, so the fix belongs in the product too. A design decision for the product owner.
- Another agent is regenerating the simulation data; the Iteration 4th snapshots may change with it.

## Related

- J421 (feature needs), J423 (natural turns; plan-card caveat), J424 (pilot), J425 (heading scale and spacing).
