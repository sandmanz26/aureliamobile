import { goalSummary } from '../../../brain/goalScore'
import type { LoopResult } from './predictionLoop'
import { decisionTally, fmtCounts, typedRate } from './seriesB'
import { outcomeCounts, type SimData } from './simulation'
import { changedPeople, outcomeText, type IterationRun } from './iterationCompare'

/**
 * Simulation Board → Next iteration (U307, J413): what we expect Iteration 2nd to show, and what we plan.
 * Expectations are written BEFORE the run from how the engine works today; they are not results. `nextNow` reads the
 * current value of each from Iteration 1 so the card shows now → expected.
 */

export interface Expect { id: string; metric: string; expect: string; dir: 'up' | 'same' | 'down'; short: string; why: string }

export const NEXT_EXPECT: Expect[] = [
  {
    id: 'insights', metric: 'Insights seen', expect: 'all', dir: 'up', short: 'Every new insight on a card',
    why: 'Today an insight only reaches the person when the playbook happens to have an insight card in that chapter. Iteration 2nd adds a card in the chapter each new insight fires, so by construction every insight is seen.',
  },
  {
    id: 'outcomes', metric: 'Outcomes', expect: 'same', dir: 'same', short: 'Goal / safety / stopped',
    why: 'A card’s text feeds no persona rule: plays, replies and check-ins are rolled on the persona’s traits, not on what the card says. So the outcomes should not move. If they do, the engine changed and we say so.',
  },
  {
    id: 'felt', metric: 'Feels better', expect: 'same', dir: 'same', short: 'Check-ins after > before',
    why: 'Check-in numbers come from the persona’s own lift and dice, which no card reads. Expect the same share; a real person might feel seen, a simulated one cannot.',
  },
  {
    id: 'goal', metric: 'Goal score, all', expect: '≈ same', dir: 'same', short: 'Moments vs forecast',
    why: 'A card is a statement, not a question, so it adds no moment to score and changes no outcome. The brain’s forecasts stay the same. Expect the same total, give or take nothing.',
  },
]

export interface PlanItem { id: string; kind: 'change' | 'variant' | 'fix' | 'gap'; title: string; short: string; detail: string; when: string }

export const NEXT_PLAN: PlanItem[] = [
  {
    id: 'insight-card', kind: 'change', title: 'Every new insight on a card', short: 'The one change in Iteration 2nd.', when: 'Iteration 2nd',
    detail: 'When decideFromSignals fires a new insight, the chapter it fires in shows it on an insight card. Same 10 personas, same seed; compared with Iteration 1st and the no-data control, with the prediction loop, goal score and cost beside it.',
  },
  {
    id: 'loop-decides', kind: 'variant', title: 'Loop feeds decisions', short: 'The brain’s estimate picks the reminder hour and question type.', when: 'Variant, later',
    detail: 'A separate labelled variant: the per-person estimate (for example “typed answers unlikely”) changes what the coach does: chips instead of a typed question, or the reminder at the hour they play. Reality still comes from the persona. Compared against Iteration 2, never mixed into it.',
  },
  {
    id: 'answers-fit', kind: 'fix', title: 'Answers fit the question', short: 'Typed replies picked by what was asked.', when: 'Done · U307',
    detail: 'Before U307 every typed answer came from one mood bank, so a persona could answer “label the loudest thought” with “Library till late”. Each persona now has answers per question intent in their own voice. Same dice: 10 replies changed wording, 0 outcomes moved.',
  },
  {
    id: 'garmin', kind: 'gap', title: 'Stress rules never fire', short: 'Nobody has a source with stress or energy.', when: 'Later',
    detail: 'No persona has Garmin (or another source with a stress or body-battery signal), so the stress and energy rules cannot fire. Give one persona Garmin, where their story allows it, as its own labelled run.',
  },
  {
    id: 'referral', kind: 'gap', title: 'Referral fires on noise', short: '“Falling three check-ins” pauses people on small dips.', when: 'Clinical lead',
    detail: 'The brain’s rule refers someone after three falling check-ins; on simulated noise it pauses four of ten people. The threshold is the clinical lead’s decision, not ours to tune.',
  },
  {
    id: 'chat-cost', kind: 'gap', title: 'Chat turns not priced', short: 'Cost counts chapters only.', when: 'Later',
    detail: 'The cost model prices a chapter (script, voice, music, image). The chat agents’ own turns have no price in it yet, so cost per chapter here is a floor.',
  },
  {
    id: 'harness', kind: 'gap', title: 'Agent harness', short: 'Real agents on the graph: not built.', when: 'Later',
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
    id: 'typed', metric: 'Typed answered', expect: 'up', dir: 'up', short: 'Chips + optional say more',
    why: 'The AI’s idea “typed questions go unanswered” proposes answer chips with an optional say more for the people it fires for. Chips are answered when a roll is under the person’s tap rate, which is higher than their talk rate for these people, so more of those questions get an answer. Typed words may get fewer (say more is optional).',
  },
  {
    id: 'outcomes', metric: 'Outcomes', expect: 'small move', dir: 'same', short: 'Goal / safety / stopped',
    why: 'An unanswered question before a chapter costs −0.10 on the play chance. More answers means fewer of those costs, so a few plays can change, and with them where a journey ends. Expect at most a small move, in either direction; a move is reported as it lands.',
  },
  {
    id: 'goal', metric: 'Goal score, all', expect: '± small', dir: 'same', short: 'Moments vs forecast',
    why: 'A chip moment is forecast at the chip prior (70%) instead of the typed one (50%), so a chip answer earns fewer points than a typed one did, and a miss costs more. The total can go either way; we do not tune the forecast to make it look better.',
  },
  {
    id: 'control', metric: 'Control', expect: '2nd', dir: 'same', short: 'Same seeds, same reality',
    why: 'Iteration 2nd is the control: same personas, voices, sources, plans, rules and 20 seeds; only the reviewed idea differs. Reported as our rules are and under any assumption it needs, labelled and set before looking.',
  },
]

