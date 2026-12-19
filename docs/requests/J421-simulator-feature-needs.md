# J421 · Simulation Board: feature needs from every iteration, from Iteration 4th on

| | |
| --- | --- |
| **Date** | 2026-12-19 |
| **Requested by** | The product owner |
| **Kind** | Code (admin, staging only) |
| **Journal** | J421 in `docs/WORK-JOURNAL.md` |
| **Update** | U314 in `docs/UPDATE-LOG.md` |

## Original request

Translated from Indonesian: "From Iteration 4 onwards, add this too: when an iteration runs, the system can analyse
which features are needed or must be built. Put it on the Results page."

## Interpretation and assumptions

- A deterministic **feature-needs analysis** that every iteration from 4th on produces. It is a pure function over the
  iteration's own output file (`src/admin/data/simulation/featureNeeds.ts`), so no generator changed and every number
  in every file stays byte-identical. A new registry module `featureNeeds` (since U314) carries it; Iterations 1st to
  3rd read "not measured in this iteration"; any later entry built as `MODULE_IDS.filter(...)` gets it automatically
  (tested).
- Twelve fixed detectors, chosen after reading the run's data shape, **before** any ranking was computed: a drop a
  face or word check-in hides; referrals after small dips (and Safety & Scope never speaking); chat turns not priced;
  known life events after their first day; life events nobody told the app about; people who stop after missed days;
  missed days after an unanswered typed question; a question asked back and not answered; an insight held again and
  again; signals people connect that no rule reads; rules that never fire because no persona has the source; stages
  where the catalogue has fewer practices than the learner's shortlist.
- **Status** (exists / partial / missing) is checked against the code: each need names the file and a token the file
  must contain or must not; `featureNeeds.test.ts` re-checks every one. Status is about the product and the brain in
  `src/`; where only the simulator has a behaviour, the ⓘ says so.
- **Priority, written before the ranking:** `priority = round(100 × reach × severity ÷ 3 × confidence)`; reach = people
  with evidence ÷ people; severity 3 safety or a person stopping, 2 what a person gets, 1 what we measure or pay;
  confidence high 1 / medium 0.6 / low 0.3 with high = 3+ people, medium = 2 people or 5+ instances, low otherwise,
  capped by basis: a fact of what the product did → up to high; simulated people or a labelled assumption → up to
  medium; one of our own persona rules (circular evidence) → low. Not tuned after the ranking was seen.
- Quotes are persona lines from the run, verbatim (tested). No medical claims; safety needs route to the clinical lead.
  Everything is labelled "From simulation — confirm with real users".

## What was done

- `featureNeeds.ts`: `NEED_DEFS` (12 detectors, each with status, code references, metrics, severity, basis, next step,
  what it rests on), `featureNeeds(d)`, `personaMessages` (persona words classified: answer / question back / life
  context / not now), `confidenceOf`, `priorityOf`, `needsSummary`, `PRIORITY_TIP`.
- Registry: `MODULES.featureNeeds`, `FROM_4_ON`; Iteration 4th's Changes gain "Feature needs (U314)".
- `SimulationNeeds.tsx`: Results group **Feature needs** after How the AI performed and before Cost (summary line,
  "From simulation" label, ⓘ with the method and the formula, top 5 as cards, See all); **Top feature need** line under
  the verdict; **Feature needs · proposals for the plan** on Next iteration.
- Loop & math: card 10 · Feature-need priority.
- Tests: `featureNeeds.test.ts` (code checks, verbatim quotes, the formula, a snapshot of 4th's ranking, runs on 1st to
  3rd), `iterationRegistry.test.ts` (4th on carries it, 1st to 3rd do not), `SimulationBoardPage.test.tsx`.

## Files and pages touched

`src/admin/data/simulation/featureNeeds.ts` (+ test, snapshot), `simulation.ts`, `iterationRegistry.test.ts`,
`src/admin/pages/SimulationNeeds.tsx`, `SimulationBoardPage.tsx` (+ test), `SimulationLearning.tsx`; records.

## Staging location

`/admin/simulation?it=series-b-iteration-4&tab=results` (group "Feature needs"), `&tab=next`, `&tab=math`.

## Goal, baseline and "done when"

