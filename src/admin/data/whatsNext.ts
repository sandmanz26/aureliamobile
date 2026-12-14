// What's next (December 2026): an internal research synthesis, a competitor
// scan and the prioritised features that follow from both, with draft scripts
// built from the AI brain. Admin → Overview → What's next (staging only,
// RELEASES.whatsNext). The full report with citations is
// docs/research/whats-next-2026-12.md.
//
// Internal figures are read from their own models (readiness, simulation
// quality, the feature review, StateFlips, the sleep chapter plan), never
// typed in. Competitor facts are from public listings and press, dated
// December 2026. Every script is built deterministically from the wellness
// simulator (AKP 3.0 picks, the chapter time model, wellnessSimMedia) and then
// worded by hand on top of those picks: a draft, not generated content.

import { readiness } from './brainReadiness'
import { simulationQuality } from './simulationQuality'
import { RECOMMENDATIONS, PERSONAS, type PersonaId } from './featureReview'
import { METRIC_LABEL as GOAL_LABEL, targetOf as goalTarget, type FeatureLoop, type MetricId } from './productGoals'
import { stateFlips } from './stateFlips'
import { sleepChapterPlan } from './sleepChapterPlan'
import { DEFAULT_CRITERIA, simulate, type Criteria, type Goal, type SimResult } from './wellnessSim'
import { simulateMedia, type ChapterMedia, type MediaSim } from './wellnessSimMedia'
import { CURATED_FLIP_IDS, PLANNED_FLIP_IDS, REPLAN_RULES } from './chapters'

export { PERSONAS, type PersonaId }

/* =================================================== Internal findings */

export interface Finding {
  id: string
  title: string
  value: string
  line: string
  source: string
}

/** Words on the main v8 and v9 screens at 402px, measured in the browser (design v9 research). */
export const V9_WORDS = { before: 678, after: 433 } as const

export function internalFindings(): Finding[] {
  const r = readiness()
  const q = simulationQuality()
  const flips = stateFlips().length
  const planned = sleepChapterPlan().length
  const weakest = q.weakest.map((t) => `${t.type} ${t.satisfaction}`).join(', ')
  const progress = q.criteria.find((c) => c.id === 'progress')!.mean
  const cont = q.criteria.find((c) => c.id === 'continue')!.mean
  const top = [...q.levers].sort((a, b) => b.gain - a.gain)[0]
  const must = RECOMMENDATIONS.filter((x) => x.priority === 'Must' && x.kind !== 'remove').map((x) => x.title.toLowerCase())
  return [
    { id: 'readiness', title: 'The thinking is ahead of the product', value: `${r.thinking} / ${r.real}`, line: `Model thinking readiness is ${r.thinking} of 100; production readiness is ${r.real}. Everything that moves the real score needs a backend, a generated session or a real person.`, source: 'Brain readiness' },
    { id: 'quality', title: 'Simulated users are lukewarm, not lost', value: `${q.score}`, line: `Simulation quality is ${q.score} of 100: ${q.satisfied}% of agents satisfied, ${q.unsatisfied}% not. Progress (${progress}) and wanting to continue (${cont}) are the weakest criteria for almost every persona type.`, source: 'Simulation quality' },
    { id: 'weakest', title: 'Three persona types do not find their StateFlip', value: `${q.weakest.length}`, line: `Weakest types: ${weakest}. Each one fails on fit: ${q.matching.fallback} of ${q.agents} agents still fall back to their area’s most common StateFlip. The biggest lever is “${lower(top.title)}” (+${top.gain}).`, source: 'Simulation quality' },
    { id: 'review', title: 'The feature review asks for a real first session', value: `${must.length} musts`, line: `Must-haves: ${must.join('; ')}. The busiest personas leave before the first chapter.`, source: 'Feature review' },
    { id: 'coverage', title: `${PLANNED_FLIP_IDS.length} StateFlips have a chapter plan`, value: `${PLANNED_FLIP_IDS.length} / ${flips}`, line: `${CURATED_FLIP_IDS.length} priority StateFlips have hand-curated plans (including sleep’s ${planned}-chapter template) and ${PLANNED_FLIP_IDS.length - CURATED_FLIP_IDS.length} have deterministic safety-filtered model-composed drafts awaiting wellness review.`, source: 'AKP 3.0 and the chapter model' },
    { id: 'simple', title: 'Simpler screens are already drawn', value: `${V9_WORDS.before} → ${V9_WORDS.after}`, line: 'Design v9 cut the words on the main screens by about a third, onboarding to three questions, and removed coins and most share buttons. It waits for sign-off.', source: 'Design v9' },
    { id: 'asks', title: 'The business owner’s open asks point the same way', value: '4 open', line: 'Proactive chat from Data sources, a Wrapped-style story, simpler copy and every version tied to its metric targets. Proactive chat and Wrapped exist as mock-ups only.', source: 'Business owner requests' },
  ]
}

/* ============================================================ Competitors */

export type CompetitorKind = 'library' | 'adaptive-audio' | 'sleep-wearable' | 'tracker' | 'ai-assistant' | 'ai-native'
export const KIND_LABEL: Record<CompetitorKind, string> = {
  library: 'Meditation library',
  'adaptive-audio': 'Adaptive audio',
  'sleep-wearable': 'Sleep and wearable',
  tracker: 'Mood and symptom tracker',
  'ai-assistant': 'General AI assistant',
  'ai-native': 'AI-made sessions',
}

export interface Source { label: string; url: string }

export interface Competitor {
  id: string
  name: string
  kind: CompetitorKind
  features: string[]
  personalisation: string
  pricing: string
  praise: string
  complaints: string
  borrow: string
  win: string
  sources: Source[]
}

