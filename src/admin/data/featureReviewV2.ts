// Feature review v2 (December 2026): the consumer app's features in depth,
// with a statistical impact for each. Admin → Overview → Feature review and
// its printable report (/admin/feature-review/print). Staging only
// (RELEASES.featureReview). Long form: docs/research/feature-review-2026-12.md.
//
// Everything is simulated. The impact of each feature is a Monte Carlo run on
// the same footing as predictions.ts: today's value of its goal comes from the
// buyer agents (productGoalsLive), multiplied in every draw by the simulated →
// real gap (AGENT_GAP); the feature then adds its assumed uplift with the
// chance the persona agents give it (predictions.candidates() where the
// feature is a candidate there, else the persona review score). Targets come
// from productGoals.ts only. Same seed, 2,000 draws, common random numbers, so
// every figure is deterministic and a difference between features comes from
// the features alone.

import { FEATURES as REVIEWED, PERSONAS, RECOMMENDATIONS, cellScore, featureScore, type PersonaId, type ReviewedFeature, type Score } from './featureReview'
import { AGENT_GAP, DRAWS, SEED, candidates, quantile, rng, triangular } from './predictions'
import { goal, type MetricId } from './productGoals'
import { currentValues } from './productGoalsLive'
import { runAgents } from './simulationQuality'

/* ============================================================ Types */

export type DesignVersion = 'v5' | 'v6' | 'v7' | 'v8' | 'v9'
export const DESIGN_VERSIONS: DesignVersion[] = ['v5', 'v6', 'v7', 'v8', 'v9']

export interface Spec {
  stories: string[]
  flow: string[]
  states: { name: string; line: string }[]
  acceptance: string[]
}

export interface AppFeature {
  id: string
  name: string
  /** Existing in the app today, or a recommended new feature. */
  status: 'existing' | 'new'
  screens: string[]
  /** Design versions it appears in (empty for a new feature). */
  versions: DesignVersion[]
  versionNote: string
  current: string
  problem: string
  evidence: string[]
  /** One reason per persona, behind their score. */
  reasons: Record<PersonaId, string>
  recommendation: string
  priority: 'Must' | 'Should' | 'Could'
  /** The business owner approved it as recommended on 10 Dec 2026 (APPROVAL); next to build. Set on the top seven only. */
  approved?: boolean
  spec: Spec
  effort: [number, number]
  backend: boolean
  dependencies: string[]
  /** The goal the recommendation moves (productGoals.ts), its uplift in points and where that comes from. */
  metric: MetricId
  uplift: [number, number]
  /** A predictions.ts candidate this feature is, if any (its uplift and chance are used). */
  candidate?: string
  /** For a new feature: the rubric and need fit projected from the spec (ours). */
  projected?: Pick<ReviewedFeature, 'rubric' | 'need'>
  /** True where one of the three real interviews supports the problem. */
  interviewBacked: boolean
}

/** Real v9 screenshots (public/versions/v9) where the recommended state already exists in v9. */
export const SCREENSHOTS: Record<string, { src: string; caption: string }> = {
  brief: { src: '/versions/v9/create.webp', caption: 'Create in design v9: one headline and one field.' },
  onboarding: { src: '/versions/v9/onboarding.webp', caption: 'Onboarding in design v9: three questions, the first shown.' },
  words: { src: '/versions/v9/progress.webp', caption: 'Progress in design v9: the journey first, then the analytics.' },
  coins: { src: '/versions/v9/me.webp', caption: 'Me in design v9: no coins, and “Plan” instead of a balance.' },
}

const r = (stretched: string, parent: string, tracker: string, seeker: string, switcher: string, health: string): Record<PersonaId, string> => ({ stretched, parent, tracker, seeker, switcher, health })
const n = (stretched: Score, parent: Score, tracker: Score, seeker: Score, switcher: Score, health: Score): Record<PersonaId, Score> => ({ stretched, parent, tracker, seeker, switcher, health })
const S = (name: string, line: string) => ({ name, line })

/* ============================================================ The features */

