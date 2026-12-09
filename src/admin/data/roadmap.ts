import { READINESS_CONFIG, REAL_WORLD, readiness } from './brainReadiness'
import { summaryV5 } from './personasV5'

/**
 * Aurelia roadmap proposal (Admin → AI brain → Roadmap; RELEASES.roadmap).
 *
 * Written as head of product for the business owner. One editable place for
 * the phases, the swimlane timeline, the gates and their worst-case branches,
 * the marketing plan per phase, the risks, the decisions and the next two
 * weeks. The page and docs/research/aurelia-roadmap-proposal.md both read
 * from here (the markdown is written from it by hand; keep them in step).
 *
 * No false precision: every duration is a range in weeks, every headcount an
 * assumption, every target either the funnel's own (FUNNEL_TARGETS, checked
 * against businessFunnel.ts by the test) or a readiness score from
 * brainReadiness.ts. The timeline draws each phase at the middle of its
 * range and shows the range as a whisker on the gate.
 */

/* ============================================================ Where we are */

export function whereWeAre() {
  const r = readiness()
  const s = summaryV5()
  return {
    real: r.real,
    built: r.built,
    stage: r.stage.label,
    next: r.next?.label ?? null,
    pilotRealAt: READINESS_CONFIG.stageAt.pilotReal,
    marketRealAt: READINESS_CONFIG.stageAt.marketReal,
    world: REAL_WORLD,
    personas: s.people,
    clusters: s.clusters,
    bySegment: s.bySegment,
    dimensions: r.dimensions.map((d) => ({ id: d.id, name: d.name, real: d.real, built: d.built })),
  }
}

/* ============================================================ Metric targets */

/**
 * The funnel targets the exit criteria lean on. They are the Business funnel's
 * own targets (businessFunnel.ts); the test fails if either side moves alone.
 */
export const FUNNEL_TARGETS = {
  activation: 0.7,
  felt: 0.6,
  plus: 0.15,
  d7: 0.15,
  d30: 0.05,
  ellis: 0.4,
} as const
export type FunnelTargetId = keyof typeof FUNNEL_TARGETS

const pct = (x: number) => `${Math.round(x * 100)}%`

/* ============================================================ Calendar */

/** Week 0 of the timeline: Monday 14 December 2026. */
export const START = '2026-12-14'
/** The timeline's last week (mid-2028, where Phase 3's middle ends). */
export const HORIZON_WEEKS = 78

