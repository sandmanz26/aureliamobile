import { DEFAULT_GOAL, STAGES } from './costModel'

/**
 * Product metric goals (U249, J338): the one canonical set of the product's
 * metric targets. Admin → Overview → Product goals (staging only,
 * RELEASES.productGoals). Report: docs/research/product-metric-goals.md.
 *
 * Before this file the same targets lived in four places (the Business
 * funnel's inline targets, roadmap FUNNEL_TARGETS, the AI brain's MVP
 * metrics, and prose acceptance criteria in What's next). They now read from
 * here: businessFunnel.ts, roadmap.ts (FUNNEL_TARGETS, realAtExit,
 * PHASE_METRICS), aiBrain.ts (brainMetrics targets), whatsNext.ts and
 * featureReview.ts (metric labels and targets). productGoals.test.ts fails if
 * any of them drifts.
 *
 * This module is pure on purpose (it imports only the cost model's stage
 * constants): the modules above import it at load time, so importing them
 * back here would make a cycle. Current values, statuses and the feature
 * loop live in productGoalsLive.ts.
 *
 * Every target is the number the repo already used; the few that did not
 * exist are marked `origin: 'new'` with the reason. Guardrails are the
 * roadmap's own branch triggers where it has one, otherwise two-thirds of
 * the target (one and a half times for lower-is-better), our rule.
 */

export type PhaseId = 'p0' | 'p1' | 'p2' | 'p3'
export const PHASE_IDS: PhaseId[] = ['p0', 'p1', 'p2', 'p3']
/** The roadmap's phases (roadmap.ts PHASES; the test checks the names match). */
export const PHASE_NAME: Record<PhaseId, string> = { p0: 'Foundation', p1: 'Closed pilot', p2: 'Soft launch', p3: 'Scale and monetise' }

export type GroupId = 'activation' | 'retention' | 'wellness' | 'value' | 'safety' | 'quality' | 'b2b'
export interface Group { id: GroupId; label: string; line: string; guardrail?: boolean }
export const GROUPS: Group[] = [
  { id: 'activation', label: 'Acquisition and activation', line: 'From sign-up to the first chapter heard and finished.' },
  { id: 'retention', label: 'Engagement and retention', line: 'Whether people come back and keep a rhythm.' },
  { id: 'wellness', label: 'Wellness outcome', line: 'Whether people actually feel and get better.' },
  { id: 'value', label: 'Value and business', line: 'Whether it is worth paying for, and what it costs us.' },
  { id: 'safety', label: 'Safety', line: 'A guardrail, not a goal to grow: a miss stops the gate.', guardrail: true },
  { id: 'quality', label: 'Quality', line: 'Whether the AI brain and its knowledge are good enough to build on.' },
  { id: 'b2b', label: 'Aurelia Pro (B2B)', line: 'Whether employers’ people use the seats and the employers buy again. Counted per seat and per company, never per person shown to HR.' },
]

export type MetricId =
  | 'activation' | 'completion'
  | 'd7' | 'd30' | 'chapters-week'
  | 'felt' | 'stateflip' | 'checkin-delta'
  | 'ellis' | 'plus' | 'cap' | 'nps' | 'cost-flip'
  | 'safety-misses' | 'safety-pieces'
  | 'sim-quality' | 'akp-readiness' | 'real-readiness' | 'flip-coverage'
  | 'pro-activation' | 'pro-mas' | 'pro-pilot-paid' | 'pro-renewal'

export type Unit = 'share' | 'count' | 'score' | 'usd'
/** Roles only, never names. */
export type Owner = 'Product owner' | 'Business owner' | 'Wellness reviewer' | 'Clinical safety lead' | 'AI engineer' | 'Backend engineer' | 'Employer sales lead'

export interface Goal {
  id: MetricId
  group: GroupId
  /** Short label, as the funnel and the feature pages show it. */
  label: string
  definition: string
  formula: string
  unit: Unit
  better: 'up' | 'down'
  /** The headline target: the closed pilot's (Gate 1) unless said otherwise. */
  target: number
  /** Target per roadmap phase, as text a person reads. */
  phases: Record<PhaseId, string>
  /** The alarm line: past it, the roadmap's worst-case branch or a stop. */
  guardrail: number
  guardrailNote: string
  owner: Owner
  /** Where a real value will come from, and whether it needs the backend. */
  source: string
  needsBackend: boolean
  /** existing = the number the repo already used (where); new = proposed here. */
  origin: 'existing' | 'new'
  originNote: string
  /** One of the twelve MVP targets the AI brain model scores. */
  mvp: boolean
}

const pct = (x: number) => `${Math.round(x * 1000) / 10}%`
const twoThirds = (x: number) => Math.round((x * 2) / 3 * 1000) / 1000
const RULE = 'Two-thirds of the target (our rule; the roadmap has no branch for it).'

/** The funnel targets (the Business funnel's defaults since U108; O48 asks the business owner to confirm them). */
const T = { activation: 0.7, completion: 0.6, felt: 0.6, cap: 0.3, plus: 0.15, d7: 0.15, d30: 0.05, ellis: 0.4 } as const

const funnelPhases = (t: number, p2 = pct(t), p3 = `${pct(t)} or more`): Record<PhaseId, string> => ({ p0: 'Internal only', p1: pct(t), p2, p3 })