export const COMPETITORS: Competitor[] = [
  {
    id: 'calm', name: 'Calm', kind: 'library',
    features: ['Sleep Stories with known voices', 'Daily Calm', 'Music and soundscapes', 'Courses'],
    personalisation: 'Recommendations from usage and a goal chosen at sign-up; content itself is the same for everyone.',
    pricing: 'About $69.99 a year (up to $79.99 by region), 7-day trial.',
    praise: 'Production quality, Sleep Stories, voices people trust.',
    complaints: 'Content feels repetitive after a while and “not as personalised as the ads”; renewals with no warning, hard to cancel.',
    borrow: 'A recognisable sleep ritual and narrator voice; a renewal reminder before charging.',
    win: 'A session made for one person’s state tonight, not a library to search.',
    sources: [{ label: 'Calm reviews, Trustpilot', url: 'https://www.trustpilot.com/review/www.calm.com' }, { label: 'Annual plan comparison, Breethe', url: 'https://breethe.com/sleep-and-meditation-app-guide/compare-evaluate/which-meditation-app-has-the-best-annual-plan-a-deep-dive-into-breethe-calm-headspace-and-insight-timer' }],
  },
  {
    id: 'headspace', name: 'Headspace', kind: 'library',
    features: ['Guided courses', 'Ebb, an AI companion', 'Sleepcasts', 'Therapy and coaching (some markets)'],
    personalisation: 'Ebb suggests sessions from mood and available time; the sessions are pre-recorded.',
    pricing: 'About $69.99 a year ($79.99 on the web in places), $12.99 a month.',
    praise: 'Teaches the basics well; friendly design; Ebb feels supportive.',
    complaints: 'Programs “very repetitive”; auto-renewal and refund complaints; app start-up glitches.',
    borrow: 'A conversational companion that routes to content; a clear beginner path.',
    win: 'The companion makes the content, instead of pointing to a fixed catalogue.',
    sources: [{ label: 'Headspace reviews, Trustpilot', url: 'https://uk.trustpilot.com/review/headspace.com?page=4' }, { label: 'Headspace review 2026', url: 'https://aisotools.com/blog/headspace-review-2026' }],
  },
  {
    id: 'insight', name: 'Insight Timer', kind: 'library',
    features: ['Very large free library', 'Teachers and live events', 'Timer', 'Courses (MemberPlus)'],
    personalisation: 'Community-driven discovery and filters; little or no AI.',
    pricing: 'Free; MemberPlus about $59.99 a year or $9.99 a month.',
    praise: 'Generous free tier, variety, simple timer.',
    complaints: 'Quality varies by teacher; hard to know where to start.',
    borrow: 'A free tier that is genuinely useful; plain, quiet UI and short copy.',
    win: 'One right next step instead of thousands of choices.',
    sources: [{ label: 'Insight Timer pricing', url: 'https://www.thepricer.org/how-much-does-calm-app-cost/' }, { label: 'Best meditation apps 2026, tested', url: 'https://declutterthemind.com/blog/best-meditation-apps' }],
  },
  {
    id: 'endel', name: 'Endel', kind: 'adaptive-audio',
    features: ['Generative soundscapes for focus, sleep and relax', 'Adapts to time, weather, heart rate', 'Background mode'],
    personalisation: 'Real-time adaptive sound from context signals; no words, no guidance.',
    pricing: 'About $99.99–$119.99 a year or $19.99 a month in the US; a limited free edition.',
    praise: 'Works as background focus or sleep sound; no voice to annoy.',
    complaints: 'Expensive for “background music”; hard to tell what the personalisation changes.',
    borrow: 'Adaptive music beds driven by signals; a strong background mode.',
    win: 'Sound plus guidance plus a measured state change, with a reason shown.',
    sources: [{ label: 'Endel, App Store', url: 'https://apps.apple.com/app/1346247457' }],
  },
  {
    id: 'balance', name: 'Balance', kind: 'library',
    features: ['Daily plan that adapts from answers', 'Sleep and meditation singles', 'Skill-based plans'],
    personalisation: 'A question each day reshapes the next session; closest to adaptive guidance among the libraries.',
    pricing: 'First year free (offer); then about $69.99 a year or $11.99 a month.',
    praise: 'Feels personal; daily check-in question; a free year lowers the bar.',
    complaints: 'Pre-recorded underneath, so the variation runs out; price after the free year.',
    borrow: 'One question that visibly changes the next session.',
    win: 'Each chapter is new, so adaptation does not run out of recordings.',
    sources: [{ label: 'Balance, App Store', url: 'https://apps.apple.com/app/id1361356590' }],
  },
  {
    id: 'rise', name: 'Rise Science', kind: 'sleep-wearable',
    features: ['Sleep debt', 'Energy schedule from circadian rhythm', 'Habit reminders', 'AI sleep coaching (add-on)'],
    personalisation: 'A circadian model from phone and wearable data drives timed nudges.',
    pricing: 'Membership, with periodic lifetime offers; AI coaching billed as an add-on.',
    praise: 'Sleep debt is a number people understand; reminders at the right time.',
    complaints: 'Mostly data and reminders; little to do in the moment when sleep will not come.',
    borrow: 'One understandable number and timed reminders that follow the person’s day.',
    win: 'The thing to play tonight, not only the number.',
    sources: [{ label: 'RISE pricing and subscriptions', url: 'https://help.risescience.com/hc/en-us/articles/4405177615639-RISE-pricing-and-subscriptions' }],
  },
  {
    id: 'oura', name: 'Oura', kind: 'sleep-wearable',
    features: ['Ring with sleep, readiness and stress', 'Oura Advisor (AI)', 'Trends'],
    personalisation: 'Readiness and sleep scores from the ring; Advisor answers questions about them.',
    pricing: 'Ring bought separately; membership about $5.99 a month or $69.99 a year, Advisor included.',
    praise: 'Accurate sleep data, a morning score.',
    complaints: 'A score without a next step; membership on top of the hardware.',
    borrow: 'A morning summary that reads the night in one line.',
    win: 'Turn the reading into a session, and show whether it helped.',
    sources: [{ label: 'Oura Advisor, Wareable', url: 'https://www.wareable.com/news/oura-advisor-puts-ai-coaching-on-hand' }, { label: 'Oura vs Whoop 2026', url: 'https://www.sensai.fit/blog/oura-vs-whoop-2026' }],
  },
  {
    id: 'whoop', name: 'Whoop', kind: 'sleep-wearable',
    features: ['Strap with strain, recovery and sleep', 'Whoop Coach (AI)', 'Journal of behaviours'],
    personalisation: 'Recovery from heart-rate variability; Coach and a behaviour journal correlate habits with outcomes.',
    pricing: 'Membership only, about $199–$359 a year by tier; Coach included.',
    praise: 'Recovery score and the behaviour journal’s correlations.',
    complaints: 'Price; anxiety about scores; data without a calming practice.',
    borrow: 'The journal’s “what helped” correlation, stated plainly.',
    win: 'A gentle state change, not a performance score.',
    sources: [{ label: 'Whoop pricing 2026', url: 'https://trackervs-566.pages.dev/pricing/whoop-pricing/' }, { label: 'Whoop adds clinicians, The Next Web', url: 'https://thenextweb.com/news/whoop-doctors-fitbit-air-google-health-ai' }],
  },
  {
    id: 'bearable', name: 'Bearable', kind: 'tracker',
    features: ['Mood, symptom and habit tracking', 'Correlations (Impacts)', 'CSV export'],
    personalisation: 'Correlations computed from what the person logs.',
    pricing: 'Mostly free; premium about $34.99 a year or $6.99 a month.',
    praise: 'Fair pricing, privacy principles, honest correlations.',
    complaints: 'Logging is work; insight only after weeks of data.',
    borrow: 'Plain-language “this seems to help you” with the evidence behind it.',
    win: 'Insight arrives with something to do about it.',
    sources: [{ label: 'Bearable pricing and principles', url: 'https://bearable.app/pricing' }],
  },
  {
    id: 'howwefeel', name: 'How We Feel', kind: 'tracker',
    features: ['Emotion check-in on a colour grid', 'One-minute strategies', 'Weekly AI review', 'Share with friends'],
    personalisation: 'Patterns from check-ins; a weekly review.',
    pricing: 'Free; a non-profit funded by donations.',
    praise: 'Naming emotions is easy and beautiful; free; science-based.',
    complaints: 'Strategies are short and generic; little follow-through.',
    borrow: 'A check-in that is quick and helps name the feeling.',
    win: 'The check-in changes the next chapter, so it feels worth doing.',
    sources: [{ label: 'How We Feel, App Store', url: 'https://apps.apple.com/us/app/id1562706384' }],
  },
  {
    id: 'chatgpt', name: 'ChatGPT Health', kind: 'ai-assistant',
    features: ['Health space in ChatGPT', 'Connects Apple Health and some US medical records', 'Answers in context of the person’s data'],
    personalisation: 'Conversation grounded in connected records and wellness data, with permission per source.',
    pricing: 'Inside ChatGPT, including the free tier in the US.',
    praise: 'Plain answers, very simple UI, data in one place.',
    complaints: 'Not a care product; trust and privacy worries; not available everywhere at launch.',
    borrow: 'Consent per source, said in one line; one input box as the whole UI.',
    win: 'It explains; Aurelia makes something to listen to and follows up.',
    sources: [{ label: 'Introducing ChatGPT Health, OpenAI', url: 'https://openai.com/index/introducing-chatgpt-health/' }, { label: 'Launch coverage, Fierce Healthcare', url: 'https://fiercehealthcare.com/ai-and-machine-learning/openai-launches-chatgpt-health-connect-data-health-apps-medical-records' }],
  },
  {
    id: 'newcomers', name: 'AI-made meditation apps', kind: 'ai-native',
    features: ['A session written and voiced from a typed mood', 'Voice and music choice', 'Small libraries of past sessions'],
    personalisation: 'A new script per request from a prompt (examples: Waves, Kalma, MySerenify).',
    pricing: 'Mostly low-priced subscriptions or free betas.',
    praise: 'Feels made for me; novelty.',
    complaints: 'No plan, no progress, no safety screen; quality varies session to session.',
    borrow: 'Speed from sentence to audio.',
    win: 'A reviewed knowledge base, a plan over chapters and a measured StateFlip.',
    sources: [{ label: 'Waves, Product Hunt', url: 'https://www.producthunt.com/posts/waves-personalized-meditation' }, { label: 'Kalma, Product Hunt', url: 'https://www.producthunt.com/products/kalma/launches' }, { label: 'MySerenify, Devpost', url: 'https://devpost.com/software/ai-meditation-practice' }],
  },
]

