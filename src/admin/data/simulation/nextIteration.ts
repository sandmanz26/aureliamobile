import { goalSummary } from '../../../brain/goalScore'
import type { LoopResult } from './predictionLoop'
import { decisionTally, fmtCounts, typedRate } from './seriesB'
import { costSummary } from './sessionScore'
import { outcomeCounts, type SimData } from './simulation'
import { changedPeople, outcomeText, type CompareMeasures, type IterationRun } from './iterationCompare'

/**
 * Simulation Board → Next iteration (U307, J413): what we expect Iteration 2nd to show, and what we plan.
 * Expectations are written BEFORE the run from how the engine works today; they are not results. `nextNow` reads the
 * current value of each from Iteration 1 so the card shows now → expected.
 */

export interface Expect { id: string; metric: string; expect: string; dir: 'up' | 'same' | 'down'; short: string; why: string }

export const NEXT_EXPECT: Expect[] = [
  {
    id: 'insights', metric: 'Insights seen', expect: 'all', dir: 'up', short: 'Each new insight shows on a card',
    why: 'Today an insight only reaches the person when the playbook happens to have an insight card in that chapter. Iteration 2nd adds a card in the chapter each new insight fires, so by construction every insight is seen.',
  },
  {
    id: 'outcomes', metric: 'Outcomes', expect: 'same', dir: 'same', short: 'Reached the goal, paused for safety, or stopped',
    why: 'A card’s text feeds no persona rule: plays, replies and check-ins are rolled on the persona’s traits, not on what the card says. So the outcomes should not move. If they do, the engine changed and we say so.',
  },
  {
    id: 'felt', metric: 'Feels better', expect: 'same', dir: 'same', short: 'Mood after a chapter higher than before',
    why: 'Check-in numbers come from the persona’s own lift and dice, which no card reads. Expect the same share; a real person might feel seen, a simulated one cannot.',
  },
  {
    id: 'goal', metric: 'Goal score, all', expect: '≈ same', dir: 'same', short: 'Each moment against the AI’s forecast',
    why: 'A card is a statement, not a question, so it adds no moment to score and changes no outcome. The brain’s forecasts stay the same. Expect the same total, give or take nothing.',
  },
]

export interface PlanItem { id: string; kind: 'change' | 'variant' | 'fix' | 'gap'; title: string; short: string; detail: string; when: string }

export const NEXT_PLAN: PlanItem[] = [
  {
    id: 'insight-card', kind: 'change', title: 'Show every new insight on a card', short: 'The one change in Iteration 2nd.', when: 'Iteration 2nd',
    detail: 'When decideFromSignals fires a new insight, the chapter it fires in shows it on an insight card. Same 10 personas, same seed; compared with Iteration 1st and the no-data control, with the prediction loop, goal score and cost beside it.',
  },
  {
    id: 'loop-decides', kind: 'variant', title: 'Let the AI’s forecast make choices', short: 'It picks the reminder time and the type of question.', when: 'Variant, later',
    detail: 'A separate labelled variant: the per-person estimate (for example “typed answers unlikely”) changes what the coach does: chips instead of a typed question, or the reminder at the hour they play. Reality still comes from the persona. Compared against Iteration 2, never mixed into it.',
  },
  {
    id: 'answers-fit', kind: 'fix', title: 'Answers fit the question', short: 'Each typed reply fits what was asked.', when: 'Done · U307',
    detail: 'Before U307 every typed answer came from one mood bank, so a persona could answer “label the loudest thought” with “Library till late”. Each persona now has answers per question intent in their own voice. Same dice: 10 replies changed wording, 0 outcomes moved.',
  },
  {
    id: 'garmin', kind: 'gap', title: 'The stress rules never run', short: 'No one has a data source for stress or energy.', when: 'Later',
    detail: 'No persona has Garmin (or another source with a stress or body-battery signal), so the stress and energy rules cannot fire. Give one persona Garmin, where their story allows it, as its own labelled run.',
  },
  {
    id: 'referral', kind: 'gap', title: 'Safety pauses on tiny mood dips', short: 'Three lower check-ins in a row pause a person, even for small dips.', when: 'Clinical lead',
    detail: 'The brain’s rule refers someone after three falling check-ins; on simulated noise it pauses four of ten people. The threshold is the clinical lead’s decision, not ours to tune.',
  },
  {
    id: 'chat-cost', kind: 'gap', title: 'Chat messages have no price', short: 'The cost counts chapters only.', when: 'Later',
    detail: 'The cost model prices a chapter (script, voice, music, image). The chat agents’ own turns have no price in it yet, so cost per chapter here is a floor.',
  },
  {
    id: 'harness', kind: 'gap', title: 'Run the real agents', short: 'Running the real agents on the graph is not built yet.', when: 'Later',
    detail: 'The graph shows who hands off to whom; running the real agents on it (the harness) is a later step.',
  },
]

/* ------------------------------------------------------------ U310 (J416): Iteration 3rd, proposed after Iteration 2nd */

/**
 * What we expect Iteration 3rd to show. Written after Iteration 2nd ran and BEFORE Iteration 3rd exists, from how the
 * engine works today; expectations, not results. Stage C: one of the AI's own ideas, reviewed by a person, tested
 * against a control (Iteration 2nd, same seeds).
 */
export const NEXT_EXPECT_3: Expect[] = [
  {
    id: 'typed', metric: 'Typed questions answered', expect: 'up', dir: 'up', short: 'Tap an answer, with an optional “say more”',
    why: 'The AI’s idea “typed questions go unanswered” proposes answer chips with an optional say more for the people it fires for. Chips are answered when a roll is under the person’s tap rate, which is higher than their talk rate for these people, so more of those questions get an answer. Typed words may get fewer (say more is optional).',
  },
  {
    id: 'outcomes', metric: 'Outcomes', expect: 'small move', dir: 'same', short: 'Reached the goal, paused for safety, or stopped',
    why: 'An unanswered question before a chapter costs −0.10 on the play chance. More answers means fewer of those costs, so a few plays can change, and with them where a journey ends. Expect at most a small move, in either direction; a move is reported as it lands.',
  },
  {
    id: 'goal', metric: 'Goal score, all', expect: '± small', dir: 'same', short: 'Each moment against the AI’s forecast',
    why: 'A chip moment is forecast at the chip prior (70%) instead of the typed one (50%), so a chip answer earns fewer points than a typed one did, and a miss costs more. The total can go either way; we do not tune the forecast to make it look better.',
  },
  {
    id: 'control', metric: 'Compared with', expect: '2nd', dir: 'same', short: 'Same seeds, same assumptions',
    why: 'Iteration 2nd is the control: same personas, voices, sources, plans, rules and 20 seeds; only the reviewed idea differs. Reported as our rules are and under any assumption it needs, labelled and set before looking.',
  },
]

/**
 * The product owner's plan for Iteration 3rd (J417, recorded 18 Dec 2026, not built), with the business owner's ideas
 * (A163 to A166). Several changes: they are sequenced against the one-change rule when Iteration 3rd is scoped.
 */