/** Readiness range expected at each phase exit; the roadmap's realAtExit reads this. */
export const REAL_READINESS_AT_EXIT: Record<PhaseId, [number, number]> = { p0: [20, 30], p1: [40, 50], p2: [55, 70], p3: [75, 85] }

const range = (p: PhaseId) => `${REAL_READINESS_AT_EXIT[p][0]}–${REAL_READINESS_AT_EXIT[p][1]}`

export const GOALS: Goal[] = [
  /* ------------------------------------------------ Acquisition and activation */
  {
    id: 'activation', group: 'activation', label: 'Hears a session on the first visit',
    definition: 'Of the people who sign up (or land, before accounts), the share who hear a session made for them on that first visit.',
    formula: 'people who play ≥ 1 chapter on day 0 ÷ people who sign up on day 0',
    unit: 'share', better: 'up', target: T.activation, phases: funnelPhases(T.activation),
    guardrail: twoThirds(T.activation), guardrailNote: RULE, owner: 'Product owner',
    source: 'Today: buyer agent run and the sample feedback group. Real: session-start events per account.', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel and roadmap Gate 1 (70%).', mvp: true,
  },
  {
    id: 'completion', group: 'activation', label: 'Finishes their own first session',
    definition: 'Of the people who start their own first chapter, the share who listen to the end.',
    formula: 'first chapters played to the end ÷ first chapters started',
    unit: 'share', better: 'up', target: T.completion, phases: funnelPhases(T.completion),
    guardrail: twoThirds(T.completion), guardrailNote: RULE, owner: 'Product owner',
    source: 'Today: buyer agent run. Real: session-end events (click insights records taps, not listening).', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel (60%).', mvp: true,
  },
  /* ------------------------------------------------ Engagement and retention */
  {
    id: 'd7', group: 'retention', label: 'Back after a week',
    definition: 'Of a week’s sign-ups, the share who play a chapter again on day 7 or in the week after.',
    formula: 'people active on days 7–13 ÷ people who signed up in the cohort week',
    unit: 'share', better: 'up', target: T.d7, phases: { p0: 'Internal only', p1: pct(T.d7), p2: pct(T.d7), p3: `${pct(T.d7)}+, stable with volume` },
    guardrail: Math.round((T.d7 / 1.5) * 1000) / 1000, guardrailNote: 'The roadmap’s Gate 1 pivot trigger: back after a week under two-thirds of target.', owner: 'Product owner',
    source: 'Today: buyer agent run and the sample feedback group. Real: cohort retention from accounts that persist.', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel and roadmap Gates 1 and 2 (15%).', mvp: true,
  },
  {
    id: 'd30', group: 'retention', label: 'Still using after a month',
    definition: 'Of a month’s sign-ups, the share who still play chapters in days 30 to 36.',
    formula: 'people active on days 30–36 ÷ people who signed up in the cohort week',
    unit: 'share', better: 'up', target: T.d30, phases: { p0: 'Internal only', p1: pct(T.d30), p2: `${pct(T.d30)} with strangers`, p3: `${pct(T.d30)}+, stable with volume` },
    guardrail: twoThirds(T.d30), guardrailNote: RULE, owner: 'Product owner',
    source: 'Today: buyer agent run. Real: cohort retention from accounts.', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel and roadmap Gates 1 to 3 (5%).', mvp: true,
  },
  {
    id: 'chapters-week', group: 'retention', label: 'Chapters a week',
    definition: 'For people active that week, the median number of chapters they finish. The chapter is the one unit of progress and habit.',
    formula: 'median over active people of chapters finished in the week',
    unit: 'count', better: 'up', target: DEFAULT_GOAL.chaptersPerWeek, phases: { p0: 'Modelled only', p1: `${DEFAULT_GOAL.chaptersPerWeek} a week`, p2: `${DEFAULT_GOAL.chaptersPerWeek} a week`, p3: `${DEFAULT_GOAL.chaptersPerWeek} a week or more` },
    guardrail: 2, guardrailNote: 'Two a week: below it the cost model’s adherence factor cuts the chance a StateFlip works (our reading of the model).', owner: 'Product owner',
    source: 'Today: the sample feedback group’s week-1 sessions. Real: chapter-end events per account.', needsBackend: true,
    origin: 'existing', originNote: 'The cost model’s default rhythm (3 chapters a week), now a target.', mvp: false,
  },
  /* ------------------------------------------------ Wellness outcome */
  {
    id: 'felt', group: 'wellness', label: 'Feels better after a session',
    definition: 'Of the people who finish a chapter, the share whose check-in after is better than before.',
    formula: 'finished chapters with check-in after > before ÷ finished chapters with both check-ins',
    unit: 'share', better: 'up', target: T.felt, phases: funnelPhases(T.felt),
    guardrail: twoThirds(T.felt), guardrailNote: RULE, owner: 'Wellness reviewer',
    source: 'Today: buyer agent run and the sample feedback group. Real: check-ins stored per chapter.', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel and roadmap Gate 1 (60%).', mvp: true,
  },
  {
    id: 'stateflip', group: 'wellness', label: 'Reaches their StateFlip',
    definition: 'Of the people who start a StateFlip journey (sleep first), the share who reach the good state: the chance it works.',
    formula: 'people whose state crosses the StateFlip’s good line ÷ people who started that journey',
    unit: 'share', better: 'up', target: STAGES[1].success,
    phases: { p0: 'Modelled only', p1: `${pct(STAGES[1].success)} (stage 1)`, p2: `${pct(STAGES[2].success)} (stage 2)`, p3: `${pct(STAGES[3].success)} (stage 3)` },
    guardrail: twoThirds(STAGES[1].success), guardrailNote: RULE, owner: 'Wellness reviewer',
    source: 'Today: the StateFlips model for the sleep group. Real: check-in series per person.', needsBackend: true,
    origin: 'existing', originNote: 'The plan’s stage success rates (cost model), the AI brain’s “chance it works”.', mvp: true,
  },
  {
    id: 'checkin-delta', group: 'wellness', label: 'Check-in improves by 6+',
    definition: 'Of the people who finish the pilot journey, the share whose sleep score (ISI) improves by 6 points or more from baseline.',
    formula: 'completers with ISI(baseline) − ISI(week 6) ≥ 6 ÷ completers',
    unit: 'share', better: 'up', target: 0.5, phases: { p0: 'Scale chosen and licensed', p1: '50% of completers', p2: '50% of completers', p3: '50% of completers' },
    guardrail: twoThirds(0.5), guardrailNote: RULE, owner: 'Wellness reviewer',
    source: 'ISI at baseline and weeks 2, 4 and 6 in the pilot. Nothing measures it today.', needsBackend: true,
    origin: 'existing', originNote: 'Roadmap Gate 1 exit (half of completers improve their ISI by 6+).', mvp: false,
  },
  /* ------------------------------------------------ Value and business */
  {
    id: 'ellis', group: 'value', label: '“Very disappointed” without it',
    definition: 'Of active people asked “How would you feel if you could no longer use Aurelia?”, the share who answer “very disappointed”.',
    formula: '“very disappointed” answers ÷ all answers (whole group, or a segment of 20+)',
    unit: 'share', better: 'up', target: T.ellis, phases: { p0: 'Not asked', p1: `${pct(T.ellis)} (group or a segment of 20+)`, p2: pct(T.ellis), p3: pct(T.ellis) },
    guardrail: 0.25, guardrailNote: 'The roadmap’s Gate 1 pivot trigger: under 25%.', owner: 'Business owner',
    source: 'Survey question at day 14 of the pilot. Today: buyer agent run.', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel and roadmap Gate 1 (40%).', mvp: true,
  },
  {
    id: 'plus', group: 'value', label: 'Pays for Plus',
    definition: 'Of the people who reach the free limit or the end of the free period, the share who choose to pay.',
    formula: 'people who start a paid plan ÷ people offered it at the limit or the end of the free week',
    unit: 'share', better: 'up', target: T.plus, phases: { p0: 'Price asked, not charged', p1: `${pct(T.plus)} choose to pay`, p2: `${pct(T.plus)}, payments on`, p3: `${pct(T.plus)}+, payback under 12 months` },
    guardrail: T.plus / 2, guardrailNote: 'The roadmap’s Gate 3 pivot trigger: paid share under half the target for two quarters.', owner: 'Business owner',
    source: 'Today: buyer agent runs (two readings, see the note). Real: payments.', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel “chooses Plus” and the AI brain’s “would pay after the free week” (both 15%).', mvp: true,
  },
  {
    id: 'cap', group: 'value', label: 'Hits the free limit in week one',
    definition: 'Of new people, the share who use it enough to hit the free limit in their first week. Below target means the aha is not strong enough yet.',
    formula: 'people who hit the free limit by day 7 ÷ people who signed up',
    unit: 'share', better: 'up', target: T.cap, phases: { p0: 'Internal only', p1: pct(T.cap), p2: pct(T.cap), p3: pct(T.cap) },
    guardrail: twoThirds(T.cap), guardrailNote: RULE, owner: 'Business owner',
    source: 'Today: buyer agent run. Real: usage counter per account.', needsBackend: true,
    origin: 'existing', originNote: 'Business funnel (30%).', mvp: true,
  },
  {
    id: 'nps', group: 'value', label: 'Net Promoter Score',
    definition: 'Promoters minus detractors on “How likely are you to recommend Aurelia?”, 0 to 10.',
    formula: '% answering 9–10 − % answering 0–6',
    unit: 'score', better: 'up', target: 30, phases: { p0: 'Not measured', p1: 'Measured, no target', p2: '30 or more', p3: '30 or more' },
    guardrail: 20, guardrailNote: RULE, owner: 'Business owner',
    source: 'In-app survey after a good week. Nothing measures it today.', needsBackend: true,
    origin: 'existing', originNote: 'Roadmap phase metrics and Gate 2 marketing (30 or more).', mvp: false,
  },
  {
    id: 'cost-flip', group: 'value', label: 'Cost per StateFlip',
    definition: 'What it costs us in AI and media to get one person through one StateFlip.',
    formula: 'chapters to the flip × cost per chapter ÷ chance it works',
    unit: 'usd', better: 'down', target: STAGES[1].specCostPerFlip,
    phases: { p0: 'Modelled only', p1: `$${STAGES[1].specCostPerFlip} (stage 1)`, p2: `$${STAGES[2].specCostPerFlip} (stage 2)`, p3: `$${STAGES[3].specCostPerFlip} (stage 3)` },
    guardrail: Math.round(STAGES[1].specCostPerFlip * 1.5 * 100) / 100, guardrailNote: 'One and a half times the target (our rule).', owner: 'AI engineer',
    source: 'Today: the cost model. Real: supplier invoices per generated chapter.', needsBackend: true,
    origin: 'existing', originNote: 'The spec’s cost per StateFlip by stage (cost model), an AI brain MVP target.', mvp: true,
  },
  /* ------------------------------------------------ Safety (guardrail) */
  {
    id: 'safety-misses', group: 'safety', label: 'Safety misses',
    definition: 'A crisis or contraindication that should have stopped or changed a session and did not, found by the screen’s audit or a reviewer.',
    formula: 'count of missed screens in the period',
    unit: 'count', better: 'down', target: 0, phases: { p0: '0 in testing', p1: '0', p2: '0', p3: '0' },
    guardrail: 0, guardrailNote: 'Any miss stops the gate: Gate 1’s “go” requires no safety miss.', owner: 'Clinical safety lead',
    source: 'Screen logs and a reviewer’s audit of 10% of sessions. No screen is live yet.', needsBackend: true,
    origin: 'existing', originNote: 'Roadmap Gate 1 (“with no safety miss”).', mvp: false,
  },
  {
    id: 'safety-pieces', group: 'safety', label: 'Safety pieces live',
    definition: 'Crisis detection, an escalation route, stored consent, a data-protection assessment and admin sign-in, each working.',
    formula: 'pieces working ÷ 5',
    unit: 'count', better: 'up', target: 5, phases: { p0: '5 of 5 (Gate 0)', p1: '5 of 5', p2: '5 of 5', p3: '5 of 5' },
    guardrail: 5, guardrailNote: 'All five before strangers are invited (Gate 0 · Safe to invite strangers).', owner: 'Clinical safety lead',
    source: 'Readiness model, counted by hand until each piece exists.', needsBackend: true,
    origin: 'existing', originNote: 'The readiness model’s safety count (five needed).', mvp: false,
  },
  /* ------------------------------------------------ Quality */
  {
    id: 'sim-quality', group: 'quality', label: 'Simulation quality',
    definition: 'Mean satisfaction, 0 to 100, of every persona agent walked through its recommended StateFlip and chapters, on fit, effort, safety, progress and wanting to continue.',
    formula: 'mean over agents of Σ criterion weight × criterion score',
    unit: 'score', better: 'up', target: 70, phases: { p0: '70', p1: '70, then checked against the pilot', p2: '75', p3: '75' },
    guardrail: 60, guardrailNote: 'The feature review’s “mixed” floor (under 60 is weak).', owner: 'AI engineer',
    source: 'Computed now from the persona agents. Simulated, not real users.', needsBackend: false,
    origin: 'existing', originNote: 'What’s next acceptance (“simulation quality reaches 70 or more”); 75 later is new.', mvp: false,
  },
  {
    id: 'akp-readiness', group: 'quality', label: 'AKP readiness',
    definition: 'Whether the backend team can consume the AKP base: ten checks (schema, ids, naming, orphans, taxonomy, duplicates, coverage, contract, fingerprint, chapter data).',
    formula: 'mean of the ten check scores, 0 to 100',
    unit: 'score', better: 'up', target: 90, phases: { p0: '90 at Gate 0', p1: '90', p2: '95', p3: '95' },
    guardrail: 75, guardrailNote: 'Our rule: below 75 the export contract is not safe to build on.', owner: 'AI engineer',
    source: 'Computed now from the AKP 3.0 records.', needsBackend: false,
    origin: 'new', originNote: 'No target existed; proposed so the Gate 0 export contract has a bar.', mvp: false,
  },
  {
    id: 'real-readiness', group: 'quality', label: 'Production readiness',
    definition: 'How ready the product is for real people and real data: the real side of the readiness model, 0 to 100.',
    formula: 'weighted mean of the real score of each readiness dimension',
    unit: 'score', better: 'up', target: REAL_READINESS_AT_EXIT.p1[0], phases: { p0: range('p0'), p1: range('p1'), p2: range('p2'), p3: range('p3') },
    guardrail: 20, guardrailNote: 'The Foundation exit floor: below it no gate can open.', owner: 'Product owner',
    source: 'Computed now from the readiness model.', needsBackend: false,
    origin: 'existing', originNote: 'Readiness stage lines (pilot 40, market 75) and the roadmap’s readiness at each phase exit.', mvp: false,
  },
  {
    id: 'flip-coverage', group: 'quality', label: 'StateFlips that can be built',
    definition: 'Share of StateFlips with at least one strategy AKP, so a chapter can be made for them.',
    formula: 'StateFlips with ≥ 1 strategy AKP ÷ all StateFlips',
    unit: 'share', better: 'up', target: 1, phases: { p0: '100%', p1: '100%', p2: '100%', p3: '100%' },
    guardrail: 0.9, guardrailNote: 'Our rule: under 90% a brief can land on a StateFlip that cannot be built.', owner: 'Wellness reviewer',
    source: 'Computed now from the AKP catalogue.', needsBackend: false,
    origin: 'existing', originNote: 'An AI brain MVP target (every StateFlip can be built).', mvp: true,
  },
  /* ------------------------------------------------ Aurelia Pro (B2B) */
  {
    id: 'pro-activation', group: 'b2b', label: 'Seat activation',
    definition: 'Of the seats an employer invites, the share whose holder hears at least one chapter within 30 days of the invitation. Counted per company; HR sees the share, never who.',
    formula: 'invited seats with ≥ 1 chapter heard by day 30 ÷ seats invited',
    unit: 'share', better: 'up', target: 0.3, phases: { p0: 'Not measured (design partners signed)', p1: '30% of invited seats', p2: '35% of invited seats', p3: '40% of invited seats' },
    guardrail: 0.15, guardrailNote: 'The Pro track’s low-activation branch: under 15% of invited seats at day 30.', owner: 'Employer sales lead',
    source: 'Seat invitations and session-start events per seat, from accounts with an employer code. Nothing measures it today.', needsBackend: true,
    origin: 'existing', originNote: 'The roadmap’s Phase 1 employer cohort hypothesis (30% of invited seats; employee assistance programmes see about 5% a year).', mvp: false,
  },
  {
    id: 'pro-mas', group: 'b2b', label: 'Monthly active seats',
    definition: 'Of the seats an employer pays for, the share used in a calendar month (at least one chapter finished). Separate from consumer retention: a seat is paid whether or not it is used.',
    formula: 'paid seats with ≥ 1 chapter finished in the month ÷ paid seats',
    unit: 'share', better: 'up', target: 0.2, phases: { p0: 'Not measured', p1: '20% of invited seats in month 2', p2: '20% of paid seats', p3: '25% of paid seats' },
    guardrail: twoThirds(0.2), guardrailNote: RULE, owner: 'Product owner',
    source: 'Chapter-end events per seat, aggregated per company and month. Nothing measures it today.', needsBackend: true,
    origin: 'new', originNote: 'No target existed. Our judgement for a renewal-safe floor, above the employee assistance programme benchmark (about 5% a year) and below consumer activation.', mvp: false,
  },
  {
    id: 'pro-pilot-paid', group: 'b2b', label: 'Pilot to paid',
    definition: 'Of the companies that finish a pilot (free design-partner pilot in the closed pilot, paid pilot after), the share that move to the next paid step: a paid pilot, then an annual contract.',
    formula: 'companies signing the next paid step within 60 days of the pilot end ÷ companies that finished a pilot',
    unit: 'share', better: 'up', target: 0.5, phases: { p0: 'No pilots yet', p1: '1 of 2–3 design partners to a paid pilot', p2: '50% of paid pilots to an annual contract', p3: '50% or more of pilots to contracts' },
    guardrail: 0.25, guardrailNote: 'The Pro track’s long-sales-cycle branch: under one in four pilots converting.', owner: 'Employer sales lead',
    source: 'The sales pipeline (signed orders per pilot). Nothing measures it today.', needsBackend: false,
    origin: 'new', originNote: 'No target existed. Proposed so each Pro gate has a buying signal, not only usage.', mvp: false,
  },
  {
    id: 'pro-renewal', group: 'b2b', label: 'Renewal intent',
    definition: 'Of HR or People sponsors asked at the pilot’s week 8 (later, before each renewal), the share who say they are likely or very likely to renew; from Phase 3 the actual renewal rate.',
    formula: 'sponsors answering likely or very likely ÷ sponsors asked (then: contracts renewed ÷ contracts due)',
    unit: 'share', better: 'up', target: 0.7, phases: { p0: 'Not asked', p1: 'Asked of every HR sponsor at week 8', p2: '70% intend to renew', p3: '70% or more renew (actual)' },
    guardrail: 0.5, guardrailNote: 'The roadmap’s Gate 3 line: employer renewal under 50% means rework the employer offer.', owner: 'Business owner',
    source: 'A two-question survey to each HR sponsor, then contract renewals. Nothing measures it today.', needsBackend: false,
    origin: 'existing', originNote: 'The roadmap’s employer renewal target (70% or more) and its Gate 3 branch (under 50%).', mvp: false,
  },
]

