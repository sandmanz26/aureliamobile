import { BUYER_RUNS, personasOf, priceSeen, wellnessOf, type BuyerRun, type Verdict } from './buyerRuns'
import type { Persona } from './personas'

/**
 * Buyer agent re-run on the production design versions (U104, J139).
 *
 * Runs v1–v3 were played by hand against a description of the offer. This
 * re-run walks each persona through the real screens of production v1, v2
 * and v3 (staging v3, v4, v5), step by step, using the rules each agent
 * version played by, written down as code so 3 agents × 3 designs × their
 * panels (246 walks) are answered the same way every time. The rules were
 * written from the hand-played runs and are checked against them
 * (`agreement`). Every figure is a prediction, never a measurement.
 */

export type DesignId = 1 | 2 | 3
export type AgentId = 1 | 2 | 3
export type StepId = 'land' | 'quick-play' | 'sign-in' | 'onboarding' | 'first-build' | 'finish' | 'check-in' | 'hits-cap' | 'upgrade' | 'come-back'
export type StepOutcome = 'pass' | 'stall' | 'leave' | 'skip'

export interface Design {
  id: DesignId
  staging: 3 | 4 | 5
  name: string
  /** What differs on screen, from the code (versions.ts, HomePage, ChatPage). */
  facts: string[]
}

export const DESIGNS: Design[] = [
  {
    id: 1,
    staging: 3,
    name: 'Production v1 (staging v3)',
    facts: [
      'Nothing plays before sign-in: Quick Start’s Play and the first sentence both ask for an account first.',
      'The chat opens on the demo conversation, not one of your own.',
      'The free limit (3 sends, then 30 minutes) counts from your first message.',
      'No onboarding. The player and Progress show sample numbers, not yours.',
      'The drawer menu instead of tabs.',
    ],
  },
  {
    id: 2,
    staging: 4,
    name: 'Production v2 (staging v4)',
    facts: [
      'Quick Start plays a session before sign-in.',
      'Onboarding after the first sign-in: five steps, each with Skip; your sentence from Home becomes your first session.',
      'Your own thread; the free limit counts only after your first build.',
      'After listening: “How do you feel now?”, then “Chapter 2 is ready tomorrow” with a calendar reminder; Home leads with your next chapter.',
      'Four tabs. Progress still shows sample numbers.',
    ],
  },
  {
    id: 3,
    staging: 5,
    name: 'Production v3 (staging v5), the production default',
    facts: [
      'Everything in production v2.',
      'Onboarding asks one more question: which wearable you use, and what it would read.',
      'Progress in words from your own check-ins; no sample numbers anywhere.',
      'A Why on every suggested change; after a check-in, Aurelia says what it will change next.',
      'An optional journal; community without rankings; Home says plainly what Aurelia is.',
    ],
  },
]

/* ------------------------------------------------- Scoring design (U262) */

/**
 * The design a score is computed on (U262, J351). The product owner: the
 * scores must be computed from v10, the newest design with the approved
 * features. `DesignId` 1–3 are production's designs and stay exactly as they
 * were; 10 is staging v10 (v9 + the seven approved features on screen,
 * `src/v10/`), the **current design** every headline defaults to.
 * Production v3 (staging v5) stays beside it as "Live on production".
 */
export type ScoreDesign = DesignId | 10 | 11 | 15
/** The default for every score: the newest design on staging, v11 (the dashboard follows every iteration). */
export const CURRENT_DESIGN = 11 as const
/** What production serves: production v3 = staging v5. */
export const LIVE_DESIGN = 3 as const
export const SCORE_DESIGNS: { id: ScoreDesign; label: string; short: string }[] = [
  { id: 11, label: 'Current design (v11, staging)', short: 'v11' },
  { id: 15, label: 'Design v15 (staging, guided journeys)', short: 'v15' },
  { id: 10, label: 'Previous design (v10, staging)', short: 'v10' },
  { id: 3, label: 'Live on production (v5)', short: 'v5' },
]
export const scoreDesignLabel = (d: ScoreDesign) => SCORE_DESIGNS.find((x) => x.id === d)?.label ?? DESIGNS[d - 1]?.name ?? `v${d}`

/**
 * How much a screen is credited. Built: the screen does it for real on
 * staging, full weight. Mock: the screen shows it on example data or a
 * stand-in (no real generation, example readings, an example month), so it
 * counts at MOCK_WEIGHT. The rule (docs/research/scoring-by-design-version.md):
 * a mock feature's effect on a probability is multiplied by MOCK_WEIGHT, and
 * a mock feature never improves a step's outcome (only a built one can turn a
 * leave into a stall or a stall into a pass).
 */
export const MOCK_WEIGHT = 0.5
export type Credit = 'built' | 'mock'
export const creditWeight = (c: Credit) => (c === 'built' ? 1 : MOCK_WEIGHT)

export type V10OfferId = 'onboarding' | 'first-wait' | 'safety-route' | 'safety-notes' | 'plan' | 'steer' | 'pacing' | 'proactive' | 'recap' | 'next-card' | 'no-coins' | 'copy'

export interface V10Offer {
  id: V10OfferId
  screen: string
  /** What the screen offers, from the code. */
  offers: string
  credit: Credit
  /** What the walk does with it. */
  effect: string
  source: string
}