/* ======================================================= Parity matrix */

export type Level = 0 | 1 | 2
export const LEVEL_LABEL: Record<Level, string> = { 0: 'None', 1: 'Partial', 2: 'Strong' }

export interface Capability { id: string; label: string }
export const CAPABILITIES: Capability[] = [
  { id: 'made', label: 'Session made for the person' },
  { id: 'plan', label: 'Multi-step plan' },
  { id: 'adapt', label: 'Adapts after a check-in' },
  { id: 'wearable', label: 'Uses wearable data' },
  { id: 'proactive', label: 'Speaks first' },
  { id: 'measure', label: 'Shows change in state' },
  { id: 'safety', label: 'Safety route' },
  { id: 'simple', label: 'Simple first minute' },
]

/** Aurelia is scored on what is designed and on staging, not on what is live. */
export const AURELIA_ID = 'aurelia'
export const PARITY: Record<string, Record<string, Level>> = {
  aurelia: { made: 2, plan: 2, adapt: 1, wearable: 1, proactive: 1, measure: 1, safety: 0, simple: 1 },
  calm: { made: 0, plan: 1, adapt: 0, wearable: 0, proactive: 0, measure: 0, safety: 1, simple: 2 },
  headspace: { made: 0, plan: 1, adapt: 1, wearable: 0, proactive: 1, measure: 0, safety: 2, simple: 2 },
  insight: { made: 0, plan: 1, adapt: 0, wearable: 0, proactive: 0, measure: 0, safety: 0, simple: 1 },
  endel: { made: 1, plan: 0, adapt: 1, wearable: 2, proactive: 0, measure: 0, safety: 0, simple: 2 },
  balance: { made: 0, plan: 2, adapt: 2, wearable: 0, proactive: 0, measure: 0, safety: 0, simple: 2 },
  rise: { made: 0, plan: 1, adapt: 1, wearable: 2, proactive: 2, measure: 2, safety: 0, simple: 1 },
  oura: { made: 0, plan: 0, adapt: 1, wearable: 2, proactive: 1, measure: 2, safety: 0, simple: 1 },
  whoop: { made: 0, plan: 1, adapt: 1, wearable: 2, proactive: 1, measure: 2, safety: 1, simple: 0 },
  bearable: { made: 0, plan: 0, adapt: 0, wearable: 1, proactive: 0, measure: 2, safety: 0, simple: 0 },
  howwefeel: { made: 0, plan: 0, adapt: 0, wearable: 1, proactive: 0, measure: 1, safety: 1, simple: 2 },
  chatgpt: { made: 1, plan: 0, adapt: 1, wearable: 2, proactive: 0, measure: 0, safety: 1, simple: 2 },
  newcomers: { made: 2, plan: 0, adapt: 0, wearable: 0, proactive: 0, measure: 0, safety: 0, simple: 2 },
}

/** Rows of the matrix: Aurelia first, then every competitor. */
export const MATRIX_ROWS: { id: string; name: string }[] = [{ id: AURELIA_ID, name: 'Aurelia' }, ...COMPETITORS.map((c) => ({ id: c.id, name: c.name }))]

/** How many competitors are strong at a capability. */
export const strongCount = (cap: string) => COMPETITORS.filter((c) => PARITY[c.id][cap] === 2).length

export interface Whitespace { id: string; title: string; line: string; capabilities: string[] }
export const WHITESPACE: Whitespace[] = [
  { id: 'made-plan', title: 'Made for you, and a plan', line: 'The libraries plan but do not make; the AI newcomers make but do not plan. Nobody makes each step of a plan for one person.', capabilities: ['made', 'plan'] },
  { id: 'reading-to-session', title: 'From a reading to a session', line: 'Wearables read the night and stop at a score. None turns the reading into something to play tonight and checks whether it helped.', capabilities: ['wearable', 'proactive', 'measure'] },
  { id: 'checkin-steers', title: 'A check-in that steers', line: 'Trackers ask how you feel and keep it. Only Balance changes the next session, from recordings that run out.', capabilities: ['adapt', 'measure'] },
  { id: 'safe-ai', title: 'Safe AI-made content', line: 'AI-made sessions ship with no screen and no route to care. A visible safety route is a trust advantage, not a cost.', capabilities: ['safety', 'made'] },
]

/* ============================================================ Features */

export type Horizon = 'Now' | 'Next' | 'Later'
export const HORIZONS: Horizon[] = ['Now', 'Next', 'Later']

export interface NextFeature {
  id: string
  horizon: Horizon
  title: string
  oneLine: string
  problem: string
  evidence: { internal: string[]; competitor: string[] }
  personas: PersonaId[]
  stories: string[]
  flow: string[]
  screens: { name: string; what: string }[]
  acceptance: string[]
  /** The primary goal it moves (productGoals.ts); `loop.metrics[0]`. */
  metric: MetricId
  /** Assumed uplift on the metric, in points. */
  uplift: [number, number]
  /** The simulation-quality criterion or lever it raises. */
  qualityLever: string
  backend: boolean
  dependency: string
  /** Weeks of one team, as a range. */
  effort: [number, number]
  risks: string[]
  competitors: string
  /** The feature → value → iterate loop (U249): metrics, done when, measurement, status, next either way. */
  loop: FeatureLoop
}