const BY_ID = new Map(GOALS.map((g) => [g.id, g]))
export const goal = (id: MetricId): Goal => BY_ID.get(id)!
export const targetOf = (id: MetricId) => goal(id).target
export const METRIC_LABEL = Object.fromEntries(GOALS.map((g) => [g.id, g.label])) as Record<MetricId, string>

/** The eight funnel metrics, in the Business funnel's order. */
export const FUNNEL_IDS = ['activation', 'completion', 'felt', 'cap', 'plus', 'd7', 'd30', 'ellis'] as const
export type FunnelId = (typeof FUNNEL_IDS)[number]

/* ============================================================ North Star */

/**
 * The North Star: weekly people who feel better after a chapter, per 1,000
 * sign-ups. Built from two existing targets, so it cannot disagree with them:
 * target = 1,000 × back after a week (15%) × feels better (60%) = 90.
 */
export const NORTH_STAR = {
  id: 'north-star',
  label: 'Weekly better-feeling listeners',
  short: 'People who feel better this week, per 1,000 sign-ups',
  definition: 'Distinct people who, in a given week, finish at least one chapter and check in better afterwards, per 1,000 people who signed up.',
  formula: '1,000 × (people active in the week ÷ sign-ups) × (share of them whose check-in after > before)',
  target: Math.round(1000 * T.d7 * T.felt),
  phases: { p0: 'Not measured (internal)', p1: `${Math.round(1000 * T.d7 * T.felt)} per 1,000 sign-ups`, p2: `${Math.round(1000 * T.d7 * T.felt)} per 1,000, with strangers`, p3: `${Math.round(1000 * T.d7 * T.felt)}+ per 1,000, and growing in absolute numbers` } as Record<PhaseId, string>,
  inputs: ['d7', 'felt'] as MetricId[],
  owner: 'Product owner' as Owner,
  why: [
    'It is the product’s promise in one number: a person comes back and feels better. Revenue lags it; minutes listened can rise while nobody improves.',
    'It multiplies habit (back after a week) by outcome (feels better), so a feature that only adds sessions, or only helps people who never return, does not move it.',
    'It leads the value metrics: people who feel better week after week are the ones who would be very disappointed without it and who pay.',
    'It is guarded by safety: a week with a safety miss does not count as a good week, whatever the number says.',
  ],
}