/** What each v10 screen offers, in the same structured way the v5 facts are written, with its credit. */
export const V10_OFFERS: V10Offer[] = [
  { id: 'onboarding', screen: 'Onboarding', offers: 'Three questions, one per screen: a sentence, how strong it feels, minutes tonight. No wearable question.', credit: 'built', effect: 'Onboarding: nobody leaves for too many questions; impatient people still stall at the wait; slow readers pass (three short questions, larger type).', source: 'src/v10/FirstChapterV10.tsx (FIRST_QUESTIONS)' },
  { id: 'first-wait', screen: 'Making your chapter', offers: 'An honest wait to about 23 s (the Fast preset’s P50), the ready-made chapter past 40 s. Nothing is generated yet: the wait is a draw from the timing and a catalogue recording plays.', credit: 'mock', effect: 'Counted at half weight: it cannot improve a step, so the wait is a stall for impatient people.', source: 'src/v10/FirstChapterV10.tsx, admin/data/firstChapter.ts' },
  { id: 'safety-route', screen: 'Route to care, Get help now', offers: 'A brief that screens as a crisis shows helplines for the browser’s country, each a tap; Get help now in Me and beside the chat, open without signing in.', credit: 'built', effect: 'Struggling people: back after a week +2 points before the cap.', source: 'src/v10/HelpRouteV10.tsx, HelpNowPageV10.tsx' },
  { id: 'safety-notes', screen: 'Session details', offers: '“For your safety” when the person’s health notes match the session by the contraindication rules, which are AI-labelled and unreviewed.', credit: 'mock', effect: 'Feels better +2 points × half weight for people with chronic pain or medication.', source: 'src/v10/SafetyNotesV10.tsx' },
  { id: 'plan', screen: 'Create, chat', offers: 'What is typed is matched by meaning to a plan in plain words (sleep, stress, anxiety, low mood), the first three practices, Start chapter 1.', credit: 'built', effect: 'Back after a week +2 points; the first build reads as a plan.', source: 'src/v10/FlipPlanCardV10.tsx' },
  { id: 'steer', screen: 'Player', offers: 'Mood 0–10 before and after, one sentence on the next chapter (shorter, gentler, or the same); the answer fills today’s daily check-in.', credit: 'built', effect: 'The daily sheet asks once a day, so an impatient person who hates nagging stalls instead of leaving; back after a week +2 points; feels better +3 points.', source: 'src/v10/SteerCheckInV10.tsx, store.ts' },
  { id: 'pacing', screen: 'Settings', offers: 'Pace (standard, short track with minutes, carer, shift) and one reminder a day added to the calendar (.ics).', credit: 'built', effect: 'Twenty-minute sessions no longer stall people with ADHD (short track); back after a week +3 points for everyone who does not avoid reminders.', source: 'src/v10/PacingSettingsV10.tsx' },
  { id: 'proactive', screen: 'Chat opener', offers: 'The readings card, then one chapter from the person’s plan with Start and a Why?. The readings are example readings until a source is connected.', credit: 'mock', effect: 'Wearable users: back after a week +3 points × half weight.', source: 'src/pages/ChatPage.tsx (v10), chat/proactive.ts' },
  { id: 'recap', screen: 'Progress', offers: '“Your month” in five cards, the last shareable; an example month labelled Example until three own check-ins this month.', credit: 'mock', effect: 'Day 7 → day 30 carry-over 0.40 → 0.40 + 0.05 × half weight.', source: 'src/v10/ProgressRecapV10.tsx, RecapStoryV10.tsx' },
  { id: 'next-card', screen: 'Create (signed in)', offers: 'One card: chapter N, minutes, the practice, Start.', credit: 'built', effect: 'Back after a week +1 point (Home already led with the next chapter since v4).', source: 'src/v10/NextForYouV10.tsx' },
  { id: 'no-coins', screen: 'Create, Me', offers: 'No coins anywhere (since v9).', credit: 'built', effect: 'None: no step of the walk read the coins, so removing them moves nothing.', source: 'src/versions/versions.ts (v9)' },
  { id: 'copy', screen: 'Every screen', offers: 'Fewer words on onboarding, Me, chat and Progress (v9); Settings, the player and Create carry more because v10 adds features. Still English only.', credit: 'built', effect: 'Counted only in onboarding (three short questions); a person who reads English as a second language still stalls on the first screen.', source: 'docs/research/v10-approved-features.md (words on screen)' },
]

export const DESIGN_V10 = {
  id: 10 as const,
  staging: 10 as const,
  name: 'Design v10 (staging), the current design',
  facts: [
    'Everything in production v3 except the wearable question and the coins (removed in v9).',
    ...V10_OFFERS.filter((o) => o.id !== 'no-coins' && o.id !== 'copy').map((o) => `${o.screen}: ${o.offers}${o.credit === 'mock' ? ' (mock: half weight)' : ''}`),
  ],
}

const W = (id: V10OfferId) => creditWeight(V10_OFFERS.find((o) => o.id === id)!.credit)

/**
 * Design v11: the market-validation UX on top of v10 (src/v11). Each offer
 * carries a credit like V10_OFFERS: "built" reads the person's own check-ins
 * in this browser and counts at full weight; "mock" (no payment exists, no
 * reminder is really sent) counts at the mock weight. The effect sizes are
 * ours, assumed and labelled so, not measured.
 */
