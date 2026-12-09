// Feature review, December 2026: an iterative, simulated research review of
// the consumer app's features against persona set v5 and the AI brain's
// models. Admin → Overview → Feature review (staging only, RELEASES.featureReview).
//
// Everything here is OUR judgement from simulated persona walkthroughs, not a
// measurement: no real user scored anything. The scores are whole numbers on a
// 1–5 scale; the matrix figures are computed from them (never typed in), and
// every metric target is the Business funnel's own (FUNNEL_TARGETS). Metric
// uplifts are assumptions in percentage points, shown as ranges.
// Long form: docs/research/feature-review-2026-12.md.

import { FUNNEL_TARGETS, type FunnelTargetId } from './roadmap'

/* ============================================================ Inputs */

export type ModelId = 'akp3' | 'readiness' | 'funnel' | 'journey' | 'therapeutic' | 'judge' | 'buyers' | 'interviews' | 'wrapped' | 'personas'

export interface ResearchInput {
  id: ModelId
  name: string
  /** What the model contributed to the review, one line. */
  used: string
}

export const INPUTS: ResearchInput[] = [
  { id: 'personas', name: 'Persona set v5', used: 'Six archetypes drawn from the 1,000 generated people, each placed by the onboarding rule into one of the business owner’s audience types.' },
  { id: 'akp3', name: 'AKP 3.0, StateFlips and chapters', used: 'What a feature has to deliver: a chapter that moves one StateFlip, built from core AKPs.' },
  { id: 'readiness', name: 'Readiness model', used: 'Which real-world facts are still at zero (real users, sessions generated, safety pieces live, validated scales).' },
  { id: 'funnel', name: 'Business funnel', used: 'The stage each feature serves and the target it is measured against.' },
  { id: 'journey', name: 'User journey', used: 'Where in the first week each persona meets the feature, and where they drop.' },
  { id: 'therapeutic', name: 'Therapeutic funnel', used: 'Whether a feature helps someone feel better after a session, or only looks busy.' },
  { id: 'judge', name: 'Causal network and AI Judge', used: 'Which features feed the outcome signal the Judge needs to choose the next chapter.' },
  { id: 'buyers', name: 'Buyer agents v2 and v3', used: 'Commercial signals: the price, trust and time objections at the paywall and for an employer seat.' },
  { id: 'interviews', name: 'User interviews (v5)', used: 'Three real interviews: invented numbers are distrusted, a reason for each suggestion is wanted, competition is rejected, wearables are welcome with consent.' },
  { id: 'wrapped', name: 'v8 Wrapped direction', used: 'The card-based, few-words experience: the journey story and the swipe deck.' },
]

/* ============================================================ Personas */

export type PersonaId = 'stretched' | 'parent' | 'tracker' | 'seeker' | 'switcher' | 'health'

export interface ReviewPersona {
  id: PersonaId
  name: string
  /** The audience type from persona set v5 (a key of TYPE_PROFILES). */
  audienceType: string
  /** The StateFlip area they arrive for. */
  needs: string
  /** What they bring to every walkthrough, one line. */
  lens: string
}

export const PERSONAS: ReviewPersona[] = [
  { id: 'stretched', name: 'The stretched professional', audienceType: 'Work-Life Balance', needs: 'Sleep and stress', lens: 'Ten minutes at night, no patience for setup, judges on the first session.' },
  { id: 'parent', name: 'The new parent', audienceType: 'Parental Status', needs: 'Sleep and calm', lens: 'Interrupted, one-handed, needs a session that can stop and resume.' },
  { id: 'tracker', name: 'The self-tracker', audienceType: 'Self-Monitoring', needs: 'Energy and focus', lens: 'Wants data from the wearable and asks how every number is calculated.' },
  { id: 'seeker', name: 'The spiritual seeker', audienceType: 'Spiritual Practices', needs: 'Meaning and calm', lens: 'Wants depth and reflection, put off by scores and charts.' },
  { id: 'switcher', name: 'The app switcher', audienceType: 'Brand Affinity', needs: 'Stress relief', lens: 'Came from a meditation app, compares price and the first five minutes.' },
  { id: 'health', name: 'Living with a health challenge', audienceType: 'Health Challenges', needs: 'Pain, sleep and mood', lens: 'Needs to trust the advice is safe and knows when to say “see someone”.' },
]