export const OWNER_PLAN_3: PlanItem[] = [
  {
    id: 'real-replies', kind: 'change', title: 'Replies the way real people chat', short: 'Not the same “4 → 5” every chapter.', when: 'Owner plan · 3rd',
    detail: 'The product owner: far more real exchanges between the person and the AI. Today a persona answers the mood card with the chip every chapter (“Mood 0–10, before and after” → “4 → 5”), which nobody would do. Improve the personas, above all in how they answer: skip, answer late, answer in words, answer part of it, ask back. The persona voice rule stays and gets stricter.',
  },
  {
    id: 'ai-variety', kind: 'change', title: 'AI replies as varied as the real chat', short: 'Cards, rankings, weekly data, plans and Apply buttons.', when: 'Owner plan · 3rd',
    detail: 'The business owner’s screenshots: the AI answers like the app’s own chat: insight cards (“Less coffee, better sleep”), a “what helps you most” ranking with bars (for example slow breathing, rain, body scan), a weekly data-source summary (watch and calendar: sleep, HRV, late nights, with sparklines and an “Example readings” label), a plan card (“Your plan: from feeling anxious to security, 42 chapters, chapters 1–3 …”) and Apply / Review changes chips. Every one correct and safe: numbers only from the run, example data labelled, nothing that reads as a diagnosis.',
  },
  {
    id: 'more-akps', kind: 'change', title: 'Use many more practices', short: 'Only 52 of the 4,058 practices (AKPs) are used.', when: 'Owner plan · 3rd',
    detail: 'Iteration 2nd uses 52 distinct AKPs (counted from its data) of the 4,058 in the catalogue. Draw the plan’s practices, voices, music and images from far more of the catalogue, still through the brain’s plan and the safety filters.',
  },
  {
    id: 'life-events', kind: 'change', title: 'Add real-life events', short: 'The business owner’s idea.', when: 'Owner plan · 3rd',
    detail: 'The business owner: give the personas more of real life (a deadline week, a sick child, travel, a late shift, a good weekend) as events in the run, so the brain has to react to them. Each event and its effect is labelled as our assumption.',
  },
  {
    id: 'insight-agent', kind: 'variant', title: 'Give insights their own agent', short: 'It is scored, and kept only if the score rises.', when: 'Owner plan · 3rd',
    detail: 'The business owner’s idea: one agent owns the insights, is scored on what follows them, and keeps an insight type only if the ± score rises. Iteration 2nd shows why it matters: one insight repeated in most chapters scored worse under our assumption.',
  },
]

export const NEXT_PLAN_3: PlanItem[] = [
  {
    id: 'stage-c', kind: 'change', title: 'Test one AI idea a person has reviewed', short: 'The one change in Iteration 3rd.', when: 'Iteration 3rd',
    detail: 'Stage C. The AI proposes, a person decides: a person reviews the AI’s own ideas from Iteration 2nd (above) and picks one. The first candidate that needs no clinical review is “typed questions go unanswered → chips with an optional say more”, only for the people it fired for. Ideas that touch the practice (mood falling: wellness reviewer) or safety (referral on small dips: clinical lead) wait for their reviewer. Control: Iteration 2nd, same 20 seeds.',
  },
  {
    id: 'repeat-cards', kind: 'variant', title: 'Show an insight once, then only when it changes', short: 'From Iteration 2nd, under an assumption.', when: 'Only with evidence',
    detail: 'Under assumption A-card a repeated insight card lowers the next play chance, and Iteration 2nd showed Maya the same insight in most chapters. A repeat-aware card would only help if real people react that way: our assumption, not a finding. Needs real-user evidence before it becomes an iteration.',
  },
  {
    id: 'card-rule', kind: 'gap', title: 'No simulated person reacts to a card', short: 'So outcomes move only under an assumption.', when: 'Pilot',
    detail: 'Iteration 2nd showed every insight but no outcome could move: no persona rule reads what a card says. How a real person reacts to seeing their own data is unknown here; a pilot with real check-ins, or a harness with real agents and people, is the only way to learn it.',
  },
  {
    id: 'ablations', kind: 'gap', title: 'Test each part alone', short: 'Remove one input at a time.', when: 'Later',
    detail: 'Run without one source, one agent or one rule at a time to see which part carries the result. Not built.',
  },
  {
    id: 'garmin', kind: 'gap', title: 'The stress rules never run', short: 'No one has a data source for stress or energy.', when: 'Later',
    detail: 'No persona has Garmin (or another source with a stress or body-battery signal), so the stress and energy rules cannot fire. Give one persona Garmin, where their story allows it, as its own labelled run.',
  },
  {
    id: 'referral', kind: 'gap', title: 'Safety pauses on tiny mood dips', short: 'Three lower check-ins in a row pause a person, even for small dips.', when: 'Clinical lead',
    detail: 'The brain’s rule refers someone after three falling check-ins; on simulated noise it pauses four of ten people. The threshold is the clinical lead’s decision, not ours to tune.',
  },
  {
    id: 'chat-cost', kind: 'gap', title: 'Chat messages have no price', short: 'The cost counts chapters only.', when: 'Later',
    detail: 'The cost model prices a chapter (script, voice, music, image). The chat agents’ own turns have no price in it yet, so cost per chapter here is a floor.',
  },
]

/* ------------------------------------------------------------ U311 (J418): Iteration 4th, written after 3rd ran, BEFORE 4th */

/**
 * The improvement test for Iteration 4th (the product owner: define "improved" before running it). Written 18 Dec 2026
 * after Iteration 3rd ran and before Iteration 4th existed. Iteration 4th's generator applies exactly this and the board
 * shows the verdict; it is never loosened after the run.
 */
export const IMPROVEMENT_4 = {
  written: '18 Dec 2026, after Iteration 3rd ran and before Iteration 4th existed',
  reality: 'assumed' as const,
  rule: 'Improved = under the assumed responsiveness (A-resp, the only reality where which AKP leads can matter), paired by seed over the 20 seeds, Iteration 4th − Iteration 3rd, both choosing the lead AKP by Thompson sampling with lead-only, minus-heavy credit (3rd from the plan’s own leads, 4th from the wider pool): (1) goal score better in more seeds than worse, median Δ > 0, two-sided sign test p < 0.1; (2) mood uplift the same: better in more seeds, median Δ > 0, p < 0.1; (3) StateFlips not worse: median Δ ≥ 0; (4) safety pauses not up: median Δ ≤ 0. All four, or not improved.',
  p: 0.1,
}

export const NEXT_EXPECT_4: Expect[] = [
  {
    id: 'distinct', metric: 'Different practices leading', expect: 'many more', dir: 'up', short: 'From the whole catalogue, not only the plan',
    why: 'Iteration 3rd’s choosing arm picks among the plan’s two to four leads for a stage. Iteration 4th picks among every Wellness practice of the catalogue that serves the person’s StateFlip area and is not dormant or unfit (roughly 80 to 100 per plan), so far more distinct AKPs will lead a chapter.',
  },
  {
    id: 'picks', metric: 'Picks vs random', expect: 'near random', dir: 'same', short: 'It starts knowing nothing, in a big list',
    why: 'Every AKP starts at the same prior. With 80+ candidates and about a hundred chapters in all, Thompson sampling spends most choices trying something new, so picks will sit close to what random picking gives until weights build up.',
  },
  {
    id: 'goal', metric: 'Goal score and mood lift', expect: 'not better', dir: 'same', short: 'Our honest guess before the run',
    why: 'More choice only helps once the learner knows which AKPs suit whom. A cold start in a big pool means more exploration and fewer repeats of what worked, so we expect no improvement over Iteration 3rd, and possibly worse. If so, the diagnosis and one fix follow.',
  },
  {
    id: 'cost', metric: 'AI cost', expect: '≈ same', dir: 'same', short: 'Each chapter is still built once',
    why: 'The cost model prices a chapter by its parts, not by which practice leads it, so cost should move only as much as the number of chapters played.',
  },
]