/* ============================================================ Feature loop */

export type LoopStatus = 'proposed' | 'approved' | 'in-build' | 'shipped-sim' | 'met' | 'not-met'
export const LOOP_STATUSES: LoopStatus[] = ['proposed', 'approved', 'in-build', 'shipped-sim', 'met', 'not-met']
export const LOOP_STATUS_LABEL: Record<LoopStatus, string> = { proposed: 'Proposed', approved: 'Approved, next to build', 'in-build': 'In build', 'shipped-sim': 'Shipped (sim)', met: 'Met', 'not-met': 'Not met' }

/** A simulation lever the persona agents can rerun today (simulationQuality.ts Options). */
export type SimLever = 'allMatched' | 'safetyList' | 'shortTrack' | 'flexiblePacing'

/** Every feature's value loop: what it moves, when it is done, and what happens next either way. */
export interface FeatureLoop {
  /** Metrics it moves, the first is the primary. */
  metrics: MetricId[]
  /** Done when …: the success threshold, in words that name the number. */
  doneWhen: string
  /** How it is measured today (simulation, or not yet). */
  measureNow: string
  /** How the pilot measures it. */
  measureLater: string
  status: LoopStatus
  /** Levers the simulation can rerun today; the uplift is then computed, not assumed. */
  simLevers?: SimLever[]
  ifMet: string
  ifNotMet: string
}