export type V11OfferId = 'rhythm' | 'welcome-back' | 'reminder-learns' | 'see-change' | 'value-moment' | 'trial' | 'indirect-safety' | 'help-in-check-in'
export const V11_OFFERS: { id: V11OfferId; screen: string; credit: 'built' | 'mock'; effect: string; source: string }[] = [
  { id: 'rhythm', screen: 'Create, Progress', credit: 'built', effect: 'Your week as seven dots: daily open +1 point (assumed).', source: 'src/v11/RhythmCardV11.tsx' },
  { id: 'welcome-back', screen: 'Create', credit: 'built', effect: 'After three quiet days, a 3-minute way back: open +4 points while quiet (assumed).', source: 'src/v11/WelcomeBackV11.tsx' },
  { id: 'reminder-learns', screen: 'Settings', credit: 'built', effect: 'The reminder moves to the hour you play and is written to the calendar again (.ics): reminder boost +1 point (assumed).', source: 'src/v10/PacingSettingsV10.tsx (v11 branch)' },
  { id: 'see-change', screen: 'Check-in', credit: 'built', effect: 'Before and after, and why: feels better +2 points per checked-in chapter, check-in +5 points (assumed).', source: 'src/v10/SteerCheckInV10.tsx (v11 branch)' },
  { id: 'value-moment', screen: 'Check-in', credit: 'built', effect: 'Plus offered after a chapter that helped, from the third on, not at a limit.', source: 'src/v11/ValueMomentV11.tsx' },
  { id: 'trial', screen: 'Plus', credit: 'mock', effect: '7 days free with the timeline and own figures: chance of paying × 1.3 (assumed; nothing is charged).', source: 'src/v11/UpgradeV11.tsx, TrialTimelineV11.tsx' },
  { id: 'indirect-safety', screen: 'Onboarding, Create', credit: 'built', effect: 'Indirect crisis phrases route to help (screenBriefV11).', source: 'admin/data/safetyScreen.ts' },
  { id: 'help-in-check-in', screen: 'Check-in', credit: 'built', effect: 'Get help now on every check-in. No score change: safety, not retention.', source: 'src/v10/SteerCheckInV10.tsx (v11 branch)' },
]
const W11 = (id: V11OfferId) => creditWeight(V11_OFFERS.find((o) => o.id === id)!.credit)
/** Design 11 makes some v10 mocks real: the recap reads only the person's own check-ins (no example month). */
export const V11_REAL: readonly V10OfferId[] = ['recap']
/** A v10 offer's weight on a design: full on design 11 when v11 made it real. */
const Wd = (id: V10OfferId, design: ScoreDesign) => (design === 11 && V11_REAL.includes(id) ? 1 : W(id))

/**
 * Design v15 (guided journeys, src/v15): v14 plus a kickstart to the first
 * StateFlip, five milestones with insights, and in-app coaching. v15 descends
 * from v8 (v13 → v14 → v15), not from v10 or v11, so its walk is the live
 * design's (production v5) with these offers added; v10's and v11's offers are
 * not credited. Credits as in V10_OFFERS; every effect size is ours, assumed
 * and labelled, not measured.
 */
export type V15OfferId = 'kickstart' | 'milestones' | 'milestone-insight' | 'coach-missed' | 'coach-tonight' | 'coach-streak' | 'coach-stall' | 'coach-chat'
export const V15_OFFERS: { id: V15OfferId; screen: string; credit: Credit; effect: string; source: string }[] = [
  { id: 'kickstart', screen: 'Create, /start', credit: 'built', effect: 'Two taps to one StateFlip with what it takes, Begin plays chapter 1: back the next day +2 points (assumed); chapter 1 is a stand-in recording.', source: 'src/v15/KickstartV15.tsx, kickstart.ts' },
  { id: 'milestones', screen: 'Progress, Create', credit: 'built', effect: 'Five milestones from the plan on the person’s own check-ins: back after a week +2 points, day 7 → day 30 carry-over +0.03 (assumed).', source: 'src/v15/milestones.ts, MilestonePathV15.tsx' },
  { id: 'milestone-insight', screen: 'Milestone moment', credit: 'built', effect: 'One sentence from their own check-ins at each milestone: +2 points back the next day for people who want proof (assumed).', source: 'src/v15/MilestoneMomentV15.tsx' },
  { id: 'coach-missed', screen: 'Coach card', credit: 'built', effect: 'After a missed night, no catching up: day 7 → day 30 carry-over +0.03 (assumed, like v11’s welcome back).', source: 'src/v15/coach.ts' },
  { id: 'coach-tonight', screen: 'Coach card', credit: 'built', effect: 'Why tonight matters, with Play, inside the app only: back the next day +1 point (assumed); nothing is sent, so no nagging penalty.', source: 'src/v15/coach.ts' },
  { id: 'coach-streak', screen: 'Coach card', credit: 'built', effect: 'A quiet celebration after three nights: back after a week +1 point (assumed).', source: 'src/v15/coach.ts' },
  { id: 'coach-stall', screen: 'Coach card, chat', credit: 'built', effect: 'One change from the plan’s alternates when it stalls: feels better +2 points (assumed).', source: 'src/v15/coach.ts' },
  { id: 'coach-chat', screen: 'Chat opener', credit: 'built', effect: 'The same moment as Aurelia’s first message: back the next day +1 point (assumed).', source: 'src/v15/CoachOpenerV15.tsx' },
]
const W15 = (id: V15OfferId) => creditWeight(V15_OFFERS.find((o) => o.id === id)!.credit)