/* ============================================================ Rubric */

export type Dimension = 'need' | 'ease' | 'value' | 'trust' | 'retention'

/** The five rubric dimensions and their weights in a cell's score (ours). */
export const RUBRIC: { id: Dimension; label: string; question: string; weight: number }[] = [
  { id: 'need', label: 'Need fit', question: 'Does it answer what this persona came for?', weight: 0.35 },
  { id: 'ease', label: 'Low friction', question: 'Can they use it without effort? (5 = effortless)', weight: 0.15 },
  { id: 'value', label: 'Value', question: 'Does it move a StateFlip or make them feel better?', weight: 0.2 },
  { id: 'trust', label: 'Trust and safety', question: 'Is it honest, private and safe for a vulnerable person?', weight: 0.15 },
  { id: 'retention', label: 'Retention impact', question: 'Does it give a reason to come back tomorrow?', weight: 0.15 },
]

export type Score = 1 | 2 | 3 | 4 | 5
type FeatureRubric = Record<Exclude<Dimension, 'need'>, Score>

export interface ReviewedFeature {
  id: string
  name: string
  /** Where it lives in the app, in plain words. */
  where: string
  /** The funnel stage it serves. */
  metric: FunnelTargetId
  /** Round 2 scores, the same for every persona. */
  rubric: FeatureRubric
  /** Need fit per persona, in PERSONAS order (round 2). */
  need: Record<PersonaId, Score>
  /** Round 1 scores that round 2 changed, and why. */
  round1?: { rubric: Partial<FeatureRubric>; why: string }
}

const n = (stretched: Score, parent: Score, tracker: Score, seeker: Score, switcher: Score, health: Score): Record<PersonaId, Score> => ({ stretched, parent, tracker, seeker, switcher, health })