export const weekDate = (w: number) => {
  const d = new Date(`${START}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + Math.round(w * 7))
  return d
}
export const monthLabel = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })

/* ============================================================ Phases */

export type LaneId = 'product' | 'brain' | 'content' | 'growth'
export const LANES: { id: LaneId; label: string; line: string }[] = [
  { id: 'product', label: 'Product and backend', line: 'Accounts, data, app, admin, payments' },
  { id: 'brain', label: 'AI brain', line: 'AKPs, chapters, planner, AI Judge, evaluation' },
  { id: 'content', label: 'Content and suppliers', line: 'Voice, music, image, review, licences' },
  { id: 'growth', label: 'Marketing and growth', line: 'Waitlist, recruitment, channels, pricing' },
]

export interface PhaseExit {
  /** What must be true, in words. */
  text: string
  /** A funnel target it leans on, if any. */
  metric?: FunnelTargetId
  /** A readiness dimension it moves, if any. */
  dimension?: string
}

export interface Phase {
  id: 'p0' | 'p1' | 'p2' | 'p3'
  n: number
  name: string
  goal: string
  /** Duration range in weeks. */
  weeks: [number, number]
  /** Real readiness score range expected at the gate (0–100). */
  realAtExit: [number, number]
  headcount: string
  team: string[]
  deliverables: Record<LaneId, string[]>
  exit: PhaseExit[]
  gate: { id: string; name: string; question: string; go: string; noGo: string }
  assumptions: string[]
}

export const PHASES: Phase[] = [
  {
    id: 'p0',
    n: 0,
    name: 'Foundation',
    goal: 'Build the thinnest real loop: a person signs up, consents, hears a generated chapter, checks in and is remembered tomorrow, safely.',
    weeks: [8, 12],
    realAtExit: [20, 30],
    headcount: '3–4 people (about 3 full-time equivalents)',
    team: ['Backend engineer (full-time)', 'Full-stack and AI engineer (full-time)', 'Product owner (product, wellness logic, QA)', 'Wellness reviewer (part-time)', 'Clinical safety lead and legal counsel (part-time, external)'],
    deliverables: {
      product: [
        'Backend to the Backend API Plan v2 (Pilot): about 200 hours of build by the plan’s own estimate, which we read as 6–10 calendar weeks with testing and review',
        'Accounts that persist, versioned consent per purpose, check-in store, event log and an exposure log of which chapter and AKPs each person heard',
        'Admin sign-in with two-factor, roles and an audit log (the open P0)',
        'One payment offer wired but switched off until the pilot price test',
      ],
      brain: [
        'AKP export contract: the chapter plan, its AKPs and the production brief leave the AI brain in one versioned format the backend reads',
        'Sleep chapter plan and Coach Planner running on real check-ins instead of the model',
        'Evaluation harness: a script rubric and a judge calibrated on reviewer ratings',
      ],
      content: [
        'Suppliers signed: one script model, one voice, one licensed music source, one image model, each with a data processing agreement and no training on our data',
        'The AKPs the first sleep chapters use reviewed by a wellness expert',
        'Chapters generated a day ahead and cached, with cost logged per call',
      ],
      growth: [
        'Positioning and claims list approved (wellness only, never medical)',
        'Waitlist page with a sleep screener; first 300–800 sign-ups',
        'Two to three creator or community partners lined up for pilot recruitment',
      ],
    },
    exit: [
      { text: 'Safety floor live: crisis detection, a "Need help now?" route, human escalation, stored consent, a DPIA, admin sign-in (5 of 5)', dimension: 'Safety' },
      { text: 'Backend loop works end to end for 20 internal testers for one week, with no lost events', dimension: 'Backend' },
      { text: 'Every pilot chapter generated by real suppliers and passed the evaluation judge plus a human spot-check', dimension: 'Content' },
      { text: '100% of AKPs used in pilot chapters reviewed', dimension: 'Knowledge base' },
      { text: 'Measured cost per chapter within 2× of the model', dimension: 'Business' },
    ],
    gate: {
      id: 'g0',
      name: 'Gate 0 · Safe to invite strangers',
      question: 'Can a real person use Aurelia for a week without harm, and is every event recorded?',
      go: 'All five safety pieces live, zero safety misses on the red-team set, the internal week clean.',
      noGo: 'Any safety piece missing, or the loop loses data: fix before anyone outside the team is invited.',
    },
    assumptions: [
      'The 200-hour backend estimate holds within ±40%; the range above already allows for that.',
      'Two engineers can start in the second half of December or early January.',
      'Supplier terms (licence, data use) can be agreed in 2–4 weeks.',
    ],
  },
  {
    id: 'p1',
    n: 1,
    name: 'Closed pilot',
    goal: 'Learn whether real people come back, feel better and would pay, on one StateFlip (bad sleep to good sleep) in one language.',
    weeks: [8, 12],
    realAtExit: [40, 50],
    headcount: '3–4 people (2–3 full-time equivalents) plus the business owner on recruitment',
    team: ['Product owner (runs the weekly review)', 'Full-stack and AI engineer', 'Backend engineer (half-time, on call)', 'Wellness reviewer (part-time, rates 10% of sessions)', 'Clinical safety lead (on call, 24-hour escalation)'],
    deliverables: {
      product: [
        'Cohort A: 20–50 invited people from the waitlist and partners, then cohort B: 60–100 for a readable result',
        'Pilot dashboard in the admin: activation, retention by week, check-ins, safety queue and cost, each beside its target',
        'One change a week at most, dated, so cohorts can be compared',
      ],
      brain: [
        'Exposure and check-ins linked per chapter (AI Judge stage 2 to 3)',
        'ISI at baseline and weeks 2, 4 and 6; PHQ-4 as a screen; the Sean Ellis question at day 14',
        'Models re-fitted to pilot data, with the modelled-versus-measured gap shown',
      ],
      content: [
        'All 42 sleep chapters produced per profile, human spot-check on every release',
        'A generated-audio fallback for any supplier outage',
        '10–15 interviews: the most and least engaged, and those who left',
      ],
      growth: [
        'Recruitment through the waitlist, two to three creators and one sleep community',
        'One employer cohort of 30–50 seats as a B2B test (counts only to HR, never scores)',
        'Price shown at the end of the free period, refund until week 4',
      ],
    },
    exit: [
      { text: `Activation (hears a session on the first visit) at or near the funnel target of ${pct(FUNNEL_TARGETS.activation)}`, metric: 'activation' },
      { text: `Back after a week at or above ${pct(FUNNEL_TARGETS.d7)}; still using after a month at or above ${pct(FUNNEL_TARGETS.d30)}`, metric: 'd7' },
      { text: `"Very disappointed" without it at ${pct(FUNNEL_TARGETS.ellis)} or more, in the whole group or in one segment of 20+`, metric: 'ellis' },
      { text: `Feels better after a session for ${pct(FUNNEL_TARGETS.felt)}; half of completers improve their ISI by 6 points or more`, metric: 'felt' },
      { text: `${pct(FUNNEL_TARGETS.plus)} choose to pay at the end of the free period`, metric: 'plus' },
      { text: 'Zero safety misses for the whole pilot', dimension: 'Safety' },
    ],
    gate: {
      id: 'g1',
      name: 'Gate 1 · Go, iterate or pivot',
      question: 'Do people want it, value it and get better, at a cost we can carry?',
      go: '"Very disappointed" at the target, month-1 retention at the target, and either the sleep outcome or the paid share at its target, with no safety miss.',
      noGo: 'Middle band: run one more 6-week cohort on the "very disappointed" group. Below the pivot line after two cohorts: take a contingency branch.',
    },
    assumptions: [
      '20–50 people prove the loop and safety; only 60–100 give a readable "very disappointed" share (±15 points at 40 answers).',
      'Recruitment of 50 people takes 2–3 weeks from a waitlist of a few hundred.',
      'The pilot is free; the price is shown, not charged, until the refund window is in place.',
    ],
  },
  {
    id: 'p2',
    n: 2,
    name: 'Soft launch',
    goal: 'Prove the result repeats with strangers in one market, and find one channel whose cost per paying member works.',
    weeks: [12, 20],
    realAtExit: [55, 70],
    headcount: '5–7 people',
    team: ['Product owner', 'Two engineers (backend, full-stack)', 'AI engineer', 'Growth lead (new hire)', 'Content and wellness lead', 'Support (part-time)'],
    deliverables: {
      product: [
        'Open sign-up in one market; 300–2,000 people',
        'App store presence (the web app wrapped, or the mobile app brought level) with ratings asked after a good week',
        'Payments on: the annual and monthly offer',
      ],
      brain: [
        'Tournament between 2–3 reviewed AKP candidates per slot, with safety limits',
        'A second StateFlip (stress) designed, only if sleep passed Gate 1',
        'AI Judge learned at chapter level; modelled shares kept where data is thin',
      ],
      content: [
        'Second voice and language if the pilot asks for it',
        'Cost per active person per month measured and inside the model’s range',
        'Creator programme: creators’ own voice samples and journeys',
      ],
      growth: [
        'Two or three paid channels tested side by side with a fixed budget each',
        'Two to five employer pilots as the B2B line',
        'Referral and the shareable progress story',
      ],
    },
    exit: [
      { text: `Month-1 retention holds at or above ${pct(FUNNEL_TARGETS.d30)} with strangers, not only invited people`, metric: 'd30' },
      { text: `Paid share at or above ${pct(FUNNEL_TARGETS.plus)} with payments switched on`, metric: 'plus' },
      { text: 'One channel with cost per paying member under a third of first-year revenue per member', dimension: 'Business' },
      { text: 'Net promoter score of 30 or more among active members', dimension: 'Product' },
    ],
    gate: {
      id: 'g2',
      name: 'Gate 2 · Worth putting money behind',
      question: 'Is there a repeatable channel and a unit economy that improves with scale?',
      go: 'Retention and paid share hold with strangers, and one channel pays back within 12 months.',
      noGo: 'No channel pays back: stay small, move the effort to the B2B line, or raise before spending more.',
    },
    assumptions: [
      'Phase 2 needs funding or revenue beyond what Phases 0–1 need; the size depends on decision D4.',
      'One market and one language, chosen in D1.',
      'No medical claims, so no regulatory approval is needed in that market.',
    ],
  },
  {
    id: 'p3',
    n: 3,
    name: 'Scale and monetise',
    goal: 'Grow members and revenue on the channel that worked, widen to more StateFlips, and build the B2B line.',
    weeks: [26, 52],
    realAtExit: [75, 85],
    headcount: '8–15 people',
    team: ['Product and engineering team of 5–8', 'Growth and partnerships (2–3)', 'Content and wellness (2)', 'Support and operations (1–2)'],
    deliverables: {
      product: ['Mobile apps in both stores', 'Accounts across devices, family or team plans', 'Self-serve employer dashboard'],
      brain: ['Three to five StateFlips live, each with its own evidence', 'AKP-level credit from several cohorts', 'Proactive chat from data sources'],
      content: ['More voices and languages', 'Supplier tournament on cost and quality', 'Creator journeys at scale'],
      growth: ['Paid acquisition on the proven channel', 'Employer sales motion', 'Partnerships (insurers, clinics only with a regulated route)'],
    },
    exit: [
      { text: `Real readiness at or above the market-ready line (${READINESS_CONFIG.stageAt.marketReal})`, dimension: 'All' },
      { text: 'Revenue growing month on month with cost per paying member stable or falling', dimension: 'Business' },
    ],
    gate: {
      id: 'g3',
      name: 'Gate 3 · Next round or profitability',
      question: 'Does growth pay for itself or justify the next round?',
      go: 'Payback under 12 months and retention steady as volume grows.',
      noGo: 'Growth stalls: narrow to the best StateFlip and channel, or focus on B2B contracts.',
    },
    assumptions: ['Depends entirely on Gates 1 and 2; treat these dates as a direction, not a plan.'],
  },
]

/** Mid-point schedule in weeks from START: [start, end] per phase, end-to-end. */
export function schedule() {
  let t = 0
  return PHASES.map((p) => {
    const mid = (p.weeks[0] + p.weeks[1]) / 2
    const out = { id: p.id, start: t, end: t + mid }
    t += mid
    return out
  })
}

/** Cumulative range of each gate in weeks from START (best case, worst case). */
export function gateRanges() {
  let lo = 0
  let hi = 0
  return PHASES.map((p) => {
    lo += p.weeks[0]
    hi += p.weeks[1]
    return { id: p.gate.id, lo, hi }
  })
}

/* ============================================================ Timeline items */

export interface Bar {
  id: string
  lane: LaneId
  /** Start and end in weeks from START (mid-point schedule). */
  from: number
  to: number
  label: string
  /** Which of the lane's two tracks it sits on. */
  track: 0 | 1
  /** On the critical path: a week late here is a week late at the gate. */
  critical?: true
}

export const BARS: Bar[] = [
  // Product and backend
  { id: 'backend', lane: 'product', from: 0, to: 8, label: 'Backend v2, ~200 h', track: 0, critical: true },
  { id: 'signin', lane: 'product', from: 1, to: 5, label: 'Sign-in', track: 1 },
  { id: 'consent', lane: 'product', from: 5, to: 12, label: 'Consent, check-in', track: 1 },
  { id: 'pilot-app', lane: 'product', from: 10, to: 20, label: 'Pilot app + dashboard', track: 0, critical: true },
  { id: 'open-signup', lane: 'product', from: 20, to: 36, label: 'Open sign-up, payments, store', track: 1, critical: true },
  { id: 'mobile', lane: 'product', from: 36, to: 78, label: 'Mobile apps, team plans', track: 0, critical: true },
  // AI brain
  { id: 'export', lane: 'brain', from: 0, to: 7, label: 'Export contract', track: 0 },
  { id: 'eval', lane: 'brain', from: 4, to: 10, label: 'Eval harness', track: 1 },
  { id: 'outcomes', lane: 'brain', from: 10, to: 20, label: 'Outcomes linked', track: 0 },
  { id: 'tournament', lane: 'brain', from: 20, to: 36, label: 'Tournament, 2nd StateFlip', track: 1 },
  { id: 'stateflips', lane: 'brain', from: 36, to: 78, label: 'Three to five StateFlips', track: 0 },
  // Content and suppliers
  { id: 'suppliers', lane: 'content', from: 0, to: 6, label: 'Supplier terms', track: 0 },
  { id: 'akp-review', lane: 'content', from: 2, to: 9, label: 'AKP review', track: 1 },
  { id: 'first-chapters', lane: 'content', from: 6, to: 12, label: 'First chapters', track: 0 },
  { id: 'sleep-chapters', lane: 'content', from: 10, to: 20, label: '42 sleep chapters, checked', track: 1 },
  { id: 'creator-voices', lane: 'content', from: 20, to: 36, label: 'Creator voices, 2nd language', track: 0 },
  { id: 'supplier-tournament', lane: 'content', from: 36, to: 78, label: 'Supplier tournament', track: 1 },
  // Marketing and growth
  { id: 'positioning', lane: 'growth', from: 0, to: 5, label: 'Positioning', track: 0 },
  { id: 'waitlist', lane: 'growth', from: 3, to: 11, label: 'Waitlist + creators', track: 1 },
  { id: 'recruitment', lane: 'growth', from: 10, to: 20, label: 'Pilot recruitment', track: 0 },
  { id: 'channel-tests', lane: 'growth', from: 20, to: 36, label: 'Channel tests, B2B pilots', track: 1 },
  { id: 'paid-growth', lane: 'growth', from: 36, to: 78, label: 'Paid growth, employer sales', track: 0 },
]

/* ============================================================ Worst-case branches */

export interface Branch {
  id: string
  gate: string
  risk: string
  /** The number that triggers the branch. */
  trigger: string
  /** The contingency path, in a few words (drawn on the timeline). */
  path: string
  /** What the contingency does, and what it costs. */
  detail: string
  /** Time impact if the branch is taken. */
  cost: string
  /** The signal we watch weekly that comes before the trigger. */
  earlyWarning: string
  /** Owner role (never a name). */
  owner: string
  /** Money impact, as a range. */
  costImpact: string
  /** The next fork if the contingency itself fails. */
  then: { trigger: string; path: string }
}

export const BRANCHES: Branch[] = [
  {
    id: 'backend-late',
    gate: 'g0',
    risk: 'Backend delayed',
    trigger: 'Under 60% of the backend plan built by week 8',
    path: 'Pilot on a hosted stack, smaller scope',
    detail: 'Run cohort A on managed services (hosted auth, database and payments) with only accounts, consent, check-ins and the exposure log; everything else waits. Keeps the pilot date; the remaining backend lands during the pilot.',
    cost: '+2–4 weeks if the trigger is hit; some rework later',
    earlyWarning: 'Backend burn-down under 15 hours a week for two weeks running, or the export contract still open in week 4',
    owner: 'Backend engineer (responsible), product owner (accountable)',
    costImpact: '+$5k–15k for hosted services in year one; rework of 40–80 hours later',
    then: { trigger: 'Still under 60% by week 12', path: 'Cut the employer cohort and payments from the pilot; consumers only' },
  },
  {
    id: 'suppliers',
    gate: 'g0',
    risk: 'Suppliers unavailable',
    trigger: 'No signed voice or music licence by week 6, or an outage over 24 hours',
    path: 'Generated-audio fallback, one voice',
    detail: 'Use the fallback chain already in the API Hub: a second voice supplier and licensed generated music; pre-generate a week ahead so an outage never reaches a person. If no voice licence clears, record a small set of human-read core chapters.',
    cost: '+1–3 weeks; slightly higher cost per chapter',
    earlyWarning: 'No term sheet back from a voice or music supplier by week 3; a supplier changes its data-use terms',
    owner: 'Product owner',
    costImpact: '+10–25% cost per chapter while on the fallback',
    then: { trigger: 'No voice licence by week 10', path: 'Human-read core chapters (12–20 recordings) for cohort A' },
  },
  {
    id: 'safety',
    gate: 'g1',
    risk: 'Safety incident',
    trigger: 'Any crisis signal that did not reach help, or any harmful output found in review',
    path: 'Pause, fix, narrow to sleep only',
    detail: 'Stop new invitations the same day; the clinical safety lead reviews; free-text chat is switched off and only scripted sleep chapters remain until the red-team set passes again. The business owner is told within 24 hours.',
    cost: 'Pilot paused 1–3 weeks',
    earlyWarning: 'A rise in screener referral flags, PHQ-4 scores above the line, or free-text messages the reviewer marks as distress',
    owner: 'Clinical safety lead (accountable), product owner (responsible)',
    costImpact: '$3k–8k for an external safety review; no new revenue during the pause',
    then: { trigger: 'A second incident after the fix', path: 'Stop the pilot; external review before any restart' },
  },
  {
    id: 'retention',
    gate: 'g1',
    risk: 'Pilot retention is poor',
    trigger: `Back after a week under ${pct(FUNNEL_TARGETS.d7 / 1.5)} or "very disappointed" under 25%`,
    path: 'Extend the pilot, one more cohort',
    detail: 'Run one more 6-week cohort on the segment that loved it most, change the one thing the "somewhat disappointed" group names, and shorten chapters. After two cohorts below the line, take the B2B branch.',
    cost: '+6–8 weeks',
    earlyWarning: 'Day-3 return under 30% in cohort A, or fewer than half of check-ins answered in week 1',
    owner: 'Product owner',
    costImpact: '+$10k–30k of team time for the extra cohort',
    then: { trigger: 'Two cohorts below the line', path: 'Take the B2B branch or narrow to the segment that stayed' },
  },
  {
    id: 'b2b',
    gate: 'g2',
    risk: 'Consumer channels too expensive',
    trigger: 'No channel pays back within 12 months after two budget rounds',
    path: 'Pivot to B2B (employers)',
    detail: 'Sell sleep and stress programmes to employers, where the buyer agents already point: seats per employee per year, HR sees counts only. Consumer sign-up stays open without paid acquisition.',
    cost: 'Sales cycle of 2–6 months per employer',
    earlyWarning: 'Cost per paying member above half of first-year revenue after the first budget round; click-to-paid under 1%',
    owner: 'Growth lead (responsible), business owner (accountable)',
    costImpact: 'One sales hire ($60k–120k a year) instead of the paid-media budget',
    then: { trigger: 'No employer signs within 6 months', path: 'Hold at pilot scale and raise on the evidence' },
  },
  {
    id: 'funding',
    gate: 'g2',
    risk: 'Funding or headcount short',
    trigger: 'Under 6 months of runway at the gate, or a key engineer leaves',
    path: 'Hold at pilot scale, sleep chapter only',
    detail: 'Keep a team of 2–3, run paid cohorts of 100 on sleep only, and raise on the pilot evidence. Stress and the mobile apps wait.',
    cost: 'Phase 2 slips 3–6 months',
    earlyWarning: 'Runway under 9 months at Gate 1, or a signed term sheet slipping past its date',
    owner: 'Business owner',
    costImpact: 'Saves $100k–300k of Phase 2 spend; growth waits',
    then: { trigger: 'Runway under 3 months', path: 'Freeze hiring; keep the pilot running with the core two' },
  },
  {
    id: 'pay',
    gate: 'g3',
    risk: 'People stay but do not pay',
    trigger: `Paid share under ${pct(FUNNEL_TARGETS.plus / 2)} for two quarters`,
    path: 'Free tier + employer-paid seats',
    detail: 'Keep the consumer product free with a limit; revenue from employer seats and creator partnerships. Price tests continue on the annual plan.',
    cost: 'Slower revenue; a different business model',
    earlyWarning: 'Free-to-paid under 10% in the first two monthly cohorts; refund requests over 15%',
    owner: 'Growth lead (responsible), business owner (accountable)',
    costImpact: 'Revenue 30–60% below plan for two to four quarters',
    then: { trigger: 'Employer seats also under target', path: 'Sell the engine to partners (licensing) and keep a small consumer app' },
  },
]

/* ============================================================ Marketing per phase */

export interface PhaseMarketing {
  phase: Phase['id']
  positioning: string
  icp: string
  channels: string[]
  message: string
  pricing: string
  hypotheses: string[]
  funnel: { metric: string; target: string }[]
}

export const MARKETING: PhaseMarketing[] = [
  {
    phase: 'p0',
    positioning: 'Sleep that is built around you: a short nightly audio chapter, made for your night, that changes as you sleep better.',
    icp: 'Adults 25–45 who sleep badly because of stress or a busy life, already try apps or podcasts at night, and are willing to answer a 20-second morning check-in.',
    channels: ['Waitlist page with a 7-question sleep screener', 'Two to three wellness creators with sleep or calm audiences', 'One sleep or burnout community (forum, group or newsletter)'],
    message: '"Tell us how you slept. Tonight’s chapter is made for that." No medical words; "helps you wind down", never "treats insomnia".',
    pricing: 'Not charged. The waitlist asks which of three prices feels fair.',
    hypotheses: ['A creator’s audience converts to the waitlist at 5% or more of people who see the post', 'At least half of sign-ups pass the screener (poor sleep, no referral flag)'],
    funnel: [
      { metric: 'Waitlist sign-ups', target: '300–800' },
      { metric: 'Screener pass rate', target: '50% or more' },
      { metric: 'Cost per sign-up', target: 'Near zero (organic, partners)' },
    ],
  },
  {
    phase: 'p1',
    positioning: 'A six-week sleep journey, made nightly by AI from what you told us this morning, with a real person checking every chapter.',
    icp: 'The waitlist people who passed the screener, plus 30–50 employees of one employer; segmented from day one by audience segment, B2C or employer, and age band.',
    channels: ['Personal invitations from the waitlist in two cohorts', 'Creator invitations with their own 60-second voice sample', 'One employer through an HR sponsor'],
    message: '"Six weeks, ten minutes a night. Tell us each morning how it went." A free pilot, the price shown at the end.',
    pricing: 'Free for six weeks; the annual offer shown at the end with a refund until week 4. The buyer agents’ best price is about $70 a year (about $10 a month); test both.',
    hypotheses: [
      `${pct(FUNNEL_TARGETS.activation)} hear a chapter on the first visit when the first chapter is shown before sign-up`,
      `${pct(FUNNEL_TARGETS.ellis)} "very disappointed" in at least one segment`,
      'Employer activation of 30% or more of invited seats (employee assistance programmes see about 5% a year)',
      `${pct(FUNNEL_TARGETS.plus)} choose the annual offer at the end`,
    ],
    funnel: [
      { metric: 'Activation (first chapter heard)', target: pct(FUNNEL_TARGETS.activation) },
      { metric: 'D7 retention', target: pct(FUNNEL_TARGETS.d7) },
      { metric: 'D30 retention', target: pct(FUNNEL_TARGETS.d30) },
      { metric: '"Very disappointed"', target: pct(FUNNEL_TARGETS.ellis) },
      { metric: 'Chooses to pay', target: pct(FUNNEL_TARGETS.plus) },
      { metric: 'NPS', target: 'Measured, no target yet' },
    ],
  },
  {
    phase: 'p2',
    positioning: 'The sleep app that learns you: chapters that adapt each night, progress told in your own words.',
    icp: 'The segment that loved the pilot most (read from the Gate 1 data), in one market and one language.',
    channels: ['App store presence and ratings', 'Creator partnerships with revenue share', 'Two to three paid channels with a fixed budget each', 'Referral and a shareable progress story', 'Two to five employer pilots'],
    message: 'Written from the words the "very disappointed" pilot members used, not ours.',
    pricing: 'Annual and monthly offer, free first week, refund until week 4; employer seats priced per employee per year.',
    hypotheses: ['One channel reaches cost per paying member under a third of first-year revenue per member', 'Store rating 4.5 or above with ratings asked after a good week', 'Referral brings 15% or more of new members'],
    funnel: [
      { metric: 'CAC (per paying member)', target: 'Under ⅓ of first-year revenue per member' },
      { metric: 'Activation', target: pct(FUNNEL_TARGETS.activation) },
      { metric: 'D7 / D30 retention', target: `${pct(FUNNEL_TARGETS.d7)} / ${pct(FUNNEL_TARGETS.d30)}` },
      { metric: 'Paid share', target: pct(FUNNEL_TARGETS.plus) },
      { metric: 'NPS', target: '30 or more' },
    ],
  },
  {
    phase: 'p3',
    positioning: 'Your personal wellness coach for sleep, stress and energy, for you or for your whole team.',
    icp: 'Consumers in the proven segment, and employers of 200–5,000 people buying wellbeing benefits.',
    channels: ['Paid acquisition on the proven channel', 'Employer sales and benefit platforms', 'Partnerships (insurers; clinics only through a regulated route)'],
    message: 'Outcomes members reported, stated as wellness, never treatment.',
    pricing: 'Consumer plans plus team plans; price tests continue.',
    hypotheses: ['Payback under 12 months as spend grows', 'Employer renewals of 70% or more'],
    funnel: [
      { metric: 'CAC payback', target: 'Under 12 months' },
      { metric: 'D30 retention', target: `${pct(FUNNEL_TARGETS.d30)} or more, stable with volume` },
      { metric: 'Employer renewal', target: '70% or more' },
    ],
  },
]

/** Pilot personas, drawn from persona set v5's segments (described, not counted). */
export const PERSONAS: { name: string; segment: string; who: string; why: string; channel: string }[] = [
  { name: 'The wired-tired professional', segment: 'Lifestyle', who: '28–40, long days, screens until late, falls asleep but wakes at 3 am.', why: 'Wants to switch off without another to-do; ten minutes, no streaks.', channel: 'Creators, LinkedIn, employer pilot' },
  { name: 'The anxious overthinker', segment: 'Psychographics', who: '22–35, racing thoughts at bedtime, has tried meditation apps and dropped them.', why: 'Wants something that responds to how last night went, not a library.', channel: 'Sleep and calm communities, creators' },
  { name: 'The life-change sleeper', segment: 'Demographics', who: '30–45, new parent, new job or a move; sleep broke with the change.', why: 'Wants a plan with an end date and a sense of progress.', channel: 'Waitlist, referral, parenting groups' },
  { name: 'The habit builder', segment: 'Behavior', who: '25–45, wears a tracker, likes data, wants to see the number move.', why: 'Wants the check-in and the wearable to change tonight’s chapter.', channel: 'Wearable communities, app store' },
]

/* ============================================================ Risks, decisions, next two weeks */

export interface Risk {
  risk: string
  likelihood: 'Low' | 'Medium' | 'High'
  impact: 'Medium' | 'High'
  /** The measurable line that says the risk has happened. */
  trigger: string
  /** The contingency. */
  mitigation: string
  owner: string
}

export const RISKS: Risk[] = [
  { risk: 'Backend takes longer than the 200-hour estimate', likelihood: 'High', impact: 'High', trigger: 'Burn-down more than 25% behind plan at week 4', mitigation: 'Scope cut to the pilot loop, a hosted stack as fallback, weekly burn-down against the plan', owner: 'Backend engineer' },
  { risk: 'Generated chapters are not good enough to keep people', likelihood: 'Medium', impact: 'High', trigger: 'Judge pass rate under 80%, or reviewers rate under 3.5 of 5', mitigation: 'Evaluation judge plus human spot-check, interviews in week 2, one change a week', owner: 'AI engineer' },
  { risk: 'A safety incident with a vulnerable person', likelihood: 'Low', impact: 'High', trigger: 'Any crisis signal that did not reach help', mitigation: 'Screener with referral, crisis detection, 24-hour escalation, scripted chapters only in the pilot', owner: 'Clinical safety lead' },
  { risk: 'Supplier licence or data terms block a voice or music source', likelihood: 'Medium', impact: 'Medium', trigger: 'No signed licence by week 6', mitigation: 'Two suppliers per task in the API Hub, licences checked before build', owner: 'Product owner' },
  { risk: 'Recruitment is slow', likelihood: 'Medium', impact: 'Medium', trigger: 'Fewer than 300 waitlist sign-ups by week 8', mitigation: 'Waitlist starts in Phase 0, creators and one employer in parallel', owner: 'Growth lead (business owner until hired)' },
  { risk: 'Health-data rules in the chosen market', likelihood: 'Medium', impact: 'High', trigger: 'Counsel cannot sign off the DPIA by week 8', mitigation: 'DPIA, explicit consent per purpose, counsel sign-off before the first external person', owner: 'Legal counsel' },
  { risk: 'The team is pulled back into new simulation work', likelihood: 'High', impact: 'Medium', trigger: 'More than one day a week spent on new model versions', mitigation: 'Freeze new model versions until pilot data exists', owner: 'Product owner' },
]

export const ASSUMPTIONS: string[] = [
  'Dates count from Monday 14 December 2026 and assume work starts then; every week of delay moves everything by a week.',
  'Durations are ranges; the timeline draws the middle of each range, and each gate shows its earliest and latest week.',
  'Headcounts are full-time equivalents we think the work needs, not people already hired.',
  'The backend follows the business owner’s Backend API Plan v2 (Pilot) at about 200 hours. We have not read that document: only the business owner’s 200-hour figure reached us. Every backend date here moves when it is read.',
  'Budgets assume a blended $5k–9k per full-time equivalent a month, which fits a small remote team; the low end fits a lower-cost market (decision D1). Founders’ own time is not counted.',
  'Funnel targets are the Business funnel’s own; the sleep-outcome and NPS targets are our judgement.',
  'Aurelia stays a wellness product: no medical claims, so no medical-device approval in the pilot market.',
  'No real user, supplier or buyer exists today, so every number after Gate 0 is a target, not a forecast.',
]

export const DECISIONS: { id: string; question: string; options: string; recommend: string; by: string }[] = [
  { id: 'D1', question: 'Pilot market and language', options: 'English first, Bahasa Indonesia first, or both', recommend: 'One language for the pilot; pick where you can recruit 50 people fastest', by: 'Before the waitlist goes live' },
  { id: 'D2', question: 'Start the backend now', options: 'Start in December on the Backend API Plan v2, or wait for the admin to finish', recommend: 'Start now; the admin work no longer blocks the backend', by: 'This week' },
  { id: 'D3', question: 'Freeze new simulation versions', options: 'Freeze until pilot data, or keep iterating models in parallel', recommend: 'Freeze; models are re-fitted once real data exists', by: 'This week' },
  { id: 'D4', question: 'Budget and headcount for Phases 0–1', options: 'Two engineers plus part-time safety and review, or a smaller team over a longer time', recommend: 'Two engineers from the start; a smaller team adds 4–8 weeks', by: 'Within two weeks' },
  { id: 'D5', question: 'B2B in the pilot', options: 'One employer cohort alongside consumers, or consumers only', recommend: 'One employer cohort; it is cheap and tests the channel the buyer agents favour', by: 'Before Gate 0' },
  { id: 'D6', question: 'Pilot price shown', options: 'About $70 a year, about $10 a month, or both', recommend: 'Show both, half the pilot each', by: 'Before cohort A' },
  { id: 'D7', question: 'Clinical safety lead', options: 'Contract a part-time qualified lead, or use an advisory board', recommend: 'Contract one person with a named 24-hour escalation route', by: 'Before Gate 0' },
]

export const NEXT_TWO_WEEKS: { when: string; what: string; owner: string }[] = [
  { when: 'Days 1–2', what: 'The business owner answers D2, D3 and D4; the backend engineer starts on the Backend API Plan v2', owner: 'Business owner' },
  { when: 'Days 1–5', what: 'Lock the pilot slice on one page: sleep only, the MVP feature set, one offer, the targets and the gate rules', owner: 'Product owner' },
  { when: 'Days 2–5', what: 'Define the AKP export contract the backend reads (chapter plan, AKPs, production brief, version)', owner: 'Product owner + backend engineer' },
  { when: 'Days 3–8', what: 'Admin sign-in with two-factor and roles, before any real data exists', owner: 'Full-stack engineer' },
  { when: 'Days 3–10', what: 'Contact the voice, music, script and image suppliers; check licence and data terms', owner: 'Product owner' },
  { when: 'Days 5–10', what: 'Waitlist page with the sleep screener and the claims list; brief two creators', owner: 'Business owner + product owner' },
  { when: 'Days 5–10', what: 'Find the clinical safety lead and legal counsel; start the DPIA', owner: 'Business owner' },
  { when: 'Day 10', what: 'First weekly review: backend burn-down against 200 hours, supplier status, waitlist count', owner: 'Everyone' },
]

/* ============================================================ Roadmap v2: dependencies and the critical path */

/** `to` cannot finish before `from` delivers. Ids are BARS ids. */
export const DEPENDENCIES: { from: string; to: string }[] = [
  { from: 'signin', to: 'consent' },
  { from: 'backend', to: 'pilot-app' },
  { from: 'consent', to: 'pilot-app' },
  { from: 'export', to: 'first-chapters' },
  { from: 'suppliers', to: 'first-chapters' },
  { from: 'akp-review', to: 'first-chapters' },
  { from: 'first-chapters', to: 'pilot-app' },
  { from: 'first-chapters', to: 'sleep-chapters' },
  { from: 'eval', to: 'sleep-chapters' },
  { from: 'positioning', to: 'waitlist' },
  { from: 'waitlist', to: 'recruitment' },
  { from: 'pilot-app', to: 'outcomes' },
  { from: 'pilot-app', to: 'open-signup' },
  { from: 'outcomes', to: 'tournament' },
  { from: 'recruitment', to: 'channel-tests' },
  { from: 'sleep-chapters', to: 'creator-voices' },
  { from: 'open-signup', to: 'mobile' },
  { from: 'tournament', to: 'stateflips' },
  { from: 'channel-tests', to: 'paid-growth' },
  { from: 'creator-voices', to: 'supplier-tournament' },
]

/** The bars on the critical path, in order. */
export const criticalPath = () => BARS.filter((b) => b.critical).sort((a, b) => a.from - b.from)

/** What a bar waits for, as bar labels. */
export const blockedBy = (id: string) => DEPENDENCIES.filter((d) => d.to === id).map((d) => BARS.find((b) => b.id === d.from)!.label)

/* ============================================================ Roadmap v2: RACI-lite per workstream */

export const RACI: { lane: LaneId; accountable: string; responsible: string; consulted: string; informed: string }[] = [
  { lane: 'product', accountable: 'Product owner', responsible: 'Backend engineer, full-stack engineer', consulted: 'Clinical safety lead, legal counsel', informed: 'Business owner (weekly)' },
  { lane: 'brain', accountable: 'Product owner', responsible: 'AI engineer', consulted: 'Wellness reviewer', informed: 'Backend engineer, business owner' },
  { lane: 'content', accountable: 'Content and wellness lead (product owner until hired)', responsible: 'Wellness reviewer, AI engineer', consulted: 'Legal counsel (licences)', informed: 'Growth lead' },
  { lane: 'growth', accountable: 'Business owner (growth lead from Phase 2)', responsible: 'Growth lead, creator partners', consulted: 'Product owner (claims list)', informed: 'Everyone (weekly review)' },
]

/* ============================================================ Roadmap v2: plan depth per phase */

export interface PhasePlan {
  phase: Phase['id']
  /** Total spend range in thousands of US dollars. */
  budget: [number, number]
  /** What the budget is made of. */
  budgetSplit: string[]
  /** Who joins and when (from the phase start). */
  hiring: { role: string; when: string; type: 'Full-time' | 'Part-time' | 'Contract' }[]
  /** Measured at the gate: the target, and the line below which we branch. */
  gateKpis: { kpi: string; target: string; branchBelow: string }[]
  notDo: string[]
}

export const PHASE_PLANS: PhasePlan[] = [
  {
    phase: 'p0',
    budget: [45, 110],
    budgetSplit: ['People, about 3 FTE for 2–3 months: $35k–85k', 'Suppliers, hosting and tools: $3k–8k', 'Legal, DPIA and clinical safety: $5k–12k', 'Waitlist and creators: $2k–5k'],
    hiring: [
      { role: 'Backend engineer', when: 'Week 0', type: 'Full-time' },
      { role: 'Full-stack and AI engineer', when: 'Weeks 0–2', type: 'Full-time' },
      { role: 'Clinical safety lead', when: 'Weeks 1–4', type: 'Contract' },
      { role: 'Legal counsel (health data)', when: 'Weeks 1–4', type: 'Contract' },
      { role: 'Wellness reviewer', when: 'Weeks 2–6', type: 'Part-time' },
    ],
    gateKpis: [
      { kpi: 'Safety pieces live', target: '5 of 5', branchBelow: 'Any missing: no external invite' },
      { kpi: 'Internal testers, one clean week', target: '20, no lost events', branchBelow: 'Lost events: fix first' },
      { kpi: 'Pilot chapters passing judge + human check', target: '100%', branchBelow: 'Under 90%: fallback content' },
      { kpi: 'Cost per chapter against the model', target: 'Within 2×', branchBelow: 'Over 3×: swap supplier' },
      { kpi: 'Waitlist sign-ups', target: '300–800', branchBelow: 'Under 150: more partners before cohort A' },
    ],
    notDo: ['No second StateFlip; sleep only', 'No store apps; the web app is the pilot app', 'No paid acquisition', 'No new simulation or model versions', 'No medical claims, anywhere'],
  },
  {
    phase: 'p1',
    budget: [40, 100],
    budgetSplit: ['People, 2–3 FTE for 2–3 months: $30k–80k', 'Suppliers and hosting at pilot volume: $2k–6k', 'Interview and employer-cohort incentives: $3k–8k', 'Creator fees: $2k–6k'],
    hiring: [
      { role: 'Clinical safety lead on 24-hour call', when: 'Week 0', type: 'Contract' },
      { role: 'Research help for interviews', when: 'Weeks 2–6', type: 'Part-time' },
      { role: 'Growth lead (search starts; joins for Phase 2)', when: 'Week 6', type: 'Full-time' },
    ],
    gateKpis: [
      { kpi: 'Activation (first chapter heard)', target: pct(FUNNEL_TARGETS.activation), branchBelow: 'Under 50%: onboarding rework' },
      { kpi: 'Back after a week (D7)', target: pct(FUNNEL_TARGETS.d7), branchBelow: `Under ${pct(FUNNEL_TARGETS.d7 / 1.5)}: retention branch` },
      { kpi: 'Still using after a month (D30)', target: pct(FUNNEL_TARGETS.d30), branchBelow: 'Under 3%: retention branch' },
      { kpi: '"Very disappointed" without it', target: pct(FUNNEL_TARGETS.ellis), branchBelow: 'Under 25%: retention branch' },
      { kpi: 'Chooses to pay', target: pct(FUNNEL_TARGETS.plus), branchBelow: 'Under 7%: price test, then B2B' },
      { kpi: 'Safety misses', target: '0', branchBelow: 'Any: safety branch' },
    ],
    notDo: ['No open sign-up; invitation only', 'No more than one product change a week', 'No price charged before the refund window exists', 'No stress or energy StateFlips', 'No second language unless D1 says so'],
  },
  {
    phase: 'p2',
    budget: [150, 400],
    budgetSplit: ['People, 5–7 FTE for 3–5 months: $110k–300k', 'Channel tests, two to three channels with fixed budgets: $20k–60k', 'Suppliers and hosting for 300–2,000 people: $8k–25k', 'Store, legal and brand: $10k–20k'],
    hiring: [
      { role: 'Growth lead', when: 'Week 0', type: 'Full-time' },
      { role: 'AI engineer', when: 'Weeks 0–4', type: 'Full-time' },
      { role: 'Content and wellness lead', when: 'Weeks 2–6', type: 'Full-time' },
      { role: 'Support', when: 'Weeks 4–8', type: 'Part-time' },
    ],
    gateKpis: [
      { kpi: 'D30 with strangers', target: `${pct(FUNNEL_TARGETS.d30)} or more`, branchBelow: 'Under 3%: back to pilot scale' },
      { kpi: 'Paid share, payments on', target: pct(FUNNEL_TARGETS.plus), branchBelow: 'Under 7%: pay branch' },
      { kpi: 'Best channel’s cost per paying member', target: 'Under ⅓ of first-year revenue', branchBelow: 'Over ½ after two rounds: B2B branch' },
      { kpi: 'NPS among active members', target: '30 or more', branchBelow: 'Under 10: product review before spend' },
      { kpi: 'Employer pilots signed', target: '2–5', branchBelow: 'None: consumer only' },
    ],
    notDo: ['No more than one market and one language at a time', 'No paid scale before a channel pays back', 'No clinical or insurer partnerships yet', 'No feature that is not tied to a gate metric'],
  },
  {
    phase: 'p3',
    budget: [600, 2000],
    budgetSplit: ['People, 8–15 FTE for 6–12 months: $450k–1.5M', 'Paid acquisition on the proven channel: $100k–400k', 'Suppliers and hosting at scale: $30k–80k', 'Employer sales and partnerships: $20k–60k'],
    hiring: [
      { role: 'Engineers (mobile, platform), 3–5 people', when: 'Months 0–3', type: 'Full-time' },
      { role: 'Employer sales lead', when: 'Months 0–2', type: 'Full-time' },
      { role: 'Partnerships and creator manager', when: 'Months 2–4', type: 'Full-time' },
      { role: 'Support and operations, 1–2 people', when: 'Months 3–6', type: 'Full-time' },
    ],
    gateKpis: [
      { kpi: 'Real readiness', target: `${READINESS_CONFIG.stageAt.marketReal} or more`, branchBelow: 'Under 65: hold growth spend' },
      { kpi: 'Payback on acquisition', target: 'Under 12 months', branchBelow: 'Over 18 months: narrow channels' },
      { kpi: 'Employer renewal', target: '70% or more', branchBelow: 'Under 50%: rework the employer offer' },
      { kpi: 'Revenue', target: 'Growing month on month', branchBelow: 'Flat for a quarter: pay branch' },
    ],
    notDo: ['No medical-device route unless the business owner decides to pursue one', 'No new StateFlip without its own evidence', 'No market without its own consent and data review'],
  },
]

/** Per-phase targets for the Metrics view. Strings, because some are ranges or not yet measured. */
export const PHASE_METRICS: { id: string; label: string; values: Record<Phase['id'], string> }[] = [
  { id: 'activation', label: 'Activation', values: { p0: 'Internal only', p1: pct(FUNNEL_TARGETS.activation), p2: pct(FUNNEL_TARGETS.activation), p3: `${pct(FUNNEL_TARGETS.activation)} or more` } },
  { id: 'd7', label: 'D7 retention', values: { p0: 'Internal only', p1: pct(FUNNEL_TARGETS.d7), p2: pct(FUNNEL_TARGETS.d7), p3: `${pct(FUNNEL_TARGETS.d7)}+, stable with volume` } },
  { id: 'd30', label: 'D30 retention', values: { p0: 'Internal only', p1: pct(FUNNEL_TARGETS.d30), p2: `${pct(FUNNEL_TARGETS.d30)} with strangers`, p3: `${pct(FUNNEL_TARGETS.d30)}+, stable with volume` } },
  { id: 'nps', label: 'NPS', values: { p0: 'Not measured', p1: 'Measured, no target', p2: '30 or more', p3: '30 or more' } },
  { id: 'paid', label: 'Paid share', values: { p0: 'Price asked, not charged', p1: `${pct(FUNNEL_TARGETS.plus)} choose to pay`, p2: `${pct(FUNNEL_TARGETS.plus)}, payments on`, p3: `${pct(FUNNEL_TARGETS.plus)}+, payback under 12 months` } },
  { id: 'readiness', label: 'Real readiness', values: Object.fromEntries(PHASES.map((p) => [p.id, `${p.realAtExit[0]}–${p.realAtExit[1]}`])) as Record<Phase['id'], string> },
]

/* ============================================================ Roadmap v2: go-to-market */

export const POSITIONING = {
  statement: 'For adults whose sleep broke under stress or a busy life, Aurelia is a nightly audio coach that makes tonight’s chapter from how you slept last night. Unlike a meditation library, it changes as you do, and a real person checks every chapter.',
  category: 'Personal sleep coaching (wellness, never treatment)',
  against: 'Meditation and sleep-story libraries: the same content for everyone, no memory of last night',
  proof: 'Proof comes from the pilot: members’ own words and their sleep-score change, never invented figures.',
}

export interface Gtm {
  phase: Phase['id']
  /** Marketing spend range in thousands of US dollars (inside the phase budget). */
  budget: [number, number]
  channelPlan: { channel: string; budget: string; goal: string }[]
  pricingExperiments: string[]
  contentThemes: string[]
  launchMoments: string[]
  partnerships: string[]
  brandPr: string[]
}

export const GTM: Gtm[] = [
  {
    phase: 'p0',
    budget: [2, 5],
    channelPlan: [
      { channel: 'Waitlist page + sleep screener', budget: '$0–1k', goal: 'Sign-ups and a screened audience' },
      { channel: 'Wellness creators (2–3)', budget: '$1k–3k', goal: '5% of viewers to the waitlist' },
      { channel: 'One sleep or burnout community', budget: '$0–1k', goal: '100+ sign-ups from a warm audience' },
    ],
    pricingExperiments: ['The waitlist asks which of three prices feels fair'],
    contentThemes: ['Why 3 am wake-ups happen', 'Sleep after a hard day', 'What a nightly chapter is'],
    launchMoments: ['Waitlist opens', 'First creator post'],
    partnerships: ['2–3 wellness creators with sleep or calm audiences', 'One community moderator'],
    brandPr: ['Name, voice and claims list fixed', 'No press yet: nothing real to show'],
  },
  {
    phase: 'p1',
    budget: [5, 14],
    channelPlan: [
      { channel: 'Personal invitations from the waitlist', budget: '$0', goal: 'Two cohorts, 80–150 people in all' },
      { channel: 'Creator invitations with their voice sample', budget: '$2k–6k', goal: '30–50 invited members' },
      { channel: 'One employer through an HR sponsor', budget: '$1k–3k', goal: '30–50 seats, 30% activated' },
      { channel: 'Interview incentives', budget: '$2k–5k', goal: '10–15 interviews' },
    ],
    pricingExperiments: ['About $70 a year against about $10 a month, half the pilot each (D6)', 'Price shown at week 6, with a refund until week 4 of paying'],
    contentThemes: ['Six weeks, ten minutes a night', 'Members’ first-week notes (with consent)', 'How a real person checks every chapter'],
    launchMoments: ['Cohort A starts', 'Cohort B starts', 'Gate 1 read-out to the business owner'],
    partnerships: ['Creators as pilot hosts', 'First employer (HR sponsor)'],
    brandPr: ['Founder story drafted, not published', 'Quotes and before-and-after scores collected with consent'],
  },
  {
    phase: 'p2',
    budget: [30, 80],
    channelPlan: [
      { channel: 'Paid social (one platform)', budget: '$8k–25k', goal: 'Cost per paying member under ⅓ of first-year revenue' },
      { channel: 'Search on sleep intent', budget: '$5k–15k', goal: 'The same payback line' },
      { channel: 'Creator revenue share', budget: '$5k–15k', goal: '20%+ of paying members' },
      { channel: 'App store presence and ratings', budget: '$2k–5k', goal: 'Rating 4.5 or above' },
      { channel: 'Referral and the progress story', budget: '$2k–5k', goal: '15%+ of new members' },
      { channel: 'Employer pilots', budget: '$5k–15k', goal: '2–5 signed' },
    ],
    pricingExperiments: ['Annual against monthly as the default', 'Free first week against a free first chapter only', 'Employer seat price per employee per year, two price points'],
    contentThemes: ['Your night, your chapter', 'Progress in your own words', 'Sleep at work: the employer story'],
    launchMoments: ['Open sign-up in one market', 'Store listing live', 'First shareable progress story'],
    partnerships: ['Creator programme with revenue share', '2–5 employers', 'One wearable community'],
    brandPr: ['Launch story with pilot results (wellness wording, checked by counsel)', 'Two or three podcast or newsletter features'],
  },
  {
    phase: 'p3',
    budget: [120, 460],
    channelPlan: [
      { channel: 'The proven paid channel, scaled', budget: '$80k–300k', goal: 'Payback under 12 months' },
      { channel: 'Employer sales and benefit platforms', budget: '$20k–80k', goal: '70%+ renewal' },
      { channel: 'Creators and partnerships', budget: '$20k–80k', goal: 'A stable share of new members' },
    ],
    pricingExperiments: ['Family and team plans', 'Annual price steps by market'],
    contentThemes: ['Sleep, stress and energy', 'A year with Aurelia (the shareable year-end story)'],
    launchMoments: ['Mobile apps in both stores', 'Second and third StateFlip', 'Employer dashboard'],
    partnerships: ['Benefit platforms', 'Insurers; clinics only through a regulated route'],
    brandPr: ['Category story: personal coaching, not a library', 'Annual members’ outcomes report'],
  },
]

/* ============================================================ Roadmap v2: month by month */

export interface MonthRow {
  month: string
  ships: { id: string; label: string; lane: LaneId; critical: boolean; blockedBy: string[] }[]
  gates: string[]
}

/** What ships in each month (a bar ships in the month it ends), with the gates. Empty months are left out. */
export function milestones(): MonthRow[] {
  const ranges = gateRanges()
  const rows = new Map<string, MonthRow>()
  const row = (w: number) => {
    const d = weekDate(w)
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth()).padStart(2, '0')}`
    if (!rows.has(key)) rows.set(key, { month: monthLabel(d), ships: [], gates: [] })
    return rows.get(key)!
  }
  for (const b of [...BARS].sort((a, c) => a.to - c.to)) row(b.to).ships.push({ id: b.id, label: b.label, lane: b.lane, critical: !!b.critical, blockedBy: blockedBy(b.id) })
  schedule().forEach((s, i) => row(s.end).gates.push(`${PHASES[i].gate.name} (weeks ${ranges[i].lo}–${ranges[i].hi})`))
  return [...rows.entries()].sort(([a], [c]) => a.localeCompare(c)).map(([, v]) => v)
}