export const NEXT_PLAN_4: PlanItem[] = [
  {
    id: 'more-akps', kind: 'change', title: 'Far more practices to choose from', short: 'The one change in Iteration 4th.', when: 'Iteration 4th',
    detail: 'Agents choose the lead practice from a wide pool of the 4,058-AKP catalogue: Wellness practices (script) that serve the person’s StateFlip area (sleep: SF-PHY, emotional: SF-EMO), not dormant (AKP 3.0 tier), not marked unfit, from the practice layers, plus the plan’s own leads. Ranked by the learning loop (Thompson sampling, lead-only credit, minus × 2, plus × 1). Each person’s hidden responsiveness to every AKP comes from the same seeded rule as before (A-resp), fixed before the pool was looked at. Control: Iteration 3rd’s choosing arm, same seeds and reality.',
  },
  {
    id: 'test', kind: 'fix', title: 'Write the “improved” test first', short: 'Goal score and mood up. Goals reached and safety pauses no worse.', when: 'Before 4th',
    detail: IMPROVEMENT_4.rule,
  },
  {
    id: 'fix', kind: 'fix', title: 'If it fails: one fix, then run again', short: 'The fix follows the diagnosis, not tuning to the seed.', when: 'Only if needed',
    detail: 'Candidates named before the run: shortlist by StateFlip fit and evidence before the bandit, warm-start priors from the AKP evidence tier or champions, or an exploration schedule. One is picked only after the diagnosis says which problem it is; Iteration 4th is re-run as “Iteration 4th (rerun)” and both are kept. If that does not improve either, we stop and report.',
  },
  {
    id: 'referral', kind: 'gap', title: 'Fewer safety pauses is not a win by itself', short: 'Found in Iteration 3rd.', when: 'Clinical lead',
    detail: 'Iteration 3rd paused fewer people for safety, mostly because the brain reads a face or a word as a band, so “falling three check-ins running” fires less on small dips. Whether that is right is the clinical lead’s call; the board reports it as neither better nor worse.',
  },
  {
    id: 'stage-c', kind: 'variant', title: 'Test one AI idea a person has reviewed', short: 'Still waiting.', when: 'Later',
    detail: 'Stage C. Typed questions still go unanswered for some people; chips with an optional say more remain the first candidate needing no clinical review.',
  },
]

/**
 * After Iteration 4th (U312, two attempts; J430 re-run with the fixed learner and rule version 2, Not better): what we
 * propose next. From the adversarial review of 4th: 5th must not be another AKP-selection change; it should test a
 * product rule against the simulator's hidden truth, pre-registered in its own commit before it runs.
 */
export const NEXT_PLAN_5: PlanItem[] = [
  {
    id: 'stop', kind: 'fix', title: 'Stop changing which practices the AI chooses from', short: 'Re-run with a fixed learner: no detectable difference.', when: 'Now',
    detail: 'Three runs of Iteration 4th: a wide pool, a shortlist, and the J430 re-run with a learner that no longer prefers untried practices. None was better. The power check shows why: a practice that is truly better by +0.5, hidden in a pool of 5 to 71, is found by the rule in 4% of runs at 20 seeds and 10% even at 200 (+1.0: about half at 20 seeds). Under A-resp every practice’s response is drawn at random, so nothing in the catalogue tells the learner where to look. Pool, shortlist, experiment slot or warm start: not until pilot data exists.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins first', short: 'Then the AI starts from evidence, not a flat guess.', when: 'Pilot',
    detail: 'With real people’s check-ins the learner starts from evidence instead of a flat prior, and a wider pool can be opened one practice at a time. The pilot plan is pre-registered (docs/pilot/REAL-CHECKIN-PILOT.md) and waits for its go-live decisions.',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Iteration 5th: ask for a number before a safety pause', short: 'A product rule, judged against what people really felt.', when: 'Iteration 5th, needs the clinical lead',
    detail: 'When a face or word check-in falls a band, the next check-in asks for a number once, and the falling-mood referral fires only on a confirmed fall. It is product logic (checkInSteer.ts), it can be scored against the mood the simulated people felt (which the app never sees), it needs no A-resp, and it targets what moved 3rd’s and 4th’s end outcomes: referrals. Needs the clinical lead’s definition of a sustained decline, the thresholds and a non-inferiority margin, pre-registered in its own commit before any run. Without that sign-off: a different way back after missed days (the shortest chapter, no question before it).',
  },
  {
    id: 'rule', kind: 'fix', title: 'Judge 5th with rule version 2 on fresh seeds', short: 'Same engine, same rule, 20 fresh seeds.', when: 'Before 5th',
    detail: 'Engine frozen at 37ddcf2 (hash manifest); control = Iteration 3rd’s product re-based on that engine (4th was not adopted). Mood per person decides; end outcome and chapters played guard under Holm; goal score is a diagnostic. 20 seeds, as the extended power check adopted; a fresh seed list named in the pre-registration. One attempt; a second only with its own pre-registered hypothesis.',
  },
  {
    id: 'referral', kind: 'gap', title: 'Face and word check-ins hide mood drops', short: 'Still open from Iteration 3rd.', when: 'Clinical lead',
    detail: 'The check-in formats make the falling-mood referral fire less on small dips, and lead switching made it fire more in 4th. Whether a falling face or word should trigger a number check-in is the clinical lead’s call (candidate for 5th above).',
  },
]

/**
 * J431 (U324): what Iteration 5th was expected to do, copied from its pre-registration (docs/simulation/board/series-b/
 * prereg/J431-iteration5.md §7), committed before any run. Never rewritten after the run.
 */
export const NEXT_EXPECT_5: Expect[] = [
  {
    id: 'wayback', metric: 'Way backs offered', expect: 'about 8 a run', dir: 'up', short: 'Every chapter that reaches a third day',
    why: 'A way back goes to every chapter not played on two days in a row; in Iteration 4th’s shown run that was about 8 chapters of 10 people.',
  },
  {
    id: 'mood', metric: 'Mood per person', expect: '≈ same', dir: 'same', short: 'No rule reads the way back',
    why: 'No persona rule ties a chapter’s length or a coach line to how a person feels, so mood per person can move only through who keeps playing.',
  },
  {
    id: 'played', metric: 'Chapters played · stopped', expect: 'played up a little, stopped down a little', dir: 'up', short: 'Through the play rule on the third day',
    why: 'On the way-back day nothing is asked and the chapter is 3 minutes, so the play rule’s penalties for an unanswered question and for a long chapter do not apply.',
  },
  {
    id: 'end', metric: 'End outcome · verdict', expect: 'unclear · Not better', dir: 'same', short: 'Staying can end in the goal or a pause',
    why: 'A person who stays may reach the goal (2) or later be paused for safety (0), both against stopped (1). With the primary unmoved the expected verdict is Not better; cost up by one 3-minute build per way back.',
  },
]

/**
 * After Iteration 5th (J431, Not better: more chapters played, mood per person the same): what we propose next. The
 * product owner had already chosen 6th: a known life event stays in view, built on 5th.
 */
