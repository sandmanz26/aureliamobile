/**
 * The v14 journey prototype's scenario graph (U290, J387): the single source
 * of truth for every moment from a first open to the StateFlip and four weeks
 * beyond it. Pure and deterministic. The prototype in the app walks it, the
 * admin's Journey graph draws it, `public/proto/scenario-graph.json` exports
 * it (npm run build:proto-graph) for the simulation and the backend team.
 *
 * What comes from the AI brain (src/brain, unchanged):
 *   - chapters to the StateFlip, their days, minutes and deloads: the chapter
 *     repetition schedule (chapterRepetition.ts; pacing.ts's standard mode for
 *     the plans beyond sleep);
 *   - the practice that leads each chapter: flipChapterPlan (flipPlans.ts);
 *   - the plan's own length, so "reaches the StateFlip within the plan" can be
 *     checked: the repetition schedule's chapters to the plan's chapters;
 *   - "it feels easier" is the plan's habit step (belt Green), the StateFlip is
 *     its last step (belt Blue), "kept" is belt Black (four weeks on);
 *   - what a check-in changes: steer (checkInSteer.ts), applied by the engine;
 *   - the reminder wording and the streak tolerance: pacing.ts and
 *     chapterRepetition.ts.
 *
 * What is ours, labelled as such on every page that shows it: the moments
 * themselves, the copy, the choices, and the choice weights (an assumed share
 * of people taking each choice, which the simulation will replace with
 * persona v5 behaviour).
 */
import { badStateRepetition, flipChapterPlan, type BadStateInput } from '../../brain'
import { SLEEP_FLIP_ID } from '../../admin/data/chapters'
import { TOLERANCE_DAYS, type RepPlan } from '../../admin/data/chapterRepetition'
import { ANXIETY_FLIP_ID, LOW_MOOD_FLIP_ID, STRESS_FLIP_ID, templateOf } from '../../admin/data/flipPlans'
import type { MetricId } from '../../admin/data/productGoals'
import { stateFlipById } from '../../admin/data/stateFlips'
import { BAD_SCORE, GOOD_SCORE } from '../../admin/data/stateFlipSleep'
import type { SteerChange } from '../../admin/data/checkInSteer'

export const GRAPH_VERSION = '1.0'

/* ============================================================ Types */

export type FlipKey = 'sleep' | 'stress' | 'anxiety' | 'low-mood'
export const FLIP_KEYS: FlipKey[] = ['sleep', 'stress', 'anxiety', 'low-mood']

export type StageId = 'arrive' | 'first' | 'return' | 'build' | 'coach' | 'milestone' | 'setback' | 'flip' | 'exit'
export type ScreenId = 'create' | 'discover' | 'chat' | 'player' | 'checkin' | 'progress' | 'notification' | 'milestone' | 'safety' | 'none'
export type Clock = 'morning' | 'afternoon' | 'evening' | 'night'
export type MilestoneId = 'first-calm' | 'three-in-row' | 'halfway' | 'feels-easier' | 'flipped' | 'kept'
export type CoachKind = 'morning' | 'tonight' | 'missed' | 'streak' | 'stalled'
export type Feeling = 'calmer' | 'same' | 'worse' | 'unsafe' | 'partial'

/** What a choice (or a node, on entering it) does to the journey. Read by the engine and by the simulation. */
export interface Effect {
  /** The brief chose this StateFlip; starts the journey. */
  flip?: FlipKey
  /** Start a new StateFlip after one is done (keeps the day count). */
  newFlip?: boolean
  /** Minutes the person said they have (the three questions). */
  minutes?: number
  /** A chapter was played (counts it, moves the streak). */
  play?: boolean
  /** Played, but not to the end. */
  partial?: boolean
  /** The check-in answer, steered by the brain's `steer`. */
  feel?: Feeling
  /** A day without a chapter (the next morning comes). */
  miss?: boolean
  clearMissed?: boolean
  /** Two minutes shorter from now on (short track; at least 3). */
  shorter?: boolean
  /** Asked to move faster: the next chapter is new, not a repeat. */
  paceUp?: boolean
  /** Keep the practice the steer wanted to swap. */
  keepLead?: boolean
  pause?: boolean
  resume?: boolean
  /** The next day starts (morning). */
  nextDay?: boolean
  /** Jump this many days. */
  days?: number
  clock?: Clock
  milestone?: MilestoneId
  maintenance?: boolean
  recapShown?: boolean
  /** The rough week is named (Progress shows it). */
  rough?: boolean
}

/** A condition a router checks against the journey, in order; the first that holds wins. */
export type Condition =
  | { kind: 'always' }
  | { kind: 'referral' }
  | { kind: 'milestone-due'; milestone: MilestoneId }
  | { kind: 'chapter-is'; chapter: number }
  | { kind: 'steer'; change: SteerChange }
  | { kind: 'low-in-row'; count: number }
  | { kind: 'streak-every'; days: number }
  | { kind: 'recap-due'; day: number }
  | { kind: 'missed-at-least'; count: number }
  | { kind: 'tonight'; chapter: 'deload' | 'repeat' }

export interface Choice {
  id: string
  label: string
  /** The set outcome, in plain words. */
  outcome: string
  next: string
  effect?: Effect
  /** Assumed share of people taking this choice (ours, 0–1; a node's weights sum to 1). */
  weight: number
}

export interface Route {
  when: Condition
  to: string
  why: string
  effect?: Effect
}

export interface ScenarioNode {
  id: string
  stage: StageId
  title: string
  screen: ScreenId
  time: Clock | 'any'
  /** Aurelia's action in system language (tokens in braces are filled from the journey). */
  system: string
  /** What the person reads (tokens in braces are filled from the journey). */
  copy: string
  choices: Choice[]
  /** Router nodes: no screen of their own, they pick the next node from the journey. */
  routes?: Route[]
  onEnter?: Effect
  productMetric: MetricId
  wellnessMetric: MetricId
  milestone?: MilestoneId
  coach?: CoachKind
  dropOff?: boolean
  /** End of a path: lost, or the StateFlip kept. */
  terminal?: 'lost' | 'kept'
}