export const NEXT_FEATURES: NextFeature[] = [
  {
    id: 'first-chapter', horizon: 'Now', title: 'A real first chapter in three minutes',
    oneLine: 'Three questions, then a three-minute chapter made for the person, with an honest wait.',
    problem: 'The first session is a sample and the full question set comes first. The busiest people leave before hearing anything made for them.',
    evidence: {
      internal: ['Feature review: real first chapter and three-question onboarding are both Must', 'Chapter model: chapter 1 is already 3 minutes', 'Production readiness: no session generated yet'],
      competitor: ['AI newcomers win on speed from sentence to audio', 'Insight Timer and ChatGPT Health win on a simple first minute'],
    },
    personas: ['stretched', 'switcher', 'parent'],
    stories: ['As a stretched professional, I want something made for tonight within a minute of opening the app, so I judge it on the session, not the setup.', 'As an app switcher, I want to hear the difference from my old app in the first three minutes.'],
    flow: ['Welcome with one input: “How are you, in a sentence?”', 'Two taps: how strong it feels, minutes tonight', 'Wait screen names the practice, voice and music being made (10–40 s)', 'Chapter 1 plays (3 min)', 'One-tap check-in: worse, same, better', 'Offer: tomorrow’s chapter and a reminder time'],
    screens: [{ name: 'Welcome', what: 'One sentence field, nine words of copy, no account.' }, { name: 'Making your chapter', what: 'Three lines that fill in as the practice, voice and music are chosen; a ready-made chapter if it takes over 40 seconds.' }, { name: 'Player', what: 'Cover, title, one play button; check-in at the end.' }],
    acceptance: ['From first open to audio playing in under 90 seconds at the median', 'No more than three questions before the first chapter', 'If generation fails or exceeds 40 seconds, a ready-made chapter for the same goal plays and says so', 'The check-in result is stored and changes chapter 2'],
    metric: 'activation', uplift: [3, 6], qualityLever: 'Effort and fit', backend: true,
    dependency: 'Backend: generation pipeline, voice and music suppliers; accounts to keep the result', effort: [4, 8],
    risks: ['Generation latency and cost per first chapter', 'A weak first script loses the person for good'],
    competitors: 'Calm and Headspace open on a library; the AI newcomers make a session but with no plan behind it.',
    loop: {
      metrics: ['activation', 'completion', 'cost-flip'], status: 'not-met',
      doneWhen: 'Activation reaches 70% in the pilot, and the median time from first open to audio is under 90 seconds',
      measureNow: 'Buyer agent run against a v9-style first minute (activation); no lever in the persona simulation',
      measureLater: 'Pilot: share of sign-ups who hear chapter 1 on day 0, and the time to first audio',
      ifMet: 'Keep the three questions; test a two-minute chapter 1 and streaming the first minute while the rest renders',
      ifNotMet: 'Find the step where people drop; serve the ready-made first chapter by default and test the wait screen’s copy',
    },
  },
  {
    id: 'safety', horizon: 'Now', title: 'Safety screen and a route to care',
    oneLine: 'Screen every brief and check-in, and say plainly when to see someone.',
    problem: 'A person in crisis can type it into the brief and get a relaxation session. No safety piece is live.',
    evidence: {
      internal: ['Readiness: safety pieces live, none of five', 'Simulation quality: the contraindication list is a named lever', 'Feature review: Must'],
      competitor: ['Headspace links to care; AI-made newcomers have no screen', 'ChatGPT Health states it does not replace a doctor'],
    },
    personas: ['health', 'parent', 'stretched'],
    stories: ['As someone living with a health challenge, I want to know the session is safe for me and when I should see someone instead.'],
    flow: ['The brief is screened before generation', 'Crisis language: no session; a calm screen with local helplines and a “talk to someone” route', 'A contraindication (pregnancy, asthma, epilepsy…): the session drops the affected practices and says why', 'Every route is logged without the text'],
    screens: [{ name: 'Support now', what: 'One sentence, helplines for the country, a button to call, a way back.' }, { name: 'Adjusted for you', what: 'A line on the player: what was left out and why.' }],
    acceptance: ['Every brief and check-in passes the screen before any generation', 'A reviewed contraindication list is applied to AKP picks', 'Crisis wording reviewed by a clinician before launch', 'No session is generated for a crisis brief'],
    metric: 'safety-misses', uplift: [1, 3], qualityLever: 'Safety (contraindication list)', backend: true,
    dependency: 'Backend: screening before generation, route logging; clinical review of wording', effort: [3, 5],
    risks: ['False positives that block ordinary sadness', 'Helplines differ by country'],
    competitors: 'Libraries carry disclaimers; none of the AI-made session apps screens the input.',
    loop: {
      metrics: ['safety-misses', 'safety-pieces', 'felt'], status: 'not-met', simLevers: ['safetyList'],
      doneWhen: 'Zero safety misses in the reviewer’s audit, and all five safety pieces live before strangers are invited',
      measureNow: 'Persona simulation with the contraindication list switched on (safety criterion, simulation quality)',
      measureLater: 'Pilot: screen logs plus a clinician’s audit of 10% of sessions',
      ifMet: 'Extend the list with each new StateFlip area; audit false positives that block ordinary sadness',
      ifNotMet: 'Stop the gate; fix the screen, re-review the wording with the clinical lead, re-audit before inviting more people',
    },
  },
  {
    id: 'match', horizon: 'Now', title: 'A StateFlip for every brief, with chapter plans beyond sleep',
    oneLine: 'Match every audience cluster to its own StateFlip and write reviewed plans for stress, anxiety and low mood.',
    problem: 'Almost a third of simulated people get their area’s default StateFlip, and only sleep has a reviewed chapter plan. Fit is the weakest score of the weakest persona types.',
    evidence: {
      internal: ['Simulation quality: matching every cluster is the biggest single lever', 'Weakest types all fail on fit', 'Chapter plan exists for sleep only'],
      competitor: ['Balance adapts the plan but from recordings; nobody plans per state'],
    },
    personas: ['seeker', 'health', 'tracker'],
    stories: ['As a spiritual seeker, I want the plan to be about what I said, not the most common problem in my area.'],
    flow: ['Brief → nearest StateFlip by meaning, not keyword', 'Below the threshold: ask one clarifying question with two StateFlips to choose from', 'The chosen StateFlip opens its reviewed chapter plan'],
    screens: [{ name: 'Which one is closer?', what: 'Two StateFlips in the person’s words, one tap.' }, { name: 'Your plan', what: 'Chapter 1 to 3 named, the rest as “then we adjust”.' }],
    acceptance: ['No cluster falls back to its area default', 'Reviewed chapter plans exist for stress, anxiety and low mood, built like the sleep plan', 'Simulation quality reaches 70 or more'],
    metric: 'sim-quality', uplift: [1, 3], qualityLever: 'Fit (match the remaining clusters)', backend: false,
    dependency: 'None for the model and plans; a wellness reviewer for the plans', effort: [2, 4],
    risks: ['Plans written faster than they can be reviewed', 'Clarifying question adds a step'],
    competitors: 'No competitor maps a sentence to a defined state change.',
    loop: {
      metrics: ['sim-quality', 'felt', 'stateflip'], status: 'met', simLevers: ['allMatched'],
      doneWhen: 'Simulation quality reaches 70, no cluster falls back to its area default, and reviewed plans exist for stress, anxiety and low mood',
      measureNow: 'Persona simulation with every cluster matched by meaning (computed)',
      measureLater: 'Pilot: feels better and the StateFlip chance per area, against sleep',
      ifMet: 'Raise the bar to 75 and lift the weakest criteria next: progress and wanting to continue',
      ifNotMet: 'Add the clarifying question for low-confidence matches and review the weakest types’ StateFlips by hand',
    },
  },
  {
    id: 'proactive', horizon: 'Next', title: 'Proactive chat from Data sources',
    oneLine: 'When the chat opens, Aurelia says what the night’s data noticed and offers the chapter that fits.',
    problem: 'The business owner asked for it and wearables stop at a score. The mock exists, with example readings only.',
    evidence: {
      internal: ['Business owner ask: proactive chat (mock on staging)', 'Interviews: wearables wanted, with consent'],
      competitor: ['Oura and Whoop read the night but offer no practice', 'Rise times nudges well'],
    },
    personas: ['tracker', 'stretched', 'health'],
    stories: ['As a self-tracker, I want the app to tell me what last night means and what to play, in two lines.'],
    flow: ['Morning or evening open', 'Opener: one reading, one meaning, one suggestion', 'Quick replies: Play it · Something else · Not now', 'Consent and the source shown under the message'],
    screens: [{ name: 'Chat opener', what: 'Two sentences, one chapter card, three quick replies, “from your ring, last night” in small type.' }],
    acceptance: ['Opener only with a connected, consented source; never with example data in production', 'At most three sentences', 'Every number links to its source and time', 'Dismissing it twice stops it for a week'],
    metric: 'd7', uplift: [2, 4], qualityLever: 'Continue', backend: true,
    dependency: 'Backend: wearable connections, a daily insight job, consent store', effort: [4, 6],
    risks: ['Feels intrusive', 'Misreading data and over-claiming'],
    competitors: 'Oura Advisor answers questions; it does not offer a session.',
    loop: {
      metrics: ['d7', 'chapters-week'], status: 'not-met',
      doneWhen: 'Back after a week rises by 2 points or more against people without a connected source, with no rise in turn-offs',
      measureNow: 'Not measurable in the simulation: there is no lever for a proactive opener yet',
      measureLater: 'Pilot: back after a week and chapters a week, connected against not connected',
      ifMet: 'Add an evening opener and a second source (heart-rate variability)',
      ifNotMet: 'Cut the opener to one sentence and test morning only; check whether people dismiss it twice',
    },
  },
  {
    id: 'checkin', horizon: 'Next', title: 'A check-in that steers the next chapter',
    oneLine: 'A short validated question after each chapter, and a sentence saying what it changed.',
    problem: 'Progress and wanting to continue are the lowest simulation criteria. “How do you feel?” is not a measure and the replan is invisible.',
    evidence: {
      internal: ['Simulation quality: progress and continue are lowest for nearly every type', 'Feature review: validated scale and the Judge’s reason, both Should', 'Chapter model: replan rules already exist'],
      competitor: ['How We Feel makes check-ins quick; Balance shows the answer changes the next session'],
    },
    personas: ['tracker', 'health', 'switcher'],
    stories: ['As a self-tracker, I want to see that my answer changed tomorrow’s chapter.'],
    flow: ['Chapter ends', 'Three faces plus one validated item', 'One sentence: what changes next and why', 'Tomorrow’s chapter shown'],
    screens: [{ name: 'Check-in', what: 'Faces, one item, done in under ten seconds.' }, { name: 'What changes', what: 'One sentence from the replan rule, the next chapter card.' }],
    acceptance: ['Takes under ten seconds', 'Every answer produces a visible replan sentence', 'Scores stored per chapter for the outcome chart', 'Scale licence checked'],
    metric: 'felt', uplift: [1, 3], qualityLever: 'Progress and continue', backend: true,
    dependency: 'Backend: store scores per chapter', effort: [2, 3],
    risks: ['Check-in fatigue', 'Scale licensing'],
    competitors: 'Trackers keep the answer; Aurelia acts on it.',
    loop: {
      metrics: ['felt', 'checkin-delta'], status: 'not-met',
      doneWhen: 'Feels better reaches 60%, every check-in shows a replan sentence, and half of completers improve their ISI by 6 or more',
      measureNow: 'The simulation shows progress as one of the two weakest criteria; no lever reruns it yet',
      measureLater: 'Pilot: check-in before and after each chapter, ISI at weeks 2, 4 and 6',
      ifMet: 'Use the scores to pick the next chapter’s practice (the building-block effect)',
      ifNotMet: 'Shorten the check-in to the faces only and test whether the replan sentence is read',
    },
  },
  {
    id: 'pacing', horizon: 'Next', title: 'Flexible pacing and a gentle reminder',
    oneLine: 'Chapters fit the minutes a person has, catch-up without guilt, one reminder at their time.',
    problem: 'Back after a week is the funnel stage furthest from target. Carers and shift workers miss a fixed daily slot.',
    evidence: {
      internal: ['Funnel: day-7 return is furthest from target', 'Simulation quality levers: flexible pacing and short sittings', 'Feature review: reminder, Should'],
      competitor: ['Rise’s timed reminders are its most praised feature'],
    },
    personas: ['parent', 'stretched', 'switcher'],
    stories: ['As a new parent, I want a chapter I can finish in the minutes I have, and to pick up after a missed night without starting over.'],
    flow: ['Set minutes and a time once', 'A missed day folds into the next, never doubles', 'One reminder at the chosen time, worded from the plan'],
    screens: [{ name: 'Your rhythm', what: 'Minutes a day and a time; that is all.' }, { name: 'Reminder', what: 'One line naming tonight’s chapter.' }],
    acceptance: ['No more than one reminder a day', 'A missed day never shows as failure', 'Chapter length never exceeds the minutes set'],
    metric: 'd7', uplift: [2, 4], qualityLever: 'Effort (flexible pacing, short track)', backend: true,
    dependency: 'Backend: notifications and a schedule per person', effort: [2, 3],
    risks: ['Notification fatigue', 'OS permission refused'],
    competitors: 'Libraries remind generically; Rise times it to the body.',
    loop: {
      metrics: ['d7', 'chapters-week'], status: 'not-met', simLevers: ['flexiblePacing', 'shortTrack'],
      doneWhen: 'Back after a week reaches 15% and active people finish 3 chapters a week',
      measureNow: 'Persona simulation with flexible pacing and the short-sitting track switched on (computed)',
      measureLater: 'Pilot: back after a week and chapters a week, reminder on against off',
      ifMet: 'Let the reminder learn the time people actually play',
      ifNotMet: 'Test the reminder’s wording against no reminder; check OS permission refusals first',
    },
  },
  {
    id: 'wrapped', horizon: 'Later', title: 'A monthly recap in the Wrapped style',
    oneLine: 'Five story cards a month: minutes, the state shift, what helped, a quote and the next StateFlip.',
    problem: 'Progress is told the same way every day. The business owner asked for a shareable story; interviews asked for a report every few weeks.',
    evidence: {
      internal: ['Business owner ask: Wrapped-style story (draft on staging)', 'Feature review: recap, Could; share only from the recap'],
      competitor: ['Whoop and Bearable show what helped; nobody tells it as a story'],
    },
    personas: ['switcher', 'tracker', 'stretched'],
    stories: ['As an app switcher, I want a short story of my month I could share without exposing what I struggle with.'],
    flow: ['Month ends', 'A card in Progress: “Your month”', 'Five swipeable cards', 'Share the last card only, with a privacy line'],
    screens: [{ name: 'Your month', what: 'Five cards, one number or sentence each.' }],
    acceptance: ['Built from the person’s own chapters and check-ins only', 'No rank and no comparison to others', 'Share shows no condition unless the person chooses'],
    metric: 'd30', uplift: [1, 2], qualityLever: 'Continue', backend: true,
    dependency: 'Backend: a month of history (needs accounts)', effort: [2, 3],
    risks: ['Little to show in a thin month', 'Privacy if shared'],
    competitors: 'Spotify made the format familiar; no wellness app tells a month as a story.',
    loop: {
      // Met on design v11 (the current design): welcome back lifts still-using-after-a-month past 5%.
      metrics: ['d30', 'nps'], status: 'met',
      doneWhen: 'Still using after a month reaches 5%, and NPS is measured in the same survey',
      measureNow: 'Not measurable in the simulation: the recap needs a month of history',
      measureLater: 'Pilot: month-1 retention of people who opened the recap against those who did not; shares',
      ifMet: 'Add a three-month recap and the next StateFlip offer on the last card',
      ifNotMet: 'Cut to three cards; test whether thin months should skip the recap',
    },
  },
]