/** In every version (from the code), so every walk meets them. */
export const ALL_VERSIONS = [
  'English only.',
  'A personal session needs an account, asked for when the sentence is sent.',
  'The daily check-in sheet opens on every sign-in while the app is a demo.',
  'No voice or sound choice before the first session, and no data statement before typing.',
  'Hitting the free limit (3 sends, then 30 minutes) offers Upgrade: an “Aurelia AI Plus” screen at $10 a month or $100 a year. Nothing can be bought yet, so choosing Plus there is intent, not a sale.',
]

export const STEP_LABEL: Record<StepId, string> = {
  land: 'Lands on Home',
  'quick-play': 'Plays a Quick Start session',
  'sign-in': 'Signs in',
  onboarding: 'Onboarding',
  'first-build': 'Builds their own session',
  finish: 'Finishes the first session',
  'check-in': 'The check-in',
  'hits-cap': 'Hits the free limit',
  upgrade: 'Sees Upgrade (Plus)',
  'come-back': 'Comes back',
}
export const STEPS: StepId[] = ['land', 'quick-play', 'sign-in', 'onboarding', 'first-build', 'finish', 'check-in', 'hits-cap', 'upgrade', 'come-back']

export const AGENT_RULES: Record<AgentId, { name: string; rules: string }> = {
  1: { name: 'Agent v1 rules', rules: 'As in run v1: no calibration. Only someone who cannot read the screen leaves; every other problem only slows them down. Kept to show how far an uncalibrated agent overstates.' },
  2: { name: 'Agent v2 rules', rules: 'As in run v2: look for the no first. A deal breaker the screen hits makes them leave; distrust of AI leaves at the pitch; language and age fail the first screen.' },
  3: { name: 'Agent v3 rules', rules: 'As in run v3: v2’s rules, plus the research evidence. Questions before the first play cost impatient people (the top leave reason at Insight Timer), and return rates are held near the category baseline (day 30 about 3–5% of installs).' },
}

export interface Step {
  id: StepId
  outcome: StepOutcome
  reason: string
}

export interface Walk {
  personaId: string
  steps: Step[]
  /** Heard a session on the first visit. */
  activated: boolean
  tries: Verdict
  completed: boolean
  /** Predicted probabilities. */
  d1: number
  d7: number
  d30: number
  /** Sessions in the first week. */
  plays: number
  feltBetter: number
  ellis: 'very' | 'somewhat' | 'not'
  pays: Verdict
  prices: { tooCheap: number; bargain: number; expensive: number; tooExpensive: number }
  recommends: boolean
  /** U108: chance of hitting the free limit in week one (3 sends, then 30 minutes). */
  capChance: number
  /** U108: chance of choosing Plus on the Upgrade screen, if they hit the limit. */
  plusChance: number
  /** Why they left or stopped coming back. */
  leaveReason: string
  leaveTheme: LeaveTheme
  leftAt?: StepId
}

export type LeaveTheme = 'AI distrust' | 'Language' | 'Account first' | 'Too many questions' | 'Voice and sound' | 'Data and privacy' | 'Nagging prompts' | 'Not their numbers' | 'Price' | 'Nothing brings them back' | 'Stays'

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const r2 = (v: number) => Math.round(v * 100) / 100