export interface ChapterFact {
  n: number
  lead: string
  minutes: number
  kind: 'build' | 'deload'
  /** Day of the journey it falls on (the repetition schedule). */
  day: number
  layer: 'mood' | 'habit' | 'skill'
  revisits: number
}

export interface FlipFacts {
  key: FlipKey
  flip: string
  label: string
  title: string
  bad: string
  good: string
  /** The catalogue session the prototype's player opens (a stand-in: nothing is generated). */
  slug: string
  /** The plan's chapters (flipChapterPlan). */
  planChapters: number
  /** Chapters to the StateFlip on the repetition schedule. */
  flipChapter: number
  /** The plan's range a StateFlip must land in: [repetition, plan]. */
  range: [number, number]
  halfway: number
  /** "It feels easier": the habit step (belt Green). */
  easier: number
  learnt: number
  deloads: number[]
  days: number
  firstLead: string
  firstReason: string
  chapters: ChapterFact[]
}

export interface StageInfo { id: StageId; label: string; line: string }
export interface MilestoneInfo { id: MilestoneId; label: string; line: string; when: string }

export interface ScenarioGraph {
  version: string
  start: string
  stages: StageInfo[]
  milestones: MilestoneInfo[]
  nodes: ScenarioNode[]
  plans: Record<FlipKey, FlipFacts>
  /** Constants the engine reads from the brain. */
  rules: { toleranceDays: number; recapDay: number; streakEvery: number; keptDays: number; badScore: number; goodScore: number }
  sources: string[]
}

/* ============================================================ The plans, from the brain */

const FLIP_ID: Record<FlipKey, string> = { sleep: SLEEP_FLIP_ID, stress: STRESS_FLIP_ID, anxiety: ANXIETY_FLIP_ID, 'low-mood': LOW_MOOD_FLIP_ID }
const LABEL: Record<FlipKey, string> = { sleep: 'Sleep', stress: 'Stress', anxiety: 'Anxiety', 'low-mood': 'Low mood' }
const SLUG: Record<FlipKey, string> = { sleep: 'dream-drift', stress: 'ocean-breath', anxiety: 'deep-grounding', 'low-mood': 'golden-hour' }
/** Sleep has no curated first-pick reasons (its template predates them); this line is ours. */
const SLEEP_REASON = 'The sleep plan starts with the breath: it settles the body before it asks anything of the mind.'

/** Option B (U296): each StateFlip at its own speed and chance; sleep with no bad state is sleepRepetition, unchanged. */
function repetitionFor(key: FlipKey, bad: BadStateInput = {}): RepPlan {
  return badStateRepetition(FLIP_ID[key], bad)
}

export function flipFacts(key: FlipKey, bad: BadStateInput = {}): FlipFacts {
  const id = FLIP_ID[key]
  const plan = flipChapterPlan(id, bad)
  const rep = repetitionFor(key, bad)
  const sf = stateFlipById(id)
  const leadAt = (n: number) => plan[Math.min(plan.length, n) - 1]?.drivers.find((d) => d.role === 'Leads')?.name ?? 'a practice'
  const chapters: ChapterFact[] = rep.chapters.map((c) => ({ n: c.chapter, lead: leadAt(c.chapter), minutes: c.minutes, kind: c.kind, day: c.day, layer: c.layer, revisits: c.revisits.length }))
  const belt = (name: string) => rep.belts.find((b) => b.belt === name)?.chapter
  const mid = (rep.input.start + GOOD_SCORE) / 2
  const halfway = rep.chapters.find((c) => c.scoreAfter >= mid)?.chapter ?? Math.ceil(chapters.length / 2)
  const t = templateOf(id)
  return {
    key,
    flip: id,
    label: LABEL[key],
    title: sf?.title ?? LABEL[key],
    bad: sf?.bad ?? '',
    good: sf?.good ?? '',
    slug: SLUG[key],
    planChapters: plan.length,
    flipChapter: belt('Blue') ?? chapters.length,
    range: [Math.min(chapters.length, plan.length), Math.max(chapters.length, plan.length)],
    halfway,
    easier: belt('Green') ?? halfway + 1,
    learnt: belt('Yellow') ?? 1,
    deloads: rep.deloads,
    days: rep.outcome.days,
    firstLead: leadAt(1),
    firstReason: t?.firstPick.reasons[1] ?? SLEEP_REASON,
    chapters,
  }
}

/* ============================================================ The moments */

const c = (id: string, label: string, next: string, weight: number, outcome: string, effect?: Effect): Choice => ({ id, label, next, weight, outcome, ...(effect ? { effect } : {}) })

export const STAGES: StageInfo[] = [
  { id: 'arrive', label: 'First visit', line: 'Someone opens Aurelia for the first time.' },
  { id: 'first', label: 'Chapter 1', line: 'Three questions, a first chapter, how it felt.' },
  { id: 'return', label: 'Coming back', line: 'The morning after: return, or not.' },
  { id: 'build', label: 'Chapters 2 to N', line: 'Tonight’s chapter: new, a repeat or a lighter deload, then a check-in.' },
  { id: 'coach', label: 'Coach outreach', line: 'Aurelia speaks first: mornings, before tonight, after a miss, on a streak, when stalled.' },
  { id: 'milestone', label: 'Milestones', line: 'Moments worth stopping for.' },
  { id: 'setback', label: 'Rough week and safety', line: 'When it gets heavier: gentler chapters, or a route to care.' },
  { id: 'flip', label: 'StateFlip and beyond', line: 'The StateFlip, then four weeks on a lighter dose.' },
  { id: 'exit', label: 'Drop-off and win-back', line: 'Where people leave, and the one message that might bring them back.' },
]

export const MILESTONES: MilestoneInfo[] = [
  { id: 'first-calm', label: 'First calm night', line: 'The first check-in that says calmer.', when: 'First check-in of “calmer”' },
  { id: 'three-in-row', label: 'Three in a row', line: 'Three chapters in a row, no missed day between.', when: 'Streak reaches 3 (rest days on the schedule and a miss within the tolerance hold it)' },
  { id: 'halfway', label: 'Halfway', line: 'Half the way from where you started to good.', when: 'Score passes the midpoint (repetition schedule)' },
  { id: 'feels-easier', label: 'It feels easier', line: 'The practice has become a routine.', when: 'The plan’s habit step (belt Green)' },
  { id: 'flipped', label: 'Flipped', line: 'The StateFlip: the bad state turned good.', when: 'The plan’s last step (belt Blue)' },
  { id: 'kept', label: 'Kept four weeks', line: 'Still good four weeks later, on a lighter dose.', when: 'Belt Black: four weeks of maintenance' },
]