export const FEATURES: ReviewedFeature[] = [
  { id: 'brief', name: 'One-sentence brief', where: 'Create', metric: 'activation', rubric: { ease: 4, value: 5, trust: 3, retention: 3 }, need: n(5, 4, 3, 4, 5, 3), round1: { rubric: { trust: 4 }, why: 'Round 2 walked a person describing a crisis: free text reaches the session with no safety screen.' } },
  { id: 'onboarding', name: 'First-run onboarding', where: 'After the first sign-in', metric: 'activation', rubric: { ease: 2, value: 3, trust: 3, retention: 3 }, need: n(3, 2, 4, 3, 3, 4), round1: { rubric: { ease: 3 }, why: 'Round 2 counted the full v5 question set; the new parent and the switcher gave up before the first chapter.' } },
  { id: 'chapter', name: 'Chapter card and daily check-in', where: 'Create and Progress', metric: 'd7', rubric: { ease: 4, value: 4, trust: 4, retention: 4 }, need: n(4, 4, 5, 3, 4, 4) },
  { id: 'player', name: 'Simple player', where: 'Every session', metric: 'felt', rubric: { ease: 5, value: 4, trust: 4, retention: 3 }, need: n(5, 5, 4, 5, 4, 4) },
  { id: 'words', name: 'Progress in words', where: 'Progress', metric: 'd30', rubric: { ease: 4, value: 4, trust: 5, retention: 4 }, need: n(4, 4, 2, 5, 4, 4), round1: { rubric: { value: 3 }, why: 'Round 2 read it against the interviews: words from your own check-ins were the most trusted progress format.' } },
  { id: 'why', name: 'Why? on each suggestion', where: 'Chat and For you', metric: 'felt', rubric: { ease: 4, value: 4, trust: 5, retention: 3 }, need: n(4, 3, 5, 4, 4, 5) },
  { id: 'planner', name: 'Coach Planner', where: 'Progress → Plan', metric: 'd7', rubric: { ease: 2, value: 4, trust: 3, retention: 4 }, need: n(3, 1, 5, 2, 3, 3), round1: { rubric: { ease: 3 }, why: 'Round 2 applied the chapter time model: three StateFlips at once asks more minutes a day than the new parent has.' } },
  { id: 'sources', name: 'Data sources and wearable', where: 'Progress → Data sources', metric: 'd7', rubric: { ease: 3, value: 3, trust: 2, retention: 3 }, need: n(2, 1, 5, 1, 3, 4), round1: { rubric: { trust: 3 }, why: 'Round 2 checked consent: example readings appear before anything is connected, with no line on what is stored.' } },
  { id: 'story', name: '“Your journey” story', where: 'Progress → Journey', metric: 'd30', rubric: { ease: 4, value: 3, trust: 4, retention: 4 }, need: n(3, 3, 4, 3, 4, 3) },
  { id: 'deck', name: '“For you” swipe deck', where: 'Progress → Journey', metric: 'activation', rubric: { ease: 4, value: 4, trust: 3, retention: 3 }, need: n(4, 4, 3, 3, 5, 3), round1: { rubric: { retention: 4 }, why: 'Round 2 noted sign-in does not persist: the deck forgets every swipe on reload, so it cannot learn.' } },
  { id: 'journal', name: 'Journal', where: 'Progress', metric: 'd30', rubric: { ease: 3, value: 3, trust: 4, retention: 3 }, need: n(2, 2, 3, 5, 2, 4) },
  { id: 'library', name: 'Library and Discover', where: 'Discover', metric: 'activation', rubric: { ease: 4, value: 3, trust: 4, retention: 2 }, need: n(3, 3, 2, 4, 4, 3) },
  { id: 'share', name: 'Sharing a story', where: 'Journey and Player', metric: 'ellis', rubric: { ease: 4, value: 2, trust: 2, retention: 2 }, need: n(2, 2, 2, 3, 3, 1) },
  { id: 'coins', name: 'Coins and the free limit', where: 'Me, Invite', metric: 'plus', rubric: { ease: 3, value: 2, trust: 2, retention: 2 }, need: n(2, 1, 2, 1, 2, 1), round1: { rubric: { value: 3 }, why: 'Round 2 found no persona could say what coins buy; the buyer agents object on price, never on rewards.' } },
  { id: 'reminder', name: 'Calendar reminder', where: 'After a chapter', metric: 'd7', rubric: { ease: 4, value: 3, trust: 4, retention: 4 }, need: n(4, 3, 3, 3, 4, 3) },
]

/** A cell: the weighted rubric on a 0–100 scale, rounded to 5 (no false precision). */
export function cellScore(f: ReviewedFeature, p: PersonaId, round: 1 | 2 = 2): number {
  const r = round === 1 && f.round1 ? { ...f.rubric, ...f.round1.rubric } : f.rubric
  const s: Record<Dimension, number> = { need: f.need[p], ...r }
  const raw = RUBRIC.reduce((a, d) => a + d.weight * s[d.id], 0) * 20
  return Math.round(raw / 5) * 5
}

const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
const round5 = (x: number) => Math.round(x / 5) * 5

/** A feature's score across all personas. */
export const featureScore = (f: ReviewedFeature, round: 1 | 2 = 2) => round5(avg(PERSONAS.map((p) => cellScore(f, p.id, round))))

/** A persona's mean over every feature: how well the app serves them today. */
export const personaScore = (p: PersonaId) => round5(avg(FEATURES.map((f) => cellScore(f, p))))