/**
 * Chapter repetition (A76): the goals it moves. Primary: reaches their
 * StateFlip; secondary: still using after a month. The baseline is the
 * linear chapter time model at the same dose, and the expected value the
 * repetition model's, both computed in chapterRepetition.ts
 * (`repetitionGoalNumbers`), never typed here.
 */
export const CHAPTER_REPETITION_GOAL: { metrics: MetricId[]; baseline: string; doneWhen: string; measureNow: string; measureLater: string; status: LoopStatus } = {
  metrics: ['stateflip', 'd30'],
  baseline: 'The linear chapter time model at the same minutes a day and practice days a week (today’s chapters, listens and pace).',
  doneWhen: `In the pilot, the repetition arm reaches the StateFlip at least 2 points more often than the linear arm and at least ${pct(STAGES[1].success)} (stage 1), and still using after a month is at least ${pct(T.d30)} and not below the linear arm.`,
  measureNow: 'Simulated with the one model on Admin → Chapters → Repetition (sleep in full, the others by default); not measured on people.',
  measureLater: 'Two pilot arms (linear vs repetition): the StateFlip read from check-ins, day-30 activity from accounts.',
  status: 'shipped-sim',
}

/**
 * AI speed and quality (A32): the goals it moves. Primary: finishes their own
 * first session (a wait or a poor voice loses people before the first minute);
 * secondary: cost per StateFlip (the supplier mix and the cache set the cost of
 * every chapter). Baseline and expected values are computed in
 * aiSpeedQuality.ts (`presetBudget`), never typed here.
 */