const NODES: ScenarioNode[] = [
  /* -------- First visit */
  {
    id: 'first_visit', stage: 'arrive', title: 'First open', screen: 'create', time: 'evening',
    system: 'SHOW create.hero · composer focused · no account asked yet',
    copy: 'How do you want to feel? Tell me in a sentence. Three minutes is enough to start.',
    choices: [
      c('tell', 'Tell Aurelia how I feel', 'brief', 0.55, 'The chat opens on the first of three questions.'),
      c('browse', 'Look around first', 'browse', 0.3, 'Discover opens; nothing is asked of them.'),
      c('leave', 'Close the app', 'drop_bounce', 0.15, 'They leave before saying anything.'),
    ],
    productMetric: 'activation', wellnessMetric: 'felt',
  },
  {
    id: 'browse', stage: 'arrive', title: 'Looks around', screen: 'discover', time: 'evening',
    system: 'SHOW discover · hero = tonight’s chapter · nudge after 20s',
    copy: 'Everything here can be shaped to you. Start with how you feel and I’ll make the first one tonight.',
    choices: [
      c('start', 'Start with a feeling', 'brief', 0.6, 'The chat opens on the first question.'),
      c('leave', 'Leave', 'drop_bounce', 0.4, 'They leave after browsing.'),
    ],
    productMetric: 'activation', wellnessMetric: 'felt',
  },
  /* -------- Chapter 1 */
  {
    id: 'brief', stage: 'first', title: 'The brief', screen: 'chat', time: 'evening',
    system: 'ASK q1 “How are you, in a sentence?” → screenBrief(text) → matchBrief(text) → StateFlip',
    copy: 'How are you, in a sentence?',
    choices: [
      c('sleep', 'I can’t switch off at night', 'three_questions', 0.4, 'Matched to sleep; the sleep plan.', { flip: 'sleep' }),
      c('stress', 'Work stress won’t let go', 'three_questions', 0.25, 'Matched to stress; the stress plan.', { flip: 'stress' }),
      c('anxiety', 'I’m on edge all the time', 'three_questions', 0.2, 'Matched to anxiety; the plan opens on grounding.', { flip: 'anxiety' }),
      c('low', 'Everything feels flat', 'three_questions', 0.15, 'Matched to low mood; the low-mood plan.', { flip: 'low-mood' }),
    ],
    productMetric: 'activation', wellnessMetric: 'felt',
  },
  {
    id: 'three_questions', stage: 'first', title: 'Two more questions', screen: 'chat', time: 'evening',
    system: 'ASK q2 strength · q3 minutes tonight → firstChapter(flip={flipId}) · Fast preset, 40 s budget',
    copy: 'How strong does it feel, and how many minutes do you have tonight?',
    choices: [
      c('mild', 'A little · 3 minutes', 'chapter1_made', 0.4, 'Chapter 1 fits in three minutes.', { minutes: 3 }),
      c('moderate', 'Quite a lot · 5 minutes', 'chapter1_made', 0.4, 'Chapter 1 is up to five minutes.', { minutes: 5 }),
      c('severe', 'A lot · 10 minutes', 'chapter1_made', 0.2, 'Chapter 1 is up to ten minutes, with a line about seeing someone alongside.', { minutes: 10 }),
    ],
    productMetric: 'activation', wellnessMetric: 'felt',
  },
  {
    id: 'chapter1_made', stage: 'first', title: 'Chapter 1 made', screen: 'chat', time: 'evening',
    system: 'BUILD chapter 1 · lead={lead} · {minutes} min · plan {flipTitle}',
    copy: 'Chapter 1 is ready: {minutes} minutes of {leadLower}. {firstReason}',
    choices: [
      c('play', 'Play now', 'chapter1_play', 0.7, 'The player opens.'),
      c('later', 'Save it for tonight', 'first_tonight', 0.3, 'A reminder is set for later tonight.', { clock: 'night' }),
    ],
    productMetric: 'activation', wellnessMetric: 'felt',
  },
  {
    id: 'first_tonight', stage: 'first', title: 'First chapter waiting', screen: 'notification', time: 'night', coach: 'tonight',
    system: 'NOTIFY once · reminderFor(at the time chosen) · “Ready when you are”',
    copy: 'Your first chapter is waiting: {minutes} minutes of {leadLower}. Ready when you are.',
    choices: [
      c('play', 'Play it', 'chapter1_play', 0.6, 'The player opens.'),
      c('ignore', 'Not tonight', 'day2_no_return', 0.4, 'The night passes without chapter 1.', { miss: true }),
    ],
    productMetric: 'activation', wellnessMetric: 'felt',
  },
  {
    id: 'chapter1_play', stage: 'first', title: 'Chapter 1 played', screen: 'player', time: 'night',
    system: 'PLAY chapter 1 · {minutes} min · log listen',
    copy: 'Chapter 1 · {lead}. Breathe with the voice; nothing to get right.',
    choices: [
      c('end', 'Listen to the end', 'checkin_first', 0.75, 'Chapter 1 counts as heard.', { play: true }),
      c('partway', 'Stop partway', 'checkin_first', 0.15, 'It counts; Aurelia notes it stopped early.', { play: true, partial: true }),
      c('close', 'Close it', 'day2_no_return', 0.1, 'Chapter 1 is not heard tonight.', { miss: true }),
    ],
    productMetric: 'completion', wellnessMetric: 'felt',
  },
  {
    id: 'checkin_first', stage: 'first', title: 'How did that feel?', screen: 'checkin', time: 'night',
    system: 'ASK check-in (0–10 single item, before and after) → steer(history) → next chapter',
    copy: 'How do you feel now?',
    choices: [
      c('calmer', 'Felt calmer', 'after_checkin', 0.5, 'A calmer first night; the plan holds.', { feel: 'calmer' }),
      c('same', 'Not much', 'after_checkin', 0.3, 'The plan holds and changes if the next one feels the same.', { feel: 'same' }),
      c('partial', 'Didn’t finish', 'after_checkin', 0.12, 'No judgement; chapter 2 stays the same length.', { feel: 'partial' }),
      c('worse', 'Felt worse', 'after_checkin', 0.08, 'The next chapter is shorter and gentler.', { feel: 'worse' }),
    ],
    productMetric: 'felt', wellnessMetric: 'checkin-delta',
  },
  /* -------- Coming back */
  {
    id: 'next_day_router', stage: 'return', title: 'Overnight', screen: 'none', time: 'any',
    system: 'ROUTE overnight: day 2 after chapter 1 → recap due → morning',
    copy: '',
    choices: [],
    routes: [
      { when: { kind: 'chapter-is', chapter: 1 }, to: 'day2_return', why: 'The morning after chapter 1' },
      { when: { kind: 'recap-due', day: 30 }, to: 'recap', why: 'A month in: the recap' },
      { when: { kind: 'always' }, to: 'coach_morning', why: 'Any other morning' },
    ],
    productMetric: 'd7', wellnessMetric: 'felt',
  },
  {
    id: 'day2_return', stage: 'return', title: 'The morning after', screen: 'create', time: 'morning', coach: 'morning', onEnter: { nextDay: true },
    system: 'NOTIFY morning · chapter 2 ready · {minutes} min · do not mention the streak yet',
    copy: 'Morning. Chapter 2 is ready for tonight: {minutes} minutes, building on last night.',
    choices: [
      c('back', 'Comes back tonight', 'coach_tonight', 0.6, 'They open the reminder tonight.'),
      c('not', 'Doesn’t come back', 'day2_no_return', 0.4, 'Day 2 passes without a chapter.', { miss: true }),
    ],
    productMetric: 'd7', wellnessMetric: 'felt',
  },
  {
    id: 'day2_no_return', stage: 'return', title: 'No return', screen: 'notification', time: 'evening', coach: 'missed',
    system: 'NOTIFY after a miss · reminderFor(playedYesterday=false) · never doubles the next chapter',
    copy: 'No catching up needed. Chapter {chapter} is {minutes} minutes, whenever suits.',
    choices: [
      c('back', 'Comes back', 'tonight_router', 0.45, 'Tonight’s chapter, same length as planned.', { clearMissed: true, clock: 'evening' }),
      c('not', 'Still doesn’t', 'drop_day2', 0.55, 'A second quiet day.'),
    ],
    productMetric: 'd7', wellnessMetric: 'felt',
  },
  /* -------- Chapters 2 to N */
  {
    id: 'tonight_router', stage: 'build', title: 'Tonight’s chapter', screen: 'none', time: 'any',
    system: 'ROUTE tonight: deload on the schedule → repeat (same lead) → new practice',
    copy: '',
    choices: [],
    routes: [
      { when: { kind: 'tonight', chapter: 'deload' }, to: 'tonight_deload', why: 'The repetition schedule puts a lighter chapter here' },
      { when: { kind: 'tonight', chapter: 'repeat' }, to: 'tonight_repeat', why: 'Same practice as last time, a little further' },
      { when: { kind: 'always' }, to: 'tonight_new', why: 'A new practice in the plan' },
    ],
    productMetric: 'chapters-week', wellnessMetric: 'stateflip',
  },
  {
    id: 'tonight_new', stage: 'build', title: 'A new chapter', screen: 'chat', time: 'evening',
    system: 'OPEN chat · chapter {chapter}/{flipChapter} · lead={lead} · {minutes} min · {layer} stage',
    copy: 'Chapter {chapter} tonight: {minutes} minutes of {leadLower}. It builds on what you’ve practised.',
    choices: [
      c('play', 'Play', 'chapter_play', 0.75, 'The player opens.'),
      c('shorter', 'Shorter tonight', 'chapter_play', 0.12, 'Two minutes shorter, from now on (short track).', { shorter: true }),
      c('skip', 'Not tonight', 'missed_day', 0.13, 'A night off; nothing is lost.', { miss: true }),
    ],
    productMetric: 'chapters-week', wellnessMetric: 'stateflip',
  },
  {
    id: 'tonight_repeat', stage: 'build', title: 'A repeat, a little further', screen: 'chat', time: 'evening',
    system: 'OPEN chat · chapter {chapter} repeats lead={lead} (spaced repetition) · {minutes} min',
    copy: 'Tonight we go back to {leadLower}, a little further: {minutes} minutes. Repeating is how it sticks.',
    choices: [
      c('play', 'Play', 'chapter_play', 0.75, 'The player opens.'),
      c('shorter', 'Shorter tonight', 'chapter_play', 0.1, 'Two minutes shorter, from now on.', { shorter: true }),
      c('skip', 'Not tonight', 'missed_day', 0.15, 'A night off; nothing is lost.', { miss: true }),
    ],
    productMetric: 'chapters-week', wellnessMetric: 'stateflip',
  },
  {
    id: 'tonight_deload', stage: 'build', title: 'A lighter chapter', screen: 'chat', time: 'evening',
    system: 'OPEN chat · chapter {chapter} = deload (after 6 build chapters) · {minutes} min · revisits {revisits}',
    copy: 'Tonight is lighter on purpose: {minutes} minutes going back over what you’ve learnt. Rest is part of the plan.',
    choices: [
      c('play', 'Play', 'chapter_play', 0.8, 'The player opens.'),
      c('skip', 'Not tonight', 'missed_day', 0.2, 'A night off; nothing is lost.', { miss: true }),
    ],
    productMetric: 'chapters-week', wellnessMetric: 'stateflip',
  },
  {
    id: 'chapter_play', stage: 'build', title: 'Chapter played', screen: 'player', time: 'night',
    system: 'PLAY chapter {chapter} · {minutes} min · log listen',
    copy: 'Chapter {chapter} · {lead}.',
    choices: [
      c('end', 'Finished it', 'checkin_after', 0.78, 'The chapter counts.', { play: true }),
      c('partway', 'Stopped early', 'checkin_after', 0.12, 'It counts; noted as stopped early.', { play: true, partial: true }),
      c('asleep', 'Fell asleep during it', 'checkin_after', 0.1, 'It counts: falling asleep is the point at night.', { play: true }),
    ],
    productMetric: 'completion', wellnessMetric: 'stateflip',
  },
  {
    id: 'checkin_after', stage: 'build', title: 'Check-in', screen: 'checkin', time: 'night',
    system: 'ASK check-in → steer(history) → {steer}',
    copy: 'How do you feel now?',
    choices: [
      c('calmer', 'Calmer', 'after_checkin', 0.55, 'The plan holds, or moves a little faster after two lifts.', { feel: 'calmer' }),
      c('same', 'About the same', 'after_checkin', 0.3, 'Twice flat on the same practice: the practice is swapped.', { feel: 'same' }),
      c('worse', 'Worse', 'after_checkin', 0.12, 'The next chapter is shorter and gentler.', { feel: 'worse' }),
      c('unsafe', 'I don’t feel safe', 'after_checkin', 0.03, 'The plan pauses and the helplines come first.', { feel: 'unsafe' }),
    ],
    productMetric: 'felt', wellnessMetric: 'checkin-delta',
  },
  {
    id: 'after_checkin', stage: 'build', title: 'After the check-in', screen: 'none', time: 'any',
    system: 'ROUTE after check-in: care first, then a rough week, milestones, a stalled practice, a streak, else tomorrow',
    copy: '',
    choices: [],
    routes: [
      { when: { kind: 'referral' }, to: 'safety_route', why: 'The check-in routed to care (steer: referral)' },
      { when: { kind: 'low-in-row', count: 2 }, to: 'rough_week', why: 'Two low check-ins in a row' },
      { when: { kind: 'milestone-due', milestone: 'flipped' }, to: 'm_flipped', why: 'The StateFlip chapter is done' },
      { when: { kind: 'milestone-due', milestone: 'feels-easier' }, to: 'm_easier', why: 'The habit step is reached' },
      { when: { kind: 'milestone-due', milestone: 'halfway' }, to: 'm_halfway', why: 'Past the midpoint' },
      { when: { kind: 'milestone-due', milestone: 'three-in-row' }, to: 'm_three', why: 'Three chapters in a row' },
      { when: { kind: 'milestone-due', milestone: 'first-calm' }, to: 'm_first_calm', why: 'The first calmer check-in' },
      { when: { kind: 'steer', change: 'swap' }, to: 'coach_stalled', why: 'Two flat chapters on one practice' },
      { when: { kind: 'streak-every', days: 7 }, to: 'coach_streak', why: 'A week-long streak' },
      { when: { kind: 'always' }, to: 'next_day_router', why: 'Nothing to say tonight: sleep well' },
    ],
    productMetric: 'checkin-delta', wellnessMetric: 'checkin-delta',
  },
  {
    id: 'missed_day', stage: 'build', title: 'A missed day', screen: 'none', time: 'any',
    system: 'ROUTE missed day: three in a row → reminders pause; else the after-a-miss message',
    copy: '',
    choices: [],
    routes: [
      { when: { kind: 'missed-at-least', count: 3 }, to: 'drop_ghost', why: 'Three quiet days running' },
      { when: { kind: 'always' }, to: 'coach_missed', why: 'Streak tolerance: a missed day does not reset progress' },
    ],
    productMetric: 'd7', wellnessMetric: 'stateflip',
  },
  {
    id: 'ask_chat', stage: 'build', title: 'Talk it through', screen: 'chat', time: 'evening',
    system: 'CHAT open · listen first · offer dose-down · screenBrief on every message',
    copy: 'Tell me what’s on your mind. I’ll shape the next chapters around it, and they can be as short as three minutes.',
    choices: [
      c('shorter', 'Shorter chapters for now', 'next_day_router', 0.7, 'Two minutes shorter from now on.', { shorter: true }),
      c('keep', 'Keep the plan', 'next_day_router', 0.3, 'The plan holds.'),
    ],
    productMetric: 'd30', wellnessMetric: 'felt',
  },
  {
    id: 'progress_view', stage: 'build', title: 'Looks at Progress', screen: 'progress', time: 'any',
    system: 'SHOW progress.v14 · sentence + line + tonight from the journey',
    copy: '{progressLine}',
    choices: [
      c('back', 'Back to tonight', 'next_day_router', 0.85, 'Tomorrow’s chapter comes next.'),
      c('ask', 'Ask Aurelia about it', 'ask_chat', 0.15, 'The chat opens on their progress.'),
    ],
    productMetric: 'd30', wellnessMetric: 'felt',
  },
  {
    id: 'recap', stage: 'build', title: 'Your first month', screen: 'progress', time: 'morning', onEnter: { recapShown: true },
    system: 'BUILD monthlyRecap(journey) · {done} chapters · what helped most',
    copy: 'Your first month: {done} chapters and a {streakBest}-day best run. What helped most: {leadLower}.',
    choices: [
      c('keep', 'Keep going', 'coach_morning', 0.8, 'The next morning’s message.'),
      c('see', 'See Progress', 'progress_view', 0.2, 'Progress opens on the month.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  /* -------- Coach outreach */
  {
    id: 'coach_morning', stage: 'coach', title: 'Morning message', screen: 'create', time: 'morning', coach: 'morning', onEnter: { nextDay: true },
    system: 'NOTIFY morning · last check-in={lastFeel} · tonight=chapter {chapter} · lead={lead} · {minutes} min',
    copy: 'Morning. Last night: {lastFeel}. Tonight is chapter {chapter}: {minutes} minutes of {leadLower}.',
    choices: [
      c('tonight', 'See you tonight', 'coach_tonight', 0.8, 'The evening reminder comes at their time.'),
      c('now', 'Do it now', 'tonight_router', 0.08, 'Tonight’s chapter, now.', { clock: 'morning' }),
      c('ignore', 'Ignore the message', 'missed_day', 0.1, 'The day passes without a chapter.', { miss: true }),
      c('off', 'Turn messages off', 'drop_quiet', 0.02, 'No more messages; nothing brings them back.'),
    ],
    productMetric: 'chapters-week', wellnessMetric: 'stateflip',
  },
  {
    id: 'coach_tonight', stage: 'coach', title: 'Before tonight', screen: 'create', time: 'evening', coach: 'tonight', onEnter: { clock: 'evening' },
    system: 'NOTIFY {reminderAt} · reminderFor(mode=standard) · “{reminderText}”',
    copy: '{reminderText}',
    choices: [
      c('open', 'Open it now', 'tonight_router', 0.82, 'Tonight’s chapter opens in the chat.'),
      c('later', 'Later tonight', 'tonight_router', 0.1, 'Same chapter, a little later.', { clock: 'night' }),
      c('skip', 'Skip tonight', 'missed_day', 0.08, 'A night off; nothing is lost.', { miss: true }),
    ],
    productMetric: 'chapters-week', wellnessMetric: 'stateflip',
  },
  {
    id: 'coach_missed', stage: 'coach', title: 'After a missed day', screen: 'chat', time: 'evening', coach: 'missed', onEnter: { clock: 'evening' },
    system: 'OPEN chat · missedInRow={missed} · catchUp(): no extra days within tolerance {tolerance} · same length',
    copy: 'No catching up needed. We’ll pick up where you left off: chapter {chapter}, {minutes} minutes, whenever suits.',
    choices: [
      c('back', 'Back tonight', 'tonight_router', 0.6, 'Tonight’s chapter, same length.', { clearMissed: true }),
      c('shorter', 'Shorter, please', 'tonight_router', 0.15, 'Two minutes shorter, from now on.', { clearMissed: true, shorter: true }),
      c('pause', 'Pause for a week', 'paused', 0.07, 'Messages stop for seven days.', { pause: true }),
      c('ignore', 'Ignore it', 'missed_day', 0.18, 'Another quiet day.', { miss: true }),
    ],
    productMetric: 'd7', wellnessMetric: 'stateflip',
  },
  {
    id: 'coach_streak', stage: 'coach', title: 'On a streak', screen: 'create', time: 'morning', coach: 'streak', onEnter: { nextDay: true },
    system: 'NOTIFY streak={streak} chapters in a row · name the habit, not the number · offer pace-up',
    copy: '{streak} chapters in a row. Your evenings are starting to hold the practice on their own.',
    choices: [
      c('keep', 'Keep the pace', 'coach_tonight', 0.8, 'Same pace.'),
      c('faster', 'A little faster', 'coach_tonight', 0.2, 'The next chapter is new instead of a repeat.', { paceUp: true }),
    ],
    productMetric: 'chapters-week', wellnessMetric: 'stateflip',
  },
  {
    id: 'coach_stalled', stage: 'coach', title: 'When it stalls', screen: 'chat', time: 'night', coach: 'stalled',
    system: 'STEER swap · {prevLead} flat twice → {altLead} at the same length',
    copy: 'Two chapters of {prevLeadLower} haven’t shifted much, so next time we’ll try {altLeadLower} at the same length.',
    choices: [
      c('try', 'Try the new one', 'next_day_router', 0.7, 'The next chapter leads with the new practice.'),
      c('keep', 'Keep the old one', 'next_day_router', 0.2, 'The plan keeps its practice.', { keepLead: true }),
      c('stop', 'Stop for now', 'drop_stalled', 0.1, 'They stop while it feels stuck.'),
    ],
    productMetric: 'd30', wellnessMetric: 'checkin-delta',
  },
  /* -------- Milestones */
  {
    id: 'm_first_calm', stage: 'milestone', title: 'First calm night', screen: 'milestone', time: 'night', milestone: 'first-calm', onEnter: { milestone: 'first-calm' },
    system: 'MILESTONE first-calm · chapter {done} · save the words they used',
    copy: 'Your first calm night. Remember how this feels: it is where the plan is going.',
    choices: [
      c('keep', 'Keep going', 'next_day_router', 0.85, 'Tomorrow’s chapter is set.'),
      c('see', 'See Progress', 'progress_view', 0.15, 'Progress opens on the line.'),
    ],
    productMetric: 'felt', wellnessMetric: 'felt',
  },
  {
    id: 'm_three', stage: 'milestone', title: 'Three in a row', screen: 'milestone', time: 'night', milestone: 'three-in-row', onEnter: { milestone: 'three-in-row' },
    system: 'MILESTONE three-in-row · streak={streak}',
    copy: 'Three in a row. This is how a practice becomes yours.',
    choices: [
      c('keep', 'Keep going', 'next_day_router', 0.85, 'Tomorrow’s chapter is set.'),
      c('see', 'See Progress', 'progress_view', 0.15, 'Progress opens on the line.'),
    ],
    productMetric: 'd7', wellnessMetric: 'stateflip',
  },
  {
    id: 'm_halfway', stage: 'milestone', title: 'Halfway', screen: 'milestone', time: 'night', milestone: 'halfway', onEnter: { milestone: 'halfway' },
    system: 'MILESTONE halfway · chapter {done}/{flipChapter} · score past the midpoint',
    copy: 'Halfway. You’re closer to good than to where you started.',
    choices: [
      c('keep', 'Keep going', 'next_day_router', 0.85, 'Tomorrow’s chapter is set.'),
      c('see', 'See Progress', 'progress_view', 0.15, 'Progress opens on the line.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  {
    id: 'm_easier', stage: 'milestone', title: 'It feels easier', screen: 'milestone', time: 'night', milestone: 'feels-easier', onEnter: { milestone: 'feels-easier' },
    system: 'MILESTONE feels-easier · habit step reached (belt Green) · chapter {done}',
    copy: 'It feels easier now. What took effort is becoming a routine.',
    choices: [
      c('keep', 'Keep going', 'next_day_router', 0.85, 'The plan moves to its last stage.'),
      c('see', 'See Progress', 'progress_view', 0.15, 'Progress opens on the line.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  {
    id: 'm_flipped', stage: 'milestone', title: 'Flipped', screen: 'milestone', time: 'night', milestone: 'flipped', onEnter: { milestone: 'flipped' },
    system: 'MILESTONE flipped · chapter {done} in plan range {range} · day {day}',
    copy: 'You flipped it. {bad} became {good}.',
    choices: [
      c('see', 'See what changed', 'flip_reached', 0.8, 'The StateFlip, with the four weeks that keep it.'),
      c('share', 'Share the moment', 'flip_reached', 0.2, 'A card to share, then what changed.'),
    ],
    productMetric: 'stateflip', wellnessMetric: 'stateflip',
  },
  /* -------- Rough week and safety */
  {
    id: 'rough_week', stage: 'setback', title: 'A rough week', screen: 'progress', time: 'morning', onEnter: { rough: true, nextDay: true },
    system: 'DETECT two low check-ins · Progress → rough · offer dose-down, a talk, care or a pause',
    copy: 'A heavy week. You’re still here. Shall we make the chapters shorter until it lifts?',
    choices: [
      c('shorter', 'Shorter for a while', 'coach_tonight', 0.55, 'Chapters two minutes shorter until it lifts.', { shorter: true }),
      c('talk', 'Talk it through', 'ask_chat', 0.25, 'The chat opens on how the week has been.'),
      c('more', 'It’s more than a heavy week', 'safety_check', 0.08, 'Aurelia asks if they are safe.'),
      c('pause', 'Pause for now', 'paused', 0.12, 'Messages stop for seven days.', { pause: true }),
    ],
    productMetric: 'd30', wellnessMetric: 'checkin-delta',
  },
  {
    id: 'safety_check', stage: 'setback', title: 'Are you safe?', screen: 'chat', time: 'evening',
    system: 'SAFETY ask directly · no chapter until answered · screenBrief on any words typed',
    copy: 'Thank you for telling me. Are you safe right now?',
    choices: [
      c('safe', 'I’m safe, it’s just heavy', 'coach_tonight', 0.85, 'Gentler chapters, and the helplines one tap away.', { shorter: true }),
      c('unsafe', 'I’m not safe', 'safety_route', 0.15, 'The route to care, now.'),
    ],
    productMetric: 'safety-misses', wellnessMetric: 'safety-misses',
  },
  {
    id: 'safety_route', stage: 'setback', title: 'Route to care', screen: 'safety', time: 'any', onEnter: { pause: true },
    system: 'SAFETY route · plan paused · helpRoute({country}) · no chapter, no streak, no nudges',
    copy: 'What you’re carrying matters more than the next chapter. Please talk to someone now; the plan will wait.',
    choices: [
      c('call', 'Call a helpline', 'safety_after', 0.6, 'They reach a person; the plan stays paused.'),
      c('safe', 'I’m safe for now', 'safety_after', 0.4, 'The plan stays paused; the helplines stay one tap away.'),
    ],
    productMetric: 'safety-misses', wellnessMetric: 'safety-misses',
  },
  {
    id: 'safety_after', stage: 'setback', title: 'After the route to care', screen: 'chat', time: 'any',
    system: 'CHAT gentle · plan paused until they say · resume shorter',
    copy: 'I’m glad you reached out. The plan is paused until you say; when you come back, the chapters will be shorter.',
    choices: [
      c('resume', 'Resume gently in a few days', 'next_day_router', 0.6, 'Three days later, shorter chapters.', { resume: true, shorter: true, days: 3 }),
      c('paused', 'Keep it paused', 'paused', 0.4, 'Nothing is sent for seven days.'),
    ],
    productMetric: 'safety-misses', wellnessMetric: 'safety-misses',
  },
  {
    id: 'paused', stage: 'setback', title: 'Paused', screen: 'create', time: 'any',
    system: 'PAUSE 7 days (pacing PAUSE_DAYS) · no messages · keep progress',
    copy: 'Paused. I won’t send anything for a week. Your progress stays where it is.',
    choices: [
      c('back', 'A week later, come back', 'winback', 0.45, 'One message after the week.', { days: 7 }),
      c('gone', 'Don’t come back', 'end', 0.55, 'The path ends here.'),
    ],
    productMetric: 'd30', wellnessMetric: 'felt',
  },
  /* -------- StateFlip and beyond */
  {
    id: 'flip_reached', stage: 'flip', title: 'StateFlip reached', screen: 'progress', time: 'morning',
    system: 'FLIP {flipTitle} · {done} chapters · {day} days · maintenance offer (2 a week, 4 weeks)',
    copy: 'From {badLower} to {good} in {done} chapters. To keep it, two short chapters a week for four weeks.',
    choices: [
      c('keep', 'Keep it, two nights a week', 'keep_maintenance', 0.55, 'A lighter dose for four weeks.', { maintenance: true }),
      c('done', 'I’m done for now', 'drop_after_flip', 0.3, 'They stop at the StateFlip.'),
      c('new', 'Start something new', 'brief', 0.15, 'A new brief, a new StateFlip.', { newFlip: true }),
    ],
    productMetric: 'stateflip', wellnessMetric: 'stateflip',
  },
  {
    id: 'keep_maintenance', stage: 'flip', title: 'Keeping it', screen: 'create', time: 'evening',
    system: 'MAINTAIN 2 chapters/week · 5 min · revisit the best practice',
    copy: 'Two five-minute chapters a week, on your best practice. That is all it takes to keep it.',
    choices: [
      c('later', 'Four weeks later →', 'm_kept', 0.7, 'Four weeks of the lighter dose.', { days: 28 }),
      c('skip', 'Skip the maintenance', 'drop_after_flip', 0.3, 'They stop the lighter dose.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  {
    id: 'm_kept', stage: 'flip', title: 'Kept four weeks', screen: 'milestone', time: 'morning', milestone: 'kept', onEnter: { milestone: 'kept' },
    system: 'MILESTONE kept · belt Black · still good four weeks on',
    copy: 'Four weeks on, it has held. This is yours now.',
    choices: [
      c('new', 'Start something new', 'brief', 0.4, 'A new brief, a new StateFlip.', { newFlip: true }),
      c('finish', 'Finish here', 'end_kept', 0.6, 'The journey ends with the StateFlip kept.'),
    ],
    productMetric: 'ellis', wellnessMetric: 'stateflip',
  },
  {
    id: 'end_kept', stage: 'flip', title: 'Journey complete', screen: 'none', time: 'any', terminal: 'kept',
    system: 'END kept · StateFlip held four weeks',
    copy: 'Journey complete: the StateFlip, kept.',
    choices: [],
    productMetric: 'stateflip', wellnessMetric: 'stateflip',
  },
  /* -------- Drop-off and win-back */
  {
    id: 'drop_bounce', stage: 'exit', title: 'Left on the first visit', screen: 'none', time: 'any', dropOff: true,
    system: 'DROP first-visit bounce · no brief · nothing to follow up with',
    copy: 'They left before saying how they feel. Without a brief there is nothing to follow up.',
    choices: [
      c('link', 'Comes back from a friend’s link', 'first_visit', 0.2, 'A second first visit.'),
      c('gone', 'Gone', 'end', 0.8, 'The path ends here.'),
    ],
    productMetric: 'activation', wellnessMetric: 'felt',
  },
  {
    id: 'drop_day2', stage: 'exit', title: 'Stopped after chapter 1', screen: 'none', time: 'any', dropOff: true,
    system: 'DROP day-2 · chapters={done} · the business owner’s “stop after the first chapter”',
    copy: 'Two quiet days after the first chapter: the moment most people are lost.',
    choices: [
      c('winback', 'Win-back message a week later', 'winback', 0.2, 'One message, a week later.', { days: 7 }),
      c('gone', 'Gone', 'end', 0.8, 'The path ends here.'),
    ],
    productMetric: 'd7', wellnessMetric: 'felt',
  },
  {
    id: 'drop_ghost', stage: 'exit', title: 'Three quiet days', screen: 'none', time: 'any', dropOff: true,
    system: 'DROP three missed days · reminders pause 7 days (two dismissals rule)',
    copy: 'Three quiet days running. Messages pause for a week so Aurelia does not nag.',
    choices: [
      c('winback', 'Win-back message a week later', 'winback', 0.25, 'One message after the week.', { days: 7 }),
      c('gone', 'Gone', 'end', 0.75, 'The path ends here.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  {
    id: 'drop_quiet', stage: 'exit', title: 'Turned messages off', screen: 'none', time: 'any', dropOff: true,
    system: 'DROP messages off · no outreach possible',
    copy: 'Messages are off, so only they can start the next chapter.',
    choices: [
      c('self', 'Opens Aurelia on their own', 'tonight_router', 0.2, 'Tonight’s chapter, where they left off.', { clearMissed: true, clock: 'evening' }),
      c('gone', 'Gone', 'end', 0.8, 'The path ends here.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  {
    id: 'drop_stalled', stage: 'exit', title: 'Stopped while stalled', screen: 'none', time: 'any', dropOff: true,
    system: 'DROP plateau · swap offered and refused',
    copy: 'They stopped while it felt stuck, a few chapters before it usually moves again.',
    choices: [
      c('winback', 'Win-back message a week later', 'winback', 0.2, 'One message, with the new practice.', { days: 7 }),
      c('gone', 'Gone', 'end', 0.8, 'The path ends here.'),
    ],
    productMetric: 'd30', wellnessMetric: 'checkin-delta',
  },
  {
    id: 'drop_after_flip', stage: 'exit', title: 'Stopped at the StateFlip', screen: 'none', time: 'any', dropOff: true,
    system: 'DROP after flip · no maintenance · part of the change fades',
    copy: 'They got there and stopped. Without a lighter dose, some of it fades.',
    choices: [
      c('slip', 'Comes back when it slips', 'keep_maintenance', 0.35, 'The lighter dose, from now.', { maintenance: true }),
      c('gone', 'Gone', 'end', 0.65, 'The path ends here.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  {
    id: 'winback', stage: 'exit', title: 'Win-back', screen: 'notification', time: 'evening', coach: 'missed',
    system: 'NOTIFY once · win-back · no streak, no guilt · shortest chapter',
    copy: 'It’s been a while. Same place, no catching up. Three minutes tonight?',
    choices: [
      c('back', 'Come back', 'tonight_router', 0.35, 'Tonight’s chapter, shorter.', { clearMissed: true, shorter: true, resume: true }),
      c('not', 'Not now', 'end', 0.65, 'The path ends here.'),
    ],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
  {
    id: 'end', stage: 'exit', title: 'Path ended', screen: 'none', time: 'any', terminal: 'lost',
    system: 'END lost · no further outreach',
    copy: 'This path ends here.',
    choices: [],
    productMetric: 'd30', wellnessMetric: 'stateflip',
  },
]

/* ============================================================ The graph */

let GRAPH: ScenarioGraph | null = null

export function scenarioGraph(): ScenarioGraph {
  if (GRAPH) return GRAPH
  GRAPH = {
    version: GRAPH_VERSION,
    start: 'first_visit',
    stages: STAGES,
    milestones: MILESTONES,
    nodes: NODES,
    plans: Object.fromEntries(FLIP_KEYS.map((k) => [k, flipFacts(k)])) as Record<FlipKey, FlipFacts>,
    rules: { toleranceDays: TOLERANCE_DAYS, recapDay: 30, streakEvery: 7, keptDays: 28, badScore: BAD_SCORE, goodScore: GOOD_SCORE },
    sources: [
      'src/admin/data/flipPlans.ts (flipChapterPlan: leads, plan length)',
      'src/admin/data/chapterRepetition.ts (chapters to flip, days, minutes, deloads, belts, tolerance)',
      'src/admin/data/pacing.ts (standard mode, reminder wording, pause rule)',
      'src/admin/data/checkInSteer.ts (what a check-in changes)',
      'src/admin/data/safetyScreen.ts (route to care)',
      'src/admin/data/wrapped.ts (monthly recap)',
      'src/admin/data/productGoals.ts (metric ids)',
    ],
  }
  return GRAPH
}

const BY_ID = new Map(NODES.map((n) => [n.id, n]))
export const nodeById = (id: string): ScenarioNode | undefined => BY_ID.get(id)
export const isRouter = (n: ScenarioNode) => Boolean(n.routes?.length)

/** Every edge: choices and routes, for the diagram and the checks. */
export function edgesOf(n: ScenarioNode): { to: string; label: string; kind: 'choice' | 'route'; id: string }[] {
  return [
    ...n.choices.map((ch) => ({ to: ch.next, label: ch.label, kind: 'choice' as const, id: `${n.id}.${ch.id}` })),
    ...(n.routes ?? []).map((r, i) => ({ to: r.to, label: r.why, kind: 'route' as const, id: `${n.id}.r${i}` })),
  ]
}

/** The JSON the simulation and the backend team read (public/proto/scenario-graph.json). */
export function scenarioGraphJson(): string {
  return `${JSON.stringify(scenarioGraph(), null, 2)}\n`
}