export function walk(p: Persona, scored: ScoreDesign, agent: AgentId, run: Pick<BuyerRun, 'version'>): Walk {
  /** Design v15: the live design's walk plus V15_OFFERS (v15 descends from v8, not v10 or v11). */
  const v15 = scored === 15
  const design: ScoreDesign = v15 ? LIVE_DESIGN : scored
  /** Design v10: v5's screens plus the approved features (V10_OFFERS). Every v1–v3 path below is unchanged. */
  const v10 = design >= 10
  /** Design v11: v10 plus the market-validation UX (V11_OFFERS), each at its credit weight. */
  const v11 = design === 11
  const t = p.profile.testing
  const w = wellnessOf(p)
  const deal = (x: string) => p.profile.dealBreakers.includes(x)
  const bar = (x: string) => p.barriers.includes(x)
  const english = p.language === 'English' && !p.flags.includes('reads English as a second language')
  const cannotRead = !english && p.age >= 65 && p.techComfort === 'low'
  const strugglesToRead = !english && !cannotRead && (p.age >= 60 || p.techComfort === 'low')
  const distrust = p.aiAttitude === 'distrustful'
  const account = deal('having to create an account first')
  const impulse = p.profile.decides.startsWith('installs on impulse')
  const voiceRisk = bar('finds most meditation voices irritating') || deal('a voice that sounds fake or salesy')
  const sound = p.flags.includes('autistic, sensitive to sound')
  const nag = bar('gave up on apps that nag with notifications') || deal('notifications every day')
  const privacy = p.privacy === 'very protective' || deal('sharing data with third parties')
  const wantsProof = t.buyTriggers.includes('seeing their own sleep or mood improve in the app') || p.aiAttitude === 'skeptical'
  const soft = agent === 1

  const steps: Step[] = []
  let gone = false
  let leftAt: StepId | undefined
  let leaveReason = ''
  let leaveTheme: LeaveTheme = 'Stays'
  let activated = false
  let stalls = 0
  const add = (id: StepId, outcome: StepOutcome, reason: string, theme?: LeaveTheme) => {
    if (gone) return steps.push({ id, outcome: 'skip', reason: 'Left earlier.' })
    let o = outcome
    if (o === 'leave' && soft && theme !== 'Language') o = 'stall'
    steps.push({ id, outcome: o, reason })
    if (o === 'stall') {
      stalls += 1
    }
    if (o === 'leave') {
      gone = true
      leftAt = id
      leaveReason = reason
      leaveTheme = theme ?? 'Nothing brings them back'
    }
  }

  // 1 · Home
  if (cannotRead) add('land', 'leave', `Reads ${p.language} first and cannot use an English first screen${p.age >= 60 ? ` at ${p.age}` : ''}.`, 'Language')
  else if (distrust) add('land', 'leave', 'Leaves at the pitch: it is an AI that writes the session.', 'AI distrust')
  else if (strugglesToRead) add('land', 'stall', `Reads ${p.language} first; the English screen is slow going.`)
  else if (design >= 3 && p.aiAttitude === 'skeptical') add('land', 'pass', 'Home says plainly what Aurelia is; enough to look further.')
  else add('land', 'pass', english ? 'The pitch fits what they came for.' : 'Gets by in English on the first screen.')

  // 2 · Quick Start before an account
  if (design === 1) add('quick-play', 'skip', 'Not possible in this version: Play asks for an account first.')
  else {
    add('quick-play', 'pass', 'Hears a Quick Start session before giving anything.')
    if (!gone) activated = true
  }

  // 3 · Sign in
  if (account) add('sign-in', 'leave', design === 1 ? 'Asked for an account before hearing anything: a deal breaker.' : 'Asked for an account for their own session: a deal breaker, though they heard one first.', 'Account first')
  else if (privacy) add('sign-in', 'stall', 'Signs up, uneasy: nothing says what happens to what they type.')
  else add('sign-in', 'pass', 'Signs in when sending their sentence.')

  // 4 · Onboarding
  const lowTechOld = p.techComfort === 'low' && p.age >= 65
  if (design === 1) add('onboarding', 'skip', 'No onboarding in this version.')
  else if (v10) {
    if (impulse) add('onboarding', 'stall', 'Three questions, then a counted wait for their chapter; impatient, they wait it out.')
    else if (lowTechOld) add('onboarding', 'pass', 'Three short questions in large type; manageable at their age.')
    else add('onboarding', 'pass', 'Three questions; their sentence becomes their first chapter.')
  } else {
    const questions = design === 3 ? 6 : 5
    const wearableAsk = design === 3 && p.wearable !== 'none'
    if (agent === 3 && impulse && design === 3) add('onboarding', 'leave', 'Six questions before their own session: impatient people delete here (the top leave reason in the research).', 'Too many questions')
    else if (impulse || lowTechOld) add('onboarding', 'stall', `${questions} questions before their own session; ${impulse ? 'impatient, they skip through' : 'slow going at their age'}.`)
    else if (wearableAsk && privacy) add('onboarding', 'stall', `Asked about their ${p.wearable}; it says what it would read, but they hesitate.`)
    else if (wearableAsk) add('onboarding', 'pass', `Says they use a ${p.wearable}; likes being told what it reads.`)
    else add('onboarding', 'pass', 'Answers or skips; their sentence carries through.')
  }

  // 5 · Their own session
  if (design === 1 && impulse) add('first-build', 'leave', 'The chat opens on someone else’s demo conversation; impatient, they close it.', 'Nothing brings them back')
  else if (design === 1) add('first-build', 'stall', 'The chat opens on a demo conversation before theirs; finds their way to their own.')
  else if (!english) add('first-build', 'stall', 'Their session is in English, not their first language.')
  else add('first-build', 'pass', v10 ? 'Their sentence becomes a plan in plain words and chapter 1.' : 'Their sentence becomes their first session.')
  if (!gone && !activated) activated = true

  // 6 · Finishing it
  if (deal('a voice that sounds fake or salesy') && agent >= 2) add('finish', 'leave', 'The voice sounds like an advert to them, and they cannot choose another.', 'Voice and sound')
  else if (voiceRisk || sound) add('finish', 'stall', sound ? 'Music and bells are hard for them; there is no way to turn them off.' : 'The voice grates; there is no voice choice.')
  else if (p.flags.includes('ADHD') && p.length >= 20 && v10) add('finish', 'pass', 'Twenty minutes is long for them; the short track fits the minutes they have.')
  else if (p.flags.includes('ADHD') && p.length >= 20) add('finish', 'stall', 'Twenty minutes is long for them.')
  else add('finish', 'pass', 'Listens to the end.')

  // 7 · The check-in
  if (nag && agent === 3 && impulse && v10) add('check-in', 'stall', 'The check-in after the chapter counts as the day’s; the sheet asks at most once a day, still a prompt they dislike.')
  else if (nag && agent === 3 && impulse) add('check-in', 'leave', 'The check-in sheet opens again on sign-in; they have deleted apps for less.', 'Nagging prompts')
  else if (nag) add('check-in', 'stall', 'The check-in sheet opens on every sign-in; it feels like nagging.')
  else if (design === 1 && wantsProof) add('check-in', 'stall', 'The player shows sample numbers that are not theirs; it reads as invented.')
  else add('check-in', 'pass', design === 1 ? 'Answers the check-in.' : v10 ? 'Rates their mood before and after; one sentence says what the next chapter changes.' : 'Asked “How do you feel now?” after the session.')

  const completed = !gone || leftAt === 'check-in'

  // 8 · Coming back: predicted probabilities
  const levelBonus = w.level === 'struggling' ? 0.1 : w.level === 'coping' ? -0.12 : 0
  const aiBonus = { enthusiastic: 0.05, curious: 0, skeptical: -0.03, distrustful: -0.1 }[p.aiAttitude as 'curious']
  const expBonus = p.experience === 'daily' ? 0.05 : p.experience === 'never' ? -0.02 : 0
  const cueV5 = design === 1 ? (w.level === 'struggling' ? -0.05 : 0) : design === 2 ? 0.08 : 0.12 + (wantsProof ? 0.04 : 0)
  // v10's extra pull to come back, each offer at its credit weight (V10_OFFERS).
  const cueV10 = !v10
    ? 0
    : 0.02 * W('plan') + 0.02 * W('steer') + 0.01 * W('next-card') + (nag ? 0 : 0.03 * W('pacing')) + (p.wearable !== 'none' ? 0.03 * W('proactive') : 0) + (w.level === 'struggling' ? 0.02 * W('safety-route') : 0)
  const cueV11 = !v11 ? 0 : 0.01 * W11('rhythm') + 0.02 * W11('welcome-back') + (nag ? 0 : 0.01 * W11('reminder-learns'))
  const cueV15 = !v15 ? 0 : 0.02 * W15('kickstart') + 0.01 * W15('coach-tonight') + 0.01 * W15('coach-chat') + (wantsProof ? 0.02 * W15('milestone-insight') : 0)
  const cue = cueV5 + cueV10 + cueV11 + cueV15
  const m = 0.19 + 0.04 * (t.pain - 5) + levelBonus + aiBonus + expBonus + cue - 0.04 * stalls - (nag ? 0.03 : 0)
  const inflate = agent === 1 ? 1.5 : 1
  let d1 = gone && !completed ? 0 : clamp(m * inflate * (completed ? 1 : 0.3), 0.02, 0.85)
  let d7 = d1 * (design === 1 ? 0.4 : 0.47)
  // v15: milestones and the streak moment, +3 points back after a week at most, never above day 1.
  if (v15) d7 = Math.min(d1, d7 + 0.02 * W15('milestones') + 0.01 * W15('coach-streak'))
  let d30 = d7 * (v10 ? 0.4 + 0.05 * Wd('recap', design) + (v11 ? 0.03 * W11('welcome-back') : 0) : design === 3 ? 0.4 + (v15 ? 0.03 * W15('milestones') + 0.03 * W15('coach-missed') : 0) : 0.35)
  if (agent === 3) d30 = Math.min(d30, 0.15)
  if (!activated) d1 = d7 = d30 = 0
  const plays = !activated ? 0 : completed ? r2(1 + 2 * d1 + 6 * d7) : 1

  if (!gone && d7 < 0.12) {
    leaveTheme = design === 1 && w.level !== 'coping' ? 'Not their numbers' : 'Nothing brings them back'
    leaveReason = w.level === 'coping' ? 'Doing fine most days; nothing calls them back.' : design === 1 ? 'Nothing waits for them tomorrow, and the progress shown is not theirs.' : 'Too much friction on the way for the habit to start.'
  }
  if (!gone && d7 >= 0.12) leaveReason = design === 1 ? 'Might come back on a bad night; nothing asks them to.' : 'Comes back for the next chapter.'

  const feltV10 = v10 ? 0.03 * W('steer') + (p.flags.some((f) => /chronic pain|medication/i.test(f)) ? 0.02 * W('safety-notes') : 0) + (v11 ? 0.02 * W11('see-change') : 0) : v15 ? 0.02 * W15('coach-stall') : 0
  const feltBetter = completed ? r2(clamp(0.55 + (w.level === 'struggling' ? 0.08 : 0) - (voiceRisk ? 0.15 : 0) - (sound ? 0.1 : 0) - (design === 1 && wantsProof ? 0.05 : 0) + feltV10)) : 0
  const ellis: Walk['ellis'] = !activated || !completed ? 'not' : t.pain >= 7 && feltBetter >= 0.55 && d7 >= 0.15 ? 'very' : d7 >= 0.08 ? 'somewhat' : 'not'

  const local = priceSeen(run, p.country).usd
  const ppp = local / 9.99
  const anchor = ({ 'free only': 2, 'up to $5 a month': 5, 'up to $10 a month': 10, 'more if it clearly works': 13 } as Record<string, number>)[p.willingnessToPay] ?? 5
  const a = anchor * (p.income === 'high' ? 1.2 : p.income === 'low' ? 0.8 : 1) * (ppp < 0.8 ? ppp + 0.2 : 1)
  const prices = { tooCheap: r2(a * 0.2), bargain: r2(a * 0.5), expensive: r2(a), tooExpensive: r2(a * 1.5) }
  const freeOnly = p.willingnessToPay === 'free only'
  const pays: Verdict = !completed || !activated ? 'no' : !freeOnly && local <= prices.expensive && d7 >= 0.2 ? 'yes' : (!freeOnly || t.pain >= 8) && local <= prices.tooExpensive ? 'maybe' : 'no'
  const recommends = completed && feltBetter >= 0.55 && p.aiAttitude !== 'skeptical' && d7 >= 0.1

  // Tries: heard a session and got through their own first one. Two snags on the way, or leaving
  // after the first play, make it a maybe: the hand-played runs answered the whole first visit.
  const firstVisit = steps.filter((x) => STEPS.indexOf(x.id) <= STEPS.indexOf('finish'))
  const tries: Verdict = !activated ? 'no' : (gone && leftAt !== 'check-in') || firstVisit.filter((x) => x.outcome === 'stall').length >= 2 ? 'maybe' : 'yes'

  // U108 · The free limit and the Upgrade screen ($10 a month, $100 a year), both in every version.
  // Production v1 counts the limit from the first message, so it can hit before their own session.
  const capChance = !activated || (gone && !completed) ? 0 : clamp(0.12 + 0.6 * d1 + (w.level === 'struggling' ? 0.12 : 0) + (design === 1 ? 0.2 : 0), 0, 0.9)
  const plusChance = capChance === 0 ? 0 : clamp((pays === 'yes' ? 0.35 : pays === 'maybe' ? 0.12 : 0.02) * (design === 1 ? 0.6 : 1) * (design >= 3 && wantsProof ? 1.15 : 1) * (v11 ? 1 + 0.3 * W11('trial') : 1), 0, 0.6)
  if (gone) {
    steps.push({ id: 'hits-cap', outcome: 'skip', reason: 'Left earlier.' }, { id: 'upgrade', outcome: 'skip', reason: 'Left earlier.' })
  } else if (capChance < 0.35) {
    steps.push(
      { id: 'hits-cap', outcome: 'skip', reason: `Unlikely to use it enough to reach the limit in week one (${Math.round(capChance * 100)}%).` },
      { id: 'upgrade', outcome: 'skip', reason: 'Does not reach the Upgrade screen.' },
    )
  } else {
    steps.push({
      id: 'hits-cap',
      outcome: design === 1 && !completed ? 'stall' : 'pass',
      reason: design === 1 ? 'The limit counts from the first message, so it can stop them before their own session.' : `Likely to reach the limit while asking for changes (${Math.round(capChance * 100)}%).`,
    })
    steps.push({
      id: 'upgrade',
      outcome: plusChance >= 0.25 ? 'pass' : 'stall',
      reason:
        plusChance >= 0.25
          ? `Would consider Plus at $10 a month (${Math.round(plusChance * 100)}%).`
          : freeOnly
            ? 'Free only: waits out the 30 minutes instead.'
            : `$10 a month, with nothing on the screen about their own progress; waits instead (${Math.round(plusChance * 100)}%).`,
    })
  }
  steps.push({ id: 'come-back', outcome: gone ? 'skip' : d7 >= 0.12 ? 'pass' : 'stall', reason: gone ? 'Left earlier.' : leaveReason })
  if (gone && !leaveReason) leaveReason = 'Left.'
  if (!gone && pays === 'no' && leaveTheme === 'Stays' && local > prices.tooExpensive) leaveTheme = 'Price'
  return { personaId: p.id, steps, activated, tries, completed, d1: r2(d1), d7: r2(d7), d30: r2(d30), plays, feltBetter, ellis, pays, prices, recommends, capChance: r2(capChance), plusChance: r2(plusChance), leaveReason, leaveTheme, leftAt }
}