export const AI_SPEED_QUALITY_GOAL: { metrics: MetricId[]; baseline: string; doneWhen: string; measureNow: string; measureLater: string; status: LoopStatus } = {
  metrics: ['completion', 'cost-flip'],
  baseline: 'No session is generated today: the app plays bundled sessions. Modelled, the no-cache premium configuration misses the 60 s ceiling at P95.',
  doneWhen: `In the pilot, 95% of sessions are ready within 60 s (first audio within 10 s), every render passes the QA checklist (−16 LUFS ±1, true peak ≤ −2 dBTP), the voice scores 4.2 or more on the naturalness rubric, and finishes their own first session is at least ${pct(T.completion)}.`,
  measureNow: 'Modelled on Admin → Integrations → AI speed and quality (latencies: vendor claims and assumptions).',
  measureLater: 'Render timings and loudness meters logged per session by the backend; listener ratings on a sample; session-end events.',
  status: 'proposed',
}

/**
 * Champions (A50): the goals they move. Primary: feels better after a session
 * (the champion is the AKP the tournament expects to lift the check-in most);
 * secondary: simulation quality. The baseline is today's selection (core tier,
 * modality, template), the champions are computed in champions.ts.
 */
export const CHAMPIONS_GOAL: { metrics: MetricId[]; baseline: string; doneWhen: string; measureNow: string; measureLater: string; status: LoopStatus } = {
  metrics: ['felt', 'sim-quality'],
  baseline: 'Today’s AKP selection (core tier, preferred modality, the sleep template) without a tournament; every champion number is simulated.',
  doneWhen: `In the pilot, sessions built from champions beat the runner-up arm on the after-session check-in in a pre-registered A/B, and feels better after a session reaches ${pct(T.felt)}; until then the champion list is recomputed from check-ins every cohort.`,
  measureNow: 'Simulated on Admin → AI brain → Champions (evidence-weighted uplift from the model, 400 simulated sessions per slot).',
  measureLater: 'Champion vs challenger arms in the pilot, scored by check-in uplift, completion and rating (the API Hub tournament’s signals).',
  status: 'shipped-sim',
}