export const NEXT_PLAN_6: PlanItem[] = [
  {
    id: 'life-view', kind: 'change', title: 'Iteration 6th: a known life event stays in view', short: 'Built on 5th, compared with 5th.', when: 'Iteration 6th',
    detail: 'When a person has told the coach about something going on (a deadline week, travel, a sick child, a cold, a rota change, bad news, a good day), the coach keeps it in mind until it ends: each chapter offered while it lasts is shortened and its reminder moves to the morning, with one line that it is still on and no question; once it is due to end the coach asks how it went, once; it is never forgotten (no “hope it went alright” while it is still on) and never asked about again. Today only the chapter on the day it is told adapts. Pre-registered in its own commit, with a power check for its mechanism first.',
  },
  {
    id: 'rule-reads', kind: 'gap', title: 'Rule version 2 cannot call a retention change better', short: 'Mood per person decides, and no rule ties staying to mood.', when: 'Product owner',
    detail: 'The way back kept people playing (chapters played better in 13 of 20 seeds, none worse; stops 66 → 54), but the verdict reads mood per person first, and no persona rule ties a way back to how someone feels. Whether a retention change should have its own primary (for example, people still playing at day 14) is the product owner’s decision, pre-registered before the run it applies to, never after.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins first', short: 'Then the AI starts from evidence, not a flat guess.', when: 'Pilot',
    detail: 'Whether a real person comes back more after a way back than after a second reminder is what a pilot would show; the pilot plan is pre-registered (docs/pilot/REAL-CHECKIN-PILOT.md).',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Still waiting: ask for a number before a safety pause', short: 'Needs the clinical lead.', when: 'Clinical lead',
    detail: 'J430’s first proposal for 5th. Way backs kept more people in the plan and safety pauses rose a little (65 → 68 over 20 seeds), so the falling-mood referral matters more, not less. It waits for the clinical lead’s definition of a sustained decline.',
  },
]

/**
 * J432 (U325): what Iteration 6th was expected to do, copied from its pre-registration (docs/simulation/board/series-b/
 * prereg/J432-iteration6.md §7), committed before any run. Never rewritten after the run.
 */
export const NEXT_EXPECT_6: Expect[] = [
  {
    id: 'told', metric: 'Told events · kept in view', expect: '10 to 15 told · a handful kept', dir: 'up', short: 'Only what the person told',
    why: 'People tell the coach about an event at their talk rate plus 0.3 (A-life); only later chapters offered while it is still on are kept in view.',
  },
  {
    id: 'asked', metric: 'Asked how it went', expect: 'about one per told event reached, a third to a half answered', dir: 'up', short: 'Once, after it ends',
    why: 'One question the first chapter after an event’s last day, answered at the person’s talk rate like any typed question.',
  },
  {
    id: 'mood', metric: 'Mood per person · played · end outcome', expect: '≈ same', dir: 'same', short: 'Small effects both ways',
    why: 'Shorter chapters while an event is on help a little under the play rule; an unanswered end-of-event question costs a little; no rule ties either to how a person feels.',
  },
  {
    id: 'verdict', metric: 'Verdict · feature need', expect: 'Not better · event-span lower', dir: 'same', short: 'The need it targets should fall',
    why: 'With nothing clearly moving the expected verdict is Not better; the feature need “keep a known life event in view” should fall to calendar-only events.',
  },
]

/**
 * After Iteration 6th (J432, Not better: almost nothing moved, the event-span need gone): what we propose next.
 */
export const NEXT_PLAN_7: PlanItem[] = [
  {
    id: 'stop-sim', kind: 'fix', title: 'Stop adding retention changes to the simulator for now', short: 'Two in a row were Not better under rule v2; the pause guard below is open.', when: 'Now',
    detail: 'The way back (5th) kept people playing; keeping an event in view (6th) moved almost nothing, because the chapters it touches are mostly played anyway (its power check: a planted +0.3 found in under 20% of resamples even at 100 seeds). Under rule v2 neither could be called better while mood per person decided. Rule v3 (from 7th) counts retention, but its power check found the safety-pause guard blocks most retention gains (next two items), so a 7th retention change waits for that decision.',
  },
  {
    id: 'rule-reads', kind: 'fix', title: 'Decided: from 7th, judge on mood and retention (rule v3)', short: 'The product owner: “Mood dan retensi”. Pre-registered (J434).', when: 'Decided 20 Dec',
    detail: 'Rule v3, pre-registered alone before any use (docs/simulation/board/series-b/prereg/J434-rule-v3.md): mood per person and retention (chapters played per person) are co-primaries under Holm; Better when one is clearly better and the other held (mood: no clear drop and its median change not below −0.05; retention: no clear drop), with the end outcome and safety pauses (must not rise) as guards. 1st to 6th keep their verdicts. Post hoc, for information only: rule v3 would have called 5th Better and 6th Not better.',
  },
  {
    id: 'pause-guard', kind: 'gap', title: 'Decide: safety pauses as a count or a rate', short: 'Rule v3’s power check: the count rises with more people playing.', when: 'Product owner + clinical lead',
    detail: 'In rule v3’s power check (400 fresh seeds) a retention gain like 5th’s was called Better in 73% of resamples at 20 seeds and less with more seeds (8% at 60): people who keep playing meet the referral rule more often, so the number of safety pauses rises and the guard reads it as harm. No seed count met the pre-registered bar, so the rule is labelled underpowered (adopted 200, as pre-registered). Options: keep the count (a retention change is Mixed when it brings more pauses), or amend to a rate (pauses per chapter played) with a fresh power check, pre-registered before 7th. Exploratory, on the same 400 seeds and not pre-registered: as a rate, the 5th-like gain would be called better in about 84% at 20 seeds and 92% at 60, with no change and the mood-harm arms unchanged. Nothing is changed until decided.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins first', short: 'Real people answer what the simulator cannot.', when: 'Pilot',
    detail: 'Whether a way back or a remembered life event makes a real person feel looked after, and come back, is what the pilot (docs/pilot/REAL-CHECKIN-PILOT.md) or interviews would show; the simulator only moves whether its people play.',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Still waiting: ask for a number before a safety pause', short: 'Needs the clinical lead.', when: 'Clinical lead',
    detail: 'J430’s first proposal for 5th, still the change that targets what moves the end outcome most (safety pauses). It waits for the clinical lead’s definition of a sustained decline.',
  },
]

/** J438: what follows 5th, attempt 2 (the 7th, not planned yet). */
export const NEXT_PLAN_7B: PlanItem[] = [
  {
    id: 'pause-guard-decided', kind: 'fix', title: 'Decided: safety pauses as a rate (rule v3.1)', short: 'O81, 20 Dec: the lead, delegated by the product owner. The clinical lead confirms under O79.', when: 'Decided 20 Dec',
    detail: 'Safety pauses per chapter played, the count beside it. A count held back retention gains (rule v3’s power check: a 5th-like gain Better in 73% at 20 seeds, 8% at 60); with the rate, 82% at 20 and 92% at 60, the null at 1%, a gain bought with worse mood never Better. 20 seeds adopted. Pre-registered in docs/simulation/board/series-b/prereg/J438-5th-attempt-2.md.',
  },
  {
    id: 'one-a-day', kind: 'change', title: 'Look at one chapter a day before building it', short: 'It carried attempt 2’s gain beyond the way back, through rules that read the calendar.', when: 'Before the 7th',
    detail: 'Way back + one a day was the same as attempt 2; way back + pace the same as the 5th. No play rule reads the calendar directly: the gain comes through life events and the brain’s day-by-day signals meeting a later chapter. Whether a real person keeps going more with one chapter a day is for the pilot; in the simulator, a 7th that tests it alone against attempt 2’s control would say how much is the calendar.',
  },
  {
    id: 'held-chat', kind: 'gap', title: 'Chat-engine feedback held for the 7th', short: 'A proactive opener from the readings; a change sheet that offers the day change they named.', when: '7th',
    detail: 'Neither changes any rule as our rules are (practice selection waits for pilot data, J430; a sheet pick has no modelled effect), so in attempt 2 they would have tested nothing. They need an assumption, pre-registered, or real check-ins.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins', short: 'Whether a way back after a shift and one chapter a day bring real people back.', when: 'Pilot',
    detail: 'The simulator moves only what its rules read. The pilot (docs/pilot/REAL-CHECKIN-PILOT.md) counts chapters played per participant (O82 sets the window).',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Still waiting: ask for a number before a safety pause', short: 'Needs the clinical lead.', when: 'Clinical lead',
    detail: 'Unchanged (O79). A word on the night a check-in triggers the referral also waits for the clinical lead.',
  },
]

