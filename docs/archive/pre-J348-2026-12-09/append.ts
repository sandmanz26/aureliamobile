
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