export const APP_FEATURES: AppFeature[] = [
  {
    id: 'brief', name: 'One-sentence brief', status: 'existing', screens: ['Create', 'Chat'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'In every version; v9 keeps one headline and one field.',
    current: 'One text field on Create; the sentence becomes the session brief and opens the chat.',
    problem: 'Free text goes straight to the session with no safety screen, so a person describing a crisis gets a relaxation session.',
    evidence: ['Round 2 walkthrough: a crisis sentence reached the session unchanged', 'Readiness model: none of five safety pieces live'],
    reasons: r('Fastest start there is: one line, no setup', 'Works one-handed, but long thoughts get cut short', 'Wants to see what the sentence was turned into', 'Likes saying it in their own words', 'Feels faster than browsing a library', 'Worried nobody checks what they wrote'),
    recommendation: 'Keep the single field; screen every brief before a session is made and route risk to the crisis screen.', priority: 'Must',
    spec: {
      stories: ['As someone in a hard moment, I want the app to notice and point me to real help.', 'As anyone else, I want my sentence to start a session with no extra step.'],
      flow: ['Type a sentence', 'Brief is screened', 'Session is made, or the crisis screen opens'],
      states: [S('Empty', 'Placeholder suggests a feeling, not a goal'), S('Screening', 'Under a second; no spinner unless slower'), S('Flagged', 'Crisis screen replaces the session'), S('Error', 'Keeps the text; offers retry')],
      acceptance: ['Every brief is screened before generation', 'A flagged brief never produces a session', 'The text survives an error or a reload'],
    },
    effort: [1, 2], backend: true, dependencies: ['Safety screen and crisis route'], metric: 'felt', uplift: [1, 2], interviewBacked: false,
  },
  {
    id: 'onboarding', name: 'First-run onboarding', status: 'existing', screens: ['Welcome (after first sign-in)'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'v5–v8 ask the full question set; v9 asks three (goal, feeling, wearable).',
    current: 'v9 asks three questions; earlier versions ask the full set before any value.',
    problem: 'The busiest personas leave before the first chapter when the full set comes first.',
    evidence: ['Round 2: the new parent and the app switcher gave up before the first chapter', 'Placement rule needs only three answers per audience type', 'v9 cut the welcome from 63 to 9 visible words'],
    reasons: r('Three taps, then a session: acceptable', 'Any question before value is one too many', 'Glad the wearable is asked up front', 'Wants a question about meaning, not metrics', 'Compares it with a two-tap start elsewhere', 'Wants the health question asked kindly'),
    recommendation: 'Make the v9 three-question set the default and ask the rest one at a time after check-ins.', priority: 'Must', approved: true,
    spec: {
      stories: ['As a new user, I want to hear something made for me within a minute.', 'As the product team, we want enough answers to place the person in an audience type.'],
      flow: ['Goal', 'How you feel now', 'Wearable (optional)', 'First chapter'],
      states: [S('First run', 'Three screens, one question each'), S('Skipped', 'Defaults to sleep and calm'), S('Returning', 'Never shown again; replay from Settings')],
      acceptance: ['No more than three questions before the first session', 'Skipping still produces a session', 'Later questions appear at most one per check-in'],
    },
    effort: [1, 2], backend: false, dependencies: ['None'], metric: 'activation', uplift: [2, 5], interviewBacked: false,
  },
  {
    id: 'chapter', name: 'Chapter card and daily check-in', status: 'existing', screens: ['Create', 'Progress', 'Player'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'Since the journey in v4; v9 shortens the card copy.',
    current: 'Signed-in Create leads with the next chapter; the player asks “How do you feel now?” after a session.',
    problem: 'The check-in is a face, not a measure, and it steers nothing visible.',
    evidence: ['Interviews: progress from your own check-ins was the most trusted format', 'The AI Judge needs a usable outcome signal'],
    reasons: r('One tap after a session fits the night', 'Easy to answer even when interrupted', 'Wants the check-in to change the next chapter', 'Fine with a feeling, not a score', 'Sees a clear next step', 'Wants to say when something felt worse'),
    recommendation: 'Make the check-in adjust the next chapter and say so in one line.', priority: 'Should', approved: true,
    spec: {
      stories: ['As a user, I want my answer to change what I hear next.', 'As the AI Judge, I need one outcome per chapter.'],
      flow: ['Session ends', 'Check-in (one tap)', 'Next chapter adjusts, with a one-line reason'],
      states: [S('Asked', 'Five faces, one tap'), S('Skipped', 'Next chapter as planned'), S('Worse', 'Gentler next chapter, and the safety line')],
      acceptance: ['Every chapter stores one check-in or a skip', 'A worse answer changes the next chapter', 'The reason is shown in under 15 words'],
    },
    effort: [2, 3], backend: true, dependencies: ['Accounts that keep history'], metric: 'felt', uplift: [1, 3], candidate: 'checkin', interviewBacked: true,
  },
  {
    id: 'player', name: 'Simple player', status: 'existing', screens: ['Player'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'In every version; v9 drops the share button.',
    current: 'Play, pause and a progress line; audio is cached for offline play.',
    problem: 'An interrupted session starts again from the top.',
    evidence: ['Round 2: the new parent stops mid-session most nights', 'Completion of your own first session is below its target'],
    reasons: r('Nothing to learn; it just plays', 'Needs to resume after an interruption', 'Would like the length shown up front', 'Calm screen, no clutter', 'As simple as the apps they know', 'Trusts a quiet player'),
    recommendation: 'Resume where you stopped, and a gentle close when the session ends.', priority: 'Could', approved: true,
    spec: {
      stories: ['As a parent, I want to resume where I stopped.', 'As anyone, I want the session to end gently, not abruptly.'],
      flow: ['Pause or leave', 'Return', 'Resume from the same point'],
      states: [S('Playing', 'Progress line and time left'), S('Paused', 'Resume shown first'), S('Offline', 'Cached audio plays'), S('Ended', 'Check-in appears')],
      acceptance: ['Position is kept for 24 hours', 'Resume within one tap', 'Works offline once cached'],
    },
    effort: [1, 1], backend: false, dependencies: ['None'], metric: 'completion', uplift: [1, 3], interviewBacked: false,
  },
  {
    id: 'words', name: 'Progress in words', status: 'existing', screens: ['Progress'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'Since v5; v9 puts it first on the one Progress view.',
    current: 'A sentence built from the person’s own check-ins, above the analytics.',
    problem: 'The words sit beside analytics that tell the same story in numbers, which the interviews distrusted.',
    evidence: ['Interviews: invented numbers are distrusted', 'v9 Progress grew from 63 to 126 words with the analytics'],
    reasons: r('One sentence is enough at night', 'Reads in seconds', 'Wants the number behind the sentence', 'Exactly the kind of feedback they want', 'Clear and honest', 'Honest words feel safer than charts'),
    recommendation: 'Lead with the words; put the analytics behind “See details”.', priority: 'Could',
    spec: {
      stories: ['As a user, I want to know in one sentence if I am getting better.', 'As a self-tracker, I want the numbers one tap away.'],
      flow: ['Open Progress', 'Read one sentence', 'See details (optional)'],
      states: [S('No check-ins', 'Explains what will appear'), S('Some', 'Sentence from the last week'), S('Mixed', 'Says so plainly')],
      acceptance: ['The sentence uses only the person’s check-ins', 'No sample numbers shown', 'Details open in one tap'],
    },
    effort: [1, 1], backend: false, dependencies: ['Accounts that keep history (for real check-ins)'], metric: 'd30', uplift: [0, 2], interviewBacked: true,
  },
  {
    id: 'why', name: 'Why? on each suggestion', status: 'existing', screens: ['Chat', 'For you'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'Since v5 in the chat; the v8 deck shows a power figure instead.',
    current: 'A Why? under each suggested change in the chat; the swipe deck shows a figure without a reason.',
    problem: 'The deck card says how strong a chapter is but not why it is next.',
    evidence: ['Interviews: all three asked why a change is suggested', 'The causal network already holds the reason'],
    reasons: r('A short reason helps trust the pick', 'Only reads it when curious', 'Wants the reasoning, ideally the data', 'Likes the explanation in plain words', 'A reason makes it feel personal', 'Needs to know it is safe for them'),
    recommendation: 'Show the Judge’s one-line reason on every card and suggestion.', priority: 'Should',
    spec: {
      stories: ['As a user, I want to know why this chapter is next.', 'As a person with a health condition, I want to know it suits me.'],
      flow: ['See a card', 'Read the reason line', 'Open Why? for more'],
      states: [S('Reason known', 'One line under the title'), S('No reason yet', 'Says it is a starting point'), S('Expanded', 'The two inputs that drove it')],
      acceptance: ['Every card has a reason or says it has none', 'Reason under 15 words', 'No invented figures'],
    },
    effort: [1, 2], backend: false, dependencies: ['Live reasons need the AI Judge on the backend'], metric: 'felt', uplift: [1, 2], candidate: 'why', interviewBacked: true,
  },
  {
    id: 'planner', name: 'Coach Planner', status: 'existing', screens: ['Progress → More → Plan'], versions: ['v7', 'v8', 'v9'], versionNote: 'Added in v7; v9 moves it behind More.',
    current: 'Up to three StateFlips with game plans, re-planned after each check-in.',
    problem: 'Three plans at once ask more minutes a day than a new parent has; it reads as homework.',
    evidence: ['Chapter time model: minutes a day decide the days to a flip', 'Buyer agents: the time objection'],
    reasons: r('One goal at a time is all the week allows', 'Three plans is homework they cannot do', 'Loves the plan and the dates', 'Plans feel like targets, not reflection', 'Interesting, not why they came', 'Wants one plan their doctor would agree with'),
    recommendation: 'Start with one StateFlip; unlock a second after the third chapter.', priority: 'Should',
    spec: {
      stories: ['As a busy person, I want one clear plan.', 'As a self-tracker, I want to add a second when ready.'],
      flow: ['Open Plan', 'See one StateFlip and its days', 'Unlock a second after chapter 3'],
      states: [S('One plan', 'Default'), S('Unlockable', 'After the third chapter'), S('Behind', 'Re-plans without blame')],
      acceptance: ['One StateFlip by default', 'A second unlocks only after three chapters', 'Re-plan copy never blames'],
    },
    effort: [1, 2], backend: false, dependencies: ['None'], metric: 'd7', uplift: [1, 3], candidate: 'planner', interviewBacked: false,
  },
  {
    id: 'sources', name: 'Data sources and wearable', status: 'existing', screens: ['Progress → More → Data sources', 'Welcome'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'Wearable question since v5; one list with a connect flow since v6; behind More in v9.',
    current: 'Example readings appear before anything is connected; no line on what is stored.',
    problem: 'Consent comes after the data, which the interviews named as the condition for using a wearable.',
    evidence: ['Interviews: wearables welcome, with consent', 'Readiness model: no supplier connected'],
    reasons: r('Would connect a watch if it took one tap', 'No time to set anything up', 'The main reason they are here', 'Does not want to be measured', 'Expects it, as in other apps', 'Wants to know who sees the data'),
    recommendation: 'Consent first: what is read, what is stored, how to remove it; no example readings before connecting.', priority: 'Should',
    spec: {
      stories: ['As a user, I want to know what is read before I connect.', 'As a self-tracker, I want my real readings, not examples.'],
      flow: ['Choose a source', 'Read what is stored', 'Agree', 'Real readings appear'],
      states: [S('Not connected', 'Says what it would add'), S('Consent', 'Three lines: read, stored, remove'), S('Connected', 'Last sync time'), S('Revoked', 'Data removed, confirmed')],
      acceptance: ['No reading shown before consent', 'Removal deletes stored readings', 'Consent text under 60 words'],
    },
    effort: [1, 1], backend: false, dependencies: ['Real connections need the backend and a supplier'], metric: 'd7', uplift: [0, 1], candidate: 'consent', interviewBacked: true,
  },
  {
    id: 'story', name: '“Your journey” story', status: 'existing', screens: ['Progress'], versions: ['v8', 'v9'], versionNote: 'Added in v8 (Wrapped direction); v9 opens Progress on it.',
    current: 'Story cards of the journey so far; the last card is the one place to share.',
    problem: 'Progress in words, the analytics, the story and the journal tell the same story four ways.',
    evidence: ['Interviews: detail on demand, not on the first screen', 'v8 direction: fewer words, one card at a time'],
    reasons: r('Nice, but one more thing to read', 'Swipes through it in a spare minute', 'Wants the data behind each card', 'Reflective and personal', 'Feels like the apps they like', 'Pleasant; wants it private by default'),
    recommendation: 'Make it the one progress surface: words first, details behind More.', priority: 'Could',
    spec: {
      stories: ['As a user, I want one place that shows how I am doing.', 'As a returning user, I want something new each week.'],
      flow: ['Open Progress', 'Swipe the story', 'More for details'],
      states: [S('New', 'One card: what will appear'), S('Week one', 'Three cards'), S('Later', 'Up to six, newest first')],
      acceptance: ['One progress entry point', 'At most six cards', 'Sharing only from the last card'],
    },
    effort: [1, 2], backend: false, dependencies: ['None'], metric: 'd30', uplift: [0, 2], interviewBacked: true,
  },
  {
    id: 'deck', name: '“For you” swipe deck', status: 'existing', screens: ['Create', 'Progress (v8)'], versions: ['v8', 'v9'], versionNote: 'Added in v8 on Progress; v9 moves it off Progress.',
    current: 'Swipe cards of recommended chapters; swipes are kept only in the browser.',
    problem: 'Sign-in does not persist, so the deck forgets every swipe on reload and cannot learn.',
    evidence: ['Round 2: swipes lost on reload', 'The Judge needs preferences over time'],
    reasons: r('Quick to choose at night', 'One-handed swiping suits them', 'Wants to know what a swipe changes', 'Swiping feels shallow for this', 'Familiar and fast', 'Wants unsafe options never shown'),
    recommendation: 'Remember swipes on the account and say what a swipe teaches the app.', priority: 'Could',
    spec: {
      stories: ['As a user, I want my swipes to make the next cards better.', 'As a user, I want to undo a swipe.'],
      flow: ['Swipe', 'Card saved or dismissed', 'Next cards reflect it'],
      states: [S('Fresh', 'Three to five cards'), S('Empty', 'Says it will refill tomorrow'), S('Undo', 'Last swipe can be undone')],
      acceptance: ['Swipes survive a reload', 'Undo for the last swipe', 'Each card has a reason line'],
    },
    effort: [1, 2], backend: true, dependencies: ['Accounts that keep history'], metric: 'activation', uplift: [0, 2], interviewBacked: false,
  },
  {
    id: 'journal', name: 'Journal', status: 'existing', screens: ['Progress'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'Since v5, kept in the journey.',
    current: 'Free notes in the journey, kept on the device.',
    problem: 'Valuable to a few; an empty page asks effort from everyone else.',
    evidence: ['Round 2: only the seeker and the health persona used it', 'Interviews: reflection wanted, effort not'],
    reasons: r('No time to write', 'Cannot write with one hand', 'Would rather log numbers', 'Core of how they reflect', 'Skips it', 'Useful to tell a doctor how weeks went'),
    recommendation: 'Offer one optional prompt after a check-in instead of an empty page.', priority: 'Could',
    spec: {
      stories: ['As a reflective user, I want a prompt that helps me write.', 'As a busy user, I want to skip it without guilt.'],
      flow: ['Check-in', 'Optional prompt', 'Note saved to the journey'],
      states: [S('Prompted', 'One line, skippable'), S('Written', 'Shown in the story'), S('Private', 'Never shared')],
      acceptance: ['Prompt is optional and skippable in one tap', 'Notes never leave the account', 'No streaks'],
    },
    effort: [1, 1], backend: false, dependencies: ['Accounts that keep history'], metric: 'd30', uplift: [0, 1], interviewBacked: true,
  },
  {
    id: 'library', name: 'Library and Discover', status: 'existing', screens: ['Discover', 'Library'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'In every version; v9 cuts Discover from 344 to 130 words.',
    current: 'Stories and one shelf for you; Library holds created and played sessions.',
    problem: 'Browsing competes with the made-for-you promise and rarely leads to a session.',
    evidence: ['Round 2: low retention score for every persona', 'v9 already removed four shelves'],
    reasons: r('Browsing is what they came to escape', 'No time to browse', 'Finds little to measure', 'Enjoys exploring calmly', 'Familiar from other apps', 'Wants sessions marked safe for them'),
    recommendation: 'Keep one shelf; every card opens a ready session in one tap.', priority: 'Could',
    spec: {
      stories: ['As a user, I want to play something good in one tap.', 'As a seeker, I want to explore without pressure.'],
      flow: ['Open Discover', 'Tap a card', 'Session plays'],
      states: [S('Shelf', 'Up to ten cards'), S('Offline', 'Cached sessions first'), S('Empty', 'Points back to Create')],
      acceptance: ['One tap from card to playing', 'One shelf only', 'Offline shows cached sessions'],
    },
    effort: [1, 1], backend: false, dependencies: ['None'], metric: 'activation', uplift: [0, 2], interviewBacked: false,
  },
  {
    id: 'share', name: 'Sharing a story', status: 'existing', screens: ['Progress (last story card)'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'On every card and the player until v8; v9 keeps it only on the last story card.',
    current: 'v9 shares only from the last card of the journey story.',
    problem: 'Wellness is private; nobody had a reason to share daily.',
    evidence: ['Interviews: sharing needs clear privacy and a reason', 'Therapeutic funnel: no effect on feeling better'],
    reasons: r('Would not share wellness at work', 'Might share a milestone with family', 'Shares numbers, not stories', 'Private practice', 'Shares a monthly recap, maybe', 'Will not share health details'),
    recommendation: 'Share only from a recap, with a line on what is shown.', priority: 'Could',
    spec: {
      stories: ['As a user, I want to share a milestone without revealing details.', 'As a private person, I want sharing never on by default.'],
      flow: ['Open recap', 'Preview what is shown', 'Share'],
      states: [S('Preview', 'Shows exactly what leaves the app'), S('Shared', 'Confirmed'), S('Hidden', 'No share elsewhere')],
      acceptance: ['Preview before every share', 'No health details in the image', 'Share appears in one place only'],
    },
    effort: [1, 1], backend: false, dependencies: ['A monthly recap'], metric: 'ellis', uplift: [0, 1], interviewBacked: true,
  },
  {
    id: 'coins', name: 'Coins and the free limit', status: 'existing', screens: ['Me', 'Invite'], versions: ['v5', 'v6', 'v7', 'v8'], versionNote: 'Shown v5–v8; removed in v9 (no coins, “Plan” in Me).',
    current: 'Removed in v9; the free limit still says stop with no way to pay.',
    problem: 'No persona could say what coins buy; they compete with the one price that matters.',
    evidence: ['Buyer agents: objections are price and trust, never rewards', 'Interviews: points and competition rejected'],
    reasons: r('Does not know what coins are for', 'One more thing to track', 'Prefers a clear price', 'Points feel wrong for wellbeing', 'Compares price, not coins', 'Feels like a game, not care'),
    recommendation: 'Keep coins removed and replace the limit with a clear Plus offer.', priority: 'Should',
    spec: {
      stories: ['As a user, I want one clear price.', 'As the business, we want one paid path.'],
      flow: ['Reach the free limit', 'See the Plus offer', 'Choose'],
      states: [S('Free', 'Sessions left shown plainly'), S('Limit', 'Offer, not a stop'), S('Plus', 'No limit')],
      acceptance: ['No coin anywhere in v9', 'Limit screen links to the offer', 'Price shown in local currency'],
    },
    effort: [1, 1], backend: false, dependencies: ['A clear Plus offer at the free limit'], metric: 'plus', uplift: [0, 1], interviewBacked: true,
  },
  {
    id: 'reminder', name: 'Reminder at the chosen time', status: 'existing', screens: ['After a chapter', 'Settings'], versions: ['v5', 'v6', 'v7', 'v8', 'v9'], versionNote: 'A calendar (.ics) file since v4; no notification in any version.',
    current: 'A calendar file after a chapter; nothing reaches the person on day 2.',
    problem: 'Coming back depends on a calendar file few people add.',
    evidence: ['Business funnel: back after a week is furthest from its target', 'User journey: no touchpoint after the first session'],
    reasons: r('A nudge at 22:00 is exactly right', 'Needs flexible times, not a fixed slot', 'Wants it tied to sleep data', 'A gentle invitation, not a nag', 'Expects push notifications', 'Wants to set quiet days'),
    recommendation: 'A gentle notification at the time the person picks, with flexible pacing.', priority: 'Should', approved: true,
    spec: {
      stories: ['As a user, I want a reminder at the time I choose.', 'As a carer, I want to skip days without losing my place.'],
      flow: ['Finish a chapter', 'Pick a time', 'Notification next day', 'Opens the next chapter'],
      states: [S('Off', 'Asked once after chapter 1'), S('On', 'Time and quiet days'), S('Missed', 'One gentle follow-up, never more'), S('Paused', 'Resumes when asked')],
      acceptance: ['At most one reminder a day', 'Quiet days respected', 'Tapping opens the next chapter'],
    },
    effort: [2, 3], backend: true, dependencies: ['Notifications service', 'Accounts that keep history'], metric: 'd7', uplift: [2, 4], candidate: 'pacing', interviewBacked: false,
  },
  /* ---------------------------------------------------- Recommended new */
  {
    id: 'safety', name: 'Safety screen and crisis route', status: 'new', screens: ['Create', 'Chat', 'Check-in'], versions: [], versionNote: 'Not in any version yet.',
    current: 'Nothing screens a brief or a check-in; there is no route to real help.',
    problem: 'A person in crisis can type it into the brief and get a relaxation session.',
    evidence: ['Readiness model: none of five safety pieces live', 'Therapeutic funnel: no exit for states a session should not treat', 'Persona simulation: the contraindication list lifts quality'],
    reasons: r('Reassured it exists, rarely sees it', 'Needed on the worst nights', 'Wants to know what triggers it', 'Values care over features', 'Expected of any wellness app', 'The feature that decides trust'),
    recommendation: 'Screen every brief and check-in; show a calm crisis screen with local help lines.', priority: 'Must', approved: true,
    spec: {
      stories: ['As a person in crisis, I want to be pointed to real help at once.', 'As the clinical safety lead, I want every flag logged for review.'],
      flow: ['Brief or check-in', 'Screen flags risk', 'Crisis screen with help lines', 'Option to continue with grounding audio'],
      states: [S('Clear', 'Nothing shown'), S('Flagged', 'Crisis screen, calm wording'), S('Unsure', 'Asks one gentle question'), S('Offline', 'Help lines still shown')],
      acceptance: ['Wording approved by the clinical safety lead', 'Help lines for the person’s country', 'Every flag logged without the text leaving the region'],
    },
    effort: [3, 5], backend: true, dependencies: ['Backend screening before generation', 'Clinical review of the wording'], metric: 'felt', uplift: [1, 3],
    projected: { rubric: { ease: 4, value: 4, trust: 5, retention: 3 }, need: n(3, 4, 3, 3, 3, 5) }, interviewBacked: false,
  },
  {
    id: 'persist', name: 'Accounts that keep history', status: 'new', screens: ['Sign in', 'Every screen'], versions: [], versionNote: 'Not in any version; sign-in does not persist by design while data is mock.',
    current: 'Every load starts signed out; check-ins, the story and swipes are lost on reload.',
    problem: 'Day 2 starts from zero, so nothing the person did yesterday shapes today.',
    evidence: ['The AI Judge needs outcome history to choose the next chapter', 'User journey: day 2 starts from zero'],
    reasons: r('Expects to pick up where they left off', 'Needs to resume across devices', 'Without history there is no data', 'Wants the journal kept', 'Every other app remembers them', 'Needs a record to show a doctor'),
    recommendation: 'Real accounts with check-ins, chapters and swipes stored per person.', priority: 'Must',
    spec: {
      stories: ['As a user, I want my progress kept when I come back.', 'As the AI Judge, I need each person’s outcome history.'],
      flow: ['Sign up once', 'Use the app', 'Come back signed in', 'Progress is there'],
      states: [S('Signed out', 'Explains what is kept'), S('Signed in', 'Stays signed in'), S('Offline', 'Queues check-ins'), S('Deleted', 'All data removed')],
      acceptance: ['Stays signed in across reloads', 'Check-ins sync within a minute', 'Delete account removes everything'],
    },
    effort: [2, 4], backend: true, dependencies: ['Backend: accounts, sessions, check-in store'], metric: 'd7', uplift: [2, 4], candidate: 'persist',
    projected: { rubric: { ease: 4, value: 4, trust: 4, retention: 5 }, need: n(4, 4, 5, 3, 4, 4) }, interviewBacked: false,
  },
  {
    id: 'generate', name: 'Real first chapter, with an honest wait', status: 'new', screens: ['Create', 'Generating', 'Player'], versions: [], versionNote: 'Not in any version; the first session is a sample today.',
    current: 'The first session is a ready-made sample.',
    problem: 'A real session takes time to make, and nothing covers the wait.',
    evidence: ['Readiness model: sessions generated: none yet', 'Business funnel: activation is the first target and the first drop'],
    reasons: r('Will wait a minute if told why', 'A wait is fine if it can be left', 'Wants to see what it is building', 'Moved by something made for them', 'Compares with an instant library play', 'Wants it checked before it plays'),
    recommendation: 'Make the first chapter for real; show what is being made and offer a short ready session meanwhile.', priority: 'Must', approved: true,
    spec: {
      stories: ['As a new user, I want my first session to be made for me.', 'As a user, I want to know how long it takes.'],
      flow: ['Brief', 'Honest wait with steps', 'Short grounding audio meanwhile', 'Your chapter plays'],
      states: [S('Making', 'Steps and time left'), S('Ready', 'Plays at once'), S('Slow', 'Offers a notification'), S('Failed', 'Ready-made chapter as fallback')],
      acceptance: ['Time left shown and honest within 20%', 'Fallback chapter when generation fails', 'Leaving the screen does not cancel it'],
    },
    effort: [4, 8], backend: true, dependencies: ['Generation pipeline and suppliers', 'A ready-made first chapter as fallback'], metric: 'activation', uplift: [3, 6], candidate: 'first-chapter',
    projected: { rubric: { ease: 3, value: 5, trust: 4, retention: 4 }, need: n(5, 4, 4, 5, 4, 4) }, interviewBacked: false,
  },
  {
    id: 'scale', name: 'Validated check-in scale', status: 'new', screens: ['Check-in', 'Progress'], versions: [], versionNote: 'Not in any version.',
    current: '“How do you feel?” with five faces.',
    problem: '“Feels better” cannot be shown to a buyer or a clinician without a validated measure.',
    evidence: ['Readiness model: validated scales live: none', 'Buyer agents: trust objection from employer buyers'],
    reasons: r('Fine if it stays under a minute', 'Too long on a bad night', 'Finally a real measure', 'Questionnaires feel clinical', 'Neutral', 'Something a doctor would recognise'),
    recommendation: 'A short validated scale weekly; the one-tap face stays after each session.', priority: 'Should',
    spec: {
      stories: ['As a self-tracker, I want a measure I can trust.', 'As a buyer, I want evidence the app helps.'],
      flow: ['Weekly prompt', 'Four to seven questions', 'Score added to Progress in words'],
      states: [S('Due', 'Once a week'), S('Done', 'Change shown in words'), S('Skipped', 'Asked again in three days')],
      acceptance: ['Takes under a minute', 'Licence checked', 'Scores stored per chapter'],
    },
    effort: [2, 3], backend: true, dependencies: ['Store scores per chapter', 'Licence check for the scale'], metric: 'felt', uplift: [1, 3], candidate: 'scale',
    projected: { rubric: { ease: 3, value: 4, trust: 5, retention: 3 }, need: n(3, 2, 5, 2, 3, 5) }, interviewBacked: false,
  },
  {
    id: 'paywall', name: 'A clear Plus offer at the free limit', status: 'new', screens: ['Free limit', 'Me → Plan'], versions: [], versionNote: 'Not in any version; the limit only says stop.',
    current: 'There is no way to pay.',
    problem: 'The free limit ends the session with nowhere to go.',
    evidence: ['Buyer agents: price is the top objection after trust', 'Business funnel: Plus at the limit has no measured rate'],
    reasons: r('Will pay if the first week worked', 'Price matters with a new baby', 'Wants to see what Plus adds in data', 'Prefers a simple, fair price', 'Compares directly with their old app', 'Needs to know what is covered'),
    recommendation: 'One offer at the limit: what Plus adds, the price, a free week, cancel any time.', priority: 'Could', approved: true,
    spec: {
      stories: ['As a user at the limit, I want to know what paying gets me.', 'As the business, we want one clear paid path.'],
      flow: ['Reach the limit', 'See the offer', 'Start the free week', 'Keep going'],
      states: [S('Offer', 'Three lines and one price'), S('Trial', 'Days left shown'), S('Declined', 'Free tier continues next week')],
      acceptance: ['Price and renewal shown before paying', 'Cancel in two taps', 'No dark patterns'],
    },
    effort: [2, 4], backend: true, dependencies: ['Payments and entitlements'], metric: 'plus', uplift: [2, 5], candidate: 'paywall',
    projected: { rubric: { ease: 4, value: 3, trust: 4, retention: 3 }, need: n(4, 3, 3, 2, 5, 3) }, interviewBacked: false,
  },
  {
    id: 'recap', name: 'A monthly recap in the Wrapped style', status: 'new', screens: ['Progress', 'Notification'], versions: [], versionNote: 'Not in any version; the v8 story is the starting point.',
    current: 'The journey story is always the same.',
    problem: 'Nothing new gives a reason to return after a month.',
    evidence: ['v8 Wrapped direction: story cards are agreed', 'Interviews: a report every few weeks, not a score every day'],
    reasons: r('A monthly look back is enough', 'Glad to see a month’s progress', 'Wants the month in numbers too', 'A reflective ritual', 'The kind of thing they would share', 'Useful before a check-up'),
    recommendation: 'A five-card recap each month from the person’s own check-ins, shareable from the last card.', priority: 'Could',
    spec: {
      stories: ['As a user, I want to see how my month went.', 'As a user, I want to share a milestone safely.'],
      flow: ['Monthly notification', 'Five cards', 'Share from the last card (optional)'],
      states: [S('Not enough data', 'Waits for four check-ins'), S('Ready', 'Five cards'), S('Shared', 'Preview first')],
      acceptance: ['Built only from the person’s data', 'Five cards at most', 'Preview before sharing'],
    },
    effort: [2, 3], backend: true, dependencies: ['A month of history (needs accounts)'], metric: 'd30', uplift: [1, 2], candidate: 'wrapped',
    projected: { rubric: { ease: 4, value: 3, trust: 4, retention: 5 }, need: n(4, 3, 4, 4, 5, 3) }, interviewBacked: true,
  },
]

/* ============================================================ Persona agents */

/** Each of the 38 audience types of the 1,000 agents, read as one of the six review personas (our grouping). */
export const PERSONA_OF_TYPE: Record<string, PersonaId> = {
  'Stress Levels': 'stretched', 'Work-Life Balance': 'stretched', Occupation: 'stretched', 'Income Level': 'stretched', 'Decision-Making Style': 'stretched', 'Platform Usage Time': 'stretched', 'Education Level': 'stretched',
  'Parental Status': 'parent', 'Family Role': 'parent', 'Age & Life Stage': 'parent', 'Recent Life Events': 'parent', 'Relational Wellness': 'parent', 'Social Dynamics': 'parent',
  'Self-Monitoring': 'tracker', 'Activity Level': 'tracker', 'Device Usage': 'tracker', 'Health-Conscious Consumers': 'tracker', 'Diet Preferences': 'tracker', 'Search History': 'tracker', 'Health-Related Interests': 'tracker',
  'Spiritual Practices': 'seeker', 'Spiritual Growth': 'seeker', Mindset: 'seeker', 'Life Goals': 'seeker', 'Wellness Outlook': 'seeker', 'Personality Traits': 'seeker', 'Charity and Causes': 'seeker', 'Environmental Values': 'seeker',
  'Brand Affinity': 'switcher', 'Purchase Behavior': 'switcher', 'Platform Engagement': 'switcher', 'Social Influence': 'switcher', 'Frequency of Participation': 'switcher', Gender: 'switcher', Location: 'switcher', Age: 'switcher',
  'Health Challenges': 'health', 'Emotional Stability': 'health',
}

let AGENTS_BY_PERSONA: Record<PersonaId, number> | null = null
/** Agents of the 1,000 behind each review persona. */
export function agentsByPersona(): Record<PersonaId, number> {
  if (AGENTS_BY_PERSONA) return AGENTS_BY_PERSONA
  const out = Object.fromEntries(PERSONAS.map((p) => [p.id, 0])) as Record<PersonaId, number>
  for (const a of runAgents()) {
    const p = PERSONA_OF_TYPE[a.type]
    if (p) out[p]++
  }
  AGENTS_BY_PERSONA = out
  return out
}

/* ============================================================ Scores */

/** The feature as the review scores it: the persona review for an existing one, the projection for a new one. */
export function reviewedShape(f: AppFeature): ReviewedFeature {
  const existing = REVIEWED.find((x) => x.id === f.id)
  if (existing) return existing
  return { id: f.id, name: f.name, where: f.screens.join(', '), metric: f.metric, rubric: f.projected!.rubric, need: f.projected!.need }
}
export const personaCell = (f: AppFeature, p: PersonaId) => cellScore(reviewedShape(f), p)
export const overallScore = (f: AppFeature) => featureScore(reviewedShape(f))
/** Personas who need it (need fit 4 or 5). */
export const personasServed = (f: AppFeature): PersonaId[] => PERSONAS.filter((p) => reviewedShape(f).need[p.id] >= 4).map((p) => p.id)

/* ============================================================ Impact (Monte Carlo) */

export interface Quantiles { p10: number; p50: number; p90: number }
export type Confidence = 'Medium' | 'Low'
export type Assumption = 'gap' | 'uplift' | 'chance'
export const ASSUMPTION_LABEL: Record<Assumption, string> = {
  gap: 'Today’s simulated level (simulated → real gap)',
  uplift: 'Size of the uplift',
  chance: 'Chance it delivers',
}

export interface Impact {
  id: string
  metric: MetricId
  /** Values as shares 0–1 (all the goals here are shares). */
  baseline: Quantiles
  withFeature: Quantiles
  /** Uplift per draw, in points. */
  lift: Quantiles
  /** Mean uplift in points across the draws. */
  meanLift: number
  /** Cohen’s h between today’s median and today’s median plus the mean uplift (a scale-free effect size for shares). */
  effectSize: number
  target: number
  chanceBase: number
  chanceWith: number
  /** Share of the gap to target the mean uplift closes (0–1; 1 when already at target). */
  gapClosed: number
  chance: number
  chanceSource: string
  agents: number
  personas: number
  confidence: Confidence
  basis: 'Simulated' | 'Simulated, with interview support'
  /** Swing in the expected value with the feature (points), per assumption, largest first. */
  sensitivity: { id: Assumption; swing: number }[]
  driver: Assumption
  /** The larger of the feature’s own assumptions (uplift or chance). */
  featureDriver: Exclude<Assumption, 'gap'>
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const q3 = (xs: number[]): Quantiles => {
  const s = [...xs].sort((a, b) => a - b)
  return { p10: quantile(s, 0.1), p50: quantile(s, 0.5), p90: quantile(s, 0.9) }
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
/** Cohen’s h for two shares: under 0.2 very small, 0.2 small, 0.5 medium, 0.8 large. */
export const cohenH = (p1: number, p2: number) => 2 * Math.asin(Math.sqrt(p2)) - 2 * Math.asin(Math.sqrt(p1))
export const effectLabel = (h: number) => (Math.abs(h) < 0.2 ? 'very small' : Math.abs(h) < 0.5 ? 'small' : Math.abs(h) < 0.8 ? 'medium' : 'large')

/** Delivery chance and uplift: the predictions candidate where there is one, else the persona review score. */
export function chanceOf(f: AppFeature): { chance: number; uplift: [number, number]; source: string } {
  const c = f.candidate ? candidates().find((x) => x.id === f.candidate) : undefined
  if (c) return { chance: c.chance, uplift: c.uplift, source: c.chanceSource === 'unknown' ? 'No persona agent has scored it: 50%' : `Predictions model (${c.chanceSource})` }
  return { chance: Math.round(overallScore(f)) / 100, uplift: f.uplift, source: `Persona review score ${overallScore(f)} of 100` }
}

let GAPS: number[] | null = null
/** The simulated → real gap factor per draw, shared by every feature (common random numbers). */
function gaps(): number[] {
  if (GAPS) return GAPS
  const rand = rng(SEED)
  GAPS = Array.from({ length: DRAWS }, () => triangular(rand(), AGENT_GAP[0], AGENT_GAP[1], AGENT_GAP[2]))
  return GAPS
}

const startOf = (m: MetricId) => currentValues()[m].value ?? 0

let IMPACTS: Map<string, Impact> | null = null

export function impactOf(f: AppFeature): Impact {
  if (!IMPACTS) IMPACTS = new Map()
  const hit = IMPACTS.get(f.id)
  if (hit) return hit
  const g = goal(f.metric)
  const start = startOf(f.metric)
  const { chance, uplift, source } = chanceOf(f)
  const idx = APP_FEATURES.indexOf(f)
  const rand = rng(SEED + 1 + idx)
  const G = gaps()
  const base: number[] = []
  const withF: number[] = []
  const lifts: number[] = []
  for (let d = 0; d < DRAWS; d++) {
    const b = clamp01(start * G[d])
    const delivers = rand() < chance
    const size = uplift[0] + rand() * (uplift[1] - uplift[0])
    const l = delivers ? size : 0
    base.push(b)
    withF.push(clamp01(b + l / 100))
    lifts.push(l)
  }
  const meets = (v: number) => (g.better === 'up' ? v >= g.target : v <= g.target)
  const meanLift = mean(lifts)
  const bMed = q3(base).p50
  const gap = Math.max(0, g.target - bMed) * 100
  const served = personasServed(f)
  const byP = agentsByPersona()
  const midU = (uplift[0] + uplift[1]) / 2
  const swing = {
    gap: start * (AGENT_GAP[2] - AGENT_GAP[0]) * 100,
    uplift: chance * (uplift[1] - uplift[0]),
    chance: (Math.min(1, chance + 0.2) - Math.max(0, chance - 0.2)) * midU,
  }
  const sensitivity = (Object.keys(swing) as Assumption[]).map((id) => ({ id, swing: swing[id] })).sort((a, b) => b.swing - a.swing || a.id.localeCompare(b.id))
  const strong = /persona (review|simulation)/i.test(source) ? 1 : 0
  const score = strong + (f.backend ? 0 : 1) + (f.interviewBacked ? 1 : 0)
  const out: Impact = {
    id: f.id, metric: f.metric,
    baseline: q3(base), withFeature: q3(withF), lift: q3(lifts), meanLift,
    effectSize: cohenH(bMed, clamp01(bMed + meanLift / 100)),
    target: g.target,
    chanceBase: base.filter(meets).length / DRAWS,
    chanceWith: withF.filter(meets).length / DRAWS,
    gapClosed: gap > 0 ? Math.min(1, meanLift / gap) : 1,
    chance, chanceSource: source,
    agents: served.reduce((t, p) => t + byP[p], 0),
    personas: served.length,
    confidence: score >= 2 ? 'Medium' : 'Low',
    basis: f.interviewBacked ? 'Simulated, with interview support' : 'Simulated',
    sensitivity,
    driver: sensitivity[0].id,
    featureDriver: swing.uplift >= swing.chance ? 'uplift' : 'chance',
  }
  IMPACTS.set(f.id, out)
  return out
}

export const impacts = () => APP_FEATURES.map(impactOf)
export const effortMid = (f: AppFeature) => (f.effort[0] + f.effort[1]) / 2

/** Ranked by mean uplift, then by smaller effort. */
export function ranked(): AppFeature[] {
  return [...APP_FEATURES].sort((a, b) => impactOf(b).meanLift - impactOf(a).meanLift || effortMid(a) - effortMid(b) || a.id.localeCompare(b.id))
}

export const TOP_COUNT = 7

/** The business owner's decision in chat on the recommended features (A99, relayed by the product owner). */
export const APPROVAL = { on: '2026-12-10', label: 'Approved, next to build' } as const
export const approvedFeatures = () => APP_FEATURES.filter((f) => f.approved)
export const topFeatures = () => ranked().slice(0, TOP_COUNT)

/** Per goal: today’s median, then each top feature’s mean uplift stacked, against the target. */
export function waterfalls(): { metric: MetricId; start: number; steps: { id: string; name: string; lift: number }[]; end: number; target: number }[] {
  const top = topFeatures()
  const metrics = [...new Set(top.map((f) => f.metric))]
  return metrics.map((m) => {
    const fs = APP_FEATURES.filter((f) => f.metric === m).sort((a, b) => impactOf(b).meanLift - impactOf(a).meanLift).slice(0, 5)
    const start = impactOf(fs[0]).baseline.p50 * 100
    const steps = fs.map((f) => ({ id: f.id, name: f.name, lift: impactOf(f).meanLift }))
    return { metric: m, start, steps, end: start + steps.reduce((t, s) => t + s.lift, 0), target: goal(m).target * 100 }
  })
}

/** Recommendations of the first review that this v2 covers (as a feature or merged into one). */
export const COVERS: Record<string, string> = { safety: 'safety', persist: 'persist', generate: 'generate', onboarding: 'onboarding', scale: 'scale', why: 'why', planner: 'planner', nudge: 'reminder', consent: 'sources', paywall: 'paywall', recap: 'recap', coins: 'coins', share: 'share', progress: 'story' }
export const coveredRecommendations = () => RECOMMENDATIONS.filter((x) => COVERS[x.id])

/* ============================================================ Method and assumptions */

export const METHOD: { title: string; line: string }[] = [
  { title: 'Persona walkthroughs', line: 'Six personas from persona set v5 walked every feature as built on staging, in two rounds, scored on need fit, friction, value, trust and safety, and retention.' },
  { title: 'Persona agents', line: 'The 1,000 generated people behind persona set v5 are grouped into the six personas, so each feature shows how many simulated people it serves.' },
  { title: 'Today’s value', line: 'Each goal starts at the value the buyer agents give it today, and every draw scales it by a simulated → real gap of 0.6 to 1.15 (most likely 0.9), because simulated people tend to over-state.' },
  { title: 'The feature', line: 'Each feature adds an assumed uplift in points, delivered with a chance from the persona agents: the predictions model where the feature is in it, else its persona review score.' },
  { title: 'Monte Carlo', line: '2,000 seeded draws with the same random numbers for every feature. Ranges are the 10th to 90th percentile; the median is the middle draw.' },
  { title: 'Targets', line: 'Every goal and target is the closed pilot target from the product goals tree.' },
]

export const ASSUMPTIONS: string[] = [
  'Nothing here is measured: the personas, the agents and today’s values are simulated, and the three real interviews likely tested an older build.',
  'Uplifts are our assumptions in percentage points, to be replaced by measured results in the closed pilot.',
  'The simulated → real gap (0.6 to 1.15) is our judgement, not a fitted value.',
  'Features are scored one at a time; shipped together, their uplifts may overlap rather than add up.',
  'Effort is in weeks of one team, before the backend plan is reconciled.',
  'The grouping of 38 audience types into six personas is ours.',
]

/* ============================================================ Formatting */

/** A share as a whole percent, or one decimal under 10%. */
export const pctText = (share: number) => {
  const v = share * 100
  return v < 10 ? `${v.toFixed(1)}%` : `${Math.round(v)}%`
}
export const ptsText = (p: number) => `${p >= 0 ? '+' : '−'}${Math.abs(p).toFixed(1)} pts`
export const chanceText = (c: number) => (c < 0.005 && c > 0 ? 'under 1%' : `${Math.round(c * 100)}%`)
export const weeksText = (r: [number, number]) => (r[0] === r[1] ? `${r[0]} week${r[0] === 1 ? '' : 's'}` : `${r[0]}–${r[1]} weeks`)