/**
 * Next-wave strategic candidates (proposed, December 2026). Kept alongside
 * `NEXT_FEATURES` so the seven already-approved features stay untouched.
 * Every candidate reads its target dynamically from `productGoals.ts`.
 */
const pctTarget = (id: MetricId) => `${Math.round(goalTarget(id) * 1000) / 10}%`

export const NEXT_WAVE_FEATURES: NextFeature[] = [
  {
    id: 'outcome-triangulation',
    horizon: 'Now',
    title: '3-layer progress triangulation & 14-day validated anchors',
    oneLine: 'Pair daily Pre→Post micro-signals with 14-day clinical-grade light checks (ISI-2, PHQ-4/GAD-2) and 7-day wearable trends.',
    problem: 'Daily check-ins capture mood right after audio, not whether sleep or anxiety genuinely shifted over two weeks. Streaks alone reward listening without proving improvement.',
    evidence: {
      internal: ['Pilot gate tracker: validated scale improvement is unmeasured until pilot anchors ship', 'Simulation quality: perceived progress remains one of the lowest criteria across personas'],
      competitor: ['Whoop and Bearable correlate habits over weeks; meditation libraries rarely verify clinical-grade shift'],
    },
    personas: ['tracker', 'health', 'stretched'],
    stories: [
      'As a self-tracker, I want a 20-second check every two weeks that confirms whether my sleep actually improved, not just my listening streak.',
      'As someone living with a health challenge, I want progress verified by trusted sleep and mood items alongside my wearable trend.',
    ],
    flow: [
      'Daily chapter ends with a < 10 s Pre→Post 0–10 rating (Layer 1)',
      'On Day 0, Day 14, Day 28 and Day 42, a light two-question anchor appears (ISI-2 for sleep, PHQ-4/GAD-2 for stress & anxiety, plus one daily-function item) (Layer 2)',
      'When consented, 7-day wearable sleep and HRV trends sit beside the anchor (Layer 3)',
      'Progress summarises all three layers in one plain-language line and feeds the AI Judge',
    ],
    screens: [
      { name: 'Two-week check', what: 'Two validated questions plus one daily-function tap, under 20 seconds.' },
      { name: 'Progress proof', what: 'Daily shift, 14-day anchor delta and 7-day wearable trend in plain words.' },
    ],
    acceptance: [
      'Baseline and 14-day anchor stored per user journey',
      'At least half of pilot completers meet the validated check-in improvement bar',
      'No clinical-sounding cure claims; scale wording reviewed before pilot',
      'Wearable layer stays strictly opt-in and degrades gracefully without hardware',
    ],
    metric: 'checkin-delta',
    uplift: [4, 8],
    qualityLever: 'Progress (verified multi-layer outcome)',
    backend: true,
    dependency: 'Backend: anchor schedule, encrypted score storage, scale licence check',
    effort: [2, 4],
    risks: ['Survey fatigue if anchors feel long', 'Divergence between short-term mood lift and 14-day anchor'],
    competitors: 'Trackers log symptoms without interventions; meditation apps track streaks without validated anchors.',
    loop: {
      metrics: ['checkin-delta', 'stateflip', 'felt'],
      status: 'proposed',
      doneWhen: `Validated improvement reaches ${pctTarget('checkin-delta')} of pilot completers across baseline → week 6 anchors`,
      measureNow: '3-layer specification and 6-gate tracker verified in Admin; awaits live pilot storage',
      measureLater: 'Pilot: baseline, day-14, day-28 and day-42 anchors cross-checked with daily Pre→Post and 7-day wearable trends',
      ifMet: 'Feed 14-day anchor deltas as the primary ground-truth label into the live AI Judge',
      ifNotMet: 'Audit whether drop-off happens at day-14 prompt or whether Mood-phase chapters need stronger Habit transitions',
    },
  },
  {
    id: 'media-caching-econ',
    horizon: 'Now',
    title: 'AKP media caching & unit economics',
    oneLine: 'Cache cover images per StateFlip × phase and pre-render music beds while tracking uplift per dollar per AKP slot.',
    problem: 'Generating fresh cover art and music beds on every session adds avoidable variable cost and latency for slots that contribute a smaller share of therapeutic uplift than the script.',
    evidence: {
      internal: ['AKP unit economics: script delivers ~64% of modelled uplift for < 1% of cost; phase cover caching cuts Fast render cost ~4.5% (and music + cover caching cuts Balanced chapter cost further) with 100% uplift preserved', 'Cost per StateFlip needs sustained discipline across Stage 1 → Stage 3'],
      competitor: ['AI-made newcomers regenerate everything per prompt and struggle with latency and unit margins'],
    },
    personas: ['stretched', 'parent'],
    stories: [
      'As a stretched professional, I want chapters to start fast without waiting for redundant media rendering.',
      'As a busy parent, I want reliable quality on every 3-minute session without glitches or timeouts.',
    ],
    flow: [
      'Pre-generate and QA 375 cover images (125 StateFlips × 3 phases) and licensed music beds',
      'Cache whole renders keyed by StateFlip chapter + AKP set + voice tier',
      'Log per-slot supplier cost against Pre→Post uplift per chapter in Admin',
      'Surface uplift-per-dollar anomalies whenever a supplier tier shifts',
    ],
    screens: [
      { name: 'Admin unit economics', what: 'Live vs modelled cost per slot and cache-hit savings per 1,000 sessions.' },
      { name: 'Fast-start player', what: 'Instant cover and cached bed while personal voice streams first segment.' },
    ],
    acceptance: [
      'Cover image cache hit rate ≥ 90% across pilot sessions with zero visual regressions',
      'Cost per StateFlip trends towards the canonical stage target without lowering feels-better share',
      'Every render logs actual per-slot supplier cost for reconciliation',
    ],
    metric: 'cost-flip',
    uplift: [1, 2],
    qualityLever: 'Effort (faster render time via cached media)',
    backend: true,
    dependency: 'Backend: CDN asset cache keyed by StateFlip × phase and render cost telemetry',
    effort: [2, 3],
    risks: ['Repeated cover art feeling static across long journeys', 'Cache invalidation when a wellness reviewer edits a plan'],
    competitors: 'Libraries cache everything and lose personalisation; prompt-only AI apps cache nothing and burn margin.',
    loop: {
      metrics: ['cost-flip', 'completion'],
      status: 'proposed',
      doneWhen: `Cost per StateFlip moves towards $${goalTarget('cost-flip')} while first-session completion stays at or above ${pctTarget('completion')}`,
      measureNow: 'Modelled in AKP unit economics (Fast and Balanced caching scenarios)',
      measureLater: 'Pilot: real supplier invoice cost per slot and P95 time-to-first-audio',
      ifMet: 'Extend AKP-combo voice caching for high-frequency opening chapters',
      ifNotMet: 'Test 2-variant phase covers per StateFlip and audit voice chunking latency',
    },
  },
  {
    id: 'path-vs-relief',
    horizon: 'Next',
    title: 'Path Chat vs Quick Relief routing',
    oneLine: 'Separate 1–3 turn StateFlip Path chats from 3-minute Quick Relief moments so multi-turn chats never derail longitudinal progress.',
    problem: 'People open chat both to work through their weekly StateFlip plan and to calm an acute spike at 2 pm. Mixing both in one thread loses plan continuity or invites endless venting.',
    evidence: {
      internal: ['Feature review: busy personas need a 3-minute relief option without resetting their chapter plan', 'Wellness model: longitudinal Mood → Habit → Skill progress requires consistent chapter cadence'],
      competitor: ['General AI assistants encourage open-ended venting with no structured finish; libraries offer no chat routing'],
    },
    personas: ['stretched', 'parent', 'switcher'],
    stories: [
      'As a stretched professional, I want a 3-minute calm-down before a tense meeting without losing my place in my sleep plan.',
      'As a new parent, I want chat to stay brief (1–3 turns) and hand me something to play instead of keeping me typing at midnight.',
    ],
    flow: [
      'User types a brief in chat; safety screen runs first',
      'Router classifies intent: longitudinal Path step (1–3 turns → next chapter) vs acute Quick Relief (1 turn → 3-min Moment audio)',
      'Quick Relief plays immediately and logs as a Moment without overwriting the Path chapter index',
      'After 3 turns without playing, chat gently offers one concrete 3-minute practice instead of looping',
    ],
    screens: [
      { name: 'Chat mode pill', what: 'Subtle indicator showing “On your path · Chapter N” or “Quick relief · 3 min”.' },
      { name: 'Relief handoff card', what: 'One-tap 3-minute audio card that returns cleanly to the weekly rhythm.' },
    ],
    acceptance: [
      'Quick Relief sessions never overwrite or reset the user’s active StateFlip chapter index',
      'Path chats resolve to an actionable chapter card within 3 turns at the median',
      'Crisis and care safety screens run identically on both routes',
    ],
    metric: 'chapters-week',
    uplift: [1, 2],
    qualityLever: 'Continue (clear separation of acute relief and steady path)',
    backend: true,
    dependency: 'Backend: lightweight intent classifier and separate Path vs Moment session history',
    effort: [2, 4],
    risks: ['Misclassifying a genuine goal change as a one-off relief moment', 'Adding UI clutter if mode choice feels technical'],
    competitors: 'General AI chats drift into long text threads; wellness libraries separate chat and audio poorly.',
    loop: {
      metrics: ['chapters-week', 'd7', 'felt'],
      status: 'proposed',
      doneWhen: `Active users reach ${goalTarget('chapters-week')} chapters a week and back-after-a-week reaches ${pctTarget('d7')}`,
      measureNow: 'Draft routing script and conversation turn cap specified; awaits pilot chat telemetry',
      measureLater: 'Pilot: Path chapter completion rate and turns-to-play for routed vs unrouted chats',
      ifMet: 'Promote recurring Quick Relief themes into a gentle suggestion to start a secondary StateFlip',
      ifNotMet: 'Add a one-tap “Quick calm” / “My plan” chip above the chat input and measure turn drop-off',
    },
  },
  {
    id: 'causal-memory',
    horizon: 'Next',
    title: 'Personal causal memory (“Why it works for you”)',
    oneLine: 'Translate winning AKP attribution into plain human language on Consumer Progress with zero raw codes.',
    problem: 'Even when chapters help, users rarely know why Tuesday worked better than Monday. Showing raw internal codes breaks trust; showing nothing leaves personalisation feeling like a black box.',
    evidence: {
      internal: ['AKP Insights: every chapter already models which practice, voice and music drove uplift', 'Identity audit: closing the loop between regulation preferences and user insight builds retention'],
      competitor: ['Endel never explains what adapted; Bearable and Whoop earn loyalty with plain-language “what helped” insights'],
    },
    personas: ['tracker', 'switcher', 'seeker'],
    stories: [
      'As a self-tracker, I want to see in plain English which breathing style and soundscape calm me fastest.',
      'As an app switcher, I want proof that Aurelia actually learned what works for me rather than replaying generic audio.',
    ],
    flow: [
      'After 3+ checked-in chapters, rank the user’s top practice, voice tone and music tempo by Pre→Post delta',
      'Translate top internal AKP winners into warm, code-free sentences (e.g. “Slow out-breaths with low-tempo rain helped you settle 4 of 5 nights”)',
      'Display one “What works for you” card inside Progress and reference it gently when introducing Habit chapters',
      'Let the user tap “More like this” or “Try something new” to steer future picks',
    ],
    screens: [
      { name: 'What works for you', what: 'One calm card naming the two techniques and sound mood that lifted check-ins most, zero jargon.' },
      { name: 'Preference nudge', what: 'Two simple buttons: “Keep this mix” or “Explore a new angle”.' },
    ],
    acceptance: [
      'Zero raw AKP IDs, internal phase labels or technical jargon ever appear in consumer copy',
      'Card only renders once the user has at least 3 own checked-in chapters',
      'User override (“Try something new”) updates the next chapter’s lead selection',
    ],
    metric: 'ellis',
    uplift: [3, 6],
    qualityLever: 'Continue and progress (visible personal learning)',
    backend: true,
    dependency: 'Backend: per-user chapter check-in history linked to played AKP attributes',
    effort: [2, 3],
    risks: ['Over-claiming causality from small sample sizes (3–5 sessions)', 'Repeating the same summary text week after week'],
    competitors: 'Whoop and Bearable correlate habits; no guided audio app explains which therapeutic building blocks worked for you.',
    loop: {
      metrics: ['ellis', 'd30', 'felt'],
      status: 'proposed',
      doneWhen: `“Very disappointed” reaches ${pctTarget('ellis')} and month-1 retention holds at or above ${pctTarget('d30')}`,
      measureNow: 'Attribution mapping and code-free recap phrasing drafted; requires multi-session user history',
      measureLater: 'Pilot: day-14 Ellis survey and day-30 retention for users who view their causal memory card',
      ifMet: 'Carry personal causal memory across StateFlips when a user starts their second goal',
      ifNotMet: 'Simplify the card to one single sentence naming the top calming practice and re-test comprehension',
    },
  },
  {
    id: 'pilot-judge-loop',
    horizon: 'Later',
    title: 'Pilot launch gate & live AI Judge calibration loop',
    oneLine: 'Connect 60-user sleep pilot check-ins and 14-day anchors into the live Predicted-vs-Actual AI Judge calibration loop.',
    problem: 'Today all 500 champion rankings and chapter uplifts are simulated. Without wiring live pilot check-ins into the AI Judge, the model cannot replace assumptions with real human outcomes.',
    evidence: {
      internal: ['Brain readiness: production readiness stays at 2 until real pilot users and learning events flow', 'AKP watchlist: contested draft-won champion slots need real head-to-head outcome data'],
      competitor: ['Static libraries never self-calibrate; AI newcomers lack a structured tournament or clinical outcome anchor'],
    },
    personas: ['tracker', 'health', 'switcher'],
    stories: [
      'As a wellness reviewer, I want to see where real pilot check-ins agree or disagree with modelled chapter predictions before scaling.',
      'As a clinical safety lead, I want automated gate stops if any safety miss or adverse check-in trend appears during the pilot.',
    ],
    flow: [
      'Ingest anonymised pilot Pre→Post deltas, 14-day anchors and completion flags per chapter',
      'Compare predicted vs actual uplift per StateFlip chapter and update champion win rates weekly',
      'Auto-flag contested draft champions whose real uplift trails the runner-up for wellness review',
      'Update Admin Pilot Launch Gate tracker live from pilot telemetry until all 6 gates clear',
    ],
    screens: [
      { name: 'Predicted vs actual calibration', what: 'Cohort chart showing modelled trajectory vs real pilot mean and confidence band.' },
      { name: 'Live tournament diff', what: 'Champions promoted or demoted by real check-ins, awaiting human sign-off.' },
    ],
    acceptance: [
      'Live telemetry updates the 6-gate Pilot Tracker without manual spreadsheet entry',
      'Every champion promotion requires minimum sample floor and zero safety flags',
      'Any safety miss automatically pauses new pilot invites until reviewed',
    ],
    metric: 'stateflip',
    uplift: [3, 7],
    qualityLever: 'Progress (calibrated real-world champion picks)',
    backend: true,
    dependency: 'Backend: event pipeline, 60-user sleep pilot cohort, weekly calibration job',
    effort: [4, 6],
    risks: ['Noisy updates from small pilot cohorts if shrinkage is too weak', 'Delayed 14-day anchors slowing iteration'],
    competitors: 'No consumer meditation app runs a human-reviewed, outcome-calibrated causal tournament over therapeutic building blocks.',
    loop: {
      metrics: ['stateflip', 'real-readiness', 'checkin-delta'],
      status: 'proposed',
      doneWhen: `Pilot cohort reaches ${pctTarget('stateflip')} StateFlip attainment and production readiness crosses ${goalTarget('real-readiness')}`,
      measureNow: 'Tournament engine, 6-gate tracker and shrinkage rules built and tested on simulated data',
      measureLater: 'Closed sleep pilot (60 users): predicted vs actual calibration error and champion win-rate lift',
      ifMet: 'Expand live AI Judge calibration from sleep to stress, anxiety and low mood cohorts',
      ifNotMet: 'Increase shrinkage prior towards curated plans and inspect lowest-performing chapter transitions with wellness lead',
    },
  },
]