/* ---------------------------------------------------------------- Reports */

export interface Metric {
  id: string
  label: string
  value: string
  /** What the number is compared with. */
  benchmark?: string
  /** predicted: the agent's estimate; only people can measure it. */
  kind: 'predicted' | 'estimate'
}

export interface Report {
  agent: AgentId
  design: ScoreDesign
  run: BuyerRun
  walks: Walk[]
  funnel: { step: StepId; reached: number; stalled: number; left: number }[]
  metrics: Metric[]
  leaveReasons: [LeaveTheme, number][]
  activation: number
  completion: number
  d1: number
  d7: number
  d30: number
  plays: number
  ellis: number
  paysYes: number
  /** U108: share expected to hit the free limit in week one, and of those, to choose Plus. */
  capHit: number
  capToPlus: number
  paysMaybe: number
}

const pct = (x: number) => `${Math.round(x * 100)}%`
const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  const i = Math.floor(s.length / 2)
  return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2
}

/** The panel each agent version was played on: v1's 10, v2's 36, v3's 36. */
export function runOfAgent(agent: AgentId): BuyerRun {
  return BUYER_RUNS.find((r) => r.version === agent)!
}

export function report(agent: AgentId, design: ScoreDesign): Report {
  const run = runOfAgent(agent)
  const people = personasOf(run)
  const walks = run.panel.personaIds.map((id) => walk(people.get(id)!, design, agent, run))
  const n = walks.length
  const funnel = STEPS.map((step) => {
    const at = walks.map((w) => w.steps.find((s) => s.id === step)!)
    return { step, reached: at.filter((s) => s.reason !== 'Left earlier.').length, stalled: at.filter((s) => s.outcome === 'stall').length, left: at.filter((s) => s.outcome === 'leave').length }
  })
  const act = walks.filter((w) => w.activated)
  const done = walks.filter((w) => w.completed && w.activated)
  const activation = act.length / n
  const completion = act.length ? done.length / act.length : 0
  const d1 = mean(walks.map((w) => w.d1))
  const d7 = mean(walks.map((w) => w.d7))
  const d30 = mean(walks.map((w) => w.d30))
  const plays = mean(act.map((w) => w.plays))
  const active = walks.filter((w) => w.d7 > 0)
  const weight = active.reduce((s, w) => s + w.d7, 0)
  const ellis = weight ? active.filter((w) => w.ellis === 'very').reduce((s, w) => s + w.d7, 0) / weight : 0
  const felt = mean(done.map((w) => w.feltBetter))
  const paysYes = walks.filter((w) => w.pays === 'yes').length
  const paysMaybe = walks.filter((w) => w.pays === 'maybe').length
  const capHit = mean(walks.map((w) => w.capChance))
  const capWeight = walks.reduce((sum, w) => sum + w.capChance, 0)
  const capToPlus = capWeight ? walks.reduce((sum, w) => sum + w.capChance * w.plusChance, 0) / capWeight : 0
  const rec = done.length ? done.filter((w) => w.recommends).length / done.length : 0
  const reasons = new Map<LeaveTheme, number>()
  for (const w of walks) if (w.leaveTheme !== 'Stays') reasons.set(w.leaveTheme, (reasons.get(w.leaveTheme) ?? 0) + 1)
  const leaveReasons = [...reasons.entries()].sort((a, b) => b[1] - a[1])
  const biggest = [...funnel].sort((a, b) => b.left + b.stalled * 0.25 - (a.left + a.stalled * 0.25))[0]
  const metrics: Metric[] = [
    { id: 'activation', label: '1 · Activation: hears a session on the first visit', value: pct(activation), kind: 'predicted' },
    { id: 'funnel', label: '2 · Where the funnel loses most', value: `${STEP_LABEL[biggest.step]} (${biggest.left} leave, ${biggest.stalled} slowed)`, kind: 'predicted' },
    { id: 'completion', label: '3 · Finishes the first own session', value: pct(completion), benchmark: 'of those who heard one', kind: 'estimate' },
    { id: 'retention', label: '4 · Comes back on day 1 / 7 / 30', value: `${pct(d1)} / ${pct(d7)} / ${pct(d30)}`, benchmark: 'day 30 in the category: 3–5% of installs', kind: 'estimate' },
    { id: 'plays', label: '5 · Sessions in week one', value: plays.toFixed(1), benchmark: 'per person who heard one', kind: 'estimate' },
    { id: 'felt', label: '6 · Feels better after the session', value: pct(felt), benchmark: 'of those who finished', kind: 'estimate' },
    { id: 'ellis', label: '7 · “Very disappointed” without it', value: pct(ellis), benchmark: '40% is the usual product–market fit bar', kind: 'estimate' },
    {
      id: 'pay',
      label: '8 · Hits the free limit → chooses Plus',
      value: `${pct(capHit)} hit it · ${pct(capToPlus)} of them choose Plus`,
      benchmark: `the Upgrade screen asks $10 a month or $100 a year; nothing can be bought yet. Asked directly after a week: ${paysYes} yes, ${paysMaybe} maybe of ${n}; fair band $${median(walks.map((w) => w.prices.bargain)).toFixed(2)}–$${median(walks.map((w) => w.prices.expensive)).toFixed(2)} a month`,
      kind: 'predicted',
    },
    { id: 'recommend', label: '9 · Would recommend it', value: pct(rec), benchmark: 'of those who finished', kind: 'predicted' },
    { id: 'reasons', label: '10 · Top reasons they leave', value: leaveReasons.slice(0, 3).map(([k, v]) => `${k} (${v})`).join(', ') || 'none', kind: 'predicted' },
  ]
  return { agent, design, run, walks, funnel, metrics, leaveReasons, activation, completion, d1, d7, d30, plays, ellis, paysYes, paysMaybe, capHit, capToPlus }
}

/**
 * How closely the coded rules reproduce the hand-played answers on the app
 * as it was when those runs were played (closest to production v3).
 */
export function agreement() {
  const out: { run: number; label: string; exact: number; opposite: number; n: number }[] = []
  for (const agent of [2, 3] as const) {
    const run = runOfAgent(agent)
    const people = personasOf(run)
    let exact = 0
    let opposite = 0
    for (const a of run.answers) {
      const w = walk(people.get(a.personaId)!, 3, agent, run)
      const hand = agent === 3 ? a.control!.tries : a.tries
      if (w.tries === hand) exact += 1
      if ((w.tries === 'yes' && hand === 'no') || (w.tries === 'no' && hand === 'yes')) opposite += 1
    }
    out.push({ run: agent, label: agent === 3 ? 'Run v3, offer A (today)' : 'Run v2', exact, opposite, n: run.answers.length })
  }
  return out
}