/** J439: what follows the 7th's attempt 1 (good on discovery and confirmation; carried to the 8th). */
export const NEXT_PLAN_8: PlanItem[] = [
  {
    id: 'carry-lv3', kind: 'fix', title: 'Carried: learner L-v3 is the product from the 8th', short: 'Good on discovery and on fresh confirmation seeds, under A-resp; the same as our rules are.', when: 'From the 8th',
    detail: 'The 8th is judged against the 7th’s attempt 1 (5th attempt 2 plus L-v3). Mood per person rose about +0.09 a check-in (76 / 24 and 69 / 31 seeds), retention held or rose, the pause rate did not rise. Pre-registered in docs/simulation/board/series-b/prereg/J439-iteration7-attempt1.md.',
  },
  {
    id: 'checkin-info', kind: 'change', title: 'The learner is limited by what a check-in tells it', short: 'The lead’s hidden response rose 0.064 → 0.121; the best of the plan’s own leads gives about 0.37.', when: '8th',
    detail: 'Four check-ins in five are a face or a word, read as a band two points wide, so most recorded changes are 0. A check-in that also asks about the practice (did this one suit you?) or reads finer would tell the learner more; it needs an assumption, pre-registered with a zero-effect reading, or real check-ins.',
  },
  {
    id: 'mood-reality', kind: 'gap', title: 'Decide which reality a mood step is judged in', short: 'As our rules are, no product change can move mood: only A-resp lets a practice matter.', when: 'Lead',
    detail: 'The 7th was judged under A-resp, pre-registered, as J430 did for a selection change. Steps that act on retention are judged as our rules are. A standing choice (A-resp for every step from the 8th, or per step as pre-registered) is the lead’s; the pilot is what can tell which practice helps whom.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins per practice', short: 'Which practice helps whom is what the learner needs and the simulator cannot give.', when: 'Pilot',
    detail: 'docs/pilot/REAL-CHECKIN-PILOT.md: a check-in after each chapter, with the practice it followed.',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Still waiting: ask for a number before a safety pause', short: 'Needs the clinical lead.', when: 'Clinical lead',
    detail: 'Unchanged (O79).',
  },
]

export const NEXT_PLAN_9: PlanItem[] = [
  {
    id: 'carry-prior', kind: 'fix', title: 'Carried: the population prior is the product from the 9th', short: 'Good on discovery and on fresh confirmation seeds, under A-resp; the same as our rules are.', when: 'From the 9th',
    detail: 'The 9th is judged against the 8th’s attempt 1 (the 7th’s product plus a population prior from 30 earlier people with the same needs). Mood per person rose about +0.13 a check-in (27 / 3 and 26 / 4 seeds), retention held or rose, the pause rate did not rise. Pre-registered in docs/simulation/board/series-b/prereg/J440-iteration8-attempt1.md.',
  },
  {
    id: 'pool-carries', kind: 'gap', title: 'Pooling pays only if what works for others carries', short: 'With A-cohort at zero the same change was Not better (mood 16 / 14).', when: 'Pilot',
    detail: 'The gain rests on A-resp’s shared part (half of a person’s response to a practice is the same for everyone) and on earlier users being like later ones. The pilot can measure both: log the practice with every check-in and compare people with the same need.',
  },
  {
    id: 'checkin-not-detail', kind: 'change', title: 'A richer check-in is not what the learner lacks', short: 'On development seeds a full-resolution or every-chapter reading barely moved mood.', when: '9th',
    detail: 'Each person makes about four choices per stage among about three practices: too few to tell the practices apart from their own check-ins, however finely read. What helped was evidence from other people. A 9th could test fewer practices per stage, or carrying a person’s evidence from one stage to the next.',
  },
  {
    id: 'person-first', kind: 'change', title: 'Some days the person writes first', short: 'Not every chapter opens with the coach’s greeting.', when: '9th',
    detail: 'The product owner (21 Dec 2026, J447), held for the next iteration, not built now: every chapter so far opens with the coach. Some exchanges should start with the person (a question, something that happened, asking to move tonight’s chapter), under the natural-conversation skill and its gate. Words and turn order only, no new UI.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins per practice, across people', short: 'Which practices work for people in general is what the prior needs.', when: 'Pilot',
    detail: 'docs/pilot/REAL-CHECKIN-PILOT.md: a check-in after each chapter, with the practice it followed and the person’s need.',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Still waiting: the referral the morning after a low evening check-in', short: 'Wording fixed (J440); its timing needs the clinical lead.', when: 'Clinical lead',
    detail: 'O79. The bridge now says which message it is about (“About last night.”); the referral text and its moment are unchanged.',
  },
]