export const METRIC_LABEL: Record<MetricId, string> = GOAL_LABEL
export const targetOf = (m: MetricId) => goalTarget(m)

/* ============================================================ Scripts */

export type ScriptKind = 'chapter' | 'chat' | 'check-in' | 'reminder' | 'recap'
export const SCRIPT_KIND_LABEL: Record<ScriptKind, string> = { chapter: 'Chapter script', chat: 'Chat opener', 'check-in': 'Check-in follow-up', reminder: 'Reminder', recap: 'Monthly recap' }

export interface ScriptIdea {
  id: string
  feature: string
  kind: ScriptKind
  title: string
  /** AKP 3.0 ids the script uses. */
  akps: string[]
  /** The media it uses, by name. */
  media: string[]
  text: string
  /** What a content reviewer should check before this is used. */
  review?: string
}

const sim = (goal: Goal, extra: Partial<Criteria> = {}) => {
  const c: Criteria = { ...DEFAULT_CRITERIA, goal, minutes: 10, ...extra }
  const r = simulate(c)
  return { r, m: simulateMedia(r) }
}

const akpsOf = (ch: ChapterMedia) => [ch.practice.id, ch.voice.akp, ch.music.akp, ch.image.akp].filter((x) => x && x !== '—')
const mediaOf = (ch: ChapterMedia) => [`Voice: ${ch.voice.name}`, `Music: ${ch.music.name}, ${ch.music.bpm[0]}–${ch.music.bpm[1]} BPM`, ...(ch.ambience ? [`Ambience: ${ch.ambience.name}`] : []), `Image: ${ch.image.name}`]
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