export type Band = 'strong' | 'mixed' | 'weak'
export const band = (score: number): Band => (score >= 75 ? 'strong' : score >= 60 ? 'mixed' : 'weak')
export const BAND_LABEL: Record<Band, string> = { strong: 'Strong (75+)', mixed: 'Mixed (60–74)', weak: 'Weak (under 60)' }

/* ============================================================ Process and rounds */

export const PROCESS: { id: string; title: string; line: string }[] = [
  { id: 'inputs', title: 'Inputs', line: 'Ten models and research sources' },
  { id: 'walk', title: 'Persona walkthroughs', line: 'Six personas through each of the features' },
  { id: 'score', title: 'Scoring rubric', line: 'Need fit, friction, value, trust and safety, retention' },
  { id: 'synth', title: 'Synthesis', line: 'Patterns across personas, tied to funnel targets' },
  { id: 'iterate', title: 'Iterations', line: 'Round 1, then round 2 refinements' },
]

export interface Round {
  id: 1 | 2
  title: string
  how: string
  changes: string[]
}

export const ROUNDS: Round[] = [
  {
    id: 1,
    title: 'Round 1: first pass',
    how: 'Each persona walked every feature as built on staging (design v8), scored on the rubric from the screen alone.',
    changes: ['Baseline scores for every feature and persona', 'First list of needed features, mostly interface fixes'],
  },
  {
    id: 2,
    title: 'Round 2: refinements',
    how: 'The same walkthroughs re-run against the models: the chapter time model, the readiness model’s real-world facts, the therapeutic funnel, the buyer objections and the interviews.',
    changes: [
      'Safety moved to the top: free text and the health persona exposed no safety screen or crisis route',
      'Onboarding and the Coach Planner lost points on friction once minutes a day were counted',
      'Persistence became a Must: the deck, story and check-ins forget everything on reload',
      'Progress in words gained value, coins lost it; sharing and coins moved to remove or simplify',
      'Every recommendation was tied to one funnel target with an assumed uplift range',
    ],
  },
]

export const LIMITS: string[] = [
  'Simulated, not real users: personas are generated and every score is our judgement.',
  'Three real interviews are the only human input, and they likely tested an older build.',
  'Uplifts are assumptions in percentage points, to be replaced by measured results in the pilot.',
  'Effort ranges are estimates before the backend plan is reconciled.',
]

/* ============================================================ Recommendations */

export type Priority = 'Must' | 'Should' | 'Could'
export type Kind = 'build' | 'improve' | 'remove'
export const KIND_LABEL: Record<Kind, string> = { improve: 'Improve existing', build: 'Build new', remove: 'Remove / simplify' }

export interface Recommendation {
  id: string
  title: string
  kind: Kind
  priority: Priority
  /** The existing feature it changes, if any. */
  feature?: string
  problem: string
  /** Why we believe it: personas and model signals. */
  personas: PersonaId[]
  signals: { model: ModelId; signal: string }[]
  /** The funnel target it should move, and the assumed uplift in points. */
  metric: FunnelTargetId
  uplift: [number, number]
  /** Effort in weeks of one team, as a range. */
  effort: [number, number]
  backend: boolean
  dependency: string
}