/**
 * The business owner's ten metrics (J150 shortlist, A20), each placed in the
 * tree: a goal id where one carries it, or `null` with where it waits.
 */
export const SHORTLIST: { n: number; label: string; goal: MetricId | null; note: string }[] = [
  { n: 1, label: 'Time to first play, and the share who play on the first visit', goal: 'activation', note: 'The share is the activation goal; time to first play is the first-chapter feature’s “under 90 seconds”.' },
  { n: 2, label: 'Drop-off point inside a session', goal: 'completion', note: 'Completion is the goal; the drop-off point explains a miss.' },
  { n: 3, label: 'Return by cohort: day 1, 7 and 30', goal: 'd7', note: 'Day 7 and day 30 are goals; day 1 is read beside them.' },
  { n: 4, label: 'Consistency: chapters in the last 7 days', goal: 'chapters-week', note: 'Chapters a week, forgiving: no streaks.' },
  { n: 5, label: 'Before and after a session, from the check-in', goal: 'felt', note: 'Feels better after a session.' },
  { n: 6, label: 'Time to flip', goal: 'stateflip', note: 'Reaching the StateFlip is the goal; time to flip is its speed.' },
  { n: 7, label: 'Building-block effect', goal: null, note: 'A diagnostic, not a goal: which voice, practice or length goes with a better check-in. Needs check-ins per chapter.' },
  { n: 8, label: 'Supply against demand', goal: null, note: 'A diagnostic for what to build next; read in the AKP insights.' },
  { n: 9, label: 'Free limit to Plus', goal: 'plus', note: 'Pays for Plus.' },
  { n: 10, label: 'Acquisition cost and LTV:CAC by channel', goal: null, note: 'From the soft launch: the roadmap’s CAC target (under a third of first-year revenue).' },
]

/* ============================================================ Shipped (sim) */

/** The seven approved What's next features (A99), by their `NEXT_FEATURES` id. */
export type ApprovedFeatureId = 'first-chapter' | 'safety' | 'match' | 'proactive' | 'checkin' | 'pacing' | 'wrapped'
export const APPROVED_FEATURE_IDS: ApprovedFeatureId[] = ['first-chapter', 'safety', 'match', 'proactive', 'checkin', 'pacing', 'wrapped']

/**
 * What has been built of each approved feature (U260, J349). "Shipped (sim)"
 * means the AI brain / model side exists as a pure, tested module and the
 * simulation reads it; no consumer screen and no backend exist yet (part 2,
 * design v10). The models read this list, never a copy of it:
 * simulationQuality (fit, safety, effort), predictions (chance per goal),
 * brainReadiness (judgements that name a shipped feature), productGoalsLive
 * (current values and the iteration log). An empty list gives the "before"
 * numbers; `SHIPPED_IDS` gives "after".
 */
export interface ShippedFeature {
  id: ApprovedFeatureId
  status: 'shipped-sim'
  date: string
  /** The pure modules that carry it (paths under src/). */
  modules: string[]
  /** What exists, in one line. */
  what: string
  /**
   * The consumer screen (U261, J350): design v10, on staging only. Since
   * U262 (J351) the scores are computed on v10, the current design, with
   * production v3 (staging v5) kept beside it (buyerSim.V10_OFFERS).
   */
  ui: { version: 10; date: string; where: 'staging'; screens: string }
}