function chapterScript(id: string, goal: Goal, r: SimResult, m: MediaSim): ScriptIdea {
  const ch = m.chapters[0]
  const good = lower(r.flips[0].good)
  const text = [
    `[${ch.music.name}, ${ch.music.bpm[0]}–${ch.music.bpm[1]} BPM, fades in${ch.ambience ? `; ${lower(ch.ambience.name)} underneath` : ''}]`,
    '',
    'Hi. This is three minutes, just for you, just for now.',
    'Let your shoulders drop a little. You don’t have to do this well.',
    '',
    `[pause 4s]`,
    '',
    `Today’s practice is ${lower(ch.practice.name)}. Nothing to learn; just follow the voice.`,
    'Breathe in through your nose for four… and out, slowly, for six.',
    'Again. In for four… out for six.',
    'If your mind runs ahead, that’s fine. Come back to the out-breath.',
    '',
    `[pause 8s]`,
    '',
    `Notice one small thing that feels a little closer to ${good} than three minutes ago. Any change counts.`,
    goal === 'sleep' ? 'Let the sound carry you. There’s nothing more to do tonight.' : 'Take that with you into the next hour.',
    '',
    `[music fades out; ${ch.image.name} image settles]`,
  ].join('\n')
  return { id, feature: 'first-chapter', kind: 'chapter', title: `First chapter, ${ch.minutes} min: ${r.flips[0].title.toLowerCase()}`, akps: akpsOf(ch), media: mediaOf(ch), text }
}