Baseline: Results had no view of what to build. Done when: every iteration from 4th on shows needs with status checked
against the code, evidence from the run, metric, pre-written priority, confidence and next step; 1st to 3rd say "not
measured"; the page has no horizontal scroll at 375 / 768 / 1440.

## Results and numbers (Iteration 4th, seed iter1, final attempt)

Summary: **2 missing, 9 partial, 1 exists — top need: Price chat turns in the cost model.** Persona messages read: 24
(11 answers, 8 life context, 1 question back, 4 not now).

| # | Need | Status | Priority | Confidence | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | Price chat turns in the cost model | missing | 33 | high | 801 coach messages and 24 written replies, none priced; cost counts 109 chapter builds |
| 2 | See a drop in a face or word check-in | partial | 30 | high | 3 drops read smaller than felt (Ken ch 7 4→3 read 4→4, Lina ch 2 1→0 read 2→2, Sofia ch 3); 49 of 83 read differently · clinical lead |
| 3 | A different way back after missed days | partial | 24 | medium | 4 of 10 stopped after missed days (Lina ch 9, Budi ch 1, Grace ch 1, Hana ch 3), the same reminder line each day |
| 4 | Keep a known life event in view for its whole span | partial | 20 | medium | 12 chapters on later days of a known event, no change (5 people); quotes “in a hotel the next few nights” (Maya), “Busy week. Closing. …” (Tomás) |
| 5 | Test the stress and energy rules on someone | exists | 20 | medium | Sustained high stress, Low energy never fired: nobody connects Garmin Connect or Samsung Health |
| 6 | Tap to answer first, typing optional | partial | 14 | low | typed answered 16 of 43; 18 chapters with a missed day after an unanswered question (our persona rule: circular); quotes “no idea tbh”, “Done for today.” |
| 7 | Referral that weighs the size of a dip | partial | 12 | medium | 2 of 4 pauses after 1-point dips at 4+ (Maya 8→7→6, Ken 6→5→4); Safety & Scope wrote 0 of 801 messages · clinical lead |
| 8 | Notice a hard time nobody told us about | missing | 8 | medium | 4 chapters (Maya bad news ch 17, Siti sick child ch 4–6), 2 with a missed day |
| 9 | Offer a change when the same pattern keeps showing | partial | 8 | medium | Maya “Tasks still open at 23:00” held 23 of 25; Siti “Late calendar” held 4 of 6 |
| 10 | More practices where the catalogue is thin | partial | 8 | medium | sleep · habit stage: 5 practices in the whole catalogue, under the shortlist of 7 (Maya, Lina) |
| 11 | Use the signals people already connect | partial | 6 | medium | Apple Health: HRV, Mindful minutes, State of Mind, Time in daylight; Health Connect: Mindfulness sessions, not read |
| 12 | Answer a question the person asks back | partial | 2 | low | 1 question (Hana ch 1 “Queit evening. Is it ok to do it lying in bed?”), not answered; thin evidence |

**Updated by the J422 audit (U315):** the analysis now also reads the 36 check-in notes (messages 24 → 60); “Answer a question the person asks back” rose from 2 (low, 1 person) to 8 (medium, 2 people: Maya ch 22 “is it weird that the quiet bit felt long”, Hana ch 1); the chat-cost line counts 60 written replies; the rest is unchanged.

Honest reading: the top two are facts about the product (cost is a floor; a band can hide a fall), not outcome claims.
The people-side needs rest on simulated people and our assumptions (A-life, play rules); they are leads to check with
real users, not results.

## Verification

`npm run typecheck`, `npm run lint`, `npx vitest run --maxWorkers=2`, `npm run build`, every generator's `--check`
(byte-identical), Playwright on the real page: Results on all four iterations and the Next tab at 375 / 768 / 1440, with
every disclosure open: no horizontal page scroll; feature needs on 4th, "not measured" on 1st to 3rd.

## Commits

See U314 in `docs/UPDATE-LOG.md`.

## Open questions

- Which of the proposals the product owner wants planned next (the board proposes, people decide).
- The clinical lead: the two safety needs (bands hiding a drop; referral on dip size).
- A price per chat turn (research) so cost stops being a floor.

## Related

`docs/requests/J420-simulator-verdict-power-responsive.md`, HANDOFF §4.8, `docs/simulation/board/README.md`.
