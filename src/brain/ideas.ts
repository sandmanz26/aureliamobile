/**
 * The AI's own ideas (U307 Stage B, J413): the brain's Analysis reads repeated red scores and gaps in what happened
 * and writes up to three improvement proposals per person and overall. Each says the gap, the evidence (chapters,
 * the metric, the goal-score sum of those moments), the proposed change to the plan or the coach's reasoning, the
 * expected effect (an expectation, never a result) and whether it needs human review.
 *
 * The AI proposes; it never decides. Anything that touches the therapeutic approach (the practice, the dose) or
 * safety is flagged "needs human review" (wellness reviewer or clinical lead). Nothing here changes a plan.
 *
 * Generated from the data by fixed rules: same input, same ideas. ASSUMPTIONS (labelled, set before looking, not
 * tuned): the thresholds in RULES. Stage C (later, not built): test one proposal per iteration against a control.
 * Pure; tested in ideas.test.ts.
 */
import type { EngagementKind } from './analysis'

export interface KindStat { n: number; yes: number; score: number; chapters: number[] }
export interface IdeaInput {
  id: string
  name: string
  kinds: Record<EngagementKind, KindStat>
  /** Insights the brain made from data, and how many reached the person on a card. */
  insights: { fired: number; shown: number; chapters: number[] }
  /** Check-ins where the mood after was lower than before. */
  moodDown: { n: number; score: number; chapters: number[] }
  /** Paused for safety (the referral rule fired). */
  paused: boolean
}

export type IdeaRule = 'typed-silence' | 'chips-silence' | 'skipped-plays' | 'sheet-unused' | 'insights-unseen' | 'mood-falling' | 'referral-noise'
export interface Idea {
  rule: IdeaRule
  scope: string
  gap: string
  evidence: { metric: string; chapters: number[]; score: number }
  change: string
  expect: string
  review: null | { who: 'Wellness reviewer' | 'Clinical lead'; why: string }
}

const pct = (x: number) => `${Math.round(x * 100)}%`
const r2 = (x: number) => Math.round(x * 100) / 100
const rate = (k: KindStat) => (k.n ? k.yes / k.n : 1)

/** The rules, with their thresholds (ASSUMPTIONS). Each returns an idea or null. */
export const RULES: { id: IdeaRule; threshold: string; make: (x: IdeaInput) => Omit<Idea, 'rule' | 'scope'> | null }[] = [
  {
    id: 'typed-silence', threshold: 'At least 2 typed questions, under 34% answered',
    make: (x) => {
      const k = x.kinds['reply-typed']
      if (k.n < 2 || rate(k) >= 0.34) return null
      return { gap: 'Typed questions go unanswered', evidence: { metric: `${k.yes}/${k.n} typed answered (${pct(rate(k))})`, chapters: k.chapters, score: r2(k.score) }, change: 'Ask with answer chips and an optional “say more”, instead of an open typed question.', expect: 'More replies (expectation)', review: null }
    },
  },
  {
    id: 'chips-silence', threshold: 'At least 4 chip questions, under 50% tapped',
    make: (x) => {
      const k = x.kinds['reply-chips']
      if (k.n < 4 || rate(k) >= 0.5) return null
      return { gap: 'Quick questions are skipped', evidence: { metric: `${k.yes}/${k.n} chips tapped (${pct(rate(k))})`, chapters: k.chapters, score: r2(k.score) }, change: 'Ask fewer questions in a chapter: one, then stop.', expect: 'Fewer misses per chapter (expectation)', review: null }
    },
  },
  {
    id: 'skipped-plays', threshold: 'At least 3 chapters offered, under 70% played',
    make: (x) => {
      const k = x.kinds.play
      if (k.n < 3 || rate(k) >= 0.7) return null
      return { gap: 'Chapters are offered and not played', evidence: { metric: `${k.yes}/${k.n} played (${pct(rate(k))})`, chapters: k.chapters, score: r2(k.score) }, change: 'Offer the chapter at the hour they last played, and shorter on the days they skipped.', expect: 'More chapters played (expectation)', review: { who: 'Wellness reviewer', why: 'A shorter chapter changes the dose of the practice.' } }
    },
  },
  {
    id: 'sheet-unused', threshold: 'At least 3 change sheets, under 25% used',
    make: (x) => {
      const k = x.kinds.suggestion
      if (k.n < 3 || rate(k) >= 0.25) return null
      return { gap: 'The change sheet is rarely used', evidence: { metric: `${k.yes}/${k.n} sheets used (${pct(rate(k))})`, chapters: k.chapters, score: r2(k.score) }, change: 'Offer one recommended change as a single tap; keep the full sheet behind it.', expect: 'More chapters tuned to the person (expectation)', review: null }
    },
  },
  {
    id: 'insights-unseen', threshold: 'At least 3 insights made, under half shown',
    make: (x) => {
      const i = x.insights
      if (i.fired < 3 || i.shown / i.fired >= 0.5) return null
      return { gap: 'Insights never reach the person', evidence: { metric: `${i.shown}/${i.fired} insights on a card`, chapters: i.chapters, score: 0 }, change: 'Show each new insight on a card in the chapter it is made.', expect: 'Every insight seen; outcomes likely unchanged (expectation)', review: null }
    },
  },
  {
    id: 'mood-falling', threshold: 'At least 3 check-ins where mood fell',
    make: (x) => {
      const m = x.moodDown
      if (m.n < 3) return null
      return { gap: 'Mood falls after several chapters', evidence: { metric: `${m.n} check-ins lower after than before`, chapters: m.chapters, score: r2(m.score) }, change: 'Review the lead practice for this bad state and try the next one in the plan’s order.', expect: 'Fewer falling check-ins (expectation)', review: { who: 'Wellness reviewer', why: 'Changing the practice changes the therapeutic approach.' } }
    },
  },
  {
    id: 'referral-noise', threshold: 'Paused for safety',
    make: (x) => {
      if (!x.paused) return null
      return { gap: 'Paused for safety on small dips', evidence: { metric: 'Referral rule fired (three falling check-ins)', chapters: x.moodDown.chapters, score: r2(x.moodDown.score) }, change: 'Check the referral threshold against the size of the dips, not only their count.', expect: 'Fewer pauses on noise (expectation)', review: { who: 'Clinical lead', why: 'A safety rule: only the clinical lead decides.' } }
    },
  },
]