export interface NextSpec { target: string; expect: Expect[]; plan: PlanItem[]; ran: string | null; planTip: string }
/** The Next iteration tab per iteration: what it proposes next. Iteration 1st's proposal has run (Iteration 2nd). */
export const NEXT_BY_ITERATION: Record<string, NextSpec> = {
  'series-b-iteration-1': {
    target: 'Iteration 2nd', expect: NEXT_EXPECT, plan: NEXT_PLAN, ran: 'Ran on 18 Dec 2026 as Iteration 2nd. Its Results tab checks each guess against what happened.',
    planTip: 'One change at a time keeps the effect readable: Iteration 2nd tests the first card only. The variant and the fixes run as their own labelled runs after it, each against the same control. Stage C (planned, not built): each later iteration tests one of the AI’s own ideas above against a control, and only after a person has reviewed the ones flagged.',
  },
  'series-b-iteration-2': {
    target: 'Iteration 3rd', expect: NEXT_EXPECT_3, plan: [...OWNER_PLAN_3, ...NEXT_PLAN_3], ran: 'Ran on 18 Dec 2026 as Iteration 3rd, with all five of the product owner’s changes at once. Testing one reviewed AI idea was not part of it. Its Results tab checks each guess against what happened.',
    planTip: 'The product owner’s plan for Iteration 3rd comes first (recorded, not built): real replies, AI reply variety like the app’s chat, many more AKPs, life events and an Insight agent (the last two the business owner’s ideas). With Stage C (one reviewed AI idea) that is several changes, so they are sequenced when Iteration 3rd is scoped, each against Iteration 2nd as the control on the same 20 seeds. The AI proposes, a person decides.',
  },
  'series-b-iteration-3': {
    target: 'Iteration 4th', expect: NEXT_EXPECT_4, plan: NEXT_PLAN_4, ran: 'Ran on 18 Dec 2026 as Iteration 4th, in two attempts. Attempt 1 did not improve. One fix followed: a shortlist chosen by evidence. Attempt 2 still did not improve, so we stopped, as agreed. On 19 Dec 2026 (J430) the original question was re-run once, as pre-registered, with a fixed learner and rule version 2: Not better. Its Results tab checks each guess and the test.',
    planTip: 'The product owner: Iteration 4th has one change, far more AKPs to choose from. The improvement test is written down here before it runs; if it fails, one principled fix, justified by the diagnosis, and Iteration 4th is run again as its second attempt (both kept, one iteration since U313).',
  },
  // U313 (J420): Iteration 4th is one iteration with two attempts; its Next tab is what follows the final attempt.
  'series-b-iteration-4': {
    target: 'After Iteration 4th', expect: NEXT_EXPECT_5, plan: NEXT_PLAN_5, ran: 'Ran on 19 Dec 2026 as Iteration 5th with the fallback above, the product owner’s choice: a way back after missed days (the number-before-a-pause change still needs the clinical lead). Not better: more chapters played, mood per person the same.',
    planTip: 'Perfected before 5th (J430): the engine frozen, the rule revised and pre-registered (mood per person decides), the power check extended, the learner fixed and tested, and the original question re-run once on fresh seeds: Not better. What would change the picture is information the learner does not have today (real check-ins), not a bigger or smaller pool. Iteration 5th should test a product rule, not an assumed human response.',
  },
  'series-b-iteration-5': {
    target: 'Iteration 6th', expect: NEXT_EXPECT_6, plan: NEXT_PLAN_6, ran: 'Ran on 20 Dec 2026 as Iteration 6th, as pre-registered: Not better. Almost nothing moved (mood per person 1 / 2, end outcome 1 / 0, chapters played 2 / 1); the need to keep a known life event in view fell from 17.7 to 0.6. Its Results tab checks each guess.',
    planTip: 'The product owner chose 6th before 5th ran: a known life event stays in view, built on 5th and compared with it. Pre-registered in its own commit, with its own power check first, judged by rule version 2 on fresh seeds.',
  },
  'series-b-iteration-8a1': {
    target: 'After Iteration 8th', expect: [], plan: NEXT_PLAN_9, ran: null,
    planTip: 'The 8th is good at its first attempt: a population prior (start each person from what 30 earlier people with the same needs taught the coach) is Better than the 7th’s attempt 1 on 30 discovery seeds and on 30 fresh confirmation seeds, under A-resp (as our rules are, the same by construction). It is carried to the 9th. What it teaches: the learner was short of evidence from other people, not of check-in detail; and it pays only if what works for others carries (at zero, Not better).',
  },
  'series-b-iteration-7a1': {
    target: 'After Iteration 7th', expect: [], plan: NEXT_PLAN_8, ran: 'Followed by Iteration 8th (J440): attempt 1, a population prior from earlier people with the same needs, good on discovery and confirmation.',
    planTip: 'The 7th is good at its first attempt: a learner that keeps what works is Better than 5th attempt 2 on 100 discovery seeds and on 100 fresh confirmation seeds, under A-resp (as our rules are, the same by construction). It is carried to the 8th. What it teaches: mood moves only through which practice a person gets, and the coach learns that only from check-ins, which today say little.',
  },
  'series-b-iteration-5b': {
    target: 'After Iteration 5th, attempt 2', expect: [], plan: NEXT_PLAN_7B, ran: 'Followed by Iteration 7th (J439): attempt 1, a learner that keeps what works, good on discovery and confirmation.',
    planTip: 'Attempt 2 (the way back plus pace by routine and one chapter a day) is Better than the 5th’s control under rule v3.1, and not better than the 5th itself at 20 seeds. One chapter a day carried what it added. Next: decide whether a 7th tests one chapter a day alone, or wait for real check-ins.',
  },
  'series-b-iteration-6': {
    target: 'After Iteration 6th', expect: [], plan: NEXT_PLAN_7, ran: 'Followed by Iteration 5th, attempt 2 (J438), on the product owner’s request.',
    planTip: 'Two retention changes in a row (5th and 6th) ran as pre-registered and were Not better under rule version 2: the way back kept people playing, the remembered life event moved almost nothing. Decided since (J434): from 7th, mood and retention are judged together (rule v3); 5th and 6th keep their verdicts. Open: whether safety pauses guard as a count or a rate. Collect real check-ins.',
  },
}
/** U313: old ids that still resolve (Iteration 4th (rerun) is Iteration 4th's second attempt). */
export const NEXT_ALIAS: Record<string, string> = { 'series-b-iteration-4-rerun': 'series-b-iteration-4' }
export const nextFor = (id: string): NextSpec => NEXT_BY_ITERATION[NEXT_ALIAS[id] ?? id] ?? NEXT_BY_ITERATION['series-b-iteration-1']

/** The current value of each expectation, for “now → expected” (any iteration's data). */
export function nextNow(d: SimData, r: LoopResult): Record<string, string> {
  const ins = decisionTally(d).find((x) => x.type === 'insight')
  const checks = d.personas.flatMap((p) => p.chapters.flatMap((c) => c.log.filter((e) => e.ui === 'rating' && e.checkin && !e.reply?.rule.startsWith('merged')).map((e) => e.checkin!)))
  const better = checks.filter((x) => x.after > x.before).length
  const g = goalSummary(r.loop).score
  return {
    insights: ins ? `${ins.shown}/${ins.fired}` : '–',
    outcomes: fmtCounts(outcomeCounts(d)),
    felt: checks.length ? `${Math.round((better / checks.length) * 100)}%` : '–',
    goal: `${g > 0 ? '+' : g < 0 ? '−' : ''}${Math.abs(g)}`,
    typed: (() => { const t = typedRate(d); return `${t.ok}/${t.all}` })(),
    control: '1st',
    distinct: `${new Set(d.personas.flatMap((p) => p.chapters.filter((c) => c.play.ok).map((c) => c.akps.find((k) => k.src === 'lead')?.id).filter(Boolean))).size}`,
    picks: 'playbook',
    cost: `$${costSummary(d).total.toFixed(2)}`,
  }
}

/* ------------------------------------------------------------ U310: expected (written before) vs actual */

export type Verdict = 'met' | 'partly' | 'missed'
export interface ExpectCheck { id: string; metric: string; expected: string; actual: string; verdict: Verdict; why: string; assumed: string; /** U312: the name of the small line's reality (default “A-card”). */ altLabel?: string }

/**
 * Iteration 1st's expectations for Iteration 2nd (NEXT_EXPECT, written before the run) against what Iteration 2nd's
 * file says happened, as our rules are, with the same numbers under assumption A-card beside them. Never rewritten
 * after the run: a miss is shown as a miss.
 */