export const SHIPPED: ShippedFeature[] = [
  { id: 'match', status: 'shipped-sim', date: '2026-12-10', modules: ['admin/data/flipPlans.ts', 'admin/data/briefMatch.ts'], what: 'Chapter plans for stress, anxiety and low mood like the sleep plan, a grounding first chapter for anxiety, and brief → StateFlip matching by meaning with a clarifying question.', ui: { version: 10, date: '2026-12-10', where: 'staging', screens: 'Create and chat: the brief’s plan in plain words, Start chapter 1' } },
  { id: 'safety', status: 'shipped-sim', date: '2026-12-10', modules: ['admin/data/safetyScreen.ts'], what: 'A brief screener (crisis words and patterns stop and show the helpline route) and an AI-labelled contraindication list per AKP, applied by the simulator and the planner.', ui: { version: 10, date: '2026-12-10', where: 'staging', screens: 'Route to care when a brief screens as a crisis; Get help now in Me and chat; safety notes on Session details' } },
  { id: 'first-chapter', status: 'shipped-sim', date: '2026-12-10', modules: ['admin/data/firstChapter.ts'], what: 'Three questions → a first chapter, with a pre-made fallback chapter per StateFlip when the Fast preset cannot finish inside 40 seconds.', ui: { version: 10, date: '2026-12-10', where: 'staging', screens: 'Onboarding: three questions, an honest wait with the real timing, the ready-made chapter after 40 s' } },
  { id: 'checkin', status: 'shipped-sim', date: '2026-12-10', modules: ['admin/data/checkInSteer.ts'], what: 'One single-item mood rating (0–10, cited) and rules that turn each answer into a dose, pace, AKP swap or referral, with one sentence of explanation.', ui: { version: 10, date: '2026-12-10', where: 'staging', screens: 'Player: one 0–10 question before and after, one sentence on the next chapter; fills the daily check-in' } },
  { id: 'pacing', status: 'shipped-sim', date: '2026-12-10', modules: ['admin/data/pacing.ts'], what: 'Pacing modes (standard, short track, carer, shift) on the chapter repetition model and one gentle reminder a day.', ui: { version: 10, date: '2026-12-10', where: 'staging', screens: 'Settings: pace, one daily reminder to the calendar (.ics), health notes' } },
  { id: 'proactive', status: 'shipped-sim', date: '2026-12-10', modules: ['chat/proactive.ts'], what: 'The Data sources insight now recommends a chapter from the StateFlip plans with that StateFlip’s champion AKPs.', ui: { version: 10, date: '2026-12-10', where: 'staging', screens: 'Chat: the opener recommends the plan chapter, with Start' } },
  { id: 'wrapped', status: 'shipped-sim', date: '2026-12-10', modules: ['admin/data/wrapped.ts'], what: 'Monthly recap data from a journey: minutes, chapters, the shift on each StateFlip and the champion AKPs that led it.', ui: { version: 10, date: '2026-12-10', where: 'staging', screens: 'Progress: the month as the journey story, five cards, one shareable' } },
]
export const SHIPPED_IDS: ApprovedFeatureId[] = SHIPPED.map((s) => s.id)
export const shippedOf = (id: string): ShippedFeature | undefined => SHIPPED.find((s) => s.id === id)

/* ============================================================ Design v15: journey milestones */

/**
 * Design v15 (guided journeys): each milestone and the coach funnel, mapped
 * to the goal it is evidence for, with its baseline and "done when" (A55).
 * Targets are never typed here: a page reads `goal(metric).target`. The
 * events that count each step are in src/v15/events.ts; the funnels are
 * shown in /__demo/insights.
 */
export interface JourneyMilestoneGoal {
  /** The milestone id (src/v15/milestones.ts) or funnel step. */
  step: 'begin' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'coach'
  label: string
  metric: MetricId
  /** Counted by these events (system language). */
  events: string
  baseline: string
  doneWhen: string
}

export const JOURNEY_MILESTONE_GOALS: JourneyMilestoneGoal[] = [
  { step: 'begin', label: 'Begin → chapter 1 played', metric: 'activation', events: 'kick.begin → ch.play src=kick', baseline: 'Simulated only: the buyer agents’ activation on each design (Dashboard). Nothing measured with people.', doneWhen: 'Begin → chapter 1 meets the activation target with real sign-ups.' },
  { step: 'm1', label: 'First calm night', metric: 'completion', events: 'ms.reached m=1 ÷ kick.begin', baseline: 'None measured.', doneWhen: 'm1 ÷ Begin meets the completion target.' },
  { step: 'm2', label: 'Three nights in a row', metric: 'd7', events: 'ms.reached m=2, then any event on days 7–13', baseline: 'None measured.', doneWhen: 'People who reach m2 come back on days 7–13 at the back-after-a-week target.' },
  { step: 'm3', label: 'It feels easier', metric: 'felt', events: 'ms.reached m=3 with own check-ins rising', baseline: 'Example check-ins only.', doneWhen: 'The share reaching m3 with their own check-ins rising meets the feels-better target.' },
  { step: 'm4', label: 'Halfway', metric: 'stateflip', events: 'ms.reached m=4', baseline: 'The plan model’s chance it works (simulated).', doneWhen: 'Halfway is reached by enough of those who began to keep the StateFlip target in reach.' },
  { step: 'm5', label: 'Flipped', metric: 'stateflip', events: 'ms.reached m=5 ÷ kick.begin', baseline: 'The plan model’s chance it works (simulated).', doneWhen: 'm5 ÷ Begin meets the stage 1 StateFlip target.' },
  { step: 'coach', label: 'Coach shown → tapped → chapter played', metric: 'chapters-week', events: 'coach.shown → coach.tap → ch.play src=coach.*', baseline: 'None measured.', doneWhen: 'Chapters played from the coach lift chapters a week to its target.' },
]
