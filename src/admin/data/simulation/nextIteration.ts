import { goalSummary } from '../../../brain/goalScore'
import type { LoopResult } from './predictionLoop'
import { decisionTally, fmtCounts } from './seriesB'
import { outcomeCounts, type SimData } from './simulation'

/**
 * Simulation Board → Next iteration (U307, J413): what we expect Series B · Iteration 2 to show, and what we plan.
 * Expectations are written BEFORE the run from how the engine works today; they are not results. `nextNow` reads the
 * current value of each from Iteration 1 so the card shows now → expected.
 */

export interface Expect { id: string; metric: string; expect: string; dir: 'up' | 'same' | 'down'; short: string; why: string }

export const NEXT_EXPECT: Expect[] = [
  {
    id: 'insights', metric: 'Insights seen', expect: 'all', dir: 'up', short: 'Every new insight on a card',
    why: 'Today an insight only reaches the person when the playbook happens to have an insight card in that chapter. Iteration 2 adds a card in the chapter each new insight fires, so by construction every insight is seen.',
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
    id: 'insight-card', kind: 'change', title: 'Every new insight on a card', short: 'The one change in Iteration 2.', when: 'Iteration 2',
    detail: 'When decideFromSignals fires a new insight, the chapter it fires in shows it on an insight card. Same 10 personas, same seed; compared with Iteration 1 and the no-data control, with the prediction loop, goal score and cost beside it.',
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

/** Iteration 1's value of each expectation, for “now → expected”. */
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
  }
}