export function expectedVsActual(it: IterationRun): ExpectCheck[] {
  if (it.n === 3) return expected3(it)
  if (it.n === 4) return expected4(it)
  if (it.n === 5) return expected5(it)
  if (it.n === 6) return expected6(it)
  const a = it.asIs, s = it.assumed
  const f = (x: number | null) => (x === null ? '–' : `${Math.round(x * 100)}%`)
  const g = (x: number) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x)}`
  const unseen = a.second.insightsFired - a.second.insightsSeen
  const moved = changedPeople(it, 'assumed')
  return NEXT_EXPECT.map((x): ExpectCheck => {
    if (x.id === 'insights') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.second.insightsSeen} of ${a.second.insightsFired}`,
      verdict: unseen === 0 ? 'met' : 'partly',
      why: unseen === 0 ? 'Every insight the brain made reached a card.' : `Up from ${a.first.insightsSeen} of ${a.first.insightsFired}. ${unseen} fired in a chapter the person never played (the one their journey stopped on), so there was no After window to show it in. “All” was too strong: all in chapters played.`,
      assumed: `${s.second.insightsSeen} of ${s.second.insightsFired}`,
    }
    if (x.id === 'outcomes') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${outcomeText(a.first)} → ${outcomeText(a.second)}`,
      verdict: outcomeText(a.first) === outcomeText(a.second) && changedPeople(it, 'asIs').length === 0 ? 'met' : 'missed',
      why: 'No persona rule reads a card, so every play, reply and check-in is the same, under all 20 seeds (the generator refuses otherwise).',
      assumed: `${outcomeText(s.first)} → ${outcomeText(s.second)}${moved.length ? ` (${moved.map((p) => p.name).join(', ')})` : ''}`,
    }
    if (x.id === 'felt') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${f(a.first.felt)} → ${f(a.second.felt)}`,
      verdict: a.first.felt === a.second.felt ? 'met' : 'missed',
      why: 'Check-ins come from the persona’s own lift and dice, which no card reads.',
      assumed: `${f(s.first.felt)} → ${f(s.second.felt)}`,
    }
    return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${g(a.first.goal)} → ${g(a.second.goal)}`,
      verdict: a.first.goal === a.second.goal ? 'met' : 'missed',
      why: 'A card is a statement, not a moment, so it adds no points; the forecasts are the same.',
      assumed: `${g(s.first.goal)} → ${g(s.second.goal)}`,
    }
  })
}

/**
 * U311: Iteration 2nd's expectations for Iteration 3rd (NEXT_EXPECT_3, written before) against what happened. They were
 * written for Stage C (chips with an optional say more); the product owner's plan replaced it, so the typed-answer
 * expectation was not tested by any change, and is reported as it landed, not rewritten.
 */
function expected3(it: IterationRun): ExpectCheck[] {
  const a = it.asIs, s = it.assumed
  const g = (x: number) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(Math.round(x * 100) / 100)}`
  const moved = changedPeople(it, 'asIs'), movedA = changedPeople(it, 'assumed')
  return NEXT_EXPECT_3.map((x): ExpectCheck => {
    if (x.id === 'typed') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.first.typedAnswered} → ${a.second.typedAnswered} of ${a.second.typedAsked}`,
      verdict: a.second.typedAnswered > a.first.typedAnswered ? 'met' : 'missed',
      why: 'Written for Stage C (chips with an optional say more). Iteration 3rd ran the product owner’s plan instead, which changes how typed answers read, not whether they come: the talk rule still decides. So no change aimed at this number.',
      assumed: `${s.first.typedAnswered} → ${s.second.typedAnswered}`,
    }
    if (x.id === 'outcomes') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${outcomeText(a.first)} → ${outcomeText(a.second)}`,
      verdict: moved.length <= 2 ? 'met' : 'partly',
      why: `${moved.length} ${moved.length === 1 ? 'person' : 'people'} moved (${moved.map((p) => p.name).join(', ') || 'nobody'}). Mostly the check-in formats: the brain reads a face or a word as a band, so its steer and its “falling three check-ins” referral see a coarser line.`,
      assumed: `${outcomeText(s.first)} → ${outcomeText(s.second)}${movedA.length ? ` (${movedA.map((p) => p.name).join(', ')})` : ''}`,
    }
    if (x.id === 'goal') {
      const dlt = a.second.goal - a.first.goal
      return {
        id: x.id, metric: x.metric, expected: x.expect, actual: `${g(a.first.goal)} → ${g(a.second.goal)}`,
        verdict: Math.abs(dlt) <= 5 ? 'met' : 'partly',
        why: `${g(dlt)} at seed iter1. “Small” had no number when it was written; we read it as within ±5 points, a line drawn when checking, not before. See the 20-seed row above for the spread.`,
        assumed: `${g(s.first.goal)} → ${g(s.second.goal)}`,
      }
    }
    return {
      id: x.id, metric: x.metric, expected: x.expect, actual: 'Iteration 2nd',
      verdict: 'met',
      why: 'The control is Iteration 2nd’s product under Iteration 3rd’s reality (the same life events and ways of answering), same 20 seeds, not the committed Iteration 2nd file, which has no life events.',
      assumed: 'Iteration 2nd + A-card',
    }
  })
}

/**
 * U312: Iteration 3rd's expectations for Iteration 4th (NEXT_EXPECT_4, written before it ran) against what happened,
 * read under A-resp (the only reality where the choice of AKP can matter); the small line is as our rules are.
 */
function expected4(it: IterationRun): ExpectCheck[] {
  const a = it.assumed, s = it.asIs
  const g = (x: number) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(Math.round(x * 100) / 100)}`
  const n2 = (x?: number) => (x === undefined ? '–' : x.toFixed(2))
  return NEXT_EXPECT_4.map((x): ExpectCheck => {
    if (x.id === 'distinct') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.first.distinct ?? '–'} → ${a.second.distinct ?? '–'}`, altLabel: 'As our rules are',
      verdict: (a.second.distinct ?? 0) >= 1.5 * (a.first.distinct ?? 0) ? 'met' : 'partly',
      why: `Chosen from ${it.pool?.distinct ?? '–'} AKPs in the pools (${it.pool?.shortlist ? `a shortlist of ${it.pool.shortlist} per stage` : 'every one that fits'}) instead of the plan’s own leads; led in chapters played, seed iter1.`,
      assumed: `${s.first.distinct ?? '–'} → ${s.second.distinct ?? '–'}`,
    }
    if (x.id === 'picks') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${n2(a.second.chosen)} vs ${n2(a.second.random)} random`, altLabel: 'Plan’s own leads',
      verdict: (a.second.chosen ?? 0) - (a.second.random ?? 0) < (a.first.chosen ?? 0) - (a.first.random ?? 0) ? 'met' : 'missed',
      why: `Mean hidden response of the pick against a random pick from the same pool. ${Math.round((a.second.explored ?? 0) * 100)}% of choices explored and ${Math.round((a.second.firstTries ?? 0) * 100)}% were an AKP’s first try (plan’s own leads: ${Math.round((a.first.explored ?? 0) * 100)}% and ${Math.round((a.first.firstTries ?? 0) * 100)}%). Above random, but much less above it than the small pool.`,
      assumed: `${n2(a.first.chosen)} vs ${n2(a.first.random)} random`,
    }
    if (x.id === 'goal') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${g(a.first.goal)} → ${g(a.second.goal)} · ${a.first.uplift} → ${a.second.uplift} pts`, altLabel: 'As our rules are',
      verdict: it.improvement?.improved ? 'missed' : 'met',
      why: 'We expected no improvement from a cold start in a big pool. The improvement test (written before) agrees: see its verdict above.',
      assumed: `${g(s.first.goal)} → ${g(s.second.goal)} (no rule reads the AKP)`,
    }
    return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `$${a.first.usd.toFixed(2)} → $${a.second.usd.toFixed(2)}`, altLabel: 'As our rules are',
      verdict: Math.abs(a.second.usd - a.first.usd) <= 0.1 * a.first.usd ? 'met' : 'partly',
      why: 'A chapter is priced by its length and rebuilds, not by which practice leads it; cost moves with the chapters played.',
      assumed: `$${s.first.usd.toFixed(2)} → $${s.second.usd.toFixed(2)}`,
    }
  })
}