/**
 * The product owner's plan for Iteration 3rd (J417, recorded 18 Dec 2026, not built), with the business owner's ideas
 * (A163 to A166). Several changes: they are sequenced against the one-change rule when Iteration 3rd is scoped.
 */
export const OWNER_PLAN_3: PlanItem[] = [
  {
    id: 'real-replies', kind: 'change', title: 'Replies the way real people chat', short: 'Not “4 → 5” every chapter.', when: 'Owner plan · 3rd',
    detail: 'The product owner: far more real exchanges between the person and the AI. Today a persona answers the mood card with the chip every chapter (“Mood 0–10, before and after” → “4 → 5”), which nobody would do. Improve the personas, above all in how they answer: skip, answer late, answer in words, answer part of it, ask back. The persona voice rule stays and gets stricter.',
  },
  {
    id: 'ai-variety', kind: 'change', title: 'AI replies as varied as the real chat', short: 'Cards, rankings, weekly data, plans, Apply chips.', when: 'Owner plan · 3rd',
    detail: 'The business owner’s screenshots: the AI answers like the app’s own chat: insight cards (“Less coffee, better sleep”), a “what helps you most” ranking with bars (for example slow breathing, rain, body scan), a weekly data-source summary (watch and calendar: sleep, HRV, late nights, with sparklines and an “Example readings” label), a plan card (“Your plan: from feeling anxious to security, 42 chapters, chapters 1–3 …”) and Apply / Review changes chips. Every one correct and safe: numbers only from the run, example data labelled, nothing that reads as a diagnosis.',
  },
  {
    id: 'more-akps', kind: 'change', title: 'Many more AKPs in use', short: '52 AKPs used of 4,058 in the catalogue.', when: 'Owner plan · 3rd',
    detail: 'Iteration 2nd uses 52 distinct AKPs (counted from its data) of the 4,058 in the catalogue. Draw the plan’s practices, voices, music and images from far more of the catalogue, still through the brain’s plan and the safety filters.',
  },
  {
    id: 'life-events', kind: 'change', title: 'Real-world life scenarios and events', short: 'The business owner’s idea.', when: 'Owner plan · 3rd',
    detail: 'The business owner: give the personas more of real life (a deadline week, a sick child, travel, a late shift, a good weekend) as events in the run, so the brain has to react to them. Each event and its effect is labelled as our assumption.',
  },
  {
    id: 'insight-agent', kind: 'variant', title: 'An Insight agent that owns insights', short: 'Scored; kept only if the ± rises.', when: 'Owner plan · 3rd',
    detail: 'The business owner’s idea: one agent owns the insights, is scored on what follows them, and keeps an insight type only if the ± score rises. Iteration 2nd shows why it matters: one insight repeated in most chapters scored worse under our assumption.',
  },
]