export const RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'safety', title: 'Safety screen and crisis route', kind: 'build', priority: 'Must',
    problem: 'A person in crisis can type it into the brief and get a relaxation session; nothing says when to see someone.',
    personas: ['health', 'parent', 'stretched'],
    signals: [{ model: 'readiness', signal: 'Safety pieces live: none of five' }, { model: 'therapeutic', signal: 'No exit for states a session should not treat' }],
    metric: 'felt', uplift: [1, 3], effort: [3, 5], backend: true, dependency: 'Backend: screen the brief before generation, log the route; clinical review of the wording',
  },
  {
    id: 'persist', title: 'Accounts that keep history', kind: 'build', priority: 'Must',
    problem: 'Sign-in does not persist, so check-ins, the journey story and every swipe are lost on reload.',
    personas: ['tracker', 'stretched', 'switcher', 'parent'],
    signals: [{ model: 'judge', signal: 'The Judge needs outcome history to choose the next chapter' }, { model: 'journey', signal: 'Day 2 starts from zero' }],
    metric: 'd7', uplift: [2, 4], effort: [2, 4], backend: true, dependency: 'Backend: accounts, sessions, check-in store',
  },
  {
    id: 'generate', title: 'Real first chapter, with an honest wait', kind: 'build', priority: 'Must',
    problem: 'The first session is a sample; a real one takes time to make, and nothing covers the wait.',
    personas: ['stretched', 'switcher', 'parent'],
    signals: [{ model: 'readiness', signal: 'Sessions generated: none yet' }, { model: 'funnel', signal: 'Activation is the first target and the first drop' }],
    metric: 'activation', uplift: [3, 6], effort: [4, 8], backend: true, dependency: 'Backend: generation pipeline and suppliers; a ready-made first chapter as fallback',
  },
  {
    id: 'onboarding', title: 'Onboarding in three questions', kind: 'improve', priority: 'Must', feature: 'onboarding',
    problem: 'The full question set comes before any value; the busiest personas leave before the first chapter.',
    personas: ['parent', 'switcher', 'stretched'],
    signals: [{ model: 'personas', signal: 'The placement rule needs only three answers per audience type' }, { model: 'journey', signal: 'Drop before the first session' }],
    metric: 'activation', uplift: [2, 5], effort: [1, 2], backend: false, dependency: 'None: ask the rest later, one question per check-in',
  },
  {
    id: 'scale', title: 'Validated check-in scale', kind: 'build', priority: 'Should',
    problem: '“How do you feel?” is not a measure, so “feels better” cannot be shown to a buyer or a clinician.',
    personas: ['tracker', 'health', 'switcher'],
    signals: [{ model: 'readiness', signal: 'Validated scales live: none' }, { model: 'buyers', signal: 'Trust objection from employer buyers' }],
    metric: 'felt', uplift: [1, 3], effort: [2, 3], backend: true, dependency: 'Backend: store scores per chapter; licence check for the scale',
  },
  {
    id: 'why', title: 'The Judge’s reason on every card', kind: 'improve', priority: 'Should', feature: 'why',
    problem: 'The swipe deck shows a power figure without saying why this chapter is next.',
    personas: ['tracker', 'health', 'seeker'],
    signals: [{ model: 'interviews', signal: 'All three asked why a change is suggested' }, { model: 'judge', signal: 'The causal network already holds the reason' }],
    metric: 'felt', uplift: [1, 2], effort: [1, 2], backend: false, dependency: 'None for the text; live reasons need the Judge on the backend',
  },
  {
    id: 'planner', title: 'Start the planner with one StateFlip', kind: 'improve', priority: 'Should', feature: 'planner',
    problem: 'Three plans at once asks more minutes than a new parent has; it looks like homework.',
    personas: ['parent', 'seeker', 'stretched'],
    signals: [{ model: 'akp3', signal: 'Chapter time model: minutes a day decide days to a flip' }, { model: 'buyers', signal: 'Time objection' }],
    metric: 'd7', uplift: [1, 3], effort: [1, 2], backend: false, dependency: 'None: unlock a second StateFlip after the third chapter',
  },
  {
    id: 'nudge', title: 'A gentle reminder at the chosen time', kind: 'build', priority: 'Should',
    problem: 'Coming back depends on a calendar file; nothing reaches the person on day 2.',
    personas: ['stretched', 'switcher', 'parent'],
    signals: [{ model: 'funnel', signal: 'Back after a week is the stage furthest from target' }, { model: 'journey', signal: 'No touchpoint after the first session' }],
    metric: 'd7', uplift: [2, 4], effort: [2, 3], backend: true, dependency: 'Backend: notifications and a schedule per person',
  },
  {
    id: 'consent', title: 'Consent first in Data sources', kind: 'improve', priority: 'Should', feature: 'sources',
    problem: 'Example readings show before anything is connected, with no line on what is stored.',
    personas: ['tracker', 'health'],
    signals: [{ model: 'interviews', signal: 'Wearables wanted, with consent' }, { model: 'readiness', signal: 'No supplier connected' }],
    metric: 'd7', uplift: [0, 1], effort: [1, 1], backend: false, dependency: 'None for the screen; real connections need the backend',
  },
  {
    id: 'paywall', title: 'A clear Plus offer at the free limit', kind: 'build', priority: 'Could',
    problem: 'There is no way to pay; the limit only says stop.',
    personas: ['switcher', 'stretched'],
    signals: [{ model: 'buyers', signal: 'Price is the top objection after trust' }, { model: 'funnel', signal: 'Plus at the limit has no measured rate' }],
    metric: 'plus', uplift: [2, 5], effort: [2, 4], backend: true, dependency: 'Backend: payments and entitlements',
  },
  {
    id: 'recap', title: 'A monthly recap in the Wrapped style', kind: 'build', priority: 'Could',
    problem: 'The journey story is always the same; a recap gives a reason to return after a month.',
    personas: ['switcher', 'tracker', 'stretched'],
    signals: [{ model: 'wrapped', signal: 'Story cards are the agreed direction' }, { model: 'interviews', signal: 'A report every few weeks, not a score every day' }],
    metric: 'd30', uplift: [1, 2], effort: [2, 3], backend: true, dependency: 'Backend: a month of history (needs accounts)',
  },
  {
    id: 'coins', title: 'Remove coins', kind: 'remove', priority: 'Should', feature: 'coins',
    problem: 'No persona can say what coins buy; they compete with the one price that matters.',
    personas: ['switcher', 'health', 'seeker'],
    signals: [{ model: 'buyers', signal: 'Objections are price and trust, never rewards' }, { model: 'interviews', signal: 'Competition and points rejected' }],
    metric: 'plus', uplift: [0, 1], effort: [1, 1], backend: false, dependency: 'None',
  },
  {
    id: 'share', title: 'Share only from the recap, with a privacy line', kind: 'remove', priority: 'Could', feature: 'share',
    problem: 'Share sits on every card; wellness is private and nobody had a reason to share daily.',
    personas: ['health', 'seeker', 'parent'],
    signals: [{ model: 'interviews', signal: 'Sharing needs clear privacy and a reason' }, { model: 'therapeutic', signal: 'No effect on feeling better' }],
    metric: 'ellis', uplift: [0, 1], effort: [1, 1], backend: false, dependency: 'None',
  },
  {
    id: 'progress', title: 'One progress surface', kind: 'remove', priority: 'Could', feature: 'story',
    problem: 'Progress in words, analytics, the story and the journal tell the same story four ways.',
    personas: ['seeker', 'parent', 'stretched'],
    signals: [{ model: 'interviews', signal: 'Detail on demand, not on the first screen' }, { model: 'wrapped', signal: 'Fewer words, one card at a time' }],
    metric: 'd30', uplift: [0, 2], effort: [1, 2], backend: false, dependency: 'None: words first, details behind More',
  },
]

export const PRIORITY_ORDER: Priority[] = ['Must', 'Should', 'Could']

export const sortedRecommendations = (kinds: Kind[] = ['build', 'improve', 'remove']) =>
  RECOMMENDATIONS.filter((r) => kinds.includes(r.kind)).sort((a, b) => PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority))

export const targetOf = (m: FunnelTargetId) => FUNNEL_TARGETS[m]

export const METRIC_LABEL: Record<FunnelTargetId, string> = {
  activation: 'Hears a session on the first visit',
  felt: 'Feels better after a session',
  plus: 'Chooses Plus at the limit',
  d7: 'Back after a week',
  d30: 'Still using after a month',
  ellis: '“Very disappointed” without it',
}