/** J431: Iteration 5th's expectations (NEXT_EXPECT_5, from its pre-registration) against what happened, as our rules are
 *  at seed iter1, with the 20-seed sums in the reason; the small line is the same under A-resp. */
function expected5(it: IterationRun): ExpectCheck[] {
  const a = it.asIs, s = it.assumed
  const rows = it.seeds.rows
  const sum = (k: keyof CompareMeasures, arm: 'first' | 'second') => Math.round(rows.reduce((t, r) => t + ((r.asIs[arm][k] as number | undefined) ?? 0), 0) * 100) / 100
  const n2 = (x: number | null | undefined) => (x === null || x === undefined ? '–' : x.toFixed(2))
  return NEXT_EXPECT_5.map((x): ExpectCheck => {
    if (x.id === 'wayback') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.second.wayBacks ?? 0} offered, ${a.second.wayBackPlayed ?? 0} played`, altLabel: 'Under A-resp',
      verdict: Math.abs((a.second.wayBacks ?? 0) - 8) <= 2 ? 'met' : 'partly',
      why: `Seed iter1. Over the 20 seeds ${sum('wayBacks', 'second')} way backs, ${sum('wayBackPlayed', 'second')} played (third days played ${sum('thirdPlayed', 'first')} of ${sum('thirdDays', 'first')} in the control).`,
      assumed: `${s.second.wayBacks ?? 0} offered, ${s.second.wayBackPlayed ?? 0} played`,
    }
    if (x.id === 'mood') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${n2(a.first.moodPerPerson)} → ${n2(a.second.moodPerPerson)}`, altLabel: 'Under A-resp',
      verdict: 'met',
      why: 'The verdict above is the 20-seed answer: no clear difference (better in about as many seeds as worse). At seed iter1 it is lower: the people who stay play later chapters, where the mood before is higher and the 0–10 scale leaves less room.',
      assumed: `${n2(s.first.moodPerPerson)} → ${n2(s.second.moodPerPerson)}`,
    }
    if (x.id === 'played') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.first.played} → ${a.second.played} · stopped ${a.first.drop} → ${a.second.drop}`, altLabel: 'Under A-resp',
      verdict: a.second.played > a.first.played && a.second.drop <= a.first.drop ? 'met' : 'partly',
      why: `Over the 20 seeds: played ${sum('played', 'first')} → ${sum('played', 'second')}, stopped ${sum('drop', 'first')} → ${sum('drop', 'second')}. More than “a little” for chapters played: better in 13 seeds, worse in none.`,
      assumed: `${s.first.played} → ${s.second.played} · stopped ${s.first.drop} → ${s.second.drop}`,
    }
    return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.first.endScore ?? '–'} → ${a.second.endScore ?? '–'} · ${it.improvement?.improved ? 'Better' : 'Not better'}`, altLabel: 'Under A-resp',
      verdict: it.improvement?.improved ? 'missed' : 'met',
      why: `Over the 20 seeds the goal was reached ${sum('flip', 'first')} → ${sum('flip', 'second')} times and safety pauses ${sum('care', 'first')} → ${sum('care', 'second')}: staying ended both ways. Cost $${sum('usd', 'first').toFixed(2)} → $${sum('usd', 'second').toFixed(2)} (chapter builds only).`,
      assumed: `${s.first.endScore ?? '–'} → ${s.second.endScore ?? '–'}`,
    }
  })
}

/** J432: Iteration 6th's expectations (NEXT_EXPECT_6, from its pre-registration) against what happened, as our rules are
 *  at seed iter1, with the 20-seed sums in the reason; the small line is the same under A-resp. */
function expected6(it: IterationRun): ExpectCheck[] {
  const a = it.asIs, s = it.assumed
  const rows = it.seeds.rows
  const sum = (k: keyof CompareMeasures, arm: 'first' | 'second') => Math.round(rows.reduce((t, r) => t + ((r.asIs[arm][k] as number | undefined) ?? 0), 0) * 100) / 100
  const n2 = (x: number | null | undefined) => (x === null || x === undefined ? '–' : x.toFixed(2))
  const span = (r: IterationRun) => r.needsAcross?.feature.find((x) => x.id === 'event-span')?.priority ?? 0
  return NEXT_EXPECT_6.map((x): ExpectCheck => {
    if (x.id === 'told') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.second.toldEvents ?? 0} told · ${a.second.keptChapters ?? 0} kept`, altLabel: 'Under A-resp',
      verdict: (a.second.toldEvents ?? 0) >= 10 && (a.second.toldEvents ?? 0) <= 15 ? 'met' : 'partly',
      why: `Seed iter1. Over the 20 seeds ${sum('toldEvents', 'second')} told events (${(sum('toldEvents', 'second') / 20).toFixed(1)} a run) and ${sum('keptChapters', 'second')} chapters kept in view, ${sum('keptPlayed', 'second')} of them played. Fewer told than guessed: the guess counted events, not the share people mention.`,
      assumed: `${s.second.toldEvents ?? 0} told · ${s.second.keptChapters ?? 0} kept`,
    }
    if (x.id === 'asked') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.second.endAsked ?? 0} asked, ${a.second.endAnswered ?? 0} answered`, altLabel: 'Under A-resp',
      verdict: 'met',
      why: `Over the 20 seeds ${sum('endAsked', 'second')} asked, ${sum('endAnswered', 'second')} answered (${Math.round((100 * sum('endAnswered', 'second')) / Math.max(1, sum('endAsked', 'second')))}%), each once.`,
      assumed: `${s.second.endAsked ?? 0} asked, ${s.second.endAnswered ?? 0} answered`,
    }
    if (x.id === 'mood') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${n2(a.first.moodPerPerson)} → ${n2(a.second.moodPerPerson)} · ${a.first.played} → ${a.second.played} · ${a.first.endScore ?? '–'} → ${a.second.endScore ?? '–'}`, altLabel: 'Under A-resp',
      verdict: 'met',
      why: `Over the 20 seeds chapters played ${sum('played', 'first')} → ${sum('played', 'second')}, stopped ${sum('drop', 'first')} → ${sum('drop', 'second')}, goal reached ${sum('flip', 'first')} → ${sum('flip', 'second')}, safety pauses ${sum('care', 'first')} → ${sum('care', 'second')}.`,
      assumed: `${n2(s.first.moodPerPerson)} → ${n2(s.second.moodPerPerson)} · ${s.first.played} → ${s.second.played}`,
    }
    return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${it.improvement?.improved ? 'Better' : 'Not better'} · event-span ${span(it)}`, altLabel: 'Cost, 20 seeds',
      verdict: it.improvement?.improved ? 'missed' : span(it) < 5 ? 'met' : 'partly',
      why: 'The feature need “keep a known life event in view” is now seen in a few seeds only (calendar-only events, as pre-registered); 5th had it in every seed.',
      assumed: `$${sum('usd', 'first').toFixed(2)} → $${sum('usd', 'second').toFixed(2)}`,
    }
  })
}