export const NEXT_PLAN_3: PlanItem[] = [
  {
    id: 'stage-c', kind: 'change', title: 'Stage C: one reviewed AI idea vs a control', short: 'The one change in Iteration 3rd.', when: 'Iteration 3rd',
    detail: 'The AI proposes, a person decides: a person reviews the AI’s own ideas from Iteration 2nd (above) and picks one. The first candidate that needs no clinical review is “typed questions go unanswered → chips with an optional say more”, only for the people it fired for. Ideas that touch the practice (mood falling: wellness reviewer) or safety (referral on small dips: clinical lead) wait for their reviewer. Control: Iteration 2nd, same 20 seeds.',
  },
  {
    id: 'repeat-cards', kind: 'variant', title: 'Show an insight once, then only when it changes', short: 'From Iteration 2nd under A-card.', when: 'Only with evidence',
    detail: 'Under assumption A-card a repeated insight card lowers the next play chance, and Iteration 2nd showed Maya the same insight in most chapters. A repeat-aware card would only help if real people react that way: our assumption, not a finding. Needs real-user evidence before it becomes an iteration.',
  },
  {
    id: 'card-rule', kind: 'gap', title: 'A card feeds no persona rule', short: 'Outcomes move only under an assumption.', when: 'Pilot',
    detail: 'Iteration 2nd showed every insight but no outcome could move: no persona rule reads what a card says. How a real person reacts to seeing their own data is unknown here; a pilot with real check-ins, or a harness with real agents and people, is the only way to learn it.',
  },
  {
    id: 'ablations', kind: 'gap', title: 'Ablations', short: 'Remove one input at a time.', when: 'Later',
    detail: 'Run without one source, one agent or one rule at a time to see which part carries the result. Not built.',
  },
  {
    id: 'garmin', kind: 'gap', title: 'Stress rules never fire', short: 'Nobody has a source with stress or energy.', when: 'Later',
    detail: 'No persona has Garmin (or another source with a stress or body-battery signal), so the stress and energy rules cannot fire. Give one persona Garmin, where their story allows it, as its own labelled run.',
  },
  {
    id: 'referral', kind: 'gap', title: 'Referral fires on noise', short: '“Falling three check-ins” pauses people on small dips.', when: 'Clinical lead',
    detail: 'The brain’s rule refers someone after three falling check-ins; on simulated noise it pauses four of ten people. The threshold is the clinical lead’s decision, not ours to tune.',
  },
  {
    id: 'chat-cost', kind: 'gap', title: 'Chat turns not priced', short: 'Cost counts chapters only.', when: 'Later',
    detail: 'The cost model prices a chapter (script, voice, music, image). The chat agents’ own turns have no price in it yet, so cost per chapter here is a floor.',
  },
]

export interface NextSpec { target: string; expect: Expect[]; plan: PlanItem[]; ran: string | null; planTip: string }
/** The Next iteration tab per iteration: what it proposes next. Iteration 1st's proposal has run (Iteration 2nd). */
export const NEXT_BY_ITERATION: Record<string, NextSpec> = {
  'series-b-iteration-1': {
    target: 'Iteration 2nd', expect: NEXT_EXPECT, plan: NEXT_PLAN, ran: 'Ran on 18 Dec 2026 as Iteration 2nd: its Results tab checks each expectation against what happened.',
    planTip: 'One change at a time keeps the effect readable: Iteration 2nd tests the first card only. The variant and the fixes run as their own labelled runs after it, each against the same control. Stage C (planned, not built): each later iteration tests one of the AI’s own ideas above against a control, and only after a person has reviewed the ones flagged.',
  },
  'series-b-iteration-2': {
    target: 'Iteration 3rd', expect: NEXT_EXPECT_3, plan: [...OWNER_PLAN_3, ...NEXT_PLAN_3], ran: null,
    planTip: 'The product owner’s plan for Iteration 3rd comes first (recorded, not built): real replies, AI reply variety like the app’s chat, many more AKPs, life events and an Insight agent (the last two the business owner’s ideas). With Stage C (one reviewed AI idea) that is several changes, so they are sequenced when Iteration 3rd is scoped, each against Iteration 2nd as the control on the same 20 seeds. The AI proposes, a person decides.',
  },
}
export const nextFor = (id: string): NextSpec => NEXT_BY_ITERATION[id] ?? NEXT_BY_ITERATION['series-b-iteration-1']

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
  }
}

/* ------------------------------------------------------------ U310: expected (written before) vs actual */

export type Verdict = 'met' | 'partly' | 'missed'
export interface ExpectCheck { id: string; metric: string; expected: string; actual: string; verdict: Verdict; why: string; assumed: string }

/**
 * Iteration 1st's expectations for Iteration 2nd (NEXT_EXPECT, written before the run) against what Iteration 2nd's
 * file says happened, as our rules are, with the same numbers under assumption A-card beside them. Never rewritten
 * after the run: a miss is shown as a miss.
 */
export function expectedVsActual(it: IterationRun): ExpectCheck[] {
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