/** Up to `max` ideas, the most negative evidence first (ties keep rule order). */
export function proposeIdeas(x: IdeaInput, max = 3): Idea[] {
  const out: Idea[] = []
  for (const r of RULES) {
    const i = r.make(x)
    if (i) out.push({ rule: r.id, scope: x.name, ...i })
  }
  return out.map((i, k) => ({ i, k })).sort((a, b) => a.i.evidence.score - b.i.evidence.score || a.k - b.k).slice(0, max).map((x) => x.i)
}

const emptyKind = (): KindStat => ({ n: 0, yes: 0, score: 0, chapters: [] })
export const emptyKinds = (): Record<EngagementKind, KindStat> => ({ play: emptyKind(), 'reply-typed': emptyKind(), 'reply-chips': emptyKind(), checkin: emptyKind(), suggestion: emptyKind() })

/** Everyone together, for the overall list: counts summed, chapters left out (they are per person). */
export function mergeInputs(xs: IdeaInput[], name = 'Everyone'): IdeaInput {
  const kinds = emptyKinds()
  for (const x of xs) for (const k of Object.keys(kinds) as EngagementKind[]) { kinds[k].n += x.kinds[k].n; kinds[k].yes += x.kinds[k].yes; kinds[k].score += x.kinds[k].score }
  return {
    id: 'all', name, kinds,
    insights: { fired: xs.reduce((s, x) => s + x.insights.fired, 0), shown: xs.reduce((s, x) => s + x.insights.shown, 0), chapters: [] },
    moodDown: { n: xs.reduce((s, x) => s + x.moodDown.n, 0), score: xs.reduce((s, x) => s + x.moodDown.score, 0), chapters: [] },
    paused: xs.some((x) => x.paused),
  }
}

/* ------------------------------------------------------------ better reasoning plans (U309, J415) */

/**
 * The business owner (J415): AI agents close the gaps with better reasoning plans and ideas. Each idea is handed to the
 * agent that owns that decision as a reasoning plan: how the agent reasons today, how it would reason after the
 * change, the signal it will watch, and how the change is tested (one at a time, against a control, Stage C). The
 * plan is written by fixed rules from the idea's rule, never free text: same idea, same plan. A plan never runs on
 * its own; a review gate (from the idea) and the product owner's choice of the next iteration come first.
 */
export interface ReasoningPlan {
  rule: IdeaRule
  /** The agent that would carry the change. */
  agent: 'Front coach' | 'State & Context' | 'Arc & Pacing' | 'AKP & Lego' | 'Reminder' | 'Safety & Scope'
  /** How it reasons today, in one line. */
  now: string
  /** How it would reason after the change. */
  next: string
  /** The metric that says whether the plan closed the gap. */
  watch: string
  /** How it is tested. */
  test: string
  /** Who must say yes first, if anyone. */
  gate: string | null
}

const PLAN: Record<IdeaRule, Omit<ReasoningPlan, 'rule' | 'gate'>> = {
  'typed-silence': { agent: 'Front coach', now: 'Ask the playbook’s open question every time.', next: 'If this person’s typed replies are rare, ask with chips and keep “say more” optional.', watch: 'Replies per question', test: 'Variant vs control, same people and seed' },
  'chips-silence': { agent: 'Front coach', now: 'Ask every question in the chapter’s window.', next: 'After one unanswered question in a chapter, stop asking until the next one.', watch: 'Questions skipped per chapter', test: 'Variant vs control, same people and seed' },
  'skipped-plays': { agent: 'Arc & Pacing', now: 'Offer the plan’s chapter at the plan’s length.', next: 'After a skip, offer a shorter chapter at the hour they last played.', watch: 'Chapters played · goal velocity', test: 'Variant vs control, after the wellness reviewer agrees the shorter dose' },
  'sheet-unused': { agent: 'AKP & Lego', now: 'Show the full change sheet.', next: 'Show the top-ranked change as one tap; the sheet stays behind it.', watch: 'Changes added per sheet', test: 'Variant vs control, same people and seed' },
  'insights-unseen': { agent: 'State & Context', now: 'An insight waits for the playbook’s insight card.', next: 'Every new insight goes on a card in the chapter it is made.', watch: 'Insights seen', test: 'Iteration 2nd (the planned change)' },
  'mood-falling': { agent: 'AKP & Lego', now: 'Keep the plan’s lead practice for the layer.', next: 'After falling check-ins, move to the next-ranked practice by learned weight.', watch: 'Falling check-ins · weight of the lead', test: 'Learned-weights variant, after the wellness reviewer agrees' },
  'referral-noise': { agent: 'Safety & Scope', now: 'Refer after three falling check-ins, however small.', next: 'Weigh the size of the dips as well as their count.', watch: 'Pauses on small dips', test: 'Only if the clinical lead changes the rule' },
}

export function reasoningPlan(i: Idea): ReasoningPlan {
  return { rule: i.rule, ...PLAN[i.rule], gate: i.review ? `${i.review.who}: ${i.review.why}` : null }
}