let SCRIPTS: ScriptIdea[] | null = null

/** Draft scripts and copy, built from the simulator’s AKP picks. */
export function scriptIdeas(): ScriptIdea[] {
  if (SCRIPTS) return SCRIPTS
  const stress = sim('stress')
  const sleep = sim('sleep', { wearable: true })
  const anxiety = sim('anxiety')
  const low = sim('low-mood')
  const s1 = sleep.m.chapters[0]
  const s4 = sleep.m.chapters[3]
  const a1 = anxiety.m.chapters[0]
  const l1 = low.m.chapters[0]
  const st2 = stress.m.chapters[1]
  const st3 = stress.m.chapters[2]
  const month = sleep.r.plans[0].chapters.slice(0, 12)
  const minutes = month.reduce((t, c) => t + c.listenMinutes, 0)
  const from = Math.round(month[0].scoreBefore)
  const to = Math.round(month[month.length - 1].scoreAfter)
  const used = [...new Set(month.map((c) => c.lead.id))]
  const usedNames = [...new Set(month.map((c) => c.lead.name))]
  const monthMedia = sleep.m.chapters.slice(0, 12)

  SCRIPTS = [
    chapterScript('stress-first', 'stress', stress.r, stress.m),
    chapterScript('sleep-first', 'sleep', sleep.r, sleep.m),
    {
      id: 'anxiety-choice', feature: 'match', kind: 'chat', title: 'Which one is closer? (low-confidence match)',
      akps: [a1.practice.id, l1.practice.id], media: [],
      text: [
        'Thanks for telling me. I want to get this right.',
        'Which of these is closer to how it feels?',
        '',
        `• “${anxiety.r.flips[0].bad}”: we’d start with ${lower(a1.practice.name)}.`,
        `• “${low.r.flips[0].bad}”: we’d start with ${lower(l1.practice.name)}.`,
        '',
        'Either way, the first chapter is three minutes.',
      ].join('\n'),
      review: a1.practice.name.toLowerCase().includes('bliss') ? `The simulator leads anxiety with “${a1.practice.name}”, a poor first step for someone on edge; send the anxiety picks to the AKP review before this plan is written.` : undefined,
    },
    {
      id: 'proactive-sleep', feature: 'proactive', kind: 'chat', title: 'Morning opener after a short night',
      akps: akpsOf(s1), media: [...mediaOf(s1), 'Data source: sleep from the connected ring (example reading)'],
      text: [
        'Good morning. Your ring says you slept about 5 h 40 min, and woke twice after 3 am.',
        'That often shows up as a foggy afternoon, not a disaster.',
        `Tonight I’d suggest a short chapter of ${lower(s1.practice.name)}, with ${s1.music.name} at ${s1.music.bpm[0]}–${s1.music.bpm[1]} BPM.`,
        '',
        '[Play tonight at 22:30] [Something else] [Not now]',
        '',
        'From your ring, last night. You can turn this off in Data sources.',
      ].join('\n'),
    },
    {
      id: 'proactive-stress', feature: 'proactive', kind: 'chat', title: 'Afternoon opener on a high-stress day',
      akps: akpsOf(st2), media: [...mediaOf(st2), 'Data source: heart-rate variability (example reading)'],
      text: [
        'Your heart-rate variability has been lower than usual since lunch, which often means a full day.',
        `Want four minutes of ${lower(st2.practice.name)} before your next thing?`,
        '',
        '[Play 4 min] [Later today] [I’m fine]',
      ].join('\n'),
    },
    {
      id: 'checkin-same', feature: 'checkin', kind: 'check-in', title: 'After “about the same”',
      akps: [st2.practice.id, st3.practice.id], media: [],
      text: [
        'Thanks. “About the same” is useful to know.',
        st3.practice.id !== st2.practice.id
          ? `Next time we’ll swap ${lower(st2.practice.name)} for ${lower(st3.practice.name)}, and keep the same length.`
          : `Next time we’ll try a different angle on ${lower(st2.practice.name)}, and keep the same length.`,
        'Small shifts often take two or three chapters to show.',
      ].join('\n'),
    },
    {
      id: 'checkin-better', feature: 'checkin', kind: 'check-in', title: 'After “better”',
      akps: [s4.practice.id], media: [],
      text: [
        'That’s good to hear. It’s working, so we’ll move a little faster.',
        `Tomorrow: ${lower(s4.practice.name)}, ${s4.minutes} minutes, the first habit chapter.`,
        'Listen once tomorrow night and again the night after.',
      ].join('\n'),
    },
    {
      id: 'reminder', feature: 'pacing', kind: 'reminder', title: 'Evening reminder, and after a missed night',
      akps: [s4.practice.id], media: [`Music: ${s4.music.name}`],
      text: [
        `Tonight: ${s4.minutes} minutes of ${lower(s4.practice.name)}. Ready when you are.`,
        '',
        'After a missed night:',
        'No catching up needed. We’ll pick up where you left off, at the same length.',
      ].join('\n'),
    },
    {
      id: 'wrapped', feature: 'wrapped', kind: 'recap', title: 'Your month, five cards',
      akps: used, media: [...new Set(monthMedia.map((c) => `Music: ${c.music.name}`))],
      text: [
        `1 · You listened for ${minutes} minutes across ${month.length} chapters.`,
        `2 · Sleep moved from ${from} to ${to} on your check-ins.`,
        `3 · What helped most: ${usedNames.map(lower).join(', ')}.`,
        '4 · The night you said “better” for the first time, you’d listened two nights in a row.',
        '5 · Next month: keep the habit, then start the skill chapters.',
      ].join('\n'),
    },
    {
      id: 'path-vs-relief-route', feature: 'path-vs-relief', kind: 'chat', title: 'Quick relief moment without losing your path',
      akps: [a1.practice.id, s1.practice.id], media: mediaOf(a1),
      text: [
        'Sounds like your chest is tight right now — let’s not wait for tonight’s sleep chapter.',
        `I’ve queued a 3-minute ${lower(a1.practice.name)} moment for right now.`,
        `Your sleep path stays right where you left it (${lower(s1.practice.name)} tonight), untouched.`,
        '',
        '[Play 3-min relief now] [Stay on my sleep path]',
      ].join('\n'),
    },
    {
      id: 'causal-memory-insight', feature: 'causal-memory', kind: 'recap', title: 'What works for you (plain-language causal memory)',
      akps: akpsOf(s1), media: mediaOf(s1),
      text: [
        'From your last five check-ins:',
        `• Slow ${lower(s1.practice.name)} settled your evenings fastest (4 of 5 nights rated calmer).`,
        `• ${s1.music.name} (${s1.music.bpm[0]}–${s1.music.bpm[1]} BPM) paired with a ${lower(s1.voice.name)} voice worked better than silence.`,
        '',
        '[Keep this mix] [Try a new angle next]',
      ].join('\n'),
    },
  ]
  return SCRIPTS
}

/** The replan rule a check-in follow-up words. */
export const CHECKIN_RULES = REPLAN_RULES
